// Admin › Contenido: editar todo el contenido del sitio sin tocar código. Mobile-first.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowDown, ArrowLeft, ArrowUp, Building2, ChevronDown, ExternalLink, Flame, HelpCircle, ImageIcon, Layers, Loader2,
  MessageSquareQuote, Plus, RotateCcw, Search, Sparkles, Tag, Trash2, Truck, Type, Upload, Users,
} from "lucide-react";
import { getEditableContent, resetContent, saveContent, uploadImage, type ContentKey, type SiteContent } from "../../lib/content";
import { VEHICLES, type VehicleType } from "../../data/services";
import type { L } from "../../i18n";

// ---------- estilos ----------
const inp = "h-11 w-full rounded-lg border border-chrome-300/20 bg-navy-950 px-3 text-[15px] text-chrome-100 placeholder:text-chrome-500 focus:border-sky-400 focus:outline-none";
const area = "w-full rounded-lg border border-chrome-300/20 bg-navy-950 px-3 py-2.5 text-[15px] text-chrome-100 placeholder:text-chrome-500 focus:border-sky-400 focus:outline-none";

// ---------- secciones ----------
type Section = { key: ContentKey | "extras" | "membershipAll"; title: string; desc: string; icon: typeof Tag; keys: ContentKey[] };
const SECTIONS: Section[] = [
  { key: "business", title: "Datos del negocio", desc: "Teléfono, email, redes, rating y cifras", icon: Building2, keys: ["business"] },
  { key: "hero", title: "Portada (hero)", desc: "Título grande y texto de bienvenida", icon: Type, keys: ["hero"] },
  { key: "promo", title: "Promoción", desc: "Activar/desactivar y fecha de fin", icon: Flame, keys: ["promo"] },
  { key: "plans", title: "Planes y precios", desc: "Express, Full, Premium: precios e incluye", icon: Tag, keys: ["plans"] },
  { key: "membershipAll", title: "Membresía y mantenimiento", desc: "Plan mensual y Maintenance Detail", icon: Sparkles, keys: ["membership", "maintenance"] },
  { key: "extras", title: "Extras y servicios sueltos", desc: "Add-ons, especiales e individuales", icon: Layers, keys: ["singles", "addons", "specials"] },
  { key: "commercial", title: "Camiones y trailers", desc: "Planes comerciales, precios e inclusiones", icon: Truck, keys: ["commercial"] },
  { key: "fleet", title: "Flotas", desc: "Tarjetas de pickups, vans y flotas", icon: Truck, keys: ["fleet"] },
  { key: "gallery", title: "Fotos antes / después", desc: "Sube las fotos reales del trabajo", icon: ImageIcon, keys: ["gallery"] },
  { key: "reviews", title: "Reseñas", desc: "Solo reseñas reales de clientes", icon: MessageSquareQuote, keys: ["reviews"] },
  { key: "faqs", title: "Preguntas frecuentes", desc: "Preguntas y respuestas", icon: HelpCircle, keys: ["faqs"] },
  { key: "seo", title: "SEO (Google)", desc: "Título y descripción en buscadores", icon: Search, keys: ["seo"] },
];

// ---------- hub ----------
export function ContentHub() {
  return (
    <>
      <h1 className="mb-1 font-display text-3xl font-bold uppercase">Contenido</h1>
      <p className="mb-6 text-sm text-chrome-300">Toca una sección para editarla. Los cambios se ven en el sitio al recargar la página.</p>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {SECTIONS.map((s) => (
          <Link key={s.key} to={`/admin/contenido/${s.key}`} className="card flex items-center gap-4 p-4 transition-colors hover:border-sky-400/50 active:bg-navy-700">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-sky-400/10 text-sky-300"><s.icon size={22} /></span>
            <span className="min-w-0">
              <span className="block font-semibold">{s.title}</span>
              <span className="block truncate text-sm text-chrome-500">{s.desc}</span>
            </span>
          </Link>
        ))}
      </div>
    </>
  );
}

// ---------- editor ----------
export function ContentSectionEditor() {
  const { section = "" } = useParams();
  const nav = useNavigate();
  const meta = SECTIONS.find((s) => s.key === section);
  const [draft, setDraft] = useState<SiteContent | null>(null);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => { getEditableContent().then(setDraft); }, [section]);
  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => { e.preventDefault(); };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);

  if (!meta) return <p>Sección no encontrada. <Link className="text-sky-300" to="/admin/contenido">Volver</Link></p>;
  if (!draft) return <Loader2 className="animate-spin text-sky-400" />;

  /** Actualiza una parte del borrador (copia profunda + mutación sobre la copia). */
  const update = (fn: (d: SiteContent) => void) => {
    setDraft((prev) => { const next = structuredClone(prev!); fn(next); return next; });
    setDirty(true);
  };
  const flash = (t: string) => { setToast(t); setTimeout(() => setToast(""), 2500); };

  const save = async () => {
    setBusy(true);
    try {
      await saveContent(Object.fromEntries(meta.keys.map((k) => [k, draft[k]])) as Partial<SiteContent>);
      setDirty(false); flash("✓ Guardado");
    } catch (e) { flash(`Error: ${e instanceof Error ? e.message : "no se pudo guardar"}`); }
    finally { setBusy(false); }
  };
  const reset = async () => {
    if (!confirm("¿Restaurar esta sección a los valores originales? Se pierden los cambios guardados de esta sección.")) return;
    setBusy(true);
    for (const k of meta.keys) await resetContent(k);
    setDraft(await getEditableContent()); setDirty(false); setBusy(false); flash("Restaurado");
  };

  const body = (() => {
    switch (meta.key) {
      case "business": return <BusinessForm d={draft} u={update} />;
      case "hero": return <HeroForm d={draft} u={update} />;
      case "promo": return <PromoForm d={draft} u={update} />;
      case "plans": return <PlansForm d={draft} u={update} />;
      case "membershipAll": return <MembershipForm d={draft} u={update} />;
      case "extras": return <ExtrasForm d={draft} u={update} />;
      case "commercial": return <CommercialForm d={draft} u={update} />;
      case "fleet": return <FleetForm d={draft} u={update} />;
      case "gallery": return <GalleryForm d={draft} u={update} onError={flash} />;
      case "reviews": return <ReviewsForm d={draft} u={update} />;
      case "faqs": return <FaqsForm d={draft} u={update} />;
      case "seo": return <SeoForm d={draft} u={update} />;
    }
  })();

  return (
    <div className="pb-28 lg:pb-24">
      <button onClick={() => (dirty && !confirm("Tienes cambios sin guardar. ¿Salir igual?") ? null : nav("/admin/contenido"))} className="mb-4 flex items-center gap-1.5 text-sm text-chrome-300 hover:text-chrome-100">
        <ArrowLeft size={16} /> Contenido
      </button>
      <h1 className="font-display text-3xl font-bold uppercase">{meta.title}</h1>
      <p className="mb-6 mt-1 text-sm text-chrome-300">{meta.desc}</p>
      <div className="max-w-3xl space-y-5">{body}</div>

      {/* barra de guardar (sobre la barra de navegación móvil) */}
      <div className="fixed inset-x-0 bottom-14 z-30 border-t border-chrome-300/10 bg-navy-900/95 p-3 backdrop-blur lg:bottom-0 lg:left-[240px]">
        <div className="mx-auto flex max-w-3xl items-center gap-2">
          <button onClick={reset} disabled={busy} className="grid h-11 w-11 shrink-0 place-items-center rounded-lg border border-chrome-300/20 text-chrome-300" title="Restaurar valores originales" aria-label="Restaurar"><RotateCcw size={18} /></button>
          <a href="/" target="_blank" rel="noreferrer" className="grid h-11 w-11 shrink-0 place-items-center rounded-lg border border-chrome-300/20 text-chrome-300" title="Ver sitio" aria-label="Ver sitio"><ExternalLink size={18} /></a>
          <span className="flex-1 truncate text-sm text-chrome-500">{toast || (dirty ? "Cambios sin guardar" : "Todo guardado")}</span>
          <button onClick={save} disabled={busy || !dirty} className="cut h-11 min-w-32 bg-sky-400 px-5 font-semibold text-navy-950 disabled:opacity-40">
            {busy ? <Loader2 size={18} className="mx-auto animate-spin" /> : "Guardar"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ---------- campos reutilizables ----------
type U = (fn: (d: SiteContent) => void) => void;

function Field({ label, hint, children }: { label: string; hint?: ReactNode; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-chrome-300">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-chrome-500">{hint}</span>}
    </label>
  );
}

function Group({ title, children, hint }: { title: string; children: ReactNode; hint?: string }) {
  return (
    <section className="card space-y-4 p-4 sm:p-5">
      <div>
        <h2 className="font-display text-lg font-bold uppercase tracking-wide">{title}</h2>
        {hint && <p className="mt-0.5 text-xs text-chrome-500">{hint}</p>}
      </div>
      {children}
    </section>
  );
}

/** Campo bilingüe: ES y EN uno debajo del otro (en desktop lado a lado). */
function Bi({ label, value, onChange, multiline = false, max }: { label: string; value: L; onChange: (v: L) => void; multiline?: boolean; max?: number }) {
  const one = (lang: "es" | "en") => {
    const v = value?.[lang] ?? "";
    const props = { value: v, maxLength: max, onChange: (e: { target: { value: string } }) => onChange({ ...value, [lang]: e.target.value }) };
    return (
      <div className="relative">
        <span className="pointer-events-none absolute left-2.5 top-2.5 rounded bg-navy-800 px-1.5 text-[10px] font-bold uppercase text-chrome-500">{lang}</span>
        {multiline ? <textarea {...props} rows={3} className={`${area} pl-11`} /> : <input {...props} className={`${inp} pl-11`} />}
        {max && <span className={`absolute bottom-1.5 right-2 text-[10px] ${v.length > max * 0.9 ? "text-warning" : "text-chrome-500"}`}>{v.length}/{max}</span>}
      </div>
    );
  };
  return (
    <div>
      <span className="mb-1.5 block text-sm font-medium text-chrome-300">{label}</span>
      <div className="grid gap-2 lg:grid-cols-2">{one("es")}{one("en")}</div>
    </div>
  );
}

function Num({ label, value, onChange, prefix, placeholder, hint }: { label: string; value: number | undefined | null; onChange: (v: number | undefined) => void; prefix?: string; placeholder?: string; hint?: string }) {
  return (
    <Field label={label} hint={hint}>
      <div className="relative">
        {prefix && <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-chrome-500">{prefix}</span>}
        <input type="number" inputMode="decimal" className={`${inp} ${prefix ? "pl-7" : ""}`} placeholder={placeholder} value={value ?? ""} onChange={(e) => onChange(e.target.value === "" ? undefined : +e.target.value)} />
      </div>
    </Field>
  );
}

function Toggle({ label, checked, onChange, hint }: { label: string; checked: boolean; onChange: (v: boolean) => void; hint?: string }) {
  return (
    <button type="button" onClick={() => onChange(!checked)} className="flex w-full items-center justify-between gap-4 rounded-lg border border-chrome-300/15 bg-navy-950 p-3 text-left" aria-pressed={checked}>
      <span><span className="block text-[15px] font-medium">{label}</span>{hint && <span className="block text-xs text-chrome-500">{hint}</span>}</span>
      <span className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${checked ? "bg-sky-400" : "bg-steel-600"}`}>
        <span className={`absolute top-1 h-5 w-5 rounded-full bg-white transition-transform ${checked ? "translate-x-6" : "translate-x-1"}`} />
      </span>
    </button>
  );
}

/** Precios por tipo de vehículo (grid 2×2 en móvil, 4 en desktop). */
function VehiclePrices({ label, value, onChange, optional = false }: { label: string; value: Partial<Record<VehicleType, number>> | undefined; onChange: (v: Partial<Record<VehicleType, number>>) => void; optional?: boolean }) {
  return (
    <div>
      <span className="mb-1.5 block text-sm font-medium text-chrome-300">{label}</span>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {VEHICLES.map((v) => (
          <label key={v.id} className="relative block">
            <span className="pointer-events-none absolute left-3 top-1.5 text-[10px] font-bold uppercase text-chrome-500">{v.short.es}</span>
            <span className="pointer-events-none absolute bottom-2 left-3 text-chrome-500">$</span>
            <input type="number" inputMode="numeric" placeholder={optional ? "—" : "0"} className={`${inp} h-14 pl-6 pt-4`}
              value={value?.[v.id] ?? ""} onChange={(e) => {
                const next = { ...(value ?? {}) };
                if (e.target.value === "") delete next[v.id]; else next[v.id] = +e.target.value;
                onChange(next);
              }} />
          </label>
        ))}
      </div>
      {optional && <span className="mt-1 block text-xs text-chrome-500">Deja vacío el vehículo que no tiene promoción.</span>}
    </div>
  );
}

/** Lista con agregar / quitar / reordenar. Cada ítem se puede plegar. */
function ListEditor<T>({ items, onChange, render, title, empty, make, addLabel }: {
  items: T[]; onChange: (v: T[]) => void; render: (item: T, set: (v: T) => void, i: number) => ReactNode; title: (item: T, i: number) => string; empty?: string; make: () => T; addLabel: string;
}) {
  const [open, setOpen] = useState<number | null>(null);
  const move = (i: number, d: number) => { const n = [...items]; const [x] = n.splice(i, 1); n.splice(i + d, 0, x); onChange(n); setOpen(i + d); };
  return (
    <div className="space-y-2">
      {items.length === 0 && empty && <p className="rounded-lg border border-dashed border-chrome-300/20 p-4 text-center text-sm text-chrome-500">{empty}</p>}
      {items.map((it, i) => (
        <div key={i} className="overflow-hidden rounded-xl border border-chrome-300/15 bg-navy-950">
          <div className="flex items-center gap-1 p-1.5">
            <button type="button" onClick={() => setOpen(open === i ? null : i)} className="flex min-h-11 flex-1 items-center gap-2 rounded-lg px-2 text-left">
              <ChevronDown size={18} className={`shrink-0 text-chrome-500 transition-transform ${open === i ? "rotate-180" : ""}`} />
              <span className="truncate text-[15px] font-medium">{title(it, i) || "(sin título)"}</span>
            </button>
            <button type="button" disabled={i === 0} onClick={() => move(i, -1)} className="grid h-10 w-9 place-items-center rounded-lg text-chrome-500 disabled:opacity-25" aria-label="Subir"><ArrowUp size={16} /></button>
            <button type="button" disabled={i === items.length - 1} onClick={() => move(i, 1)} className="grid h-10 w-9 place-items-center rounded-lg text-chrome-500 disabled:opacity-25" aria-label="Bajar"><ArrowDown size={16} /></button>
            <button type="button" onClick={() => { if (confirm("¿Eliminar este elemento?")) { onChange(items.filter((_, k) => k !== i)); setOpen(null); } }} className="grid h-10 w-9 place-items-center rounded-lg text-danger/80" aria-label="Eliminar"><Trash2 size={16} /></button>
          </div>
          {open === i && <div className="space-y-4 border-t border-chrome-300/10 p-3 sm:p-4">{render(it, (v) => onChange(items.map((x, k) => (k === i ? v : x))), i)}</div>}
        </div>
      ))}
      <button type="button" onClick={() => { onChange([...items, make()]); setOpen(items.length); }} className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-sky-400/40 text-sm font-semibold text-sky-300">
        <Plus size={16} /> {addLabel}
      </button>
    </div>
  );
}

function ImageField({ label, value, onChange, onError }: { label: string; value: string; onChange: (v: string) => void; onError: (m: string) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  return (
    <div>
      <span className="mb-1.5 block text-sm font-medium text-chrome-300">{label}</span>
      <div className="flex items-center gap-3">
        <div className="aspect-[4/3] w-28 shrink-0 overflow-hidden rounded-lg border border-chrome-300/15 bg-navy-900">
          {value && <img src={value} alt="" className="h-full w-full object-cover" />}
        </div>
        <div className="flex-1 space-y-2">
          <button type="button" onClick={() => ref.current?.click()} disabled={busy} className="flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-chrome-300/20 text-sm font-semibold">
            {busy ? <Loader2 size={16} className="animate-spin" /> : <Upload size={16} />} {busy ? "Subiendo…" : "Subir foto"}
          </button>
          <p className="text-xs text-chrome-500">Desde el teléfono puedes tomarla con la cámara. Se optimiza sola.</p>
        </div>
      </div>
      <input ref={ref} type="file" accept="image/*" className="hidden" onChange={async (e) => {
        const f = e.target.files?.[0]; if (!f) return;
        setBusy(true);
        try { onChange(await uploadImage(f)); } catch (err) { onError(`Error al subir: ${err instanceof Error ? err.message : ""}`); }
        finally { setBusy(false); e.target.value = ""; }
      }} />
    </div>
  );
}

const slug = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || `item-${Date.now()}`;
const emptyL = (): L => ({ es: "", en: "" });

// ---------- formularios por sección ----------
function BusinessForm({ d, u }: { d: SiteContent; u: U }) {
  const b = d.business;
  return (
    <>
      <Group title="Contacto">
        <Field label="Teléfono (como se muestra)" hint={`Se usa para llamar y WhatsApp: ${b.phoneE164}`}>
          <input className={inp} type="tel" value={b.phoneDisplay} onChange={(e) => u((x) => {
            x.business.phoneDisplay = e.target.value;
            const digits = e.target.value.replace(/\D/g, "");
            x.business.phoneE164 = `+${digits.length === 10 ? "1" + digits : digits}`;
          })} />
        </Field>
        <Field label="Email"><input className={inp} type="email" value={b.email} onChange={(e) => u((x) => { x.business.email = e.target.value; })} /></Field>
        <Bi label="Mensaje inicial de WhatsApp" value={b.whatsappText} onChange={(v) => u((x) => { x.business.whatsappText = v; })} />
      </Group>
      <Group title="Ubicación">
        <Field label="Ciudad que se muestra"><input className={inp} value={b.city} onChange={(e) => u((x) => { x.business.city = e.target.value; })} /></Field>
        <Field label="Centro del mapa" hint="Ej. “Katy, TX, USA”. El radio de cobertura se cambia en Ajustes."><input className={inp} value={b.mapQuery} onChange={(e) => u((x) => { x.business.mapQuery = e.target.value; })} /></Field>
      </Group>
      <Group title="Redes y Google">
        <Field label="Link de reseñas de Google"><input className={inp} type="url" placeholder="https://g.page/r/..." value={b.googleReviewsUrl} onChange={(e) => u((x) => { x.business.googleReviewsUrl = e.target.value; })} /></Field>
        <Field label="Instagram"><input className={inp} type="url" value={b.instagram} onChange={(e) => u((x) => { x.business.instagram = e.target.value; })} /></Field>
        <Field label="TikTok"><input className={inp} type="url" value={b.tiktok} onChange={(e) => u((x) => { x.business.tiktok = e.target.value; })} /></Field>
        <Field label="Facebook"><input className={inp} type="url" value={b.facebook} onChange={(e) => u((x) => { x.business.facebook = e.target.value; })} /></Field>
      </Group>
      <Group title="Prueba social" hint="⚠️ Solo datos reales que puedas demostrar (ver REVISION-LEGAL-EEUU.md).">
        <div className="grid grid-cols-2 gap-3">
          <Num label="Rating de Google" value={b.rating} onChange={(v) => u((x) => { x.business.rating = v ?? 0; })} />
          <Num label="Nº de reseñas" value={b.reviewsCount} onChange={(v) => u((x) => { x.business.reviewsCount = v ?? 0; })} />
        </div>
        <div className="grid grid-cols-3 gap-3">
          <Field label="Vehículos"><input className={inp} value={b.stats.vehicles} onChange={(e) => u((x) => { x.business.stats.vehicles = e.target.value; })} /></Field>
          <Field label="Años"><input className={inp} value={b.stats.years} onChange={(e) => u((x) => { x.business.stats.years = e.target.value; })} /></Field>
          <Field label="Satisfacción"><input className={inp} value={b.stats.satisfaction} onChange={(e) => u((x) => { x.business.stats.satisfaction = e.target.value; })} /></Field>
        </div>
      </Group>
      <Group title="Marca y legal">
        <Field label="Eslogan"><input className={inp} value={b.tagline} onChange={(e) => u((x) => { x.business.tagline = e.target.value; })} /></Field>
        <Bi label="Fecha de última actualización de páginas legales" value={b.legalUpdated} onChange={(v) => u((x) => { x.business.legalUpdated = v; })} />
      </Group>
    </>
  );
}

function HeroForm({ d, u }: { d: SiteContent; u: U }) {
  const line = (lang: "es" | "en", i: number) => (
    <input key={i} className={`${inp} ${i === 2 ? "text-sky-300" : ""}`} value={d.hero.lines[lang][i] ?? ""} onChange={(e) => u((x) => { x.hero.lines[lang][i] = e.target.value; })} />
  );
  return (
    <>
      <Group title="Título grande" hint="3 líneas cortas. La tercera se pinta en celeste.">
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="space-y-2"><span className="text-xs font-bold uppercase text-chrome-500">Español</span>{[0, 1, 2].map((i) => line("es", i))}</div>
          <div className="space-y-2"><span className="text-xs font-bold uppercase text-chrome-500">English</span>{[0, 1, 2].map((i) => line("en", i))}</div>
        </div>
      </Group>
      <Group title="Texto debajo del título">
        <Bi label="Subtítulo" multiline max={200} value={d.hero.subtitle} onChange={(v) => u((x) => { x.hero.subtitle = v; })} />
      </Group>
    </>
  );
}

function PromoForm({ d, u }: { d: SiteContent; u: U }) {
  const toLocal = (iso: string) => { const dt = new Date(iso); dt.setMinutes(dt.getMinutes() - dt.getTimezoneOffset()); return dt.toISOString().slice(0, 16); };
  return (
    <Group title="Banner de promoción" hint="Los precios promocionales se editan en Planes y precios → Precio de promoción.">
      <Toggle label="Promoción activa" hint="Si la apagas, desaparece el banner y la cuenta regresiva." checked={d.promo.active} onChange={(v) => u((x) => { x.promo.active = v; })} />
      <Field label="Termina el" hint="Al llegar la fecha, el banner se oculta solo.">
        <input type="datetime-local" className={inp} value={toLocal(d.promo.endsAt)} onChange={(e) => u((x) => { x.promo.endsAt = new Date(e.target.value).toISOString(); })} />
      </Field>
    </Group>
  );
}

function PlansForm({ d, u }: { d: SiteContent; u: U }) {
  type P = SiteContent["plans"][number];
  return (
    <ListEditor<P>
      items={d.plans}
      onChange={(v) => u((x) => { x.plans = v; })}
      title={(p) => `${p.name}${p.featured ? " ★" : ""}`}
      addLabel="Agregar plan"
      make={() => ({ id: `plan-${Date.now()}`, name: "Nuevo plan", tagline: emptyL(), prices: { sedan: 0, suv: 0, truck: 0, van: 0 }, durationMin: 120, includes: [] })}
      render={(p, set) => (
        <>
          <Field label="Nombre"><input className={inp} value={p.name} onChange={(e) => set({ ...p, name: e.target.value, id: p.id.startsWith("plan-") ? slug(e.target.value) : p.id })} /></Field>
          <Bi label="Frase corta" value={p.tagline} onChange={(v) => set({ ...p, tagline: v })} />
          <VehiclePrices label="Precio regular" value={p.prices} onChange={(v) => set({ ...p, prices: { sedan: 0, suv: 0, truck: 0, van: 0, ...v } })} />
          <VehiclePrices label="Precio de promoción (opcional)" optional value={p.promo} onChange={(v) => set({ ...p, promo: Object.keys(v).length ? v : undefined })} />
          <Num label="Duración aproximada (minutos)" value={p.durationMin} onChange={(v) => set({ ...p, durationMin: v ?? 60 })} hint="Se usa para calcular los horarios disponibles." />
          <Toggle label="Destacado" hint="Se resalta con borde y etiqueta." checked={!!p.featured} onChange={(v) => set({ ...p, featured: v })} />
          <Bi label="Texto antes de la lista (opcional)" value={p.inheritsFrom ?? emptyL()} onChange={(v) => set({ ...p, inheritsFrom: v.es || v.en ? v : undefined })} />
          <div>
            <span className="mb-1.5 block text-sm font-medium text-chrome-300">Incluye</span>
            <ListEditor<L> items={p.includes} onChange={(v) => set({ ...p, includes: v })} title={(it) => it.es} addLabel="Agregar punto" make={emptyL}
              render={(it, setIt) => <Bi label="Texto" value={it} onChange={setIt} />} />
          </div>
        </>
      )}
    />
  );
}

function MembershipForm({ d, u }: { d: SiteContent; u: U }) {
  return (
    <>
      <Group title="Plan mensual (membresía)">
        <Bi label="Nombre" value={d.membership.name} onChange={(v) => u((x) => { x.membership.name = v; })} />
        <Bi label="Qué incluye" value={d.membership.includes} onChange={(v) => u((x) => { x.membership.includes = v; })} />
        <VehiclePrices label="Precio por mes" value={d.membership.prices} onChange={(v) => u((x) => { x.membership.prices = { ...x.membership.prices, ...v }; })} />
      </Group>
      <Group title="Maintenance Detail (servicio suelto)">
        <VehiclePrices label="Precio" value={d.maintenance.prices} onChange={(v) => u((x) => { x.maintenance.prices = { ...x.maintenance.prices, ...v }; })} />
        <Num label="Duración (minutos)" value={d.maintenance.durationMin} onChange={(v) => u((x) => { x.maintenance.durationMin = v ?? 60; })} />
        <Bi label="Nota" value={d.maintenance.note} onChange={(v) => u((x) => { x.maintenance.note = v; })} />
      </Group>
    </>
  );
}

function ExtrasForm({ d, u }: { d: SiteContent; u: U }) {
  type A = SiteContent["addons"][number];
  const list = (key: "singles" | "addons" | "specials", title: string, hint: string) => (
    <Group title={title} hint={hint}>
      <ListEditor<A>
        items={d[key]}
        onChange={(v) => u((x) => { x[key] = v; })}
        title={(a) => `${a.name.es} · $${a.price}`}
        addLabel="Agregar"
        make={() => ({ id: `x-${Date.now()}`, name: emptyL(), price: 0, durationMin: 30 })}
        render={(a, set) => (
          <>
            <Bi label="Nombre" value={a.name} onChange={(v) => set({ ...a, name: v })} />
            <div className="grid grid-cols-2 gap-3">
              <Num label="Precio" prefix="$" value={a.price} onChange={(v) => set({ ...a, price: v ?? 0 })} />
              <Num label="Duración extra (min)" value={a.durationMin} onChange={(v) => set({ ...a, durationMin: v ?? 0 })} />
            </div>
            <Toggle label="Mostrar como “desde”" checked={!!a.from} onChange={(v) => set({ ...a, from: v })} />
            <Field label="Rango de precio (opcional)" hint="Ej. “$50–$100”. Si lo llenas, se muestra en vez del precio."><input className={inp} value={a.range ?? ""} onChange={(e) => set({ ...a, range: e.target.value || undefined })} /></Field>
          </>
        )}
      />
    </Group>
  );
  return (
    <>
      {list("singles", "Servicios individuales", "Se ofrecen como servicio principal en la reserva.")}
      {list("addons", "Extras (add-ons)", "Se suman a cualquier servicio.")}
      {list("specials", "Casos especiales", "Pelo de mascota, manchas, etc.")}
    </>
  );
}

function FleetForm({ d, u }: { d: SiteContent; u: U }) {
  type F = SiteContent["fleet"][number];
  return (
    <Group title="Tarjetas de flotas">
      <ListEditor<F> items={d.fleet} onChange={(v) => u((x) => { x.fleet = v; })} title={(f) => f.name.es} addLabel="Agregar tarjeta"
        make={() => ({ name: emptyL(), price: emptyL() })}
        render={(f, set) => (<><Bi label="Nombre" value={f.name} onChange={(v) => set({ ...f, name: v })} /><Bi label="Precio / texto" value={f.price} onChange={(v) => set({ ...f, price: v })} /></>)} />
    </Group>
  );
}

function GalleryForm({ d, u, onError }: { d: SiteContent; u: U; onError: (m: string) => void }) {
  type G = SiteContent["gallery"]["items"][number];
  return (
    <>
      <Toggle label="Son imágenes de referencia" hint="Muestra la leyenda “Imagen de referencia”. Apágalo cuando subas fotos reales." checked={d.gallery.isMock} onChange={(v) => u((x) => { x.gallery.isMock = v; })} />
      <Group title="Comparaciones" hint="Toma las dos fotos desde el mismo ángulo y distancia.">
        <ListEditor<G> items={d.gallery.items} onChange={(v) => u((x) => { x.gallery.items = v; })} title={(g) => g.title.es} addLabel="Agregar comparación"
          make={() => ({ title: emptyL(), before: "", after: "" })}
          render={(g, set) => (
            <>
              <Bi label="Título" value={g.title} onChange={(v) => set({ ...g, title: v })} />
              <ImageField label="Foto ANTES" value={g.before} onChange={(v) => set({ ...g, before: v })} onError={onError} />
              <ImageField label="Foto DESPUÉS" value={g.after} onChange={(v) => set({ ...g, after: v })} onError={onError} />
            </>
          )} />
      </Group>
    </>
  );
}

function ReviewsForm({ d, u }: { d: SiteContent; u: U }) {
  type R = SiteContent["reviews"][number];
  return (
    <Group title="Reseñas" hint="⚠️ Copia reseñas reales de Google, textuales. No inventes ni modifiques reseñas (regla FTC).">
      <ListEditor<R> items={d.reviews} onChange={(v) => u((x) => { x.reviews = v; })} title={(r) => r.n} addLabel="Agregar reseña" empty="Sin reseñas: la sección se muestra vacía."
        make={() => ({ n: "", v: "", t: "" })}
        render={(r, set) => (
          <>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Nombre"><input className={inp} placeholder="Carlos M." value={r.n} onChange={(e) => set({ ...r, n: e.target.value })} /></Field>
              <Field label="Vehículo"><input className={inp} placeholder="Ford F-150" value={r.v} onChange={(e) => set({ ...r, v: e.target.value })} /></Field>
            </div>
            <Field label="Reseña (texto exacto)"><textarea rows={4} className={area} value={r.t} onChange={(e) => set({ ...r, t: e.target.value })} /></Field>
          </>
        )} />
    </Group>
  );
}

function FaqsForm({ d, u }: { d: SiteContent; u: U }) {
  type Q = SiteContent["faqs"][number];
  return (
    <Group title="Preguntas" hint="También aparecen en Google como resultados enriquecidos.">
      <ListEditor<Q> items={d.faqs} onChange={(v) => u((x) => { x.faqs = v; })} title={(f) => f.q.es} addLabel="Agregar pregunta"
        make={() => ({ q: emptyL(), a: emptyL() })}
        render={(f, set) => (<><Bi label="Pregunta" value={f.q} onChange={(v) => set({ ...f, q: v })} /><Bi label="Respuesta" multiline value={f.a} onChange={(v) => set({ ...f, a: v })} /></>)} />
    </Group>
  );
}

function SeoForm({ d, u }: { d: SiteContent; u: U }) {
  return (
    <>
      <Group title="Cómo te ve Google" hint="Título ideal: 50–60 caracteres. Descripción: 140–160.">
        <Bi label="Título de la página" max={65} value={d.seo.title} onChange={(v) => u((x) => { x.seo.title = v; })} />
        <Bi label="Descripción" multiline max={170} value={d.seo.description} onChange={(v) => u((x) => { x.seo.description = v; })} />
      </Group>
      <Group title="Al compartir el link (WhatsApp, Facebook)" hint="Siempre en español. Se actualiza en la próxima publicación del sitio.">
        <Field label="Título"><input className={inp} maxLength={90} value={d.seo.share.title} onChange={(e) => u((x) => { x.seo.share.title = e.target.value; })} /></Field>
        <Field label="Descripción"><textarea rows={3} maxLength={200} className={area} value={d.seo.share.description} onChange={(e) => u((x) => { x.seo.share.description = e.target.value; })} /></Field>
        <div className="overflow-hidden rounded-lg bg-[#1f2c34] font-sans">
          <img src="/og-es.jpg" alt="" className="aspect-[1200/630] w-full object-cover" />
          <div className="p-3">
            <p className="line-clamp-2 text-sm font-semibold text-[#e9edef]">{d.seo.share.title}</p>
            <p className="mt-0.5 line-clamp-2 text-xs text-[#8696a0]">{d.seo.share.description}</p>
            <p className="mt-1 text-xs text-[#8696a0]">premiumdetailwork.com</p>
          </div>
        </div>
      </Group>
      <Group title="Vista previa en Google (ES)">
        <div className="rounded-lg bg-white p-4 font-sans">
          <p className="text-xs text-[#202124]">premiumdetailing.com</p>
          <p className="mt-0.5 line-clamp-1 text-lg text-[#1a0dab]">{d.seo.title.es}</p>
          <p className="mt-0.5 line-clamp-2 text-sm text-[#4d5156]">{d.seo.description.es}</p>
        </div>
        <p className="flex items-center gap-1.5 text-xs text-chrome-500"><Users size={14} />Para posicionar mejor, ver SEO-ESTRATEGIA.md.</p>
      </Group>
    </>
  );
}


function CommercialForm({ d, u }: { d: SiteContent; u: U }) {
  type P = SiteContent["commercial"][number];
  return <Group title="Planes de camiones y trailers" hint="Las reservas se coordinan por WhatsApp; no se asignan duraciones automáticas.">
    <ListEditor<P> items={d.commercial} onChange={(v) => u((x) => { x.commercial = v; })} title={(p) => `${p.name.es} · $${p.price}`} addLabel="Agregar servicio"
      make={() => ({ id: `commercial-${Date.now()}`, category: "truck", name: emptyL(), price: 0, includes: [] })}
      render={(p, set) => <>
        <Bi label="Nombre del servicio" value={p.name} onChange={(v) => set({ ...p, name: v })} />
        <Field label="Categoría"><select className={inp} value={p.category} onChange={(e) => set({ ...p, category: e.target.value as P["category"] })}><option value="truck">Camión comercial</option><option value="trailer">Trailer</option></select></Field>
        <Num label="Precio (USD)" value={p.price} prefix="$" onChange={(v) => set({ ...p, price: Math.max(0, v ?? 0) })} />
        <div className="space-y-3">{p.includes.map((item, i) => <div key={i} className="flex items-start gap-2"><div className="min-w-0 flex-1"><Bi label={`Incluye ${i + 1}`} value={item} onChange={(v) => set({ ...p, includes: p.includes.map((x, j) => j === i ? v : x) })} /></div><button type="button" aria-label="Quitar inclusión" className="mt-7 p-2 text-chrome-300" onClick={() => set({ ...p, includes: p.includes.filter((_, j) => j !== i) })}><Trash2 size={18} /></button></div>)}</div>
        <button type="button" className="text-sm font-semibold text-sky-300" onClick={() => set({ ...p, includes: [...p.includes, emptyL()] })}>+ Agregar inclusión</button>
      </>} />
  </Group>;
}
