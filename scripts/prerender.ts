/**
 * Prerender SEO (se ejecuta después de `vite build`).
 * Por cada página indexable (src/seo/pages.ts) genera dist/<ruta>/index.html con:
 *  - <title>, description, canonical, hreflang, Open Graph/Twitter y <html lang>
 *  - JSON-LD: AutoWash/LocalBusiness, FAQPage y BreadcrumbList
 *  - contenido HTML estático (H1, servicios con precios, zonas, FAQ) para buscadores y previews
 * Además genera sitemap.xml y robots.txt. Si hay Supabase configurado, aplica el contenido del backoffice.
 * React reemplaza el contenido estático al cargar (mismo contenido → no es cloaking).
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { BUSINESS } from "../src/config/business";
import { COMMERCIAL_PLANS, MAINTENANCE, MEMBERSHIP, PLANS, VEHICLES } from "../src/data/services";
import { FAQS, SEO } from "../src/data/content";
import { applyContent, type SiteContent } from "../src/lib/content-core";
import { CITIES, PAGES, SITE_URL, type PageDef } from "../src/seo/pages";

const DIST = join(process.cwd(), "dist");
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const today = new Date().toISOString().slice(0, 10);
const abs = (p: string) => `${SITE_URL}${p === "/" ? "/" : p}`;

async function loadSaved() {
  const url = process.env.VITE_SUPABASE_URL, key = process.env.VITE_SUPABASE_ANON_KEY;
  if (!url || !key) { console.log("[prerender] sin Supabase: contenido por defecto"); return; }
  try {
    const r = await fetch(`${url}/rest/v1/site_content?select=data&id=eq.1`, { headers: { apikey: key } });
    const rows = (await r.json()) as { data: Partial<SiteContent> }[];
    if (rows[0]?.data) { applyContent(rows[0].data); console.log("[prerender] contenido del backoffice aplicado"); }
  } catch (e) { console.warn("[prerender] no se pudo leer Supabase:", e); }
}

const minPrice = (prices: Record<string, number>) => Math.min(...Object.values(prices).filter((n) => n > 0));

function jsonLd(page: PageDef) {
  const lang = page.lang;
  const business = {
    "@context": "https://schema.org",
    "@type": ["AutoWash", "LocalBusiness"],
    "@id": `${SITE_URL}/#business`,
    name: BUSINESS.name,
    alternateName: "Premium Detail Work",
    slogan: BUSINESS.tagline,
    url: `${SITE_URL}/`,
    logo: `${SITE_URL}/assets/logos/emblem.png`,
    image: `${SITE_URL}/og-es.jpg`,
    telephone: BUSINESS.phoneE164,
    priceRange: "$$",
    currenciesAccepted: "USD",
    knowsLanguage: ["en", "es"],
    address: { "@type": "PostalAddress", addressLocality: "Houston", addressRegion: "TX", addressCountry: "US" },
    geo: { "@type": "GeoCoordinates", latitude: 29.7604, longitude: -95.3698 },
    areaServed: CITIES.map((c) => ({ "@type": "City", name: `${c.name}, TX` })),
    openingHoursSpecification: [
      { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "08:00", closes: "18:00" },
      { "@type": "OpeningHoursSpecification", dayOfWeek: "Saturday", opens: "08:00", closes: "16:00" },
    ],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: lang === "es" ? "Servicios de detailing a domicilio" : "Mobile detailing services",
      itemListElement: [
        ...COMMERCIAL_PLANS.map((p) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: p.name[lang], description: p.includes.map((i) => i[lang]).join("; ") }, price: p.price, priceCurrency: "USD" })),
        ...PLANS.map((p) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: p.name, description: p.tagline[lang] }, priceSpecification: { "@type": "PriceSpecification", minPrice: minPrice(p.prices), priceCurrency: "USD" } })),
        { "@type": "Offer", itemOffered: { "@type": "Service", name: MAINTENANCE.name }, priceSpecification: { "@type": "PriceSpecification", minPrice: minPrice(MAINTENANCE.prices), priceCurrency: "USD" } },
        { "@type": "Offer", itemOffered: { "@type": "Service", name: lang === "es" ? "Detailing de flotas" : "Fleet detailing" } },
      ],
    },
    sameAs: [BUSINESS.instagram, BUSINESS.tiktok, BUSINESS.facebook, BUSINESS.googleReviewsUrl].filter((u) => u && !u.includes("TODO")),
  };
  const faq = {
    "@context": "https://schema.org", "@type": "FAQPage",
    mainEntity: FAQS.map((f) => ({ "@type": "Question", name: f.q[lang], acceptedAnswer: { "@type": "Answer", text: f.a[lang] } })),
  };
  const blocks: object[] = [business, faq];
  if (page.kind === "city") {
    blocks.push({
      "@context": "https://schema.org", "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Premium", item: abs(lang === "es" ? "/es" : "/") },
        { "@type": "ListItem", position: 2, name: page.city!.name, item: abs(page.path) },
      ],
    });
  }
  return blocks.map((b) => `<script type="application/ld+json">${JSON.stringify(b)}</script>`).join("\n    ");
}

function head(page: PageDef) {
  const isHome = page.kind === "home";
  const title = isHome ? SEO.title[page.lang] : page.title;
  const desc = isHome ? SEO.description[page.lang] : page.description;
  const enPath = page.lang === "en" ? page.path : page.alt;
  const esPath = page.lang === "es" ? page.path : page.alt;
  // La vista previa al compartir (WhatsApp, Facebook…) va siempre en español
  const esPage = page.lang === "es" ? page : PAGES.find((p) => p.path === page.alt)!;
  // Inicio: título/descr. para compartir (Admin › SEO). Ciudades: el mismo título con la ciudad.
  const ogTitle = esPage.kind === "home" ? SEO.share.title : `${SEO.share.title.replace(/ en todo Houston$/, "")} en ${esPage.city!.name}, TX`;
  const ogDesc = esPage.kind === "home" ? SEO.share.description : SEO.share.description.replace("en todo Houston", `en ${esPage.city!.name} y todo Houston`);
  const og = `${SITE_URL}/og-es.jpg`;
  return `<!--SEO:START-->
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(desc)}" />
    <link rel="canonical" href="${abs(page.path)}" />
    <link rel="alternate" hreflang="en" href="${abs(enPath)}" />
    <link rel="alternate" hreflang="es" href="${abs(esPath)}" />
    <link rel="alternate" hreflang="x-default" href="${abs(enPath)}" />
    <meta name="robots" content="index, follow, max-image-preview:large" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Premium Auto &amp; Trucks Detailing" />
    <meta property="og:title" content="${esc(ogTitle)}" />
    <meta property="og:description" content="${esc(ogDesc)}" />
    <meta property="og:url" content="${abs(page.path)}" />
    <meta property="og:image" content="${og}" />
    <meta property="og:image:secure_url" content="${og}" />
    <meta property="og:image:type" content="image/jpeg" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="Premium Auto &amp; Trucks Detailing — lavado y detailing a domicilio en Houston" />
    <meta property="og:locale" content="es_US" />
    <meta property="og:locale:alternate" content="en_US" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${esc(ogTitle)}" />
    <meta name="twitter:description" content="${esc(ogDesc)}" />
    <meta name="twitter:image" content="${og}" />
    <meta name="geo.region" content="US-TX" />
    <meta name="geo.placename" content="${esc(page.city?.name ?? "Houston")}" />
    ${jsonLd(page)}
    <!--SEO:END-->`;
}

/** HTML estático legible por buscadores (lo reemplaza React al cargar). */
function body(page: PageDef) {
  const L = page.lang;
  const t = (es: string, en: string) => (L === "es" ? es : en);
  const sedan = VEHICLES[0].id;
  const plans = PLANS.map((p) => {
    const from = p.promo?.[sedan] ?? p.prices[sedan];
    return `<li><h3>${esc(p.name)}</h3><p>${esc(p.tagline[L])} — ${t("desde", "from")} $${from}</p><ul>${p.includes.slice(0, 8).map((i) => `<li>${esc(i[L])}</li>`).join("")}</ul></li>`;
  }).join("");
  const city = page.city;
  const intro = city ? city.note[L] : t(
    "Lavado de carros y detailing premium a domicilio en Houston y alrededores. Llegamos a tu casa u oficina con todo el equipo: autos, SUVs, trocas, vans y flotas.",
    "Premium mobile car detailing and hand car wash in Houston and nearby cities. We come to your home or office fully equipped: cars, SUVs, trucks, vans and fleets.");
  const cities = PAGES.filter((p) => p.kind === "city" && p.lang === L).map((p) => `<li><a href="${p.path}">${esc(t("Detailing móvil en ", "Mobile detailing in ") + p.city!.name)}, TX</a></li>`).join("");
  const faqs = FAQS.map((f) => `<dt>${esc(f.q[L])}</dt><dd>${esc(f.a[L])}</dd>`).join("");
  return `<main class="seo-static">
      <h1>${esc(page.h1)}</h1>
      <p>${esc(intro)}</p>
      <p><a href="tel:${BUSINESS.phoneE164}">${esc(BUSINESS.phoneDisplay)}</a> · <a href="${L === "es" ? "/es" : "/"}#precios">${t("Ver precios", "See pricing")}</a></p>
      ${city ? `<h2>${t("Zonas que atendemos en", "Areas we serve in")} ${esc(city.name)}</h2><p>${esc(city.areas.join(", "))} · ZIP ${city.zips.join(", ")}</p>` : ""}
      <h2>${t("Planes y precios", "Packages & pricing")}</h2>
      <ul>${plans}</ul>
      <h2>${t("Camiones y trailers", "Trucks & trailers")}</h2>
      <ul>${COMMERCIAL_PLANS.map((p) => `<li><h3>${esc(p.name[L])} — $${p.price}</h3><ul>${p.includes.map((i) => `<li>${esc(i[L])}</li>`).join("")}</ul></li>`).join("")}</ul>
      <p>${esc(MEMBERSHIP.name[L])}: ${t("desde", "from")} $${minPrice(MEMBERSHIP.prices)}/${t("mes", "mo")} — ${esc(MEMBERSHIP.includes[L])}</p>
      <h2>${t("Preguntas frecuentes", "Frequently asked questions")}</h2>
      <dl>${faqs}</dl>
      <h2>${t("Áreas de servicio", "Service areas")}</h2>
      <ul>${cities}</ul>
      <p>${esc(BUSINESS.name)} · ${esc(BUSINESS.city)} · ${esc(BUSINESS.phoneDisplay)}</p>
    </main>`;
}

function sitemap() {
  const urls = PAGES.map((p) => {
    const en = p.lang === "en" ? p.path : p.alt, es = p.lang === "es" ? p.path : p.alt;
    return `  <url>
    <loc>${abs(p.path)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${p.kind === "home" ? "weekly" : "monthly"}</changefreq>
    <priority>${p.kind === "home" ? "1.0" : "0.8"}</priority>
    <xhtml:link rel="alternate" hreflang="en" href="${abs(en)}"/>
    <xhtml:link rel="alternate" hreflang="es" href="${abs(es)}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${abs(en)}"/>
  </url>`;
  });
  for (const s of ["privacidad", "terminos", "cancelacion", "sms", "cookies"]) {
    urls.push(`  <url><loc>${SITE_URL}/legal/${s}</loc><lastmod>${today}</lastmod><changefreq>yearly</changefreq><priority>0.2</priority></url>`);
  }
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join("\n")}
</urlset>
`;
}

await loadSaved();
const template = readFileSync(join(DIST, "index.html"), "utf8");
if (!template.includes("<!--SEO:START")) throw new Error("index.html sin marcador SEO");
// Shell para rutas no indexables (legales, /reservar, 404): sin canonical propio para no heredar el de "/"
writeFileSync(join(DIST, "_shell.html"), template.replace(/<!--SEO:START[\s\S]*?<!--SEO:END-->/, `<title>Premium Auto &amp; Trucks Detailing</title>
    <meta name="description" content="${esc(SEO.description.en)}" />`));

for (const page of PAGES) {
  const html = template
    .replace(/<!--SEO:START[\s\S]*?<!--SEO:END-->/, head(page))
    .replace(/<html lang="[a-z]+">/, `<html lang="${page.lang}">`)
    .replace('<div id="root"></div>', `<div id="root">${body(page)}</div>`);
  const out = page.path === "/" ? join(DIST, "index.html") : join(DIST, page.path.slice(1), "index.html");
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, html);
}
writeFileSync(join(DIST, "sitemap.xml"), sitemap());
writeFileSync(join(DIST, "robots.txt"), `User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
console.log(`[prerender] ${PAGES.length} páginas + sitemap.xml + robots.txt`);
