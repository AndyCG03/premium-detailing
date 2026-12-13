import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { MapPin, ShieldCheck, Star, Flame } from "lucide-react";
import { BookButton, Button } from "../components/ui";
import { BUSINESS } from "../config/business";
import { PROMO } from "../data/services";
import { HERO } from "../data/content";
import { useLang } from "../i18n";
import { useBootReady } from "../lib/boot";

const EASE = [0.16, 1, 0.3, 1] as const;

/** h1: texto SEO (palabra clave) que se muestra como etiqueta pequeña sobre el titular. subtitle: reemplaza el subtítulo (páginas de ciudad). */
export function Hero({ h1, subtitle }: { h1?: string; subtitle?: string } = {}) {
  const { tr, lang } = useLang();
  const go = useBootReady();
  const words = HERO.lines[lang];

  return (
    <section className="relative overflow-hidden pt-20 pb-14 sm:pt-24 lg:min-h-[100svh] lg:pt-32">
      {/* fondo */}
      <div className="hex-grid absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_at_center,#000_30%,transparent_75%)]" />
      <div className="absolute -top-40 left-1/2 h-[720px] w-[720px] -translate-x-1/2 rounded-full bg-electric/20 blur-[120px]" />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-navy-950" />

      <div className="container-p relative grid items-center gap-6 lg:gap-10 lg:grid-cols-[1.1fr_.9fr]">
        <div className="order-2 lg:order-1">
          <motion.h1 className="eyebrow flex items-center gap-2" initial={{ opacity: 0 }} animate={go ? { opacity: 1 } : undefined} transition={{ delay: 0.2 }}>
            <MapPin size={14} className="shrink-0" /> {h1 ?? `${tr("Detailing móvil", "Mobile detailing")} · ${BUSINESS.city}`}
          </motion.h1>
          <p role="presentation" className="h-display mt-3 text-[clamp(1.65rem,6.8vw,2.5rem)] sm:text-[44px] lg:text-[54px] xl:text-[60px]">
            {words.map((w, i) => (
              <span key={lang + w} className="block overflow-hidden pb-1">
                <motion.span className={`block ${i === 2 ? "text-sky-400" : "metal-text"}`}
                  initial={{ y: "105%" }} animate={go ? { y: 0 } : undefined} transition={{ duration: 0.9, ease: EASE, delay: 0.25 + i * 0.12 }}>{w}</motion.span>
              </span>
            ))}
          </p>
          <motion.p className="mt-5 max-w-xl text-[17px] text-chrome-300 lg:text-xl" initial={{ opacity: 0, y: 12 }} animate={go ? { opacity: 1, y: 0 } : undefined} transition={{ delay: 0.7, duration: 0.7 }}>
            {subtitle ?? tr(HERO.subtitle)}
          </motion.p>
          <motion.div className="mt-8 flex flex-col gap-3 sm:flex-row" initial={{ opacity: 0, y: 12 }} animate={go ? { opacity: 1, y: 0 } : undefined} transition={{ delay: 0.85, duration: 0.7 }}>
            <BookButton size="lg" />
            <Button variant="secondary" size="lg" href="#precios">{tr("Ver precios", "See pricing")}</Button>
          </motion.div>
          <motion.ul className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm text-chrome-300" initial={{ opacity: 0 }} animate={go ? { opacity: 1 } : undefined} transition={{ delay: 1.05 }}>
            <li className="flex items-center gap-2"><Star size={16} className="fill-sky-400 text-sky-400" /> {BUSINESS.rating.toFixed(1)} {tr("en Google", "on Google")}</li>
            <li className="flex items-center gap-2"><MapPin size={16} className="text-sky-400" /> {tr("Vamos a ti", "We come to you")}</li>
            <li className="flex items-center gap-2"><ShieldCheck size={16} className="text-sky-400" /> {tr("Satisfacción garantizada", "Satisfaction guaranteed")}</li>
          </motion.ul>
        </div>

        <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }} className="relative order-1 mx-auto w-[56%] max-w-[300px] sm:max-w-[380px] lg:order-2 lg:w-full lg:max-w-[520px]">
          <div className="absolute inset-[12%] rounded-full bg-sky-400/25 blur-[70px]" />
          <motion.div className="relative" initial={{ opacity: 0, scale: 0.97, filter: "blur(8px)" }} animate={go ? { opacity: 1, scale: 1, filter: "blur(0px)" } : undefined} transition={{ duration: 1.4, ease: EASE }}>
            <img src="/assets/logos/emblem.png" alt="Premium Auto & Trucks Detailing" width={640} height={610} fetchPriority="high" className="relative block w-full drop-shadow-[0_30px_50px_rgba(0,0,0,.55)]" />
            <div className="emblem-glint" aria-hidden />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

function useCountdown(target: string) {
  const [left, setLeft] = useState(() => new Date(target).getTime() - Date.now());
  useEffect(() => { const t = setInterval(() => setLeft(new Date(target).getTime() - Date.now()), 1000); return () => clearInterval(t); }, [target]);
  const s = Math.max(0, Math.floor(left / 1000));
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60, over: s === 0 };
}

export function PromoBanner() {
  const { tr } = useLang();
  const c = useCountdown(PROMO.endsAt);
  if (!PROMO.active || c.over) return null;
  const cell = (n: number, l: string) => (
    <span className="flex min-w-12 flex-col items-center rounded-md bg-navy-950/60 px-2 py-1">
      <span className="font-display text-xl font-bold tabular-nums">{String(n).padStart(2, "0")}</span>
      <span className="text-[10px] uppercase tracking-widest text-chrome-500">{l}</span>
    </span>
  );
  return (
    <section className="container-p">
      <div className="cut relative overflow-hidden bg-gradient-to-r from-navy-800 via-navy-700 to-navy-800 p-5 sm:p-6">
        <div className="absolute inset-y-0 left-0 w-1 bg-sky-400" />
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="eyebrow flex items-center gap-2"><Flame size={14} /> {tr("Promoción de apertura", "Grand opening offer")}</p>
            <p className="mt-1 font-display text-2xl font-bold uppercase sm:text-3xl">Full Detail {tr("desde", "from")} <span className="text-sky-400">$179</span> <span className="text-lg text-chrome-500 line-through">$199</span></p>
            <p className="text-sm text-chrome-300">{tr("Para nuevos clientes · cupos limitados por semana", "New customers · limited spots each week")}</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex gap-1.5">{cell(c.d, tr("días", "days"))}{cell(c.h, "hrs")}{cell(c.m, "min")}{cell(c.s, tr("seg", "sec"))}</div>
            <span className="hidden md:block"><BookButton planId="full">{tr("Aprovechar", "Claim offer")}</BookButton></span>
          </div>
          <span className="md:hidden"><BookButton planId="full" className="w-full">{tr("Aprovechar promo", "Claim offer")}</BookButton></span>
        </div>
      </div>
    </section>
  );
}
