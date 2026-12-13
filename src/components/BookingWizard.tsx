import { useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, ChevronLeft, ChevronRight, Loader2, MessageCircle, X } from "lucide-react";
import { Link } from "react-router-dom";
import { ADDONS, MAINTENANCE, MEMBERSHIP, PAINT_SERVICES, PAINT_SIZES, PLANS, SINGLE_SERVICES, SPECIALS, money, type VehicleType } from "../data/services";
import { useApp } from "../lib/store";
import { createBooking, dayOpen, getSlots, ymd } from "../lib/repo";
import { BUSINESS, waHref } from "../config/business";
import { L, useLang } from "../i18n";

const EASE = [0.16, 1, 0.3, 1] as const;
const input = "h-12 w-full rounded-lg border border-chrome-300/20 bg-navy-900 px-4 text-chrome-100 placeholder:text-chrome-500 focus:border-sky-400 focus:outline-none";

// Tipo de vehículo de cada tamaño de PAINT_SIZES (la base de datos solo distingue 4)
const SIZE_TYPE: VehicleType[] = ["sedan", "suv", "suv", "suv", "truck", "van"];
const TYPE_SIZE: Record<VehicleType, number> = { sedan: 0, suv: 1, truck: 4, van: 5 };
const OTHER = PAINT_SIZES.length; // "Otro": el cliente escribe qué carro es y el precio se cotiza
const ADVICE = L("Aún no sé, quiero asesoría", "Not sure yet, I'd like advice");
const ONLY_EXTRAS = L("Solo los extras elegidos", "Only the selected add-ons");
/** Código postal escrito en la dirección; la base exige 5 dígitos, así que sin él va "00000". */
const zipFrom = (address: string) => address.match(/(?!^)\b\d{5}(?:-\d{4})?\b(?!.*\b\d{5}\b)/)?.[0].slice(0, 5) ?? "00000";

/**
 * Reserva en un solo paso. La solicitud se envía por WhatsApp al negocio y se guarda
 * en el backoffice (no se pide teléfono: llega con el mensaje de WhatsApp).
 */
export function BookingWizard() {
  const { bookingOpen, closeBooking, preset, vehicle, settings } = useApp();
  const { tr, locale } = useLang();
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [day, setDay] = useState<Date | null>(null);
  const [slot, setSlot] = useState<Date | null>(null);
  const [slots, setSlots] = useState<Date[] | null>(null);
  const [month, setMonth] = useState(() => { const d = new Date(); d.setDate(1); return d; });
  const [serviceId, setServiceId] = useState("");
  const [size, setSize] = useState<number | null>(null);
  const [otherCar, setOtherCar] = useState("");
  const [sent, setSent] = useState("");
  const [saveError, setSaveError] = useState(false);

  useEffect(() => {
    if (!bookingOpen) return;
    setSent(""); setSaveError(false); setSlot(null); setDay(null); setOtherCar("");
    // Se marca lo que el cliente ya eligió en la página; si no eligió, tiene que hacerlo aquí
    setServiceId(preset.planId ?? (preset.addonIds?.length ? "extras" : ""));
    setSize(preset.size ?? (preset.planId ? TYPE_SIZE[vehicle] : null));
  }, [bookingOpen, preset]); // eslint-disable-line react-hooks/exhaustive-deps

  const isOther = size === OTHER;
  const type: VehicleType = SIZE_TYPE[size ?? 0] ?? "sedan"; // la base solo admite 4 tipos; con "Otro" vale lo escrito
  const groups: { label: L; items: { id: string; name: L; price: number; durationMin?: number }[] }[] = [
    { label: L("Paquetes", "Packages"), items: PLANS.map((p) => ({ id: p.id, name: L(p.name, p.name), price: p.promo?.[type] ?? p.prices[type], durationMin: p.durationMin })) },
    { label: L("Ceramic coating y corrección de pinturas", "Ceramic coating & paint correction"), items: PAINT_SERVICES.map((p) => ({ id: p.id, name: p.name, price: p.prices[size ?? 0] ?? 0 })) },
    { label: L("Otros", "Other"), items: [
      { id: MAINTENANCE.id, name: L(MAINTENANCE.name, MAINTENANCE.name), price: MAINTENANCE.prices[type], durationMin: MAINTENANCE.durationMin },
      { id: "membership", name: MEMBERSHIP.name, price: MEMBERSHIP.prices[type], durationMin: MAINTENANCE.durationMin },
      ...SINGLE_SERVICES,
      ...(preset.addonIds?.length ? [{ id: "extras", name: ONLY_EXTRAS, price: 0 }] : []),
      { id: "advice", name: ADVICE, price: 0 },
    ] },
  ];
  const service = groups.flatMap((g) => g.items).find((i) => i.id === serviceId);
  const extras = [...ADDONS, ...SPECIALS].filter((a) => preset.addonIds?.includes(a.id));
  const duration = (service?.durationMin ?? PLANS[0].durationMin) + extras.reduce((s, a) => s + a.durationMin, 0);
  // Sin precio de lista: otro vehículo, o un tamaño que ese servicio no tiene tarifado
  const quote = isOther || (size !== null && PAINT_SERVICES.find((p) => p.id === serviceId)?.prices[size] === null);
  const subtotal = quote ? 0 : (service?.price ?? 0) + extras.reduce((s, a) => s + a.price, 0);
  const carName = (es: boolean) => (isOther ? otherCar.trim() : size === null ? "" : es ? PAINT_SIZES[size].es : tr(PAINT_SIZES[size]));

  useEffect(() => {
    if (!day) return;
    setSlots(null); setSlot(null);
    getSlots(settings, day, duration).then(setSlots).catch(() => setSlots([]));
  }, [day, duration, settings]);

  const complete = name.trim().length > 1 && address.trim().length > 5 && !!service && size !== null && (!isOther || otherCar.trim().length > 1) && !!slot;
  const time = (d: Date) => d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  const message = complete ? [
    tr(BUSINESS.whatsappText),
    `${tr("Nombre", "Name")}: ${name.trim()}`,
    `${tr("Dirección", "Address")}: ${address.trim()}`,
    `${tr("Fecha", "Date")}: ${slot.toLocaleDateString(locale, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}`,
    `${tr("Hora", "Time")}: ${time(slot)}`,
    `${tr("Servicio", "Service")}: ${tr(service.name)}`,
    `${tr("Vehículo", "Vehicle")}: ${carName(false)}`,
    ...(extras.length ? [`${tr("Extras", "Add-ons")}: ${extras.map((e) => tr(e.name)).join(", ")}`] : []),
    ...(subtotal ? [`${tr("Precio estimado", "Estimated price")}: ${tr("desde", "from")} ${money(subtotal)}`] : []),
  ].join("\n") : "";

  /** WhatsApp se abre con el propio enlace; el guardado va en paralelo para que el navegador no bloquee la ventana. */
  function send() {
    if (!complete) return;
    setSent(message);
    createBooking({
      startsAt: slot.toISOString(),
      endsAt: new Date(slot.getTime() + duration * 60_000).toISOString(),
      vehicleType: type, vehicle: { make: isOther ? `Otro: ${carName(true)}` : carName(true), model: "", year: "" },
      planId: service.id, planName: service.name.es,
      addons: extras.map((e) => ({ id: e.id, name: e.name.es, price: e.price })), // el backoffice se muestra en español
      condition: "normal", address: address.trim(), zip: zipFrom(address.trim()),
      customer: { name: name.trim(), phone: "Por WhatsApp", email: "", smsOptIn: false },
      notes: `Solicitud enviada por WhatsApp desde el sitio.${quote ? " Precio por cotizar." : ""}`, subtotal, depositAmount: 0,
    }).catch(() => setSaveError(true));
  }

  const from = money(subtotal || Math.min(...PLANS.flatMap((p) => Object.values(p.prices))));
  const action = "cut shine flex h-12 min-w-40 items-center justify-center gap-2 bg-sky-400 px-6 font-semibold text-navy-950";

  return (
    <AnimatePresence>
      {bookingOpen && (
        <motion.div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-navy-950/80 backdrop-blur-md" onClick={closeBooking} />
          <motion.div role="dialog" aria-modal aria-label={tr("Reservar servicio", "Book a service")}
            className="relative flex max-h-[94svh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl border border-chrome-300/15 bg-navy-900 sm:rounded-3xl"
            initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ duration: 0.5, ease: EASE }}>
            <div className="flex items-center justify-between border-b border-chrome-300/10 px-5 py-4">
              <p className="font-display text-lg font-bold uppercase tracking-wide">{sent ? tr("Último paso", "One last step") : tr("Reservar", "Book")}</p>
              <button onClick={closeBooking} className="grid h-9 w-9 place-items-center rounded-lg hover:bg-white/5" aria-label={tr("Cerrar", "Close")}><X size={20} /></button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-6">
              {sent ? (
                <div className="text-center">
                  <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-sky-400 text-navy-950"><Check size={40} strokeWidth={3} /></div>
                  <p className="mt-5 text-chrome-300">{tr("Abrimos WhatsApp con tus datos. Pulsa enviar para que recibamos tu solicitud; te confirmamos la cita por ahí.", "We opened WhatsApp with your details. Tap send so we get your request; we'll confirm your appointment there.")}</p>
                  {saveError && <p className="mt-3 text-sm text-warning">{tr("No pudimos apartar ese horario; te confirmaremos la hora por WhatsApp.", "We couldn't hold that time; we'll confirm it with you on WhatsApp.")}</p>}
                  <a href={waHref(sent)} target="_blank" rel="noreferrer" className="mt-6 inline-flex h-12 items-center justify-center gap-2 rounded-lg bg-[#25D366] px-6 font-semibold text-white"><MessageCircle size={18} />{tr("Abrir WhatsApp otra vez", "Open WhatsApp again")}</a>
                </div>
              ) : (
                <div className="space-y-4">
                  <Field label={tr("Nombre completo", "Full name")}><input className={input} autoComplete="name" maxLength={120} value={name} onChange={(e) => setName(e.target.value)} /></Field>
                  <Field label={tr("Dirección", "Address")}><input className={input} autoComplete="street-address" maxLength={300} placeholder={tr("Calle, número, ciudad y código postal", "Street, number, city and ZIP")} value={address} onChange={(e) => setAddress(e.target.value)} /></Field>
                  <Field label={tr("Tipo de servicio", "Type of service")}>
                    <select className={input} value={serviceId} onChange={(e) => setServiceId(e.target.value)}>
                      <option value="" disabled>{tr("Elige un servicio", "Pick a service")}</option>
                      {groups.map((g) => <optgroup key={g.label.en} label={tr(g.label)}>{g.items.map((i) => <option key={i.id} value={i.id}>{tr(i.name)}</option>)}</optgroup>)}
                    </select>
                  </Field>
                  <Field label={tr("Tu carro", "Your vehicle")}>
                    <select className={input} value={size ?? ""} onChange={(e) => setSize(Number(e.target.value))}>
                      <option value="" disabled>{tr("Elige el tipo de carro", "Pick your vehicle type")}</option>
                      {PAINT_SIZES.map((label, i) => <option key={label.en} value={i}>{tr(label)}</option>)}
                      <option value={OTHER}>{tr("Otro", "Other")}</option>
                    </select>
                  </Field>
                  {isOther && (
                    <Field label={tr("¿Qué carro es?", "What vehicle is it?")}>
                      <input className={input} maxLength={60} placeholder={tr("Ej. moto, RV, bote, carro clásico", "E.g. motorcycle, RV, boat, classic car")} value={otherCar} onChange={(e) => setOtherCar(e.target.value)} />
                    </Field>
                  )}
                  <div>
                    <p className="mb-1.5 text-sm font-medium text-chrome-300">{tr("Fecha", "Date")}</p>
                    <Calendar month={month} setMonth={setMonth} selected={day} onSelect={setDay} isOpen={(d) => dayOpen(settings, d)} />
                  </div>
                  {day && (
                    <div>
                      <p className="mb-2 text-sm font-medium text-chrome-300">{tr("Hora", "Time")} · {day.toLocaleDateString(locale, { weekday: "long", day: "numeric", month: "long" })}</p>
                      {slots === null ? <Loader2 className="animate-spin text-sky-400" /> : slots.length === 0 ? (
                        <p className="text-sm text-chrome-500">{tr("Sin horarios este día. Prueba otra fecha.", "No times left this day. Try another date.")}</p>
                      ) : (
                        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                          {slots.map((s) => {
                            const on = slot?.getTime() === s.getTime();
                            return <button key={s.toISOString()} onClick={() => setSlot(s)} className={`h-11 rounded-lg border text-sm font-semibold tabular-nums ${on ? "border-sky-400 bg-sky-400 text-navy-950" : "border-chrome-300/15 hover:border-sky-400"}`}>{time(s)}</button>;
                          })}
                        </div>
                      )}
                    </div>
                  )}
                  <p className="text-xs text-chrome-500">
                    {tr("Al enviar aceptas los", "By sending you accept the")} <Link to="/legal/terminos" target="_blank" className="text-sky-300">{tr("términos", "terms")}</Link> {tr("y la", "and the")} <Link to="/legal/cancelacion" target="_blank" className="text-sky-300">{tr("política de cancelación", "cancellation policy")}</Link>.
                  </p>
                </div>
              )}
            </div>

            {!sent && (
              <div className="flex items-center justify-between gap-4 border-t border-chrome-300/10 bg-navy-950/60 px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
                <div>
                  <p className="text-xs text-chrome-500">{quote ? tr("Precio", "Price") : tr("Desde", "From")}</p>
                  <p className="font-display text-2xl font-bold">{quote ? tr("A cotizar", "Quote") : from}</p>
                </div>
                {complete ? (
                  <a href={waHref(message)} target="_blank" rel="noreferrer" onClick={send} className={action}><MessageCircle size={18} />{tr("Enviar por WhatsApp", "Send on WhatsApp")}</a>
                ) : (
                  <button disabled className={`${action} opacity-40`}><MessageCircle size={18} />{tr("Enviar por WhatsApp", "Send on WhatsApp")}</button>
                )}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-chrome-300">{label}</span>
      {children}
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
              className={`relative h-11 rounded-lg text-sm font-semibold tabular-nums transition-colors ${on ? "bg-sky-400 text-navy-950" : available ? "bg-navy-800 hover:bg-navy-700" : "text-steel-600"}`}>
              {d.getDate()}
              {ymd(d) === ymd(today) && !on && <span className="absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-sky-400" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}
