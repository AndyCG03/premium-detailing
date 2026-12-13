import type { VehicleType } from "../data/services";

export type BookingStatus = "pending" | "confirmed" | "on_the_way" | "in_progress" | "completed" | "cancelled" | "no_show";

export const STATUS_LABEL: Record<BookingStatus, string> = {
  pending: "Pendiente",
  confirmed: "Confirmada",
  on_the_way: "En camino",
  in_progress: "En proceso",
  completed: "Completada",
  cancelled: "Cancelada",
  no_show: "No-show",
};

export type Booking = {
  id: string;
  createdAt: string;
  startsAt: string; // ISO
  endsAt: string; // ISO (incluye duración del servicio, sin buffer)
  status: BookingStatus;
  vehicleType: VehicleType;
  vehicle: { make: string; model: string; year: string };
  planId: string;
  planName: string;
  addons: { id: string; name: string; price: number }[];
  condition: "normal" | "pets" | "very_dirty";
  address: string;
  zip: string;
  customer: { name: string; phone: string; email: string; smsOptIn: boolean };
  notes: string;
  subtotal: number;
  depositAmount: number;
  internalNotes?: string;
};

export type DayRule = { open: string; close: string; enabled: boolean }; // "08:00"

export type Settings = {
  hours: Record<number, DayRule>; // 0 = domingo
  capacity: number; // vans simultáneas
  bufferMin: number; // traslado entre citas
  slotStepMin: number;
  leadHours: number; // anticipación mínima
  maxDaysAhead: number;
  blackouts: string[]; // "2026-12-25"
  zips: string[]; // si tiene ZIPs, solo esos se aceptan (ignora el radio)
  serviceCenter: { lat: number; lng: number }; // centro de la zona de servicio
  serviceRadiusMiles: number; // radio de cobertura en millas
  depositEnabled: boolean;
  depositAmount: number;
  priceOverrides: Record<string, Partial<Record<VehicleType, number>>>;
};
