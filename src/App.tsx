import { Suspense, lazy, useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { motion } from "motion/react";
import { AppProvider } from "./lib/store";
import { LangProvider } from "./i18n";
import { AmbientBackground } from "./components/AmbientBackground";
import { Header, MobileBar, WhatsAppFab } from "./components/Header";
import { Footer } from "./components/Footer";
import { BookingWizard } from "./components/BookingWizard";
import { CookieBanner } from "./components/CookieBanner";
import { Home } from "./pages/Home";
import { LegalPage } from "./pages/legal/Legal";
import { CityPage } from "./pages/CityPage";
import { PAGES } from "./seo/pages";
const AdminApp = lazy(() => import("./pages/admin/Admin").then((m) => ({ default: m.AdminApp })));

function ScrollToHash() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) setTimeout(() => document.querySelector(hash)?.scrollIntoView({ behavior: "smooth" }), 80);
    else window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

export function App() {
  const { pathname } = useLocation();
  const admin = pathname.startsWith("/admin");
  return (
    <LangProvider>
    <AppProvider>
      <ScrollToHash />
      {admin ? (
        <Routes><Route path="/admin/*" element={<Suspense fallback={null}><AdminApp /></Suspense>} /></Routes>
      ) : (
        <>
          <AmbientBackground />
          <Header />
          <motion.main key={pathname} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6, ease: "easeOut" }}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/es" element={<Home />} />
              {PAGES.filter((p) => p.kind === "city").map((p) => <Route key={p.path} path={p.path} element={<CityPage page={p} />} />)}
              <Route path="/reservar" element={<Home openBooking />} />
              <Route path="/legal/:slug" element={<LegalPage />} />
              <Route path="*" element={<Home />} />
            </Routes>
          </motion.main>
          <Footer />
          <MobileBar />
          <WhatsAppFab />
          <BookingWizard />
          <CookieBanner />
        </>
      )}
    </AppProvider>
    </LangProvider>
  );
}
