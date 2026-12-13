import { PLANS, money } from "../data/services";
import { useRef, useState } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { CalendarCheck, Car, CheckCircle2, ClipboardCheck, Loader2, MapPin, Plus, ShieldCheck, Sparkles, Star, XCircle } from "lucide-react";
import { BookButton, CallButton, Reveal, SectionHead } from "../components/ui";
import { BUSINESS, waHref } from "../config/business";
import { useCoverage } from "../lib/coverage";
import { useApp } from "../lib/store";
import { FAQS, REVIEWS } from "../data/content";
import { L, useLang } from "../i18n";

const STEPS = [
  { icon: CalendarCheck, t: L("Reservas", "Book"), d: L("Eliges servicio, día y hora en menos de 2 minutos.", "Pick your service, day and time in under 2 minutes.") },
  { icon: MapPin, t: L("Llegamos a ti", "We come to you"), d: L("Nuestra van llega a tu casa u oficina, totalmente equipada.", "Our fully equipped van arrives at your home or office.") },
  { icon: Sparkles, t: L("Detail", "Detail"), d: L("Trabajamos con productos profesionales y técnica de agencia.", "Pro-grade products and dealership-level technique.") },
  { icon: ClipboardCheck, t: L("Inspección", "Inspection"), d: L("Revisamos el resultado contigo antes de irnos.", "We walk through the result with you before we leave.") },
];

export function Process() {
  const { tr } = useLang();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 80%", "end 60%"] });
  const h = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);
  return (
    <section className="section">
      <div className="container-p">
        <SectionHead eyebrow={tr("Cómo funciona", "How it works")}
          title={<>{tr("Tú sigues con tu día.", "You go on with your day.")}<br /><span className="text-sky-400">{tr("Nosotros, con tu auto.", "We take care of your car.")}</span></>} />
        <div ref={ref} className="relative grid gap-8 pl-10 lg:grid-cols-4 lg:gap-6 lg:pl-0">
          <div className="absolute bottom-2 left-[15px] top-2 w-px bg-chrome-300/15 lg:hidden"><motion.div style={{ height: h }} className="w-full bg-sky-400" /></div>
          {STEPS.map((s, i) => (
            <Reveal key={s.t.en} delay={i * 0.1} className="relative">
              <span className="absolute -left-10 top-0 grid h-8 w-8 place-items-center rounded-full border border-sky-400 bg-navy-950 font-display text-sm font-bold text-sky-300 lg:static lg:mb-4">{i + 1}</span>
              <s.icon className="mb-3 text-sky-400" size={28} />
              <h3 className="font-display text-2xl font-bold uppercase">{tr(s.t)}</h3>
              <p className="mt-1 text-chrome-300">{tr(s.d)}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}



export function Reviews() {
  const { tr } = useLang();
  const list = [...REVIEWS, ...REVIEWS];
  return (
    <section id="resenas" className="section overflow-hidden">
      <div className="container-p">
        <SectionHead eyebrow={tr("Reseñas", "Reviews")} title={<>{tr("Clientes que ya", "Customers who already")} <span className="text-sky-400">{tr("brillan", "shine")}</span></>}
          sub={<span className="flex items-center gap-2"><span className="flex">{Array.from({ length: 5 }).map((_, i) => <Star key={i} size={18} className="fill-sky-400 text-sky-400" />)}</span>{BUSINESS.rating.toFixed(1)} {tr("en Google", "on Google")}</span>} />
      </div>
      <div className="relative [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
        <div className="marquee flex w-max gap-4 px-4">
          {list.map((r, i) => (
            <figure key={i} className="card w-[300px] shrink-0 p-6 sm:w-[360px]" aria-hidden={i >= REVIEWS.length}>
              <div className="flex">{Array.from({ length: 5 }).map((_, k) => <Star key={k} size={16} className="fill-sky-400 text-sky-400" />)}</div>
              <blockquote className="mt-3 text-[15px] text-chrome-100">“{r.t}”</blockquote>
              <figcaption className="mt-4 flex items-center gap-3 text-sm">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-navy-700 font-semibold">{r.n[0]}</span>
                <span><b>{r.n}</b><br /><span className="text-chrome-500">{r.v}</span></span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
      <div className="container-p mt-8 text-center">
        <a href={BUSINESS.googleReviewsUrl} target="_blank" rel="noreferrer" className="text-sm font-semibold text-sky-300 hover:text-sky-400">{tr("Ver todas las reseñas en Google →", "See all reviews on Google →")}</a>
      </div>
    </section>
  );
}

export function Guarantee() {
  const { tr } = useLang();
  return (
    <section className="section pt-0">
      <div className="container-p">
        <Reveal className="card flex flex-col items-center gap-6 p-8 text-center sm:flex-row sm:text-left lg:p-12">
          <div className="relative grid h-24 w-24 shrink-0 place-items-center">
            <svg viewBox="0 0 100 100" className="absolute inset-0 text-sky-400"><path d="M50 3l41 23.5v47L50 97 9 73.5v-47z" fill="none" stroke="currentColor" strokeWidth="2.5" /></svg>
            <ShieldCheck size={38} className="text-sky-300" />
          </div>
          <div>
            <h3 className="h-display text-3xl lg:text-4xl">{tr("Garantía Premium", "Premium guarantee")}</h3>
            <p className="mt-2 max-w-2xl text-chrome-300">
              {tr("Si algo no te deja 100% satisfecho, regresamos en 48 horas y lo corregimos sin costo. Así de seguros estamos de nuestro trabajo.",
                "If anything isn't 100% right, we come back within 48 hours and fix it free of charge. That's how confident we are in our work.")}
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function ServiceArea({ initialZip = "" }: { initialZip?: string } = {}) {
  const { settings } = useApp();
  const { tr, lang } = useLang();
  const [zip, setZip] = useState(initialZip);
  const cov = useCoverage(zip, settings);
  const place = cov.status === "inside" || cov.status === "outside" ? cov.place : null;
  const mapQuery = place ? `${place.zip} ${place.city}, ${place.state}, USA` : BUSINESS.mapQuery;
  const radius = settings.serviceRadiusMiles;

  const msg = (() => {
    switch (cov.status) {
      case "checking": return <span className="flex items-center gap-2 text-chrome-300"><Loader2 size={16} className="animate-spin" />{tr("Revisando tu zona…", "Checking your area…")}</span>;
      case "invalid": return <span className="text-warning">{tr("Ese código postal no existe. Revísalo, por favor.", "That ZIP code doesn't exist. Please double-check it.")}</span>;
      case "error": return <span className="text-warning">{tr("No pudimos verificar tu zona ahora. Escríbenos y te confirmamos.", "We couldn't verify your area right now. Message us and we'll confirm.")}</span>;
      case "inside": return (
        <span className="flex items-start gap-2 text-success"><CheckCircle2 size={18} className="mt-0.5 shrink-0" />
          <span>{tr("¡Sí llegamos a", "Yes, we come to")} <b>{cov.place.city}, {cov.place.state}</b>! <span className="text-chrome-300">({cov.miles} mi {tr("de Houston", "from Houston")})</span></span>
        </span>);
      case "outside": return (
        <span className="flex items-start gap-2 text-warning"><XCircle size={18} className="mt-0.5 shrink-0" />
          <span><b>{cov.place.city}, {cov.place.state}</b> {tr("está fuera de nuestra zona", "is outside our service area")} ({cov.miles} mi). {tr("Si eres flota o quieres una cotización especial,", "For fleets or a special quote,")} <a className="underline" href={waHref(tr(`Hola, estoy en ${cov.place.city} ${cov.place.zip}. ¿Pueden llegar?`, `Hi, I'm in ${cov.place.city} ${cov.place.zip}. Can you come out?`))} target="_blank" rel="noreferrer">{tr("escríbenos", "message us")}</a>.</span>
        </span>);
      default: return null;
    }
  })();

  return (
    <section className="section pt-0">
      <div className="container-p grid gap-8 lg:grid-cols-2 lg:items-center">
        <div>
          <SectionHead eyebrow={tr("Zona de servicio", "Service area")} title={<>{tr("Vamos", "We come")} <span className="text-sky-400">{tr("a donde estés", "to you")}</span></>}
            sub={settings.zips.length
              ? tr(`Servicio 100% a domicilio en ${BUSINESS.city} y alrededores. Solo necesitamos espacio para estacionar la van junto a tu vehículo.`, `100% mobile service in ${BUSINESS.city} and surrounding areas. All we need is room to park the van next to your vehicle.`)
              : tr(`Servicio 100% a domicilio hasta ${radius} millas de ${BUSINESS.city}. Solo necesitamos espacio para estacionar la van junto a tu vehículo.`, `100% mobile service within ${radius} miles of ${BUSINESS.city}. All we need is room to park the van next to your vehicle.`)} />
          <Reveal>
            <label className="text-sm font-medium text-chrome-300" htmlFor="zip">{tr("¿Llegamos a tu zona?", "Do we cover your area?")}</label>
            <div className="relative mt-2">
              <MapPin size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-chrome-500" />
              <input id="zip" inputMode="numeric" autoComplete="postal-code" maxLength={5} placeholder={tr("Escribe tu código postal", "Enter your ZIP code")} value={zip}
                onChange={(e) => setZip(e.target.value.replace(/\D/g, ""))}
                className={`h-12 w-full rounded-lg border bg-navy-900 pl-11 pr-4 text-chrome-100 placeholder:text-chrome-500 focus:outline-none ${cov.status === "inside" ? "border-success/60" : cov.status === "outside" || cov.status === "invalid" ? "border-warning/60" : "border-chrome-300/20 focus:border-sky-400"}`} />
            </div>
            <div className="mt-3 min-h-6 text-sm font-medium" aria-live="polite">{msg}</div>
            {cov.status === "inside" && <BookButton className="mt-4">{tr("Reservar mi horario", "Book my time")}</BookButton>}
          </Reveal>
        </div>
        <Reveal className="relative aspect-square overflow-hidden rounded-3xl border border-chrome-300/10 bg-navy-900 sm:aspect-[4/3]">
          <iframe
            key={mapQuery + lang}
            title={`${tr("Mapa de la zona de servicio", "Service area map")}: ${mapQuery}`}
            src={`https://www.google.com/maps?q=${encodeURIComponent(mapQuery)}&z=${place ? 12 : 9}&hl=${lang}&output=embed`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="map-dark absolute inset-0 h-full w-full border-0"
          />
          <div className="pointer-events-none absolute inset-0 rounded-3xl ring-1 ring-inset ring-sky-400/20" />
          <div className="pointer-events-none absolute bottom-4 left-4 right-4 flex items-center gap-2 rounded-lg bg-navy-950/85 px-3 py-2 backdrop-blur sm:right-auto">
            <Car size={16} className={cov.status === "outside" ? "text-warning" : "text-sky-400"} />
            <span className="truncate font-display text-sm font-bold uppercase tracking-wide">
              {place ? `${place.city}, ${place.state} · ${place.zip}` : `${BUSINESS.city} · ${settings.zips.length ? tr("servicio a domicilio", "mobile service") : `${radius} mi`}`}
            </span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}



export function FAQ() {
  const { tr } = useLang();
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" className="section">
      <div className="container-p grid gap-10 lg:grid-cols-[.8fr_1.2fr]">
        <SectionHead eyebrow={tr("Preguntas frecuentes", "FAQ")} title={tr("Resolvemos tus dudas", "Your questions, answered")}
          sub={<>{tr("¿Algo más? Llámanos al", "Anything else? Call us at")} <a className="text-sky-300" href={`tel:${BUSINESS.phoneE164}`}>{BUSINESS.phoneDisplay}</a></>} />
        <div className="divide-y divide-chrome-300/10 border-y border-chrome-300/10">
          {FAQS.map(({ q, a }, i) => (
            <div key={q.en}>
              <button className="flex w-full items-center justify-between gap-4 py-5 text-left text-[17px] font-semibold" onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i}>
                {tr(q)}<Plus size={20} className={`shrink-0 text-sky-400 transition-transform duration-300 ${open === i ? "rotate-45" : ""}`} />
              </button>
              <div className={`grid transition-all duration-500 ${open === i ? "grid-rows-[1fr] pb-5 opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
                <p className="overflow-hidden text-chrome-300">{tr(a)}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQS.map(({ q, a }) => ({ "@type": "Question", name: tr(q), acceptedAnswer: { "@type": "Answer", text: tr(a) } })) }) }} />
    </section>
  );
}

export function FinalCTA() {
  const { tr } = useLang();
  return (
    <section className="section">
      <div className="container-p">
        <div className="noise relative overflow-hidden rounded-3xl bg-gradient-to-br from-sky-600 via-electric to-navy-800 p-8 text-center sm:p-14">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,.25),transparent_45%)]" />
          <h2 className="h-display relative mt-4 text-[44px] text-white sm:text-[64px] lg:text-[80px]">{tr("Reserva tu detailing", "Book your detailing")}<br /><span className="text-sky-200">{tr("Desde", "Starting at")} {money(Math.min(...PLANS.flatMap((p) => Object.values(p.prices))))}</span></h2>
          <p className="relative mx-auto mt-4 max-w-lg text-white/85">{tr("Elige tu horario en línea o llámanos. Llegamos a ti con todo lo necesario.", "Pick a time online or give us a call. We show up with everything needed.")}</p>
          <div className="relative mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <BookButton size="lg" className="!bg-white !text-navy-950">{tr("Reservar ahora", "Book now")}</BookButton>
            <CallButton className="!border-white/50 !text-white" />
          </div>
        </div>
      </div>
    </section>
  );
}
