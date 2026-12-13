import { useEffect, useState } from "react";

// Señal de "pantalla de carga retirada" para arrancar animaciones de entrada a la vista del usuario.
let ready = false;
const subs = new Set<() => void>();
export function markBootReady() { ready = true; subs.forEach((f) => f()); subs.clear(); }
export function useBootReady() {
  const [r, setR] = useState(ready);
  useEffect(() => { if (ready) { setR(true); return; } const f = () => setR(true); subs.add(f); return () => { subs.delete(f); }; }, []);
  return r;
}
