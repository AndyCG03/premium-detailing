import { animate, motion, useInView, useMotionValue, useTransform } from "motion/react";
import { useEffect, useRef, type ReactNode } from "react";
import { Phone } from "lucide-react";
import { VEHICLES, type VehicleType } from "../data/services";
import { BUSINESS, telHref } from "../config/business";
import { useApp } from "../lib/store";
import { useLang } from "../i18n";

const EASE = [0.16, 1, 0.3, 1] as const;

export function Sparkle({ className = "", size = 16 }: { className?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden>
      <path d="M12 0c.6 6.5 5.5 11.4 12 12-6.5.6-11.4 5.5-12 12-.6-6.5-5.5-11.4-12-12C6.5 11.4 11.4 6.5 12 0z" fill="currentColor" />
    </svg>
  );
}

export function Logo({ size = 44, withText = true }: { size?: number; withText?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <img src="/assets/logos/emblem-192.png" alt="Premium Auto & Trucks Detailing" width={size} height={size} className="shrink-0 object-contain drop-shadow-[0_4px_12px_rgba(30,123,255,.35)]" style={{ width: size, height: size }} />
      {withText && (
        <span className="leading-none">
          <span className="block font-display text-[22px] font-extrabold uppercase tracking-wide metal-text">Premium</span>
          <span className="block whitespace-nowrap font-display text-[10px] font-semibold uppercase tracking-[0.14em] text-chrome-300">Auto & Trucks Detailing</span>
        </span>
      )}
    </span>
  );
}

type BtnProps = { children: ReactNode; variant?: "primary" | "secondary" | "ghost"; size?: "sm" | "md" | "lg"; className?: string; onClick?: () => void; href?: string; type?: "button" | "submit"; disabled?: boolean };

export function Button({ children, variant = "primary", size = "md", className = "", onClick, href, type = "button", disabled }: BtnProps) {
  const base = "inline-flex items-center justify-center gap-2 font-semibold transition-all duration-200 active:scale-[.98] disabled:opacity-40 disabled:pointer-events-none select-none";
  const sizes = { sm: "h-10 px-4 text-sm", md: "h-12 px-5 text-[15px]", lg: "h-14 px-7 text-base" };
  const variants = {
    primary: "cut shine bg-sky-400 text-navy-950 hover:bg-sky-300 glow",
    secondary: "rounded-[10px] border border-chrome-300/40 text-chrome-100 hover:border-sky-400 hover:text-sky-300 bg-white/[.02]",
    ghost: "text-sky-300 hover:text-sky-400 group px-0 h-auto",
  };
  const cls = `${base} ${sizes[size]} ${variants[variant]} ${className}`;
  if (href) return <a href={href} className={cls} onClick={onClick}>{children}</a>;
  return <button type={type} className={cls} onClick={onClick} disabled={disabled}>{children}</button>;
}

export function CallButton({ className = "" }: { className?: string }) {
  return (
    <Button variant="secondary" href={telHref} className={className}>
      <Phone size={18} /> {BUSINESS.phoneDisplay}
    </Button>
  );
}

export function BookButton({ children, size = "md", className = "", planId }: { children?: ReactNode; size?: "sm" | "md" | "lg"; className?: string; planId?: string }) {
  const { openBooking } = useApp();
  const { tr } = useLang();
  return <Button size={size} className={className} onClick={() => openBooking({ planId })}>{children ?? tr("Reservar mi detail", "Book my detail")}</Button>;
}

export function Reveal({ children, delay = 0, y = 16, className = "" }: { children: ReactNode; delay?: number; y?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y, filter: "blur(6px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.9, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  );
}

export function SectionHead({ eyebrow, title, sub, center = false }: { eyebrow: string; title: ReactNode; sub?: ReactNode; center?: boolean }) {
  return (
    <Reveal className={`mb-10 lg:mb-14 ${center ? "text-center mx-auto" : ""} max-w-2xl`}>
      <p className={`eyebrow flex items-center gap-2 ${center ? "justify-center" : ""}`}><Sparkle size={12} /> {eyebrow}</p>
      <h2 className="h-display mt-3 text-[34px] sm:text-[44px] lg:text-[56px]">{title}</h2>
      {sub && <p className="mt-4 text-[17px] text-chrome-300">{sub}</p>}
    </Reveal>
  );
}

export function CountUp({ to, prefix = "", suffix = "", className = "" }: { to: number; prefix?: string; suffix?: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const mv = useMotionValue(0);
  const text = useTransform(mv, (v) => `${prefix}${Math.round(v).toLocaleString("en-US")}${suffix}`);
  useEffect(() => {
    if (!inView) return;
    const c = animate(mv, to, { duration: 0.9, ease: EASE });
    return () => c.stop();
  }, [inView, to, mv]);
  return <motion.span ref={ref} className={`tabular-nums ${className}`}>{text}</motion.span>;
}

export function VehicleSelector({ value, onChange, compact = false }: { value: VehicleType; onChange: (v: VehicleType) => void; compact?: boolean }) {
  const { tr } = useLang();
  return (
    <div role="radiogroup" aria-label={tr("Tipo de vehículo", "Vehicle type")} className="grid grid-cols-4 gap-1 rounded-xl border border-chrome-300/15 bg-navy-900 p-1">
      {VEHICLES.map((v) => {
        const active = v.id === value;
        return (
          <button
            key={v.id}
            role="radio"
            aria-checked={active}
            onClick={() => onChange(v.id)}
            className={`relative h-11 rounded-lg font-display text-[15px] font-semibold uppercase tracking-wide transition-colors ${active ? "text-navy-950" : "text-chrome-300 hover:text-chrome-100"}`}
          >
            {active && <motion.span layoutId={compact ? "veh-c" : "veh"} className="absolute inset-0 rounded-lg bg-sky-400" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
            <span className="relative">{tr(v.short)}</span>
          </button>
        );
      })}
    </div>
  );
}
