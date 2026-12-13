// Texto bilingüe. Módulo sin dependencias (se usa también desde scripts de build en Node).
export type L = { es: string; en: string };
export const L = (es: string, en: string): L => ({ es, en });
