// Capa de datos. Si existen VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY usa Supabase;
// si no, funciona en "modo demo" guardando todo en localStorage de este navegador.
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Booking, BookingStatus, Settings } from "./types";

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
export const supabase: SupabaseClient | null = url && key ? createClient(url, key) : null;
export const isDemo = !supabase;

// ⚠️ Horario y reglas por defecto — editar en Admin › Ajustes (o aquí)
export const DEFAULT_SETTINGS: Settings = {
  hours: {
    0: { enabled: false, open: "09:00", close: "15:00" },
    1: { enabled: true, open: "08:00", close: "18:00" },
    2: { enabled: true, open: "08:00", close: "18:00" },
    3: { enabled: true, open: "08:00", close: "18:00" },
    4: { enabled: true, open: "08:00", close: "18:00" },
    5: { enabled: true, open: "08:00", close: "18:00" },
    6: { enabled: true, open: "08:00", close: "16:00" },
  },
  capacity: 1, // 1 van
  bufferMin: 45,
  slotStepMin: 30,
  leadHours: 12,
  maxDaysAhead: 45,
  blackouts: [],
  zips: [],
  serviceCenter: { lat: 29.7604, lng: -95.3698 }, // Downtown Houston — ⚠️ cambiar a la base de la van
  serviceRadiusMiles: 35, // ⚠️ confirmar con el cliente
  depositEnabled: false, // depósito por definir
  depositAmount: 0,
  priceOverrides: {},
};

const LS_B = "premium.bookings";
const LS_S = "premium.settings";
const read = <T,>(k: string, fb: T): T => {
  try { const v = localStorage.getItem(k); return v ? (JSON.parse(v) as T) : fb; } catch { return fb; }
};
const write = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sin storage */ } };

// ---------- mapeo Supabase ----------
type Row = {
  id: string; created_at: string; starts_at: string; ends_at: string; status: BookingStatus;
  vehicle_type: Booking["vehicleType"]; vehicle: Booking["vehicle"]; plan_id: string; plan_name: string;
  addons: Booking["addons"]; condition: Booking["condition"]; address: string; zip: string;
  customer: Booking["customer"]; notes: string; subtotal: number; deposit_amount: number; internal_notes: string | null;
};
const fromRow = (r: Row): Booking => ({
  id: r.id, createdAt: r.created_at, startsAt: r.starts_at, endsAt: r.ends_at, status: r.status,
  vehicleType: r.vehicle_type, vehicle: r.vehicle, planId: r.plan_id, planName: r.plan_name, addons: r.addons,
  condition: r.condition, address: r.address, zip: r.zip, customer: r.customer, notes: r.notes,
  subtotal: r.subtotal, depositAmount: r.deposit_amount, internalNotes: r.internal_notes ?? "",
});
const toRow = (b: Booking): Omit<Row, "id" | "created_at"> => ({
  starts_at: b.startsAt, ends_at: b.endsAt, status: b.status, vehicle_type: b.vehicleType, vehicle: b.vehicle,
  plan_id: b.planId, plan_name: b.planName, addons: b.addons, condition: b.condition, address: b.address, zip: b.zip,
  customer: b.customer, notes: b.notes, subtotal: b.subtotal, deposit_amount: b.depositAmount, internal_notes: b.internalNotes ?? null,
});

// ---------- API ----------
export async function getSettings(): Promise<Settings> {
  if (supabase) {
    const { data } = await supabase.from("settings").select("data").eq("id", 1).maybeSingle();
    return { ...DEFAULT_SETTINGS, ...((data?.data as Partial<Settings>) ?? {}) };
  }
  return { ...DEFAULT_SETTINGS, ...read<Partial<Settings>>(LS_S, {}) };
}

export async function saveSettings(s: Settings) {
  if (supabase) {
    const { error } = await supabase.from("settings").upsert({ id: 1, data: s });
    if (error) throw error;
    return;
  }
  write(LS_S, s);
}

/** Intervalos ocupados de un día (públicos, sin datos personales). */
export async function getBusy(dayStartISO: string, dayEndISO: string): Promise<{ start: string; end: string }[]> {
  if (supabase) {
    const { data, error } = await supabase.rpc("busy_slots", { from_ts: dayStartISO, to_ts: dayEndISO });
    if (error) throw error;
    return (data as { starts_at: string; ends_at: string }[]).map((r) => ({ start: r.starts_at, end: r.ends_at }));
  }
  return read<Booking[]>(LS_B, [])
    .filter((b) => !["cancelled", "no_show"].includes(b.status) && b.startsAt < dayEndISO && b.endsAt > dayStartISO)
    .map((b) => ({ start: b.startsAt, end: b.endsAt }));
}

export async function createBooking(b: Omit<Booking, "id" | "createdAt" | "status">): Promise<Booking> {
  if (supabase) {
    const { data, error } = await supabase.rpc("create_booking", { payload: toRow({ ...b, id: "", createdAt: "", status: "pending" }) });
    if (error) throw error;
    return { ...b, id: data as string, createdAt: new Date().toISOString(), status: "pending" };
  }
  const all = read<Booking[]>(LS_B, []);
  const clash = all.some((x) => !["cancelled", "no_show"].includes(x.status) && x.startsAt < b.endsAt && x.endsAt > b.startsAt);
  if (clash) throw new Error("Ese horario acaba de ocuparse. Elige otro, por favor.");
  const booking: Booking = { ...b, id: crypto.randomUUID(), createdAt: new Date().toISOString(), status: "pending" };
  write(LS_B, [...all, booking]);
  return booking;
}

export async function listBookings(): Promise<Booking[]> {
  if (supabase) {
    const { data, error } = await supabase.from("bookings").select("*").order("starts_at");
    if (error) throw error;
    return (data as Row[]).map(fromRow);
  }
  return read<Booking[]>(LS_B, []).sort((a, b) => a.startsAt.localeCompare(b.startsAt));
}

export async function updateBooking(id: string, patch: Partial<Booking>) {
  if (supabase) {
    const current = (await listBookings()).find((b) => b.id === id);
    if (!current) return;
    const { error } = await supabase.from("bookings").update(toRow({ ...current, ...patch })).eq("id", id);
    if (error) throw error;
    return;
  }
  write(LS_B, read<Booking[]>(LS_B, []).map((b) => (b.id === id ? { ...b, ...patch } : b)));
}

// ---------- disponibilidad ----------
const pad = (n: number) => String(n).padStart(2, "0");
export const ymd = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export function dayOpen(s: Settings, d: Date) {
  const rule = s.hours[d.getDay()];
  const max = new Date(); max.setDate(max.getDate() + s.maxDaysAhead);
  if (!rule?.enabled || s.blackouts.includes(ymd(d)) || d > max) return false;
  // descarta días cuyo cierre ya cae antes de la anticipación mínima (p. ej. hoy por la tarde)
  const [h, m] = rule.close.split(":").map(Number);
  const close = new Date(d); close.setHours(h, m, 0, 0);
  return close.getTime() > Date.now() + s.leadHours * 3600_000;
}

export async function getSlots(s: Settings, day: Date, durationMin: number): Promise<Date[]> {
  if (!dayOpen(s, day)) return [];
  const rule = s.hours[day.getDay()];
  const at = (hhmm: string) => { const [h, m] = hhmm.split(":").map(Number); const x = new Date(day); x.setHours(h, m, 0, 0); return x; };
  const open = at(rule.open), close = at(rule.close);
  const busy = await getBusy(open.toISOString(), close.toISOString());
  const earliest = Date.now() + s.leadHours * 3600_000;
  const out: Date[] = [];
  for (let t = open.getTime(); t + durationMin * 60_000 <= close.getTime(); t += s.slotStepMin * 60_000) {
    if (t < earliest) continue;
    const start = t - s.bufferMin * 60_000, end = t + (durationMin + s.bufferMin) * 60_000;
    const overlapping = busy.filter((b) => new Date(b.start).getTime() < end && new Date(b.end).getTime() > start).length;
    if (overlapping < s.capacity) out.push(new Date(t));
  }
  return out;
}
