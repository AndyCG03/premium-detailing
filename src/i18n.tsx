// i18n mínimo: ES / EN. Uso: const { tr, lang } = useLang(); tr("Hola", "Hello") o tr(L("Hola","Hello")).
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { pageFor } from "./seo/pages";
import type { Lang } from "./i18n-types";

export type { Lang };
import { L } from "./lib/l";
export { L };

const KEY = "premium.lang";
// Prioridad: ?lang= en la URL → elección guardada del usuario → país del visitante (IP) → idioma del navegador.
const SPANISH_COUNTRIES = new Set(["MX", "ES", "AR", "CO", "PE", "VE", "CL", "EC", "GT", "CU", "BO", "DO", "HN", "PY", "SV", "NI", "CR", "PA", "UY", "PR", "GQ"]);
const browserLang = (): Lang => (navigator.language?.toLowerCase().startsWith("es") ? "es" : "en");

const explicitLang = (): Lang | null => {
  try {
    const q = new URLSearchParams(location.search).get("lang");
    if (q === "es" || q === "en") return q;
    const saved = localStorage.getItem(KEY);
    if (saved === "es" || saved === "en") return saved;
  } catch { /* sin storage */ }
  return null;
};

const initial = (): Lang => explicitLang() ?? browserLang();

/** País → idioma. Países hispanohablantes → ES; EE. UU. → idioma del navegador (mercado bilingüe de Houston); resto → EN. */
const langForCountry = (cc: string): Lang => (SPANISH_COUNTRIES.has(cc) ? "es" : cc === "US" || !cc ? browserLang() : "en");

/** Se resuelve con el idioma detectado por país (máx. 1.2 s). La pantalla de carga lo espera para evitar parpadeos. */
export const detectedLang: Promise<Lang> = (async () => {
  const explicit = explicitLang();
  if (explicit) return explicit;
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 1200);
    const r = await fetch("/api/geo", { signal: ctrl.signal });
    clearTimeout(t);
    if (!r.ok || !r.headers.get("content-type")?.includes("json")) return browserLang();
    const { country } = (await r.json()) as { country?: string };
    return langForCountry((country ?? "").toUpperCase());
  } catch {
    return browserLang();
  }
})();

type Ctx = { lang: Lang; setLang: (l: Lang) => void; tr: (a: string | L, en?: string) => string; locale: string };
const LangCtx = createContext<Ctx | null>(null);

/**
 * Idioma:
 * - Páginas indexables (/, /es, páginas de ciudad) tienen idioma FIJO por URL → Google indexa ambas versiones.
 * - "/" (inglés, x-default): si el visitante prefiere español (elección guardada, ?lang=es o país/navegador), se le lleva a /es.
 * - Resto (legales): idioma preferido del visitante.
 */
export function LangProvider({ children }: { children: ReactNode }) {
  const { pathname, search } = useLocation();
  const nav = useNavigate();
  const page = pageFor(pathname);
  const [pref, setPref] = useState<Lang>(initial);
  useEffect(() => { detectedLang.then((l) => { if (!explicitLang()) setPref(l); }); }, []);
  useEffect(() => {
    if (pathname !== "/") return;
    let alive = true;
    detectedLang.then((l) => { if (alive && (explicitLang() ?? l) === "es") nav(`/es${search.replace(/[?&]lang=es/, "")}`, { replace: true }); });
    return () => { alive = false; };
  }, [pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  const lang: Lang = page ? page.lang : pref;
  const setLang = (l: Lang) => {
    setPref(l);
    try { localStorage.setItem(KEY, l); } catch { /* */ }
    if (page && page.lang !== l) nav(page.alt);
  };
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  const tr = (a: string | L, en?: string) => (typeof a === "string" ? (lang === "es" ? a : en ?? a) : a[lang]);
  return <LangCtx.Provider value={{ lang, setLang, tr, locale: lang === "es" ? "es-US" : "en-US" }}>{children}</LangCtx.Provider>;
}

/** Ruta de inicio según idioma. */
export const homePath = (lang: Lang) => (lang === "es" ? "/es" : "/");

export const useLang = () => {
  const c = useContext(LangCtx);
  if (!c) throw new Error("useLang fuera de LangProvider");
  return c;
};

/** Selector ES | EN — pill compacta con indicador deslizante */
export function LangSwitch({ className = "" }: { className?: string }) {
  const { lang, setLang } = useLang();
  return (
    <div role="group" aria-label="Language / Idioma" className={`relative grid h-10 grid-cols-2 rounded-lg border border-chrome-300/20 bg-navy-900/70 p-1 text-xs font-bold ${className}`}>
      <span aria-hidden className={`absolute bottom-1 top-1 w-[calc(50%-4px)] rounded-md bg-chrome-100 transition-transform duration-300 ease-out ${lang === "en" ? "translate-x-[calc(100%+0px)]" : ""}`} style={{ left: 4 }} />
      {(["es", "en"] as const).map((l) => (
        <button key={l} onClick={() => setLang(l)} aria-pressed={lang === l}
          className={`relative z-10 w-10 rounded-md uppercase tracking-wider transition-colors ${lang === l ? "text-navy-950" : "text-chrome-300 hover:text-chrome-100"}`}>
          {l}
        </button>
      ))}
    </div>
  );
}
