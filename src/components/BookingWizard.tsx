import { useEffect, useMemo, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, CalendarPlus, Check, ChevronLeft, ChevronRight, Loader2, MessageCircle, X } from "lucide-react";
import { Link } from "react-router-dom";
import { ADDONS, MAINTENANCE, MEMBERSHIP, SINGLE_SERVICES, SPECIALS, VEHICLES, duration as fmtDuration, money } from "../data/services";
import { planPrice, useApp } from "../lib/store";
import { createBooking, dayOpen, getSlots, ymd } from "../lib/repo";
import { useCoverage } from "../lib/coverage";
import type { Booking } from "../lib/types";
import { BUSINESS, waHref } from "../config/business";
import { VehicleSelector } from "./ui";
import { L, useLang } from "../i18n";

type Option = { id: string; name: string; price: number; durationMin: number; note?: string; promoFrom?: number };

const STEPS = [L("Vehículo", "Vehicle"), L("Servicio", "Service"), L("Fecha", "Date"), L("Datos", "Details")];
const EASE = [0.16, 1, 0.3, 1] as const;
const input = "h-12 w-full rounded-lg border border-chrome-300/20 bg-navy-900 px-4 text-chrome-100 placeholder:text-chrome-500 focus:border-sky-400 focus:outline-none";

export function BookingWizard() {
  const { bookingOpen, closeBooking, preset, vehicle, setVehicle, plans, settings } = useApp();
  const { tr, locale } = useLang();
  const [step, setStep] = useState(0);
  const [car, setCar] = useState({ make: "", model: "", year: "" });
  const [optionId, setOptionId] = useState("full");
  const [addonIds, setAddonIds] = useState<string[]>([]);
  const [condition, setCondition] = useState<Booking["condition"]>("normal");
  const [day, setDay] = useState<Date | null>(null);
  const [slot, setSlot] = useState<Date | null>(null);
  const [slots, setSlots] = useState<Date[] | null>(null);
  const [month, setMonth] = useState(() => { const d = new Date(); d.setDate(1); return d; });
  const [form, setForm] = useState({ name: "", phone: "", email: "", address: "", zip: "", notes: "", smsOptIn: true, terms: false });
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState<Booking | null>(null);

  useEffect(() => {
    if (!bookingOpen) return;
    setStep(0); setDone(null); setError(""); setSlot(null); setDay(null);
    if (preset.planId) setOptionId(preset.planId);
    if (preset.addonIds) setAddonIds(preset.addonIds);
  }, [bookingOpen, preset]);

  const options: Option[] = useMemo(() => [
    ...plans.map((p) => { const { price, promo } = planPrice(p, vehicle); return { id: p.id, name: p.name, price: promo ?? price, durationMin: p.durationMin, promoFrom: promo ? price : undefined }; }),
    { id: MAINTENANCE.id, name: MAINTENANCE.name, price: MAINTENANCE.prices[vehicle], durationMin: MAINTENANCE.durationMin, note: tr(MAINTENANCE.note) },
    { id: "membership", name: `${tr(MEMBERSHIP.name)} (${tr("1er servicio", "1st service")})`, price: MEMBERSHIP.prices[vehicle], durationMin: MAINTENANCE.durationMin, note: tr("/mes · 2 servicios al mes", "/mo · 2 services a month") },
    ...SINGLE_SERVICES.map((s) => ({ id: s.id, name: tr(s.name), price: s.price, durationMin: s.durationMin, note: s.from ? tr("desde", "from") : undefined })),
  ], [plans, vehicle, tr]);

  const option = options.find((o) => o.id === optionId) ?? options[1];
  const extras = [...ADDONS, ...SPECIALS].filter((a) => addonIds.includes(a.id));
  const duration = option.durationMin + extras.reduce((s, a) => s + a.durationMin, 0);
  const subtotal = option.price + extras.reduce((s, a) => s + a.price, 0);

  useEffect(() => {
    if (!day) return;
    setSlots(null); setSlot(null);
    getSlots(settings, day, duration).then(setSlots).catch(() => setSlots([]));
  }, [day, duration, settings]);

  const cov = useCoverage(form.zip, settings);
  // "error" = no se pudo verificar (sin conexión): se permite reservar y el equipo confirma manualmente
  const zipOk = cov.status === "inside" || cov.status === "error";
  const zipMsg =
    cov.status === "checking" ? { t: tr("Revisando cobertura…", "Checking coverage…"), c: "text-chrome-500" } :
    cov.status === "inside" ? { t: `✓ ${cov.place.city}, ${cov.place.state} · ${cov.miles} mi`, c: "text-success" } :
    cov.status === "outside" ? { t: tr(`${cov.place.city}, ${cov.place.state} está fuera de nuestra zona (${cov.miles} mi). Escríbenos por WhatsApp para una cotización especial.`, `${cov.place.city}, ${cov.place.state} is outside our area (${cov.miles} mi). Message us on WhatsApp for a special quote.`), c: "text-warning" } :
    cov.status === "invalid" ? { t: tr("Ese código postal no existe.", "That ZIP code doesn't exist."), c: "text-warning" } :
    cov.status === "error" ? { t: tr("No pudimos verificar la zona; la confirmaremos contigo.", "We couldn't verify the area; we'll confirm with you."), c: "text-chrome-500" } : null;
  const canNext = [
    true,
    !!option,
    !!slot,
    form.name.trim().length > 1 && form.phone.replace(/\D/g, "").length >= 10 && form.address.trim().length > 5 && zipOk && form.terms,
  ][step];

  async function submit() {
    if (!slot) return;
    setSending(true); setError("");
    try {
      const b = await createBooking({
        startsAt: slot.toISOString(),
        endsAt: new Date(slot.getTime() + duration * 60_000).toISOString(),
        vehicleType: vehicle, vehicle: car, planId: option.id, planName: option.name,
        addons: extras.map((e) => ({ id: e.id, name: e.name.es, price: e.price })), // el backoffice se muestra en español
        condition, address: form.address, zip: form.zip,
        customer: { name: form.name, phone: form.phone, email: form.email, smsOptIn: form.smsOptIn },
        notes: form.notes, subtotal, depositAmount: settings.depositEnabled ? settings.depositAmount : 0,
      });
      // TODO: si settings.depositEnabled → redirigir a Stripe Checkout (Edge Function) antes de confirmar
      setDone(b);
    } catch {
      setError(tr("Ese horario ya no está disponible o hubo un error. Elige otro o llámanos.", "That time is no longer available or something went wrong. Pick another or give us a call."));
    } finally { setSending(false); }
  }

  const next = () => (step < 3 ? setStep(step + 1) : submit());
  const conditions = [["normal", L("Normal", "Normal")], ["pets", L("Con mascotas", "Pet hair")], ["very_dirty", L("Muy sucio", "Very dirty")]] as const;

  return (
    <AnimatePresence>
      {bookingOpen && (
        <motion.div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-navy-950/80 backdrop-blur-md" onClick={closeBooking} />
          <motion.div role="dialog" aria-modal aria-label={tr("Reservar servicio", "Book a service")}
            className="relative flex max-h-[94svh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl border border-chrome-300/15 bg-navy-900 sm:rounded-3xl"
            initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ duration: 0.5, ease: EASE }}>
            {/* header */}
            <div className="flex items-center justify-between border-b border-chrome-300/10 px-5 py-4">
              <div className="flex items-center gap-2">
                {step > 0 && !done && <button onClick={() => setStep(step - 1)} className="grid h-9 w-9 place-items-center rounded-lg hover:bg-white/5" aria-label={tr("Atrás", "Back")}><ArrowLeft size={18} /></button>}
                <p className="font-display text-lg font-bold uppercase tracking-wide">{done ? tr("¡Reserva recibida!", "Booking received!") : `${tr("Reservar", "Book")} · ${tr(STEPS[step])}`}</p>
              </div>
              <button onClick={closeBooking} className="grid h-9 w-9 place-items-center rounded-lg hover:bg-white/5" aria-label={tr("Cerrar", "Close")}><X size={20} /></button>
            </div>
            {!done && (
              <div className="flex gap-1 px-5 pt-3">
                {STEPS.map((s, i) => <div key={s.en} className="h-1 flex-1 overflow-hidden rounded-full bg-chrome-300/10"><motion.div className="h-full bg-sky-400" animate={{ width: i <= step ? "100%" : "0%" }} transition={{ duration: 0.4 }} /></div>)}
              </div>
            )}

            <div className="flex-1 overflow-y-auto px-5 py-6">
              {done ? <Confirmation b={done} /> : (
                <AnimatePresence mode="wait">
                  <motion.div key={step} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.3, ease: EASE }}>
                    {step === 0 && (
                      <div className="space-y-6">
                        <div>
                          <p className="mb-2 text-sm font-medium text-chrome-300">{tr("Tipo de vehículo", "Vehicle type")}</p>
                          <VehicleSelector value={vehicle} onChange={setVehicle} compact />
                          <p className="mt-2 text-xs text-chrome-500">{tr(VEHICLES.find((v) => v.id === vehicle)!.label)}</p>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-3">
                          <Field label={tr("Marca", "Make")}><input className={input} placeholder="Toyota" value={car.make} onChange={(e) => setCar({ ...car, make: e.target.value })} /></Field>
                          <Field label={tr("Modelo", "Model")}><input className={input} placeholder="Tacoma" value={car.model} onChange={(e) => setCar({ ...car, model: e.target.value })} /></Field>
                          <Field label={tr("Año", "Year")}><input className={input} inputMode="numeric" placeholder="2022" maxLength={4} value={car.year} onChange={(e) => setCar({ ...car, year: e.target.value.replace(/\D/g, "") })} /></Field>
                        </div>
                        <a href={waHref(tr("Hola, quiero una cotización para mi flota.", "Hi, I'd like a quote for my fleet."))} target="_blank" rel="noreferrer" className="block text-sm text-sky-300">
                          {tr("¿Es una flota de 5+ vehículos? Cotiza por WhatsApp →", "Fleet of 5+ vehicles? Get a quote on WhatsApp →")}
                        </a>
                      </div>
                    )}

                    {step === 1 && (
                      <div className="space-y-6">
                        <div className="grid gap-2">
                          {options.map((o) => (
                            <button key={o.id} onClick={() => setOptionId(o.id)} className={`flex items-center justify-between gap-3 rounded-xl border p-4 text-left transition-colors ${o.id === option.id ? "border-sky-400 bg-sky-400/10" : "border-chrome-300/15 hover:border-chrome-300/40"}`}>
                              <span>
                                <span className="block font-semibold">{o.name}</span>
                                <span className="text-xs text-chrome-500">{fmtDuration(o.durationMin)}{o.note && ` · ${o.note}`}</span>
                              </span>
                              <span className="text-right">
                                <span className="font-display text-xl font-bold">{money(o.price)}</span>
                                {o.promoFrom && <span className="block text-xs text-chrome-500 line-through">{money(o.promoFrom)}</span>}
                              </span>
                            </button>
                          ))}
                        </div>
                        <div>
                          <p className="mb-2 text-sm font-medium text-chrome-300">{tr("Extras", "Add-ons")}</p>
                          <div className="flex flex-wrap gap-2">
                            {[...ADDONS, ...SPECIALS].map((a) => {
                              const on = addonIds.includes(a.id);
                              return <button key={a.id} onClick={() => setAddonIds(on ? addonIds.filter((x) => x !== a.id) : [...addonIds, a.id])}
                                className={`rounded-full border px-3 py-2 text-sm transition-colors ${on ? "border-sky-400 bg-sky-400 text-navy-950" : "border-chrome-300/20 text-chrome-300"}`}>{tr(a.name)} +{money(a.price)}</button>;
                            })}
                          </div>
                        </div>
                        <div>
                          <p className="mb-2 text-sm font-medium text-chrome-300">{tr("Condición del vehículo", "Vehicle condition")}</p>
                          <div className="grid grid-cols-3 gap-2">
                            {conditions.map(([v, l]) => (
                              <button key={v} onClick={() => setCondition(v)} className={`h-11 rounded-lg border text-sm ${condition === v ? "border-sky-400 bg-sky-400/10 text-chrome-100" : "border-chrome-300/15 text-chrome-300"}`}>{tr(l)}</button>
                            ))}
                          </div>
                          {condition !== "normal" && <p className="mt-2 text-xs text-warning">{tr("Puede aplicar un cargo adicional que confirmamos al evaluar el vehículo.", "An extra charge may apply; we'll confirm it after inspecting the vehicle.")}</p>}
                        </div>
                      </div>
                    )}

                    {step === 2 && (
                      <div className="space-y-5">
                        <Calendar month={month} setMonth={setMonth} selected={day} onSelect={setDay} isOpen={(d) => dayOpen(settings, d)} />
                        {day && (
                          <div>
                            <p className="mb-2 text-sm font-medium text-chrome-300">{tr("Horarios disponibles", "Available times")} · {day.toLocaleDateString(locale, { weekday: "long", day: "numeric", month: "long" })}</p>
                            {slots === null ? <Loader2 className="animate-spin text-sky-400" /> : slots.length === 0 ? (
                              <p className="text-sm text-chrome-500">{tr("Sin horarios este día. Prueba otra fecha.", "No times left this day. Try another date.")}</p>
                            ) : (
                              <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                                {slots.map((s) => {
                                  const on = slot?.getTime() === s.getTime();
                                  return <button key={s.toISOString()} onClick={() => setSlot(s)} className={`h-11 rounded-lg border text-sm font-semibold tabular-nums ${on ? "border-sky-400 bg-sky-400 text-navy-950" : "border-chrome-300/15 hover:border-sky-400"}`}>{s.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}</button>;
                                })}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {step === 3 && (
                      <div className="space-y-4">
                        <Field label={tr("Dirección del servicio", "Service address")}><input className={input} autoComplete="street-address" placeholder={tr("Calle, número, apto", "Street, number, apt")} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></Field>
                        <Field label={tr("Código postal", "ZIP code")}>
                          <input className={input} inputMode="numeric" maxLength={5} autoComplete="postal-code" value={form.zip} onChange={(e) => setForm({ ...form, zip: e.target.value.replace(/\D/g, "") })} />
                          {zipMsg && <span className={`mt-1 block text-xs ${zipMsg.c}`} aria-live="polite">{zipMsg.t}</span>}
                        </Field>
                        <Field label={tr("Nombre completo", "Full name")}><input className={input} autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
                        <Field label={tr("Teléfono", "Phone")}><input className={input} type="tel" autoComplete="tel" placeholder="(346) 000-0000" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></Field>
                        <Field label={tr("Notas (opcional)", "Notes (optional)")}><textarea className={`${input} h-24 py-3`} placeholder={tr("Acceso, estacionamiento, detalles del vehículo…", "Access, parking, vehicle details…")} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></Field>
                        <label className="flex gap-3 text-sm text-chrome-300"><input type="checkbox" className="mt-1 h-4 w-4 accent-sky-400" checked={form.smsOptIn} onChange={(e) => setForm({ ...form, smsOptIn: e.target.checked })} />
                          <span>{tr("Acepto recibir SMS de confirmación y recordatorios. Responde STOP para cancelar.", "I agree to receive confirmation and reminder texts. Reply STOP to opt out.")} <Link to="/legal/sms" target="_blank" className="text-sky-300">{tr("Términos SMS", "SMS terms")}</Link></span></label>
                        <label className="flex gap-3 text-sm text-chrome-300"><input type="checkbox" className="mt-1 h-4 w-4 accent-sky-400" checked={form.terms} onChange={(e) => setForm({ ...form, terms: e.target.checked })} />
                          <span>{tr("Acepto los", "I accept the")} <Link to="/legal/terminos" target="_blank" className="text-sky-300">{tr("términos", "terms")}</Link> {tr("y la", "and the")} <Link to="/legal/cancelacion" target="_blank" className="text-sky-300">{tr("política de cancelación", "cancellation policy")}</Link>.</span></label>
                        {error && <p className="rounded-lg bg-danger/15 p-3 text-sm text-danger">{error}</p>}
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              )}
            </div>

            {!done && (
              <div className="flex items-center justify-between gap-4 border-t border-chrome-300/10 bg-navy-950/60 px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
                <div>
                  <p className="text-xs text-chrome-500">{tr("Total estimado", "Estimated total")}</p>
                  <p className="font-display text-2xl font-bold">{money(subtotal)}</p>
                </div>
                <button onClick={next} disabled={!canNext || sending} className="cut shine flex h-12 min-w-40 items-center justify-center gap-2 bg-sky-400 px-6 font-semibold text-navy-950 disabled:opacity-40">
                  {sending ? <Loader2 className="animate-spin" size={18} /> : step === 3 ? tr("Confirmar reserva", "Confirm booking") : <>{tr("Continuar", "Continue")} <ChevronRight size={18} /></>}
                </button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Field({ label, children, error }: { label: string; children: ReactNode; error?: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-chrome-300">{label}</span>
      {children}
      {error && <span className="mt-1 block text-xs text-warning">{error}</span>}
    </label>
  );
}

function Calendar({ month, setMonth, selected, onSelect, isOpen }: { month: Date; setMonth: (d: Date) => void; selected: Date | null; onSelect: (d: Date) => void; isOpen: (d: Date) => boolean }) {
  const { tr, lang, locale } = useLang();
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const first = new Date(month);
  const days: (Date | null)[] = Array(first.getDay()).fill(null);
  const n = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  for (let i = 1; i <= n; i++) days.push(new Date(first.getFullYear(), first.getMonth(), i));
  const shift = (k: number) => { const d = new Date(month); d.setMonth(d.getMonth() + k); setMonth(d); };
  const canPrev = month > new Date(today.getFullYear(), today.getMonth(), 1);
  const week = lang === "es" ? ["D", "L", "M", "M", "J", "V", "S"] : ["S", "M", "T", "W", "T", "F", "S"];
  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <button onClick={() => shift(-1)} disabled={!canPrev} className="grid h-10 w-10 place-items-center rounded-lg border border-chrome-300/15 disabled:opacity-30" aria-label={tr("Mes anterior", "Previous month")}><ChevronLeft size={18} /></button>
        <p className="font-display text-xl font-bold uppercase">{month.toLocaleDateString(locale, { month: "long", year: "numeric" })}</p>
        <button onClick={() => shift(1)} className="grid h-10 w-10 place-items-center rounded-lg border border-chrome-300/15" aria-label={tr("Mes siguiente", "Next month")}><ChevronRight size={18} /></button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-xs text-chrome-500">{week.map((d, i) => <span key={i} className="py-1">{d}</span>)}</div>
      <div className="grid grid-cols-7 gap-1">
        {days.map((d, i) => {
          if (!d) return <span key={i} />;
          const available = d >= today && isOpen(d);
          const on = selected && ymd(selected) === ymd(d);
          return (
            <button key={i} disabled={!available} onClick={() => onSelect(d)}
              className={`relative aspect-square rounded-lg text-sm font-semibold tabular-nums transition-colors ${on ? "bg-sky-400 text-navy-950" : available ? "bg-navy-800 hover:bg-navy-700" : "text-steel-600"}`}>
              {d.getDate()}
              {ymd(d) === ymd(today) && !on && <span className="absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-sky-400" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function icsHref(b: Booking) {
  const f = (iso: string) => iso.replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Premium Detailing//ES", "BEGIN:VEVENT", `UID:${b.id}`, `DTSTAMP:${f(new Date().toISOString())}`, `DTSTART:${f(b.startsAt)}`, `DTEND:${f(b.endsAt)}`, `SUMMARY:${b.planName} · Premium Detailing`, `LOCATION:${b.address} ${b.zip}`, `DESCRIPTION:Tel ${BUSINESS.phoneDisplay}`, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  return `data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}`;
}

function Confirmation({ b }: { b: Booking }) {
  const { tr, locale } = useLang();
  const start = new Date(b.startsAt);
  const vt = tr(VEHICLES.find((v) => v.id === b.vehicleType)!.label);
  const when = start.toLocaleString(locale, { weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit" });
  return (
    <div className="text-center">
      <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 260, damping: 18 }}
        className="relative mx-auto grid h-20 w-20 place-items-center rounded-full bg-sky-400 text-navy-950">
        <Check size={40} strokeWidth={3} />
      </motion.div>
      <h3 className="h-display mt-5 text-3xl">{tr("¡Listo", "All set")}, {b.customer.name.split(" ")[0]}!</h3>
      <p className="mt-2 text-chrome-300">{tr("Recibimos tu reserva. Te confirmaremos por SMS o WhatsApp en breve.", "We got your booking. We'll confirm by text or WhatsApp shortly.")}</p>
      <div className="card mt-6 space-y-2 p-5 text-left text-sm">
        <Row l={tr("Servicio", "Service")} v={b.planName} />
        <Row l={tr("Vehículo", "Vehicle")} v={`${vt}${b.vehicle.make ? ` · ${b.vehicle.make} ${b.vehicle.model} ${b.vehicle.year}` : ""}`} />
        <Row l={tr("Fecha", "Date")} v={when} />
        <Row l={tr("Dirección", "Address")} v={`${b.address}, ${b.zip}`} />
        <Row l={tr("Total estimado", "Estimated total")} v={money(b.subtotal)} />
        <Row l={tr("Pago", "Payment")} v={tr("Al terminar el servicio", "When the job is done")} />
      </div>
      <div className="mt-6 grid gap-2 sm:grid-cols-2">
        <a href={icsHref(b)} download="premium-booking.ics" className="flex h-12 items-center justify-center gap-2 rounded-lg border border-chrome-300/20 font-semibold"><CalendarPlus size={18} />{tr("Agregar al calendario", "Add to calendar")}</a>
        <a href={waHref([`${tr("Hola, acabo de reservar", "Hi, I just booked")} ${b.planName} · ${when}.`, `${tr("Nombre", "Name")}: ${b.customer.name}`, `${tr("Dirección", "Address")}: ${b.address}, ${b.zip}`, `${tr("Teléfono", "Phone")}: ${b.customer.phone}`, `ID: ${b.id.slice(0, 8)}`].join("\n"))} target="_blank" rel="noreferrer" className="flex h-12 items-center justify-center gap-2 rounded-lg bg-[#25D366] font-semibold text-white"><MessageCircle size={18} />{tr("Confirmar por WhatsApp", "Confirm on WhatsApp")}</a>
      </div>
    </div>
  );
}

const Row = ({ l, v }: { l: string; v: string }) => (
  <div className="flex justify-between gap-4"><span className="text-chrome-500">{l}</span><span className="text-right font-medium">{v}</span></div>
);
