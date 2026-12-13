import { useEffect } from "react";
import { Hero, PromoBanner } from "../sections/Hero";
import { Results, TrustBar } from "../sections/Results";
import { Addons, CommercialPricing, Compare, Fleet, Membership, PaintPricing, Pricing } from "../sections/Pricing";
import { FAQ, FinalCTA, Guarantee, Process, Reviews, ServiceArea } from "../sections/Trust";
import { useApp } from "../lib/store";
import { useLang } from "../i18n";
import { SEO } from "../data/content";
import { useLocation } from "react-router-dom";
import { pageFor } from "../seo/pages";

export function Home({ openBooking = false }: { openBooking?: boolean }) {
  const app = useApp();
  const { tr } = useLang();
  const page = pageFor(useLocation().pathname);
  useEffect(() => {
    document.title = tr(SEO.title);
    document.querySelector('meta[name="description"]')?.setAttribute("content", tr(SEO.description));
  });
  useEffect(() => { if (openBooking) app.openBooking(); }, [openBooking]); // eslint-disable-line
  return (
    <>
      <Hero h1={page?.h1} />
      <PromoBanner />
      <Pricing />
      <Compare />
      <PaintPricing />
      <CommercialPricing />
      <Membership />
      <Addons />
      <Process />
      <Fleet />
      <TrustBar />
      <Results />
      <Reviews />
      <Guarantee />
      <ServiceArea />
      <FAQ />
      <FinalCTA />
    </>
  );
}
