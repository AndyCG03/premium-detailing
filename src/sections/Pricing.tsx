import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, ChevronDown, Clock, Minus, Plus, Sparkles, Truck } from "lucide-react";
import { BookButton, Reveal, SectionHead, Sparkle, VehicleSelector } from "../components/ui";
import { ADDONS, COMMERCIAL_PLANS, FLEET, MAINTENANCE, MEMBERSHIP, PAINT_SERVICES, PAINT_SIZES, SINGLE_SERVICES, SPECIALS, duration, money, type Addon } from "../data/services";
import { planPrice, useApp } from "../lib/store";
import { waHref } from "../config/business";
import { L, useLang } from "../i18n";

export function Pricing() {
  const { vehicle, setVehicle, plans } = useApp();
  const { tr } = useLang();
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <section id="precios" className="section relative">
      <div className="container-p">
        <SectionHead center eyebrow={tr("Precios claros", "Clear pricing")}
          title={<>{tr("Elige tu", "Choose your")} <span className="text-sky-400">{tr("nivel de brillo", "level of shine")}</span></>}
          sub={tr("Selecciona tu vehículo y verás el precio exacto. Sin sorpresas.", "Pick your vehicle to see the exact price. No surprises.")} />
        <Reveal className="mx-auto mb-10 max-w-md"><VehicleSelector value={vehicle} onChange={setVehicle} /></Reveal>

        <div className="grid gap-5 lg:grid-cols-3 lg:items-stretch">
          {plans.map((p, i) => {
            const { price, promo } = planPrice(p, vehicle);
            const open = expanded === p.id;
            const visible = open ? p.includes : p.includes.slice(0, 6);
            return (
              <Reveal key={p.id} delay={i * 0.08} y={0} className="h-full">
                <article className={`relative flex h-full flex-col rounded-2xl border border-chrome-300/15 p-6 lg:p-8 ${p.featured ? "bg-gradient-to-b from-navy-700 to-navy-800 glow" : "card"}`}>
                  {p.featured && (
                    <span className="cut absolute -top-3 left-6 bg-sky-400 px-3 py-1 font-display text-xs font-bold uppercase tracking-widest text-navy-950">{tr("Más popular", "Most popular")}</span>
                  )}
                  <p className="eyebrow lg:min-h-10">{tr(p.tagline)}</p>
                  <h3 className="h-display mt-2 flex min-h-20 flex-col items-start gap-3 text-3xl">{p.name}<span className="flex shrink-0 items-center gap-1 rounded-full border border-chrome-300/20 px-2.5 py-1 font-sans text-sm font-semibold normal-case tracking-normal text-sky-300"><Clock size={14} />{duration(p.durationMin)}</span></h3>
                  <div className="mt-5 flex min-h-16 items-end gap-3">
                    <span className="min-w-[4ch] font-display text-6xl font-extrabold leading-none text-chrome-100 tabular-nums">
                      {money(promo ?? price)}
                    </span>
                    {promo && <span className="mb-1 text-lg text-chrome-500 line-through">{money(price)}</span>}
                  </div>
                  <p className="mt-2 min-h-10 text-sm font-semibold text-sky-300" aria-hidden={!promo}>{promo ? tr("Precio de apertura · nuevos clientes", "Opening price · new customers") : null}</p>
                  <BookButton planId={p.id} className="mt-6 w-full">{tr("Reservar", "Book")} {p.name.split(" ")[0]}</BookButton>
                  {p.inheritsFrom && <p className="mt-6 text-sm font-semibold text-sky-300">{tr(p.inheritsFrom)}</p>}
                  <ul className={`${p.inheritsFrom ? "mt-3" : "mt-6"} space-y-2.5 text-[15px]`}>
                    <AnimatePresence initial={false}>
                      {visible.map((it) => (
                        <motion.li key={it.en} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="flex gap-2.5 text-chrome-300">
                          <Check size={18} className="mt-0.5 shrink-0 text-sky-400" /> {tr(it)}
                        </motion.li>
                      ))}
                    </AnimatePresence>
                  </ul>
                  {p.includes.length > 6 && (
                    <button onClick={() => setExpanded(open ? null : p.id)} className="mt-4 flex items-center gap-1 text-sm font-semibold text-sky-300">
                      {open ? tr("Ver menos", "Show less") : `${tr("Ver todo", "See all")} (${p.includes.length})`} <ChevronDown size={16} className={`transition-transform ${open ? "rotate-180" : ""}`} />
                    </button>
                  )}
                </article>
              </Reveal>
            );
          })}
        </div>
        <p className="mt-8 text-center text-sm text-chrome-500">
          {tr("El precio final puede variar según tamaño y condición del vehículo. Servicios especiales y vehículos excesivamente sucios tienen cargo adicional.",
            "Final price may vary with vehicle size and condition. Special services and excessively dirty vehicles carry an extra charge.")}
        </p>
      </div>
    </section>
  );
}

const ROWS: [L, boolean, boolean, boolean][] = [
  [L("Lavado exterior a mano", "Exterior hand wash"), true, true, true],
  [L("Rines, llantas y tire shine", "Wheels, tires & tire shine"), true, true, true],
  [L("Aspirado interior", "Interior vacuum"), true, true, true],
  [L("Tablero, consola y puertas", "Dash, console & doors"), true, true, true],
  [L("Vents, rincones y door jambs", "Vents, crevices & door jambs"), false, true, true],
  [L("Limpieza de asientos y trunk", "Seats & trunk cleaning"), false, true, true],
  [L("Shampoo de alfombras", "Carpet shampoo"), false, true, true],
  [L("Spray wax / protección exterior", "Spray wax / exterior protection"), false, true, true],
  [L("Shampoo profundo + extracción", "Deep shampoo + extraction"), false, false, true],
  [L("Steam cleaning + techo interior", "Steam cleaning + headliner"), false, false, true],
  [L("Clay bar + descontaminación", "Clay bar + decontamination"), false, false, true],
  [L("Sellador de pintura", "Paint sealant"), false, false, true],
];

const COMPARE_PLANS = ["Express", "Full", "Premium"] as const;

export function Compare() {
  const { tr } = useLang();
  const { openBooking } = useApp();
  const [tab, setTab] = useState(1); // Full por defecto
  const planIds = ["express", "full", "premium"];
  return (
    <section className="section pt-0">
      <div className="container-p">
        <SectionHead eyebrow={tr("Comparar", "Compare")} title={tr("¿Cuál es para ti?", "Which one is right for you?")} />

        {/* Mobile: pestañas + lista vertical */}
        <Reveal className="md:hidden">
          <div role="tablist" aria-label={tr("Planes", "Plans")} className="grid grid-cols-3 gap-1 rounded-xl border border-chrome-300/15 bg-navy-900 p-1">
            {COMPARE_PLANS.map((h, i) => (
              <button key={h} role="tab" aria-selected={tab === i} onClick={() => setTab(i)}
                className={`relative h-11 rounded-lg font-display text-[15px] font-bold uppercase tracking-wide transition-colors ${tab === i ? "text-navy-950" : "text-chrome-300"}`}>
                {tab === i && <motion.span layoutId="cmp-tab" className="absolute inset-0 rounded-lg bg-sky-400" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
                <span className="relative">{h}</span>
              </button>
            ))}
          </div>
          <ul className="card mt-3 divide-y divide-chrome-300/10 overflow-hidden">
            {ROWS.map(([l, ...c]) => {
              const on = c[tab];
              return (
                <li key={l.en} className={`flex items-center gap-3 px-4 py-3.5 text-[15px] transition-colors ${on ? "text-chrome-100" : "text-chrome-500"}`}>
                  {on ? <Check size={18} className="shrink-0 text-sky-400" /> : <Minus size={16} className="shrink-0 text-steel-600" />}
                  <span className={on ? "" : "line-through decoration-steel-600/60"}>{tr(l)}</span>
                </li>
              );
            })}
          </ul>
          <button onClick={() => openBooking({ planId: planIds[tab] })} className="cut shine mt-4 h-12 w-full bg-sky-400 font-semibold text-navy-950">
            {tr("Reservar", "Book")} {COMPARE_PLANS[tab]}
          </button>
        </Reveal>

        {/* Tablet / desktop: tabla */}
        <Reveal className="hidden overflow-x-auto rounded-2xl border border-chrome-300/10 md:block">
          <table className="w-full min-w-[560px] text-left text-[15px]">
            <thead className="bg-navy-900">
              <tr>
                <th className="sticky left-0 bg-navy-900 p-4 font-medium text-chrome-500">{tr("Incluye", "Includes")}</th>
                {["Express", "Full", "Premium"].map((h) => (
                  <th key={h} className={`p-4 text-center font-display text-lg font-bold uppercase ${h === "Full" ? "text-sky-400" : ""}`}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ROWS.map(([l, ...c]) => (
                <tr key={l.en} className="border-t border-chrome-300/10 transition-colors hover:bg-navy-800/60">
                  <td className="sticky left-0 bg-navy-950 p-4 text-chrome-300">{tr(l)}</td>
                  {c.map((v, i) => (
                    <td key={i} className={`p-4 text-center ${i === 1 ? "bg-sky-400/[.04]" : ""}`}>
                      {v ? <Check size={18} className="mx-auto text-sky-400" /> : <Minus size={16} className="mx-auto text-steel-600" />}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </Reveal>
      </div>
    </section>
  );
}

export function PaintPricing() {
  const { tr } = useLang();
  const { openBooking } = useApp();
  const [size, setSize] = useState(0);
  return (
    <section id="ceramic" className="section pt-0">
      <div className="container-p">
        <SectionHead eyebrow={tr("Protección de pintura", "Paint protection")} title={tr("Ceramic coating y corrección de pinturas", "Ceramic coating & paint correction")}
          sub={tr("Elige el tamaño de tu vehículo para ver el precio.", "Pick your vehicle size to see the price.")} />
        <div role="radiogroup" aria-label={tr("Tamaño del vehículo", "Vehicle size")} className="mb-8 flex flex-wrap gap-2">
          {PAINT_SIZES.map((label, i) => (
            <button key={label.en} role="radio" aria-checked={size === i} onClick={() => setSize(i)}
              className={`h-11 rounded-lg border px-4 font-display text-[15px] font-semibold uppercase tracking-wide transition-colors ${size === i ? "border-sky-400 bg-sky-400 text-navy-950" : "border-chrome-300/20 text-chrome-300 hover:text-chrome-100"}`}>{tr(label)}</button>
          ))}
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {PAINT_SERVICES.map((p) => (
            <Reveal key={p.id} y={0} className="h-full">
              <article className={`flex h-full flex-col rounded-2xl border border-chrome-300/15 p-5 sm:p-6 ${p.featured ? "bg-gradient-to-b from-navy-700 to-navy-800 glow" : "card"}`}>
                <p className="eyebrow min-h-5">{p.featured ? tr("Recomendado", "Recommended") : null}</p>
                <h3 className="mt-2 font-display text-2xl font-bold uppercase">{tr(p.name)}</h3>
                <p className="mt-2 text-sm text-chrome-500">{tr(p.tagline)}</p>
                <p className="mt-4 font-display text-5xl font-extrabold tabular-nums text-sky-300">{p.ranges?.[size] ?? (p.prices[size] == null ? tr("A cotizar", "Quote") : money(p.prices[size]))}</p>
                <ul className="mt-5 flex-1 space-y-2.5 text-[15px] text-chrome-300">
                  {p.includes.map((it) => <li key={it.en} className="flex gap-2"><Check size={18} className="mt-0.5 shrink-0 text-sky-400" />{tr(it)}</li>)}
                </ul>
                <button onClick={() => openBooking({ planId: p.id, size })} className="cut shine mt-6 h-12 w-full bg-sky-400 font-semibold text-navy-950">{tr("Reservar", "Book")}</button>
              </article>
            </Reveal>
          ))}
        </div>
        <p className="mt-6 text-sm text-chrome-500">{tr("El estado de la pintura puede modificar el presupuesto.", "Paint condition may change the quote.")}</p>
      </div>
    </section>
  );
}

export function Membership() {
  const { vehicle, setVehicle } = useApp();
  const { tr } = useLang();
  const monthly = MEMBERSHIP.prices[vehicle];
  const single = MAINTENANCE.prices[vehicle] * 2;
  const save = single - monthly;
  const perks = [L("Prioridad en la agenda", "Priority scheduling"), L("Mismo técnico, mismo estándar", "Same technician, same standard"), L("Precio fijo garantizado", "Locked-in price")];
  return (
    <section id="membresia" className="section">
      <div className="container-p">
        <div className="relative overflow-hidden rounded-3xl border border-sky-400/30 bg-gradient-to-br from-navy-800 via-navy-900 to-navy-950 p-6 sm:p-10 lg:p-14">
          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-sky-400/15 blur-3xl" />
          <div className="relative grid gap-10 lg:grid-cols-2 lg:items-center">
            <div>
              <p className="eyebrow flex items-center gap-2"><Sparkles size={14} /> {tr("Membresía", "Membership")}</p>
              <h2 className="h-display mt-3 text-[40px] lg:text-[60px]">
                {tr("Siempre", "Always")} <span className="text-sky-400">{tr("impecable", "spotless")}</span>.<br />{tr("Sin pensarlo.", "Zero effort.")}
              </h2>
              <p className="mt-4 text-chrome-300">
                {tr(MEMBERSHIP.includes)}. {tr("Agendamos por ti cada 2 semanas y llegamos a donde estés. Únete a la membresía Premium y ahorra.", "We schedule you every 2 weeks and come to wherever you are. Join the Premium membership and save.")}
              </p>
              <ul className="mt-6 space-y-2 text-chrome-300">
                {perks.map((t) => <li key={t.en} className="flex items-center gap-2"><Check size={18} className="text-sky-400" />{tr(t)}</li>)}
              </ul>
            </div>
            <div className="card bg-navy-950/60 p-6 sm:p-8">
              <VehicleSelector value={vehicle} onChange={setVehicle} compact />
              <div className="mt-6 flex items-end gap-2">
                <span className="min-w-[4ch] font-display text-6xl font-extrabold tabular-nums">{money(monthly)}</span>
                <span className="mb-2 text-chrome-300">{tr("/mes", "/mo")}</span>
              </div>
              <p className="mt-2 text-sm text-chrome-300">vs <span className="line-through">{money(single)}</span> {tr("pagando 2 Maintenance Detail sueltos", "paying for 2 single Maintenance Details")}</p>
              {save > 0 && <p className="mt-3 inline-block rounded-md bg-success/15 px-3 py-1 text-sm font-semibold text-success">{tr("Ahorras", "You save")} {money(save)} {tr("al mes", "a month")}</p>}
              <BookButton planId="membership" className="mt-6 w-full">{tr("Quiero la membresía", "Get the membership")}</BookButton>
              <p className="mt-4 text-xs text-chrome-500">
                {tr("¿Prefieres pagar por servicio? Maintenance Detail desde", "Prefer to pay per visit? Maintenance Detail from")} {money(MAINTENANCE.prices.sedan)} · {tr(MAINTENANCE.note)}.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Addons() {
  const { openBooking } = useApp();
  const { tr } = useLang();
  const [sel, setSel] = useState<string[]>([]);
  const toggle = (id: string) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const Chip = ({ id, name, price, from, range, standalone = false }: Addon & { standalone?: boolean }) => {
    const on = !standalone && sel.includes(id);
    return (
      <button onClick={() => standalone ? openBooking({ planId: id, addonIds: [] }) : toggle(id)} aria-pressed={standalone ? undefined : on}
        className={`flex items-center justify-between gap-3 rounded-xl border p-4 text-left transition-all ${on ? "border-sky-400 bg-sky-400/10" : "border-chrome-300/15 bg-navy-900 hover:border-chrome-300/40"}`}>
        <span className="text-[15px] font-medium">{tr(name)}</span>
        <span className="flex shrink-0 items-center gap-2 text-sm font-semibold text-sky-300">
          {range ?? `${from ? tr("desde ", "from ") : standalone ? "" : "+"}${money(price)}`}
          <span className={`grid h-6 w-6 place-items-center rounded-full ${on ? "bg-sky-400 text-navy-950" : "border border-chrome-300/30"}`}>{on ? <Check size={14} /> : <Plus size={14} />}</span>
        </span>
      </button>
    );
  };
  const groups: [L, Addon[]][] = [[L("Servicios individuales", "Individual services"), SINGLE_SERVICES], [L("Extras", "Add-ons"), ADDONS], [L("Especiales", "Special cases"), SPECIALS]];
  return (
    <section className="section pt-0">
      <div className="container-p">
        <SectionHead eyebrow={tr("A la carta", "À la carte")} title={tr("Extras y servicios individuales", "Add-ons & individual services")} sub={tr("Arma tu servicio. Los extras se agregan a tu reserva.", "Build your service. Add-ons carry over to your booking.")} />
        <div className="grid gap-8 lg:grid-cols-3">
          {groups.map(([t, list]) => (
            <Reveal key={t.en}>
              <h3 className="mb-3 font-display text-lg font-bold uppercase tracking-wide text-chrome-300">{tr(t)}</h3>
              <div className="grid gap-2">{list.map((a) => <Chip key={a.id} {...a} standalone={list === SINGLE_SERVICES} />)}</div>
            </Reveal>
          ))}
        </div>
        <AnimatePresence>
          {sel.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} className="sticky bottom-20 z-30 mt-8 sm:bottom-6">
              <div className="card mx-auto flex max-w-xl items-center justify-between gap-4 p-3 pl-5 shadow-2xl">
                <span className="text-sm"><b>{sel.length}</b> {sel.length > 1 ? tr("seleccionados", "selected") : tr("seleccionado", "selected")}</span>
                <button onClick={() => openBooking({ addonIds: sel })} className="cut shine h-11 bg-sky-400 px-5 font-semibold text-navy-950">{tr("Continuar reserva", "Continue booking")}</button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

export function Fleet() {
  const { tr } = useLang();
  return (
    <section id="flotas" className="section relative overflow-hidden bg-navy-900">
      <div className="hex-grid absolute inset-0" />
      <div className="container-p relative grid gap-10 lg:grid-cols-2 lg:items-center">
        <div>
          <SectionHead eyebrow="Trucks, vans & fleets" title={<>{tr("Tu flota,", "Your fleet,")} <span className="text-sky-400">{tr("tu imagen", "your image")}</span>.</>}
            sub={tr("Una flota limpia vende por ti. Mantenimiento semanal o quincenal con precio por volumen.", "A clean fleet sells for you. Weekly or bi-weekly maintenance with volume pricing.")} />
          <Reveal className="flex flex-col gap-3 sm:flex-row">
            <a href={waHref(tr("Hola, quiero una cotización para mi flota.", "Hi, I'd like a quote for my fleet."))} target="_blank" rel="noreferrer" className="cut shine inline-flex h-12 items-center justify-center gap-2 bg-sky-400 px-6 font-semibold text-navy-950"><Truck size={18} />{tr("Cotizar mi flota", "Get a fleet quote")}</a>
          </Reveal>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {FLEET.map((f, i) => (
            <Reveal key={f.name.en} delay={i * 0.08}>
              <div className="card h-full p-5">
                <Sparkle size={14} className="text-sky-400" />
                <p className="mt-3 font-display text-xl font-bold uppercase">{tr(f.name)}</p>
                <p className="mt-1 text-sky-300">{tr(f.price)}</p>
              </div>
            </Reveal>
          ))}
          <Reveal className="col-span-2" delay={0.3}>
            <div className="card flex flex-wrap gap-x-6 gap-y-1 p-5 text-sm text-chrome-300">
              <span><b className="text-chrome-100">5+</b> {tr("vehículos: consultar", "vehicles: ask us")}</span>
              <span><b className="text-chrome-100">10+</b> {tr("vehículos: precio de flotilla", "vehicles: fleet pricing")}</span>
              <span>{tr("Semanal / quincenal: personalizado", "Weekly / bi-weekly: custom")}</span>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}


export function CommercialPricing() {
  const { tr } = useLang();
  return (
    <section id="camiones-trailers" className="section border-t border-chrome-300/15">
      <div className="container-p">
        <SectionHead eyebrow={tr("Vehículos comerciales", "Commercial vehicles")}
          title={tr("Detailing camiones y trailers", "Truck & trailer detailing")}
          sub={tr("Planes para camiones comerciales y remolques. Elige tu servicio y coordinamos la visita contigo.", "Plans for commercial trucks and trailers. Choose your service and we'll coordinate your visit.")} />
        {(["truck", "trailer"] as const).map((category) => (
          <div key={category} className="mt-8">
            <h3 className="mb-4 flex items-center gap-2 font-display text-2xl font-bold uppercase"><Truck className="text-sky-400" size={24} />{category === "truck" ? tr("Camiones", "Commercial trucks") : "Trailers"}</h3>
            <div className="grid gap-4 lg:grid-cols-3">
              {COMMERCIAL_PLANS.filter((p) => p.category === category).map((p) => (
                <Reveal key={p.id} className="h-full">
                  <article className="card flex h-full flex-col p-5 sm:p-6">
                    <h4 className="font-display text-2xl font-bold uppercase">{tr(p.name)}</h4>
                    <p className="mt-4 font-display text-5xl font-extrabold text-sky-300">{money(p.price)}</p>
                    <ul className="mt-5 flex-1 space-y-3 text-[15px] text-chrome-300">
                      {p.includes.map((item, i) => <li key={i} className="flex gap-2"><Check size={18} className="mt-0.5 shrink-0 text-sky-400" />{tr(item)}</li>)}
                    </ul>
                    <a href={waHref(tr(`Hola, quiero reservar ${p.name.es} por ${money(p.price)}. ¿Qué horarios tienen disponibles?`, `Hi, I'd like to book ${p.name.en} for ${money(p.price)}. What times are available?`))} target="_blank" rel="noreferrer"
                      className="cut shine mt-6 inline-flex min-h-12 items-center justify-center bg-sky-400 px-4 py-3 text-center font-semibold text-navy-950">{tr("Reservar por WhatsApp", "Book via WhatsApp")}</a>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
