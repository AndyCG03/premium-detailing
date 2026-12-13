import { useEffect } from "react";
import { Link } from "react-router-dom";
import { MapPin, Navigation } from "lucide-react";
import { Hero, PromoBanner } from "../sections/Hero";
import { Results, TrustBar } from "../sections/Results";
import { Compare, Fleet, Membership, PaintPricing, Pricing } from "../sections/Pricing";
import { FAQ, FinalCTA, Guarantee, Process, Reviews, ServiceArea } from "../sections/Trust";
import { Reveal, SectionHead } from "../components/ui";
import { useLang } from "../i18n";
import { cityLinks, type PageDef } from "../seo/pages";
import { milesBetween } from "../lib/coverage";

const HOUSTON = { lat: 29.7604, lng: -95.3698 };

/** Página por ciudad (SEO local): contenido propio de la ciudad + secciones comunes. */
export function CityPage({ page }: { page: PageDef }) {
  const { tr, lang } = useLang();
  const c = page.city!;
  const miles = Math.round(milesBetween(HOUSTON, c));
  useEffect(() => {
    document.title = page.title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", page.description);
  }, [page]);

  return (
    <>
      <Hero h1={page.h1} subtitle={c.note[lang]} />
      <PromoBanner />
      <Pricing />
      <Compare />
      <PaintPricing />
      <Membership />
      <section className="section pb-0">
        <div className="container-p">
          <SectionHead eyebrow={`${c.name}, TX`} title={<>{tr("Dónde trabajamos en", "Where we work in")} <span className="text-sky-400">{c.name}</span></>}
            sub={c.slug === "houston"
              ? tr("Servicio a domicilio en todo Houston y su área metropolitana.", "Mobile service across Houston and the metro area.")
              : tr(`A unas ${miles} millas del centro de Houston, dentro de nuestra zona de servicio.`, `About ${miles} miles from Downtown Houston, inside our service area.`)} />
          <div className="grid gap-4 md:grid-cols-2">
            <Reveal className="card p-5">
              <p className="mb-3 flex items-center gap-2 font-display text-lg font-bold uppercase"><MapPin size={18} className="text-sky-400" />{tr("Zonas y vecindarios", "Areas & neighborhoods")}</p>
              <ul className="flex flex-wrap gap-2">{c.areas.map((a) => <li key={a} className="rounded-full border border-chrome-300/15 px-3 py-1 text-sm text-chrome-300">{a}</li>)}</ul>
            </Reveal>
            <Reveal className="card p-5" delay={0.08}>
              <p className="mb-3 flex items-center gap-2 font-display text-lg font-bold uppercase"><Navigation size={18} className="text-sky-400" />{tr("Códigos postales", "ZIP codes")}</p>
              <ul className="flex flex-wrap gap-2">{c.zips.map((z) => <li key={z} className="rounded-full bg-navy-900 px-3 py-1 text-sm tabular-nums text-chrome-300">{z}</li>)}</ul>
              <p className="mt-3 text-xs text-chrome-500">{tr("¿Tu ZIP no aparece? Revísalo abajo en el mapa.", "Don't see your ZIP? Check it on the map below.")}</p>
            </Reveal>
          </div>
        </div>
      </section>
      <Process />
      <Fleet />
      <TrustBar />
      <Results />
      <Reviews />
      <Guarantee />
      <ServiceArea initialZip={c.zips[0]} />
      <FAQ />
      <OtherCities current={page.path} />
      <FinalCTA />
    </>
  );
}

/** Enlaces internos a las demás ciudades (ayuda a Google a descubrir y relacionar las páginas). */
export function OtherCities({ current }: { current?: string }) {
  const { tr, lang } = useLang();
  return (
    <section className="section pb-0">
      <div className="container-p">
        <p className="eyebrow mb-4">{tr("También vamos a", "We also serve")}</p>
        <div className="flex flex-wrap gap-2">
          {cityLinks(lang).filter((p) => p.path !== current).map((p) => (
            <Link key={p.path} to={p.path} className="rounded-full border border-chrome-300/20 px-4 py-2 text-sm font-medium text-chrome-300 transition-colors hover:border-sky-400 hover:text-sky-300">
              {p.city!.name}, TX
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
