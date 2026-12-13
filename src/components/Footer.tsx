import { Link } from "react-router-dom";
import { Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "./ui";
import { BUSINESS, telHref } from "../config/business";
import { homePath, useLang } from "../i18n";
import { cityLinks } from "../seo/pages";

function Instagram({ size = 18 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" /></svg>;
}
function Facebook({ size = 18 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M14 22v-9h3l.5-3H14V8.1c0-.9.3-1.6 1.6-1.6H18V3.2c-.6-.1-1.7-.2-2.7-.2C12.5 3 11 4.7 11 7.7V10H8v3h3v9Z" /></svg>;
}

export function Footer() {
  const { tr, lang } = useLang();
  const h = homePath(lang) === "/" ? "/" : "/es";
  return (
    <footer className="border-t border-chrome-300/10 bg-navy-900 pb-28 pt-14 sm:pb-12">
      <div className="container-p grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo size={56} />
          <p className="mt-4 font-display text-lg uppercase tracking-widest text-sky-300">{BUSINESS.tagline}</p>
          <ul className="mt-5 space-y-2 text-sm text-chrome-300">
            <li><a href={telHref} className="flex items-center gap-2 hover:text-sky-300"><Phone size={16} />{BUSINESS.phoneDisplay}</a></li>
            <li><a href={`mailto:${BUSINESS.email}`} className="flex items-center gap-2 hover:text-sky-300"><Mail size={16} />{BUSINESS.email}</a></li>
            <li className="flex items-center gap-2"><MapPin size={16} />{tr("Servicio a domicilio", "Mobile service")} · {BUSINESS.city}</li>
          </ul>
          <div className="mt-5 flex flex-wrap gap-2" aria-label={tr("Redes sociales", "Social media")}>
            {BUSINESS.instagram && !BUSINESS.instagram.includes("TODO") && <a href={BUSINESS.instagram} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-chrome-300/20 px-3 text-sm text-sky-300 hover:bg-sky-400/10"><Instagram size={18} aria-hidden />Instagram</a>}
            {BUSINESS.tiktok && <a href={BUSINESS.tiktok} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-chrome-300/20 px-3 text-sm text-sky-300 hover:bg-sky-400/10"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M16.7 1h-3.5v15a3.1 3.1 0 1 1-2.7-3.1V9.3a6.7 6.7 0 1 0 6.2 6.7V8.5a8.4 8.4 0 0 0 5 1.6V6.5A5 5 0 0 1 16.7 1Z" /></svg>TikTok</a>}
            {BUSINESS.facebook && !BUSINESS.facebook.includes("TODO") && <a href={BUSINESS.facebook} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-chrome-300/20 px-3 text-sm text-sky-300 hover:bg-sky-400/10"><Facebook size={18} aria-hidden />Facebook</a>}
          </div>
        </div>
        <div>
          <p className="eyebrow">{tr("Servicios", "Services")}</p>
          <ul className="mt-4 space-y-2 text-sm text-chrome-300">
            {[[tr("Precios", "Pricing"), `${h}#precios`], [tr("Membresía", "Membership"), `${h}#membresia`], [tr("Flotas", "Fleets"), `${h}#flotas`], [tr("Reseñas", "Reviews"), `${h}#resenas`], [tr("Preguntas", "FAQ"), `${h}#faq`]].map(([l, h]) => <li key={h}><a href={h} className="hover:text-sky-300">{l}</a></li>)}
          </ul>
        </div>
        <div>
          <p className="eyebrow">{tr("Áreas de servicio", "Service areas")}</p>
          <ul className="mt-4 space-y-2 text-sm text-chrome-300">
            {cityLinks(lang).map((p) => <li key={p.path}><Link to={p.path} className="hover:text-sky-300">{tr("Detailing móvil", "Mobile detailing")} {p.city!.name}</Link></li>)}
          </ul>
        </div>
        <div>
          <p className="eyebrow">Legal</p>
          <ul className="mt-4 space-y-2 text-sm text-chrome-300">
            {[[tr("Privacidad", "Privacy"), "privacidad"], [tr("Términos", "Terms"), "terminos"], [tr("Cancelación", "Cancellation"), "cancelacion"], ["Cookies", "cookies"], ["SMS", "sms"]].map(([l, s]) => <li key={s}><Link to={`/legal/${s}`} className="hover:text-sky-300">{l}</Link></li>)}
          </ul>
        </div>
      </div>
      <div className="container-p mt-12 flex flex-col justify-between gap-2 border-t border-chrome-300/10 pt-6 text-xs text-chrome-500 sm:flex-row">
        <span>© {new Date().getFullYear()} {BUSINESS.name}. {tr("Todos los derechos reservados.", "All rights reserved.")}</span>
      </div>
    </footer>
  );
}
