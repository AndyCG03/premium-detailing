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
    <div className="fixed inset-x-3 bottom-20 z-50 sm:bottom-6 sm:left-6 sm:right-auto sm:max-w-sm">
      <div className="card p-4 text-sm shadow-2xl">
        <p className="text-chrome-300">{tr("Usamos cookies esenciales y, si aceptas, de analítica.", "We use essential cookies and, with your consent, analytics.")} <Link to="/legal/cookies" className="text-sky-300">{tr("Más info", "Learn more")}</Link></p>
        <div className="mt-3 flex gap-2">
          <button onClick={() => set("essential")} className="h-10 flex-1 rounded-lg border border-chrome-300/20">{tr("Rechazar", "Decline")}</button>
          <button onClick={() => set("all")} className="h-10 flex-1 rounded-lg bg-sky-400 font-semibold text-navy-950">{tr("Aceptar", "Accept")}</button>
        </div>
      </div>
    </div>
  );
}
