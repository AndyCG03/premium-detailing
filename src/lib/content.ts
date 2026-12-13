// Contenido editable del sitio (Admin › Contenido).
// Cómo funciona: los módulos de datos (business, services, content) traen los valores por defecto.
// Al arrancar, `loadContent()` trae lo guardado en el backoffice y lo aplica encima, ANTES de pintar el sitio.
import { DEFAULT_CONTENT, applyContent, type ContentKey, type SiteContent } from "./content-core";
import { supabase } from "./repo";
export { DEFAULT_CONTENT, applyContent };
export type { ContentKey, SiteContent };

const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v));


const LS = "premium.content";

/** Lo guardado en el backoffice (solo las secciones que se editaron). */
export async function getSavedContent(): Promise<Partial<SiteContent>> {
  if (supabase) {
    const { data } = await supabase.from("site_content").select("data").eq("id", 1).maybeSingle();
    return (data?.data as Partial<SiteContent>) ?? {};
  }
  try { return JSON.parse(localStorage.getItem(LS) ?? "{}"); } catch { return {}; }
}

/** Guarda una sección (o varias) y la aplica. */
export async function saveContent(patch: Partial<SiteContent>) {
  const current = await getSavedContent();
  const next = { ...current, ...patch };
  if (supabase) {
    const { error } = await supabase.from("site_content").upsert({ id: 1, data: next });
    if (error) throw error;
  } else {
    try { localStorage.setItem(LS, JSON.stringify(next)); } catch { throw new Error("No hay espacio en el navegador (modo demo). Usa imágenes más livianas o conecta Supabase."); }
  }
  applyContent(patch);
}

/** Restaura una sección a los valores de fábrica. */
export async function resetContent(key: ContentKey) {
  const current = await getSavedContent();
  delete current[key];
  if (supabase) {
    const { error } = await supabase.from("site_content").upsert({ id: 1, data: current });
    if (error) throw error;
  } else {
    localStorage.setItem(LS, JSON.stringify(current));
  }
  applyContent({ [key]: clone(DEFAULT_CONTENT[key]) } as Partial<SiteContent>);
}

/** Contenido actual (defaults + guardado) para llenar los formularios del admin. */
export async function getEditableContent(): Promise<SiteContent> {
  const saved = await getSavedContent();
  return { ...clone(DEFAULT_CONTENT), ...clone(saved) } as SiteContent;
}

/** Se llama una vez al arrancar (máx. 2.5 s; si falla, el sitio usa los valores por defecto). */
export async function loadContent() {
  try {
    const saved = await Promise.race([getSavedContent(), new Promise<Partial<SiteContent>>((r) => setTimeout(() => r({}), 2500))]);
    applyContent(saved);
  } catch { /* defaults */ }
}

// ---------- imágenes ----------
/** Reduce la imagen a máx. 1600 px en WebP y la sube (Supabase Storage) o la guarda como data URL (modo demo). */
export async function uploadImage(file: File): Promise<string> {
  const bmp = await createImageBitmap(file);
  const max = supabase ? 1600 : 1000; // en demo, más chica para que quepa en el navegador
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  const blob: Blob = await new Promise((res) => canvas.toBlob((b) => res(b!), "image/webp", supabase ? 0.82 : 0.7));
  if (supabase) {
    const path = `gallery/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.webp`;
    const { error } = await supabase.storage.from("media").upload(path, blob, { contentType: "image/webp", upsert: false });
    if (error) throw error;
    return supabase.storage.from("media").getPublicUrl(path).data.publicUrl;
  }
  return await new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result as string); r.readAsDataURL(blob); });
}
