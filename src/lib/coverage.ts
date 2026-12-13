// Cobertura por código postal: ZIP → coordenadas (api.zippopotam.us, gratis, sin API key)
// → distancia en millas al centro de servicio → dentro / fuera del radio.
// Si Admin › Ajustes tiene una lista de ZIPs, esa lista manda (permite incluir o limitar zonas a mano).
import { useEffect, useState } from "react";
import type { Settings } from "./types";

export type ZipPlace = { zip: string; city: string; state: string; lat: number; lng: number };
export type Coverage =
  | { status: "idle" }
  | { status: "checking" }
  | { status: "invalid" } // ZIP inexistente
  | { status: "inside"; place: ZipPlace; miles: number }
  | { status: "outside"; place: ZipPlace; miles: number }
  | { status: "error" }; // sin conexión al servicio de ZIPs

const cache = new Map<string, ZipPlace | null>();

export async function lookupZip(zip: string): Promise<ZipPlace | null> {
  if (cache.has(zip)) return cache.get(zip)!;
  const r = await fetch(`https://api.zippopotam.us/us/${zip}`);
  if (r.status === 404) { cache.set(zip, null); return null; }
  if (!r.ok) throw new Error(`zip lookup ${r.status}`);
  const j = (await r.json()) as { places: { "place name": string; "state abbreviation": string; latitude: string; longitude: string }[] };
  const p = j.places[0];
  const place = { zip, city: p["place name"], state: p["state abbreviation"], lat: +p.latitude, lng: +p.longitude };
  cache.set(zip, place);
  return place;
}

export function milesBetween(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 3958.8, rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad, dLng = (b.lng - a.lng) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export async function checkCoverage(zip: string, s: Settings): Promise<Coverage> {
  if (!/^\d{5}$/.test(zip)) return { status: "idle" };
  let place: ZipPlace | null;
  try { place = await lookupZip(zip); } catch { return { status: "error" }; }
  if (!place) return { status: "invalid" };
  const miles = Math.round(milesBetween(s.serviceCenter, place));
  const inside = s.zips.length > 0 ? s.zips.includes(zip) : miles <= s.serviceRadiusMiles;
  return { status: inside ? "inside" : "outside", place, miles };
}

/** Hook: revisa cobertura cada vez que el ZIP llega a 5 dígitos. */
export function useCoverage(zip: string, s: Settings): Coverage {
  const [c, setC] = useState<Coverage>({ status: "idle" });
  useEffect(() => {
    if (!/^\d{5}$/.test(zip)) { setC({ status: "idle" }); return; }
    let alive = true;
    setC({ status: "checking" });
    checkCoverage(zip, s).then((r) => alive && setC(r));
    return () => { alive = false; };
  }, [zip, s.serviceRadiusMiles, s.serviceCenter.lat, s.serviceCenter.lng, s.zips.join(",")]); // eslint-disable-line
  return c;
}
