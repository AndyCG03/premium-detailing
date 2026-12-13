import { useEffect, useMemo, useState, type ReactNode } from "react";
import { NavLink, Navigate, Route, Routes, useNavigate } from "react-router-dom";
import { CalendarDays, ExternalLink, LayoutDashboard, ListChecks, LogOut, PenSquare, Settings as Cog } from "lucide-react";
import { ContentHub, ContentSectionEditor } from "./ContentEditor";
import { isDemo, listBookings, saveSettings, supabase, updateBooking, ymd } from "../../lib/repo";
import { STATUS_LABEL, type Booking, type BookingStatus, type Settings } from "../../lib/types";
import { useApp } from "../../lib/store";
import { VEHICLES, money } from "../../data/services";
import { Logo } from "../../components/ui";

const inp = "h-10 rounded-lg border border-chrome-300/20 bg-navy-950 px-3 text-sm text-chrome-100 focus:border-sky-400 focus:outline-none";
const STATUS_COLOR: Record<BookingStatus, string> = {
  pending: "bg-warning/15 text-warning", confirmed: "bg-sky-400/15 text-sky-300", on_the_way: "bg-electric/20 text-sky-300",
  in_progress: "bg-electric/20 text-sky-300", completed: "bg-success/15 text-success", cancelled: "bg-steel-600/30 text-chrome-500", no_show: "bg-danger/15 text-danger",
};

function useAuth() {
  const [state, setState] = useState<"loading" | "in" | "out">("loading");
  useEffect(() => {
    if (!supabase) { setState(sessionStorage.getItem("premium.demoAdmin") ? "in" : "out"); return; }
    supabase.auth.getSession().then(({ data }) => setState(data.session ? "in" : "out"));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setState(s ? "in" : "out"));
    return () => data.subscription.unsubscribe();
  }, []);
  return { state, setState };
}

function Login({ onIn }: { onIn: () => void }) {
  const [email, setEmail] = useState(""); const [pw, setPw] = useState(""); const [err, setErr] = useState("");
  const demoAllowed = isDemo && import.meta.env.DEV;
  return (
    <div className="grid min-h-svh place-items-center px-5">
      <form className="card w-full max-w-sm space-y-4 p-6" onSubmit={async (e) => {
        e.preventDefault();
        if (!supabase) return;
        const { error } = await supabase.auth.signInWithPassword({ email, password: pw });
        if (error) setErr("Credenciales inválidas"); else onIn();
      }}>
        <Logo size={48} />
        <h1 className="font-display text-2xl font-bold uppercase">Backoffice</h1>
        {supabase ? (
          <>
            <input className={`${inp} h-12 w-full`} type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <input className={`${inp} h-12 w-full`} type="password" placeholder="Contraseña" value={pw} onChange={(e) => setPw(e.target.value)} />
            {err && <p className="text-sm text-danger">{err}</p>}
            <button className="cut h-12 w-full bg-sky-400 font-semibold text-navy-950">Entrar</button>
          </>
        ) : demoAllowed ? (
          <>
            <p className="text-sm text-chrome-300">Supabase no está configurado. Modo demo: los datos viven solo en este navegador.</p>
            <button type="button" className="cut h-12 w-full bg-sky-400 font-semibold text-navy-950" onClick={() => { sessionStorage.setItem("premium.demoAdmin", "1"); onIn(); }}>Entrar en modo demo</button>
          </>
        ) : (
          <p className="text-sm text-chrome-300">Backoffice no disponible: configura Supabase (ver CAMBIOS-PENDIENTES.md).</p>
        )}
      </form>
    </div>
  );
}

/** Dirección con código postal, sin repetirlo ni mostrar el "00000" de las reservas que no lo traen. */
const fullAddress = (b: { address: string; zip: string }) => (b.zip === "00000" || b.address.includes(b.zip) ? b.address : `${b.address}, ${b.zip}`);

const vehicleLabel = (b: { vehicleType: string; vehicle: { make: string } }) =>
  b.vehicle.make.startsWith("Otro: ") ? b.vehicle.make : VEHICLES.find((v) => v.id === b.vehicleType)?.short.es;

export function AdminApp() {
  const { state, setState } = useAuth();
  const nav = useNavigate();
  useEffect(() => { document.title = "Backoffice | Premium"; }, []);
  if (state === "loading") return null;
  if (state === "out") return <Login onIn={() => setState("in")} />;
  const logout = async () => { sessionStorage.removeItem("premium.demoAdmin"); await supabase?.auth.signOut(); setState("out"); nav("/admin"); };
  const links: [string, string, ReactNode][] = [
    ["", "Resumen", <LayoutDashboard size={18} />], ["agenda", "Agenda", <CalendarDays size={18} />],
    ["reservas", "Reservas", <ListChecks size={18} />], ["contenido", "Contenido", <PenSquare size={18} />], ["ajustes", "Ajustes", <Cog size={18} />],
  ];
  return (
    <div className="min-h-svh pb-20 lg:grid lg:grid-cols-[240px_1fr] lg:pb-0">
      <aside className="hidden border-r border-chrome-300/10 bg-navy-900 p-5 lg:block">
        <Logo size={40} />
        <nav className="mt-8 space-y-1">
          {links.map(([to, l, ic]) => <NavLink key={to} end={to === ""} to={`/admin/${to}`} className={({ isActive }) => `flex h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium ${isActive ? "bg-sky-400/15 text-sky-300" : "text-chrome-300 hover:bg-white/5"}`}>{ic}{l}</NavLink>)}
        </nav>
        <a href="/" target="_blank" rel="noreferrer" className="mt-8 flex items-center gap-2 px-3 text-sm text-chrome-300 hover:text-chrome-100"><ExternalLink size={16} />Ver sitio</a>
        <button onClick={logout} className="mt-3 flex items-center gap-2 px-3 text-sm text-chrome-500 hover:text-chrome-100"><LogOut size={16} />Salir</button>
      </aside>
      {/* barra superior en móvil */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-chrome-300/10 bg-navy-900/95 px-4 backdrop-blur lg:hidden">
        <Logo size={32} />
        <div className="flex items-center gap-1">
          <a href="/" target="_blank" rel="noreferrer" className="grid h-10 w-10 place-items-center rounded-lg text-chrome-300" aria-label="Ver sitio"><ExternalLink size={18} /></a>
          <button onClick={logout} className="grid h-10 w-10 place-items-center rounded-lg text-chrome-300" aria-label="Salir"><LogOut size={18} /></button>
        </div>
      </header>
      <main className="p-4 sm:p-5 lg:p-10">
        {isDemo && <p className="mb-6 rounded-lg border border-warning/30 bg-warning/10 p-3 text-sm text-warning">Modo demo — conecta Supabase para datos reales compartidos.</p>}
        <Routes>
          <Route index element={<Dashboard />} />
          <Route path="agenda" element={<Agenda />} />
          <Route path="reservas" element={<BookingsList />} />
          <Route path="contenido" element={<ContentHub />} />
          <Route path="contenido/:section" element={<ContentSectionEditor />} />
          <Route path="ajustes" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/admin" />} />
        </Routes>
      </main>
      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-chrome-300/10 bg-navy-900 pb-[env(safe-area-inset-bottom)] lg:hidden">
        {links.map(([to, l, ic]) => <NavLink key={to} end={to === ""} to={`/admin/${to}`} className={({ isActive }) => `flex h-14 flex-col items-center justify-center text-[11px] ${isActive ? "text-sky-300" : "text-chrome-500"}`}>{ic}{l}</NavLink>)}
      </nav>
    </div>
  );
}

function useBookings() {
  const [list, setList] = useState<Booking[]>([]);
  const reload = () => listBookings().then(setList).catch(() => setList([]));
  useEffect(() => { void reload(); }, []);
  return { list, reload };
}

const H1 = ({ children }: { children: ReactNode }) => <h1 className="mb-6 font-display text-3xl font-bold uppercase">{children}</h1>;

function Dashboard() {
  const { list } = useBookings();
  const today = ymd(new Date());
  const active = list.filter((b) => !["cancelled", "no_show"].includes(b.status));
  const todayList = active.filter((b) => ymd(new Date(b.startsAt)) === today);
  const weekEnd = Date.now() + 7 * 86400_000;
  const week = active.filter((b) => { const t = new Date(b.startsAt).getTime(); return t >= Date.now() - 86400_000 && t <= weekEnd; });
  const done = list.filter((b) => b.status === "completed");
  const revenue = done.reduce((s, b) => s + b.subtotal, 0);
  const kpis = [["Hoy", todayList.length], ["Próx. 7 días", week.length], ["Pendientes", list.filter((b) => b.status === "pending").length], ["Ingresos completados", money(revenue)], ["Ticket promedio", money(done.length ? Math.round(revenue / done.length) : 0)], ["No-shows", list.filter((b) => b.status === "no_show").length]];
  return (
    <>
      <H1>Resumen</H1>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        {kpis.map(([l, v]) => <div key={l as string} className="card p-5"><p className="text-xs uppercase tracking-widest text-chrome-500">{l}</p><p className="mt-2 font-display text-4xl font-bold">{v}</p></div>)}
      </div>
      <h2 className="mb-3 mt-10 font-display text-xl font-bold uppercase">Hoy</h2>
      {todayList.length ? <div className="space-y-2">{todayList.map((b) => <BookingCard key={b.id} b={b} />)}</div> : <p className="text-chrome-500">Sin citas hoy.</p>}
    </>
  );
}

function BookingCard({ b, onChange }: { b: Booking; onChange?: () => void }) {
  const [open, setOpen] = useState(false);
  const [notes, setNotes] = useState(b.internalNotes ?? "");
  const s = new Date(b.startsAt);
  const set = async (patch: Partial<Booking>) => { await updateBooking(b.id, patch); onChange?.(); };
  return (
    <div className="card p-4">
      <button className="flex w-full items-start justify-between gap-3 text-left" onClick={() => setOpen(!open)}>
        <div>
          <p className="font-semibold">{s.toLocaleDateString("es-US", { weekday: "short", day: "numeric", month: "short" })} · {s.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}</p>
          <p className="text-sm text-chrome-300">{b.planName} · {vehicleLabel(b)} · {b.customer.name}</p>
        </div>
        <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_COLOR[b.status]}`}>{STATUS_LABEL[b.status]}</span>
      </button>
      {open && (
        <div className="mt-4 space-y-3 border-t border-chrome-300/10 pt-4 text-sm">
          <p>{/\d/.test(b.customer.phone) ? <a className="text-sky-300" href={`tel:${b.customer.phone}`}>{b.customer.phone}</a> : b.customer.phone}{b.customer.email && <> · <a className="text-sky-300" href={`mailto:${b.customer.email}`}>{b.customer.email}</a></>}</p>
          <p className="text-chrome-300">{fullAddress(b)} · <a className="text-sky-300" target="_blank" rel="noreferrer" href={`https://maps.google.com/?q=${encodeURIComponent(fullAddress(b))}`}>Abrir mapa</a></p>
          <p className="text-chrome-300">{[b.vehicle.make, b.vehicle.model, b.vehicle.year].filter(Boolean).join(" ") || "Vehículo sin detalle"} · Condición: {b.condition}</p>
          {b.addons.length > 0 && <p className="text-chrome-300">Extras: {b.addons.map((a) => a.name).join(", ")}</p>}
          {b.notes && <p className="text-chrome-300">Notas del cliente: {b.notes}</p>}
          <p className="font-semibold">Total: {money(b.subtotal)}</p>
          <div className="flex flex-wrap gap-2">
            <select className={inp} value={b.status} onChange={(e) => set({ status: e.target.value as BookingStatus })}>
              {Object.entries(STATUS_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
            </select>
            <input className={inp} type="number" value={b.subtotal} onChange={(e) => set({ subtotal: +e.target.value })} aria-label="Ajustar total" />
          </div>
          <textarea className={`${inp} h-20 w-full py-2`} placeholder="Notas internas" value={notes} onChange={(e) => setNotes(e.target.value)} onBlur={() => set({ internalNotes: notes })} />
        </div>
      )}
    </div>
  );
}

function Agenda() {
  const { list, reload } = useBookings();
  const [start, setStart] = useState(() => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; });
  const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(start); d.setDate(d.getDate() + i); return d; });
  return (
    <>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-display text-3xl font-bold uppercase">Agenda</h1>
        <div className="flex gap-2">
          <button className={inp} onClick={() => { const d = new Date(start); d.setDate(d.getDate() - 7); setStart(d); }}>←</button>
          <button className={inp} onClick={() => { const d = new Date(); d.setHours(0, 0, 0, 0); setStart(d); }}>Hoy</button>
          <button className={inp} onClick={() => { const d = new Date(start); d.setDate(d.getDate() + 7); setStart(d); }}>→</button>
        </div>
      </div>
      <div className="space-y-6">
        {days.map((d) => {
          const items = list.filter((b) => ymd(new Date(b.startsAt)) === ymd(d));
          return (
            <section key={ymd(d)}>
              <h2 className="mb-2 text-sm font-semibold uppercase tracking-widest text-chrome-500">{d.toLocaleDateString("es-US", { weekday: "long", day: "numeric", month: "long" })}</h2>
              {items.length ? <div className="space-y-2">{items.map((b) => <BookingCard key={b.id} b={b} onChange={reload} />)}</div> : <p className="text-sm text-steel-600">—</p>}
            </section>
          );
        })}
      </div>
    </>
  );
}

function BookingsList() {
  const { list, reload } = useBookings();
  const [q, setQ] = useState(""); const [st, setSt] = useState<"" | BookingStatus>("");
  const rows = useMemo(() => list.filter((b) => (!st || b.status === st) && (!q || JSON.stringify(b).toLowerCase().includes(q.toLowerCase()))).reverse(), [list, q, st]);
  const csv = () => {
    const head = "fecha,cliente,telefono,email,servicio,vehiculo,direccion,zip,total,estado";
    const body = rows.map((b) => [b.startsAt, b.customer.name, b.customer.phone, b.customer.email, b.planName, b.vehicle.make.startsWith("Otro: ") ? b.vehicle.make : b.vehicleType, b.address, b.zip, b.subtotal, b.status].map((x) => `"${String(x).replace(/"/g, '""')}"`).join(","));
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([[head, ...body].join("\n")], { type: "text/csv" })); a.download = "reservas.csv"; a.click();
  };
  return (
    <>
      <H1>Reservas</H1>
      <div className="mb-4 flex flex-wrap gap-2">
        <input className={`${inp} flex-1`} placeholder="Buscar cliente, teléfono, dirección…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className={inp} value={st} onChange={(e) => setSt(e.target.value as BookingStatus)}><option value="">Todos</option>{Object.entries(STATUS_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
        <button className={inp} onClick={csv}>Exportar CSV</button>
      </div>
      <div className="space-y-2">{rows.map((b) => <BookingCard key={b.id} b={b} onChange={reload} />)}</div>
      {!rows.length && <p className="text-chrome-500">No hay reservas.</p>}
    </>
  );
}

function SettingsPage() {
  const { settings, reloadSettings } = useApp();
  const [s, setS] = useState<Settings>(settings);
  const [saved, setSaved] = useState(false);
  useEffect(() => setS(settings), [settings]);
  const DAYS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
  const num = (k: keyof Settings) => <input type="number" className={`${inp} w-24`} value={s[k] as number} onChange={(e) => setS({ ...s, [k]: +e.target.value })} />;
  return (
    <>
      <H1>Ajustes</H1>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card p-5">
          <h2 className="mb-4 font-display text-xl font-bold uppercase">Horario</h2>
          <div className="space-y-2">
            {DAYS.map((d, i) => (
              <div key={d} className="flex items-center gap-2 text-sm">
                <label className="flex w-28 items-center gap-2"><input type="checkbox" className="accent-sky-400" checked={s.hours[i].enabled} onChange={(e) => setS({ ...s, hours: { ...s.hours, [i]: { ...s.hours[i], enabled: e.target.checked } } })} />{d}</label>
                <input type="time" className={inp} value={s.hours[i].open} onChange={(e) => setS({ ...s, hours: { ...s.hours, [i]: { ...s.hours[i], open: e.target.value } } })} />
                <input type="time" className={inp} value={s.hours[i].close} onChange={(e) => setS({ ...s, hours: { ...s.hours, [i]: { ...s.hours[i], close: e.target.value } } })} />
              </div>
            ))}
          </div>
        </div>
        <div className="card space-y-3 p-5 text-sm">
          <h2 className="mb-1 font-display text-xl font-bold uppercase">Capacidad y reglas</h2>
          <label className="flex items-center justify-between">Vans (servicios simultáneos) {num("capacity")}</label>
          <label className="flex items-center justify-between">Buffer de traslado (min) {num("bufferMin")}</label>
          <label className="flex items-center justify-between">Intervalo de horarios (min) {num("slotStepMin")}</label>
          <label className="flex items-center justify-between">Anticipación mínima (h) {num("leadHours")}</label>
          <label className="flex items-center justify-between">Días máximos a futuro {num("maxDaysAhead")}</label>
          <h2 className="pt-3 font-display text-xl font-bold uppercase">Depósito</h2>
          <label className="flex items-center gap-2"><input type="checkbox" className="accent-sky-400" checked={s.depositEnabled} onChange={(e) => setS({ ...s, depositEnabled: e.target.checked })} />Cobrar depósito (requiere Stripe)</label>
          <label className="flex items-center justify-between">Monto del depósito ($) {num("depositAmount")}</label>
        </div>
        <div className="card space-y-3 p-5 text-sm">
          <h2 className="font-display text-xl font-bold uppercase">Días bloqueados</h2>
          <p className="text-chrome-500">Fechas YYYY-MM-DD separadas por coma.</p>
          <textarea className={`${inp} h-20 w-full py-2`} value={s.blackouts.join(", ")} onChange={(e) => setS({ ...s, blackouts: e.target.value.split(",").map((x) => x.trim()).filter(Boolean) })} />
        </div>
        <div className="card space-y-3 p-5 text-sm">
          <h2 className="font-display text-xl font-bold uppercase">Zona de servicio</h2>
          <label className="flex items-center justify-between">Radio de cobertura (millas) {num("serviceRadiusMiles")}</label>
          <div className="grid grid-cols-2 gap-2">
            <label className="block">Centro · latitud<input type="number" step="0.0001" className={`${inp} mt-1 w-full`} value={s.serviceCenter.lat} onChange={(e) => setS({ ...s, serviceCenter: { ...s.serviceCenter, lat: +e.target.value } })} /></label>
            <label className="block">Centro · longitud<input type="number" step="0.0001" className={`${inp} mt-1 w-full`} value={s.serviceCenter.lng} onChange={(e) => setS({ ...s, serviceCenter: { ...s.serviceCenter, lng: +e.target.value } })} /></label>
          </div>
          <p className="text-chrome-500">Tip: en Google Maps, clic derecho sobre la base de la van → copia las coordenadas.</p>
          <h3 className="pt-2 font-semibold">Lista manual de ZIPs (opcional)</h3>
          <p className="text-chrome-500">Si escribes ZIPs aquí, <b>solo esos</b> se aceptan y se ignora el radio. Déjalo vacío para usar el radio.</p>
          <textarea className={`${inp} h-20 w-full py-2`} value={s.zips.join(", ")} onChange={(e) => setS({ ...s, zips: e.target.value.split(",").map((x) => x.trim()).filter(Boolean) })} />
        </div>
      </div>
      <button className="cut mt-6 h-11 bg-sky-400 px-6 font-semibold text-navy-950" onClick={async () => { await saveSettings(s); await reloadSettings(); setSaved(true); setTimeout(() => setSaved(false), 2000); }}>{saved ? "Guardado ✓" : "Guardar ajustes"}</button>
    </>
  );
}
