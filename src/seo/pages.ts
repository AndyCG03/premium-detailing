// Mapa de páginas indexables (SEO). Lo usan la app (rutas, idioma, títulos) y el prerender del build.
// Sin dependencias del navegador: se importa también desde scripts/prerender.ts en Node.
import type { Lang } from "../i18n-types";

export const SITE_URL = "https://www.premiumdetailwork.com";

export type City = {
  slug: string;
  name: string;
  lat: number;
  lng: number;
  zips: string[];
  areas: string[];
  note: { es: string; en: string }; // párrafo propio de la ciudad (contenido único)
};

// ⚠️ Ciudades objetivo (todas dentro del radio de servicio desde Houston). Para agregar una, cópiala y ajusta.
export const CITIES: City[] = [
  {
    slug: "houston", name: "Houston", lat: 29.7604, lng: -95.3698,
    zips: ["77002", "77004", "77006", "77007", "77008", "77019", "77024", "77027", "77056", "77057", "77098"],
    areas: ["The Heights", "Montrose", "River Oaks", "Memorial", "Galleria / Uptown", "Midtown", "Downtown", "Spring Branch"],
    note: {
      es: "Atendemos todo Houston: desde casas en The Heights y River Oaks hasta oficinas en Downtown y la Galleria. Llegamos con la van equipada y trabajamos en tu entrada o estacionamiento mientras sigues con tu día.",
      en: "We cover all of Houston, from homes in The Heights and River Oaks to offices Downtown and around the Galleria. Our fully equipped van works in your driveway or parking lot while you get on with your day.",
    },
  },
  {
    slug: "katy", name: "Katy", lat: 29.7858, lng: -95.8245,
    zips: ["77449", "77450", "77493", "77494"],
    areas: ["Cinco Ranch", "Cross Creek Ranch", "Grand Lakes", "Elyson", "Old Katy"],
    note: {
      es: "En Katy muchas familias tienen SUVs de 3 filas y trocas que pasan horas en la I-10. Nuestro Full Detail y el plan mensual son los favoritos para mantenerlas impecables sin salir de casa.",
      en: "Katy families drive a lot of 3-row SUVs and trucks that spend hours on I-10. Our Full Detail and monthly plan are the go-to options to keep them spotless without leaving home.",
    },
  },
  {
    slug: "sugar-land", name: "Sugar Land", lat: 29.6197, lng: -95.6349,
    zips: ["77478", "77479", "77498"],
    areas: ["First Colony", "Telfair", "Riverstone", "New Territory", "Sugar Land Town Square"],
    note: {
      es: "En Sugar Land hacemos detailing en tu casa u oficina, ideal si trabajas cerca de Town Square o vives en First Colony, Telfair o Riverstone. Protección de pintura contra el sol de Texas incluida en Premium Detail.",
      en: "In Sugar Land we detail at your home or office, perfect if you work near Town Square or live in First Colony, Telfair or Riverstone. Paint protection against the Texas sun is included in Premium Detail.",
    },
  },
  {
    slug: "cypress", name: "Cypress", lat: 29.9691, lng: -95.6972,
    zips: ["77429", "77433"],
    areas: ["Bridgeland", "Towne Lake", "Fairfield", "Coles Crossing", "Blackhorse Ranch"],
    note: {
      es: "Cypress tiene comunidades con HOA como Bridgeland y Towne Lake: trabajamos de forma ordenada y con control del agua de lavado para no dejar rastro en tu entrada.",
      en: "Cypress has HOA communities like Bridgeland and Towne Lake, so we work tidy and control our wash water to leave no trace on your driveway.",
    },
  },
  {
    slug: "pearland", name: "Pearland", lat: 29.5636, lng: -95.2860,
    zips: ["77581", "77584", "77588"],
    areas: ["Shadow Creek Ranch", "Silverlake", "Southdown", "Green Tee Terrace"],
    note: {
      es: "En Pearland atendemos Shadow Creek Ranch, Silverlake y alrededores. Si tienes mascotas, nuestro servicio de remoción de pelo deja el interior como nuevo.",
      en: "In Pearland we serve Shadow Creek Ranch, Silverlake and nearby. If you have pets, our pet hair removal service leaves the interior like new.",
    },
  },
  {
    slug: "the-woodlands", name: "The Woodlands", lat: 30.1658, lng: -95.4613,
    zips: ["77380", "77381", "77382", "77384", "77385"],
    areas: ["Sterling Ridge", "Creekside Park", "Alden Bridge", "Panther Creek", "Town Center"],
    note: {
      es: "En The Woodlands el polen y la sombra de los árboles dejan la pintura opaca y pegajosa. Descontaminación, clay bar y sellador (Premium Detail) devuelven el brillo y la protegen.",
      en: "In The Woodlands, pollen and tree sap leave paint dull and sticky. Decontamination, clay bar and sealant (Premium Detail) bring back the shine and protect it.",
    },
  },
];

export type PageDef = {
  path: string;
  lang: Lang;
  alt: string; // misma página en el otro idioma
  kind: "home" | "city";
  city?: City;
  title: string;
  description: string;
  h1: string;
};

const cityPathEn = (c: City) => `/mobile-detailing/${c.slug}`;
const cityPathEs = (c: City) => `/es/lavado-a-domicilio/${c.slug}`;

export const PAGES: PageDef[] = [
  {
    path: "/", lang: "en", alt: "/es", kind: "home",
    title: "Mobile Car Detailing & Premium Car Wash in Houston, TX | Premium",
    description: "Premium mobile car detailing and hand wash at your home or office in Houston. Cars, SUVs, trucks & vans. Book online or call (346) 846-2792.",
    h1: "Mobile car detailing in Houston",
  },
  {
    path: "/es", lang: "es", alt: "/", kind: "home",
    title: "Lavado y Detallado de Carros a Domicilio en Houston | Premium",
    description: "Lavado de carros y detailing premium a domicilio en Houston: autos, SUVs, trocas y vans. Reserva en línea o llama al (346) 846-2792.",
    h1: "Detailing móvil en todo Houston",
  },
  ...CITIES.flatMap((c): PageDef[] => [
    {
      path: cityPathEn(c), lang: "en", alt: cityPathEs(c), kind: "city", city: c,
      title: `Mobile Car Detailing in ${c.name}, TX | Premium Auto & Trucks`,
      description: `Premium mobile car detailing and car wash in ${c.name}, TX. We come to your home or office: cars, SUVs, trucks & vans. Call (346) 846-2792.`,
      h1: `Mobile car detailing in ${c.name}, TX`,
    },
    {
      path: cityPathEs(c), lang: "es", alt: cityPathEn(c), kind: "city", city: c,
      title: `Lavado de Carros a Domicilio en ${c.name}, TX | Premium`,
      description: `Lavado y detallado de carros a domicilio en ${c.name}, TX. Vamos a tu casa u oficina: autos, SUVs, trocas y vans. Llama al (346) 846-2792.`,
      h1: `Detailing móvil en ${c.name}, TX`,
    },
  ]),
];

const norm = (p: string) => (p.length > 1 ? p.replace(/\/+$/, "") : p);
export const pageFor = (path: string) => PAGES.find((p) => p.path === norm(path));
export const cityLinks = (lang: Lang) => PAGES.filter((p) => p.kind === "city" && p.lang === lang);
