/**
 * Fondo ambiental: 3 halos de luz que derivan muy lento + retícula hexagonal tenue.
 * Solo gradientes y transform (GPU), sin blur ni JS por frame → no afecta el rendimiento.
 * Se congela con "reducir movimiento".
 */
export function AmbientBackground() {
  return (
    <div aria-hidden className="ambient pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <span className="ambient-orb ambient-orb--a" />
      <span className="ambient-orb ambient-orb--b" />
      <span className="ambient-orb ambient-orb--c" />
      <div className="hex-grid absolute inset-0 opacity-30 [mask-image:linear-gradient(180deg,transparent,#000_30%,#000_70%,transparent)]" />
    </div>
  );
}
