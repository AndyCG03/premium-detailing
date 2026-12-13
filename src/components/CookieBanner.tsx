import { useState } from "react";
import { Link } from "react-router-dom";
import { useLang } from "../i18n";

const KEY = "premium.cookies";
const get = () => { try { return localStorage.getItem(KEY); } catch { return "x"; } };

export function CookieBanner() {
  const { tr } = useLang();
  const [v, setV] = useState(get);
  if (v) return null;
  const set = (val: "all" | "essential") => { try { localStorage.setItem(KEY, val); } catch { /* */ } setV(val); /* TODO: cargar GA4/Meta Pixel solo si val === "all" */ };
  return (
    <div className="fixed inset-x-3 bottom-20 z-50 sm:bottom-6 sm:left-6 sm:right-auto sm:max-w-lg">
      <div className="card flex items-center gap-3 p-3 text-xs shadow-2xl sm:text-sm">
        <p className="flex-1 text-chrome-300">{tr("Usamos cookies esenciales y, si aceptas, de analítica.", "We use essential cookies and, with your consent, analytics.")} <Link to="/legal/cookies" className="text-sky-300">{tr("Más info", "Learn more")}</Link></p>
        <div className="flex shrink-0 gap-2">
          <button onClick={() => set("essential")} className="h-10 rounded-lg border border-chrome-300/20 px-3">{tr("Rechazar", "Decline")}</button>
          <button onClick={() => set("all")} className="h-10 rounded-lg bg-sky-400 px-3 font-semibold text-navy-950">{tr("Aceptar", "Accept")}</button>
        </div>
      </div>
    </div>
  );
}
