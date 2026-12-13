// Núcleo del contenido editable: snapshot de valores por defecto + aplicar contenido guardado.
// Sin dependencias del navegador (lo usa también el prerender del build en Node).
import { BUSINESS, refreshDerived } from "../config/business";
import { ADDONS, COMMERCIAL_PLANS, FLEET, MAINTENANCE, MEMBERSHIP, PLANS, PROMO, SINGLE_SERVICES, SPECIALS } from "../data/services";
import { FAQS, GALLERY, HERO, REVIEWS, SEO } from "../data/content";

const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v));

const snapshot = () => ({
  business: clone(BUSINESS),
  seo: clone(SEO),
  hero: clone(HERO),
  promo: clone(PROMO),
  plans: clone(PLANS),
  maintenance: clone(MAINTENANCE),
  membership: clone(MEMBERSHIP),
  singles: clone(SINGLE_SERVICES),
  addons: clone(ADDONS),
  specials: clone(SPECIALS),
  fleet: clone(FLEET),
  commercial: clone(COMMERCIAL_PLANS),
  faqs: clone(FAQS),
  reviews: clone(REVIEWS),
  gallery: clone(GALLERY),
});

export type SiteContent = ReturnType<typeof snapshot>;
export type ContentKey = keyof SiteContent;

/** Valores de fábrica (capturados antes de aplicar nada). Sirven para "Restaurar" en el admin. */
export const DEFAULT_CONTENT: SiteContent = snapshot();

const replaceArray = <T,>(target: T[], next: T[]) => { target.splice(0, target.length, ...next); };
const replaceObject = (target: object, next: object) => {
  for (const k of Object.keys(target)) delete (target as Record<string, unknown>)[k];
  Object.assign(target, next);
};

/** Aplica contenido sobre los módulos (muta en sitio para que todos los componentes lo lean). */
export function applyContent(c: Partial<SiteContent>) {
  const d = DEFAULT_CONTENT;
  // objetos: se mezclan con los defaults para tolerar campos nuevos
  if (c.business) replaceObject(BUSINESS, { ...d.business, ...c.business, stats: { ...d.business.stats, ...c.business.stats } });
  if (c.seo) replaceObject(SEO, { ...d.seo, ...c.seo });
  if (c.hero) replaceObject(HERO, { ...d.hero, ...c.hero });
  if (c.promo) replaceObject(PROMO, { ...d.promo, ...c.promo });
  if (c.maintenance) replaceObject(MAINTENANCE, { ...d.maintenance, ...c.maintenance });
  if (c.membership) replaceObject(MEMBERSHIP, { ...d.membership, ...c.membership });
  if (c.gallery) replaceObject(GALLERY, { ...d.gallery, ...c.gallery });
  // listas: se reemplazan completas
  if (c.plans) replaceArray(PLANS, c.plans);
  if (c.singles) replaceArray(SINGLE_SERVICES, c.singles);
  if (c.addons) replaceArray(ADDONS, c.addons);
  if (c.specials) replaceArray(SPECIALS, c.specials);
  if (c.fleet) replaceArray(FLEET, c.fleet);
  if (c.commercial) replaceArray(COMMERCIAL_PLANS, c.commercial);
  if (c.faqs) replaceArray(FAQS, c.faqs);
  if (c.reviews) replaceArray(REVIEWS, c.reviews);
  refreshDerived();
}
