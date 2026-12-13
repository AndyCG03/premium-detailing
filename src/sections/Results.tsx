import { useRef, useState } from "react";
import { ChevronsLeftRight } from "lucide-react";
import { CountUp, Reveal, SectionHead } from "../components/ui";
import { BUSINESS } from "../config/business";
import { GALLERY } from "../data/content";
import { L, useLang } from "../i18n";


export function BeforeAfter({ before, after, title: t }: { before: string; after: string; title: L }) {
  const { tr } = useLang();
  const title = tr(t);
  const [pos, setPos] = useState(50);
  const ref = useRef<HTMLDivElement>(null);
  const move = (clientX: number) => {
    const r = ref.current!.getBoundingClientRect();
    setPos(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)));
  };
  return (
    <figure className="card overflow-hidden">
      <div
        ref={ref}
        className="relative aspect-[4/3] cursor-ew-resize touch-pan-y select-none"
        onPointerDown={(e) => { (e.target as HTMLElement).setPointerCapture(e.pointerId); move(e.clientX); }}
        onPointerMove={(e) => e.buttons && move(e.clientX)}
      >
        <img src={after} alt={`${title} — ${tr("después", "after")}`} className="absolute inset-0 h-full w-full object-cover" draggable={false} loading="lazy" />
        <div className="absolute inset-0 overflow-hidden" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
          <img src={before} alt={`${title} — ${tr("antes", "before")}`} className="absolute inset-0 h-full w-full object-cover" draggable={false} loading="lazy" />
        </div>
        <span className="absolute left-3 top-3 rounded bg-navy-800/90 px-2 py-1 font-display text-xs font-bold tracking-widest text-chrome-300">{tr("ANTES", "BEFORE")}</span>
        <span className="absolute right-3 top-3 rounded bg-sky-400 px-2 py-1 font-display text-xs font-bold tracking-widest text-navy-950">{tr("DESPUÉS", "AFTER")}</span>
        <div className="absolute inset-y-0 w-0.5 bg-white shadow-[0_0_16px_#38BDF8]" style={{ left: `${pos}%` }}>
          <div className="absolute left-1/2 top-1/2 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-navy-950 shadow-lg">
            <ChevronsLeftRight size={20} />
          </div>
        </div>
        <input type="range" min={0} max={100} value={pos} onChange={(e) => setPos(+e.target.value)} aria-label={`${tr("Comparar", "Compare")} ${title}`} className="sr-only" />
      </div>
      <figcaption className="flex items-center justify-between px-4 py-3 text-sm">
        <span className="font-semibold">{title}</span>
        {GALLERY.isMock && <span className="text-xs text-chrome-500">{tr("Imagen de referencia", "Sample image")}</span>}
      </figcaption>
    </figure>
  );
}

export function Results() {
  const { tr } = useLang();
  return (
    <section id="resultados" className="section">
      <div className="container-p">
        <SectionHead eyebrow={tr("Resultados reales", "Real results")} title={<>{tr("Desliza y mira", "Slide to see")} <span className="text-sky-400">{tr("la diferencia", "the difference")}</span></>} sub={tr("Cada vehículo se inspecciona contigo antes de irnos.", "We inspect every vehicle with you before we leave.")} />
        <div className="grid gap-5 sm:grid-cols-2">
          {GALLERY.items.map((p, i) => <Reveal key={i} delay={i * 0.06}><BeforeAfter {...p} /></Reveal>)}
        </div>
      </div>
    </section>
  );
}

export function TrustBar() {
  const { tr } = useLang();
  const items = [
    { n: <CountUp to={BUSINESS.rating} suffix=".0" />, l: tr("Rating en Google", "Google rating") },
    { n: BUSINESS.stats.vehicles, l: tr("Vehículos atendidos", "Vehicles detailed") },
    { n: BUSINESS.stats.satisfaction, l: tr("Satisfacción garantizada", "Satisfaction guaranteed") },
  ];
  return (
    <section className="container-p mt-10">
      <div className="grid grid-cols-2 divide-chrome-300/10 rounded-2xl border border-chrome-300/10 bg-navy-900/60 md:grid-cols-3 md:divide-x">
        {items.map((it, i) => (
          <Reveal key={i} delay={i * 0.08} className="p-5 text-center lg:p-7">
            <p className="font-display text-4xl font-bold text-chrome-100 lg:text-5xl">{it.n}</p>
            <p className="mt-1 text-xs uppercase tracking-widest text-chrome-500">{it.l}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
