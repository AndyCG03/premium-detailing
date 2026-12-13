// ⚠️ EDITAR AQUÍ: datos del negocio (ver CAMBIOS-PENDIENTES.md)
export const BUSINESS = {
  name: "Premium Auto & Trucks Detailing LLC",
  shortName: "Premium",
  tagline: "Where Every Detail Shines",
  phoneDisplay: "+1 (346) 846-2792",
  phoneE164: "+13468462792",
  whatsappText: { es: "Hola, quiero reservar un detail con Premium.", en: "Hi, I'd like to book a detail with Premium." },
  email: "premiumdetailwork@gmail.com",
  city: "Houston, TX",
  mapQuery: "Houston, TX, USA", // centro del mapa en "Vamos a donde estés"
  serviceMode: "mobile" as const, // solo a domicilio
  googleReviewsUrl: "https://g.page/r/TODO", // TODO
  instagram: "https://www.instagram.com/premiumdetailwork/",
  tiktok: "https://www.tiktok.com/@premiumdetailwork",
  facebook: "", // Añadir cuando se confirme la página oficial.
  rating: 5.0, // TODO: rating real de Google
  reviewsCount: 0, // TODO
  stats: { vehicles: "500+", years: "5+", satisfaction: "100%" }, // TODO: cifras reales
  legalUpdated: { es: "8 de octubre de 2026", en: "October 8, 2026" },
};

// `let` + refreshDerived(): se recalcula cuando el backoffice cambia el teléfono (live binding de ES modules)
export let telHref = `tel:${BUSINESS.phoneE164}`;
export function refreshDerived() { telHref = `tel:${BUSINESS.phoneE164}`; }
export const waHref = (text: string = BUSINESS.whatsappText.es) =>
  `https://wa.me/${BUSINESS.phoneE164.replace("+", "")}?text=${encodeURIComponent(text)}`;
