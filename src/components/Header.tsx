import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, Phone, X, CalendarDays } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { BookButton, Logo } from "./ui";
import { BUSINESS, telHref, waHref } from "../config/business";
import { useApp } from "../lib/store";
import { L, LangSwitch, homePath, useLang } from "../i18n";
import { pageFor } from "../seo/pages";

const NAV: [L, string][] = [
  [L("Resultados", "Results"), "#resultados"],
  [L("Precios", "Pricing"), "#precios"],
  [L("Membresía", "Membership"), "#membresia"],
  [L("Camiones", "Trucks"), "#camiones-trailers"],
  [L("Flotas", "Fleets"), "#flotas"],
  [L("Reseñas", "Reviews"), "#resenas"],
  [L("Preguntas", "FAQ"), "#faq"],
];

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const { tr, lang } = useLang();
  const onPage = !!pageFor(pathname); // las anclas (#precios…) existen en inicio y páginas de ciudad
  const href = (h: string) => (onPage ? h : `${homePath(lang)}${h}`);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${scrolled ? "bg-navy-950/85 backdrop-blur-xl border-b border-chrome-300/10 shadow-[0_8px_30px_-12px_rgba(0,0,0,.6)]" : "border-b border-transparent"}`}
      >
        <div className="container-p flex h-16 items-center justify-between gap-4 lg:h-20">
          <Link to={homePath(lang)} aria-label={tr("Inicio", "Home")}><Logo size={42} /></Link>
          <nav className="hidden items-center gap-5 2xl:gap-4 xl:flex">
            {NAV.map(([l, h]) => (
              <a key={h} href={href(h)} className="text-sm font-medium text-chrome-300 transition-colors hover:text-sky-300">{tr(l)}</a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <a href={telHref} aria-label={`${tr("Llamar", "Call")} ${BUSINESS.phoneDisplay}`} title={BUSINESS.phoneDisplay} className="hidden h-10 min-w-10 items-center justify-center gap-2 text-sm font-semibold text-chrome-100 hover:text-sky-300 sm:flex 2xl:px-3"><Phone size={16} /> <span className="hidden whitespace-nowrap 2xl:inline">{BUSINESS.phoneDisplay}</span></a>
            <LangSwitch />
            <span className="hidden sm:block"><BookButton size="sm">{tr("Reservar", "Book now")}</BookButton></span>
            <button className="grid h-10 w-10 place-items-center rounded-lg border border-chrome-300/20 bg-navy-900/70 xl:hidden" onClick={() => setOpen(true)} aria-label={tr("Abrir menú", "Open menu")}><Menu size={18} /></button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-50 bg-navy-950/98 backdrop-blur-xl xl:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="container-p flex h-16 items-center justify-between">
              <Logo size={42} />
              <div className="flex items-center gap-2">
                <LangSwitch />
                <button className="grid h-10 w-10 place-items-center rounded-lg border border-chrome-300/20 bg-navy-900/70" onClick={() => setOpen(false)} aria-label={tr("Cerrar menú", "Close menu")}><X size={18} /></button>
              </div>
            </div>
            <nav className="container-p mt-6 flex flex-col">
              {NAV.map(([l, h], i) => (
                <motion.a key={h} href={href(h)} onClick={() => setOpen(false)}
                  initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 * i + 0.1 }}
                  className="h-display border-b border-chrome-300/10 py-4 text-4xl">{tr(l)}</motion.a>
              ))}
            </nav>
            <div className="container-p mt-8 grid gap-3">
              <BookButton size="lg" className="w-full">{tr("Reservar ahora", "Book now")}</BookButton>
              <a href={telHref} className="flex h-12 items-center justify-center gap-2 rounded-lg border border-chrome-300/20 font-semibold"><Phone size={18} />{BUSINESS.phoneDisplay}</a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/** Barra fija inferior en mobile: Llamar · WhatsApp · Reservar */
export function MobileBar() {
  const { openBooking } = useApp();
  const { tr } = useLang();
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-chrome-300/10 bg-navy-950/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl sm:hidden">
      <div className="grid grid-cols-[1fr_1fr_1.6fr] gap-2 p-2">
        <a href={telHref} className="flex h-12 flex-col items-center justify-center rounded-lg border border-chrome-300/15 text-[11px] font-semibold"><Phone size={18} />{tr("Llamar", "Call")}</a>
        <a href={waHref(tr(BUSINESS.whatsappText))} target="_blank" rel="noreferrer" className="flex h-12 flex-col items-center justify-center rounded-lg border border-chrome-300/15 text-[11px] font-semibold"><WhatsAppIcon className="h-[18px] w-[18px] text-sky-300" />WhatsApp</a>
        <button onClick={() => openBooking()} className="cut shine flex h-12 items-center justify-center gap-2 bg-sky-400 font-semibold text-navy-950"><CalendarDays size={18} />{tr("Reservar", "Book")}</button>
      </div>
    </div>
  );
}

export function WhatsAppFab() {
  const { tr } = useLang();
  return (
    <a href={waHref(tr(BUSINESS.whatsappText))} target="_blank" rel="noreferrer" aria-label={tr("Escríbenos por WhatsApp", "Message us on WhatsApp")}
      className="group fixed bottom-6 right-6 z-40 hidden h-14 items-center gap-0 overflow-hidden rounded-full bg-sky-400 pl-4 pr-4 text-navy-950 shadow-[0_12px_32px_-10px_rgba(56,189,248,.7)] ring-1 ring-white/20 transition-all duration-300 hover:gap-2.5 hover:bg-sky-300 hover:pr-5 sm:flex">
      <WhatsAppIcon className="h-6 w-6 shrink-0" />
      <span className="max-w-0 overflow-hidden whitespace-nowrap text-sm font-semibold transition-all duration-300 group-hover:max-w-40">{tr("Escríbenos", "Message us")}</span>
    </a>
  );
}

/** Logo oficial de WhatsApp (glifo), toma el color de `currentColor`. */
export function WhatsAppIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden fill="currentColor">
      <path d="M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.66.15-.2.3-.76.96-.93 1.16-.17.2-.34.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.79-1.47-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.44-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.66-1.6-.91-2.19-.24-.58-.48-.5-.66-.5h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.08.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.75-.72 2-1.41.25-.69.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35M12.05 21.5h-.01a9.4 9.4 0 0 1-4.8-1.31l-.34-.2-3.57.94.95-3.48-.22-.36a9.4 9.4 0 0 1-1.44-5.02c0-5.2 4.24-9.43 9.44-9.43 2.52 0 4.89.98 6.67 2.77a9.37 9.37 0 0 1 2.76 6.67c0 5.2-4.23 9.43-9.44 9.43m8.03-17.46A11.27 11.27 0 0 0 12.05.72C5.79.72.7 5.8.7 12.06c0 2 .52 3.95 1.52 5.67L.6 23.28l5.68-1.49a11.3 11.3 0 0 0 5.77 1.47h.01c6.25 0 11.34-5.08 11.34-11.34 0-3.03-1.18-5.88-3.32-8.02" />
    </svg>
  );
}
