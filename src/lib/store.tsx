import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { PLANS, type Plan, type VehicleType } from "../data/services";
import { DEFAULT_SETTINGS, getSettings } from "./repo";
import type { Settings } from "./types";

/** Lo que el cliente ya eligió en la página; `size` es el índice en PAINT_SIZES. */
export type BookingPreset = { planId?: string; addonIds?: string[]; size?: number };

type Ctx = {
  vehicle: VehicleType;
  setVehicle: (v: VehicleType) => void;
  settings: Settings;
  reloadSettings: () => Promise<void>;
  plans: Plan[];
  bookingOpen: boolean;
  openBooking: (preset?: BookingPreset) => void;
  closeBooking: () => void;
  preset: BookingPreset;
};

const AppCtx = createContext<Ctx | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [vehicle, setVehicle] = useState<VehicleType>("sedan");
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [preset, setPreset] = useState<BookingPreset>({});

  const reloadSettings = async () => setSettings(await getSettings());
  useEffect(() => { void reloadSettings(); }, []);

  // Los precios se editan en Admin › Contenido › Planes (se aplican a PLANS al cargar).
  const plans = useMemo(() => [...PLANS], []);

  useEffect(() => {
    document.documentElement.style.overflow = bookingOpen ? "hidden" : "";
  }, [bookingOpen]);

  return (
    <AppCtx.Provider
      value={{
        vehicle, setVehicle, settings, reloadSettings, plans, bookingOpen, preset,
        openBooking: (p = {}) => { setPreset(p); setBookingOpen(true); },
        closeBooking: () => setBookingOpen(false),
      }}
    >
      {children}
    </AppCtx.Provider>
  );
}

export const useApp = () => {
  const c = useContext(AppCtx);
  if (!c) throw new Error("useApp fuera de AppProvider");
  return c;
};

export const planPrice = (p: Plan, v: VehicleType) => ({ price: p.prices[v], promo: p.promo?.[v] });
