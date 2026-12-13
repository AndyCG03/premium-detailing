import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./index.css";
import { App } from "./App";
import { markBootReady } from "./lib/boot";
import { detectedLang } from "./i18n";
import { loadContent } from "./lib/content";

// Retira la pantalla de carga cuando hay fuentes + emblema listos (mín. 500 ms, máx. 4 s)
function hideBoot() {
  const boot = document.getElementById("boot");
  if (!boot) { markBootReady(); return; }
  const t0 = performance.now();
  const emblem = new Image();
  emblem.src = "/assets/logos/emblem.png";
  const ready = Promise.all([document.fonts?.ready, emblem.decode().catch(() => undefined), detectedLang]);
  const timeout = new Promise((r) => setTimeout(r, 4000));
  Promise.race([ready, timeout]).then(() => {
    setTimeout(() => {
      boot.classList.add("boot-out");
      markBootReady();
      setTimeout(() => boot.remove(), 700);
    }, Math.max(0, 500 - (performance.now() - t0)));
  });
}

// Primero se aplica el contenido del backoffice; luego se pinta el sitio (la pantalla de carga cubre la espera).
loadContent().finally(() => {
  createRoot(document.getElementById("root")!).render(
    <StrictMode>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </StrictMode>,
  );
  hideBoot();
});
