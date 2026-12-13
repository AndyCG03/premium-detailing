// Catálogo por defecto (ES/EN). Los precios regulares de los planes se pueden sobrescribir en Admin › Precios.
import { L } from "../lib/l";

export type VehicleType = "sedan" | "suv" | "truck" | "van";

export const VEHICLES: { id: VehicleType; label: L; short: L }[] = [
  { id: "sedan", label: L("Sedán / Coupe", "Sedan / Coupe"), short: L("Sedán", "Sedan") },
  { id: "suv", label: L("SUV / Crossover", "SUV / Crossover"), short: L("SUV", "SUV") },
  { id: "truck", label: L("Truck / Pickup", "Truck / Pickup"), short: L("Truck", "Truck") },
  { id: "van", label: L("Van / 3 filas", "Van / 3-row"), short: L("Van", "Van") },
];

export type Plan = {
  id: string;
  name: string; // nombre comercial (igual en ambos idiomas)
  tagline: L;
  prices: Record<VehicleType, number>;
  promo?: Partial<Record<VehicleType, number>>;
  durationMin: number;
  featured?: boolean;
  inheritsFrom?: L;
  includes: L[];
};

export const PLANS: Plan[] = [
  {
    id: "express",
    name: "Express Detail",
    tagline: L("Mantenimiento rápido, impecable", "Quick, spotless upkeep"),
    prices: { sedan: 89, suv: 109, truck: 119, van: 129 },
    durationMin: 60, // 1 h
    includes: [
      L("Lavado exterior a mano", "Exterior hand wash"),
      L("Limpieza de rines y llantas", "Wheel & tire cleaning"),
      L("Tire shine", "Tire shine"),
      L("Limpieza de vidrios", "Window cleaning"),
      L("Aspirado interior", "Interior vacuum"),
      L("Limpieza de tablero, consola y puertas", "Dash, console & door wipe-down"),
      L("Limpieza de tapetes", "Floor mat cleaning"),
    ],
  },
  {
    id: "full",
    name: "Full Detail",
    tagline: L("Interior + exterior completo", "Complete interior + exterior"),
    prices: { sedan: 199, suv: 229, truck: 249, van: 279 },
    promo: { sedan: 179, suv: 199, truck: 219 },
    durationMin: 90, // 1:30 h
    featured: true,
    includes: [
      L("Lavado exterior detallado", "Detailed exterior wash"),
      L("Rines, llantas y wheel wells", "Wheels, tires & wheel wells"),
      L("Limpieza de emblemas y áreas difíciles", "Emblems & hard-to-reach areas"),
      L("Limpieza de vidrios", "Window cleaning"),
      L("Aspirado profundo", "Deep vacuum"),
      L("Tablero, consola y puertas en detalle", "Detailed dash, console & doors"),
      L("Limpieza de vents y rincones", "Vents & crevices"),
      L("Limpieza profunda de tapetes", "Deep floor mat cleaning"),
      L("Shampoo ligero de alfombras", "Light carpet shampoo"),
      L("Limpieza de asientos", "Seat cleaning"),
      L("Limpieza de trunk", "Trunk cleaning"),
      L("Limpieza de door jambs", "Door jambs"),
      L("Protección de plásticos", "Plastic & trim protection"),
      L("Tire dressing", "Tire dressing"),
      L("Spray wax / protección exterior", "Spray wax / exterior protection"),
    ],
  },
  {
    id: "premium",
    name: "Premium Detail",
    tagline: L("Restauración interior + exterior", "Interior + exterior restoration"),
    prices: { sedan: 269, suv: 299, truck: 329, van: 359 },
    durationMin: 120, // 2 h
    inheritsFrom: L("Todo lo del Full Detail, más:", "Everything in Full Detail, plus:"),
    includes: [
      L("Shampoo profundo de alfombras", "Deep carpet shampoo"),
      L("Shampoo de asientos", "Seat shampoo"),
      L("Extracción cuando sea necesario", "Extraction when needed"),
      L("Steam cleaning", "Steam cleaning"),
      L("Limpieza profunda de plásticos", "Deep plastic & trim cleaning"),
      L("Limpieza de techo interior", "Headliner cleaning"),
      L("Descontaminación exterior", "Exterior decontamination"),
      L("Clay bar", "Clay bar"),
      L("Sellador de pintura", "Paint sealant"),
      L("Tratamiento de llantas", "Tire treatment"),
      L("Limpieza profunda de wheel wells", "Deep wheel well cleaning"),
    ],
  },
];

export const MAINTENANCE = {
  id: "maintenance",
  name: "Maintenance Detail",
  prices: { sedan: 99, suv: 119, truck: 129, van: 129 } as Record<VehicleType, number>, // TODO: precio van no definido (se usa el de truck)
  durationMin: 90,
  note: L("Recomendado cada 2–4 semanas", "Recommended every 2–4 weeks"),
};

export const MEMBERSHIP = {
  name: L("Plan mensual", "Monthly plan"),
  prices: { sedan: 149, suv: 169, truck: 189, van: 189 } as Record<VehicleType, number>, // TODO: precio van no definido
  includes: L("2 servicios de mantenimiento al mes", "2 maintenance services per month"),
};

export type Addon = { id: string; name: L; price: number; from?: boolean; range?: string; durationMin: number };

export const SINGLE_SERVICES: Addon[] = [
  { id: "interior-deep", name: L("Limpieza profunda interior", "Interior Deep Clean"), price: 150, durationMin: 180 },
  { id: "wash-wax", name: L("Lavado a mano + cera", "Hand Wash + Wax"), price: 69, from: true, durationMin: 75 },
];

export const ADDONS: Addon[] = [
  { id: "carpet-shampoo", name: L("Shampoo de alfombras", "Carpet shampoo"), price: 50, durationMin: 30 },
  { id: "seat-shampoo", name: L("Shampoo de asientos", "Seat shampoo"), price: 50, durationMin: 30 },
  { id: "extraction", name: L("Extracción completa", "Full extraction"), price: 75, durationMin: 45 },
  { id: "pet-hair", name: L("Remoción de pelo de mascota", "Pet hair removal"), price: 50, range: "$50–$100", durationMin: 45 },
  { id: "odor", name: L("Tratamiento de olor", "Odor treatment"), price: 50, durationMin: 30 },
  { id: "engine", name: L("Engine Bay", "Engine bay"), price: 60, durationMin: 30 },
  { id: "headlights", name: L("Pulido de faros (par)", "Headlight polishing (pair)"), price: 75, range: "$75–$100", durationMin: 45 },
  { id: "water-spots", name: L("Eliminación de manchas de agua", "Water spot removal"), price: 75, range: "$75–$150", durationMin: 45 },
  { id: "glass-polish", name: L("Pulido de cristales", "Glass polishing"), price: 75, range: "$75–$125", durationMin: 45 },
  { id: "ceramic-glass", name: L("Ceramic en cristales", "Glass ceramic coating"), price: 99, durationMin: 30 },
  { id: "ceramic-wheels", name: L("Ceramic en rines (caras exteriores)", "Wheel face ceramic coating"), price: 149, durationMin: 45 },
  { id: "ceramic-trim", name: L("Ceramic en plásticos exteriores", "Exterior trim ceramic coating"), price: 99, durationMin: 30 },
  { id: "ceramic-leather", name: L("Ceramic en cuero interior", "Interior leather ceramic coating"), price: 149, durationMin: 45 },
  { id: "polish", name: L("Pulido de rayones / manchas", "Scratch / spot polish"), price: 75, from: true, durationMin: 45 },
];

export const SPECIALS: Addon[] = [
  { id: "sp-pet", name: L("Pelo de mascota", "Pet hair"), price: 50, from: true, durationMin: 45 },
  { id: "sp-stains", name: L("Manchas difíciles", "Tough stains"), price: 40, from: true, durationMin: 30 },
  { id: "sp-bio", name: L("Vómito / orina / contaminación biológica", "Vomit / urine / biohazard"), price: 100, from: true, durationMin: 60 },
  { id: "sp-extreme", name: L("Interior extremadamente sucio", "Extremely dirty interior"), price: 75, from: true, durationMin: 60 },
];

/** Protección cerámica y corrección de pintura: precio por tamaño, en el orden de PAINT_SIZES (null = se cotiza). */
export const PAINT_SIZES: L[] = [L("Sedán", "Sedan"), L("SUV pequeño", "Small SUV"), L("SUV mediano", "Mid-size SUV"), L("SUV grande", "Large SUV"), L("Pickup", "Pickup"), L("Van", "Van")];
export type PaintService = { id: string; name: L; tagline: L; prices: (number | null)[]; ranges?: Record<number, string>; featured?: boolean; includes: L[] };
export const PAINT_SERVICES: PaintService[] = [
  {
    id: "paint-correction",
    name: L("Paint Correction", "Paint Correction"),
    tagline: L("Reduce swirls, marcas de lavado y defectos ligeros.", "Reduces swirls, wash marks and light defects."),
    prices: [229, 259, 289, 329, 299, 349],
    ranges: { 4: "$299–$349" },
    includes: [L("Corrección de pintura", "Paint correction")],
  },
  {
    id: "coating-1y",
    name: L("Ceramic Coating 1 año", "Ceramic Coating 1 year"),
    tagline: L("Protección de entrada, sin corrección de pintura completa.", "Entry protection, without full paint correction."),
    prices: [349, 399, null, 449, 449, 499],
    includes: [
      L("Lavado exterior profundo", "Deep exterior wash"),
      L("Descontaminación química", "Chemical decontamination"),
      L("Clay bar", "Clay bar"),
      L("Preparación de pintura", "Paint preparation"),
      L("Aplicación de ceramic coating", "Ceramic coating application"),
      L("Protección de faros y calaveras, si el producto lo permite", "Headlight & taillight protection, if the product allows"),
    ],
  },
  {
    id: "coating-3y",
    name: L("Ceramic Coating 3 años", "Ceramic Coating 3 years"),
    tagline: L("Brillo y protección de larga duración.", "Long-lasting gloss and protection."),
    prices: [499, 549, null, 599, 599, 649],
    featured: true,
    includes: [
      L("Todo lo del paquete de 1 año", "Everything in the 1-year package"),
      L("Pulido de realce de brillo", "Gloss enhancement polish"),
      L("Ceramic coating de 3 años", "3-year ceramic coating"),
      L("Inspección final", "Final inspection"),
    ],
  },
  {
    id: "coating-5y",
    name: L("Ceramic Coating 5 años", "Ceramic Coating 5 years"),
    tagline: L("Máximo valor, con corrección de pintura de un paso.", "Top tier, with one-step paint correction."),
    prices: [699, 749, null, 799, 799, 899],
    includes: [
      L("Lavado y descontaminación completa", "Full wash and decontamination"),
      L("Corrección de pintura de un paso", "One-step paint correction"),
      L("Preparación con panel wipe", "Panel wipe preparation"),
      L("Ceramic coating de 5 años", "5-year ceramic coating"),
      L("Inspección final", "Final inspection"),
    ],
  },
];

export const FLEET: { name: L; price: L }[] = [
  { name: L("Pickups", "Pickups"), price: L("Desde $249", "From $249") },
  { name: L("Cargo Vans", "Cargo vans"), price: L("Desde $279", "From $279") },
  { name: L("Sprinter / Vans grandes", "Sprinter / large vans"), price: L("Desde $349", "From $349") },
  { name: L("Flotas comerciales", "Commercial fleets"), price: L("Precio por volumen", "Volume pricing") },
];

export const PROMO = {
  active: true,
  endsAt: "2026-11-30T23:59:59-06:00", // TODO: fecha real de fin de promo
};

/** 60 → "1 h", 90 → "1:30 h", 120 → "2 h" */
export const duration = (min: number) => { const h = Math.floor(min / 60), m = min % 60; return m ? `${h}:${String(m).padStart(2, "0")} h` : `${h} h`; };

export const money = (n: number) => `$${n.toLocaleString("en-US")}`;


/** Camiones comerciales y trailers: se coordinan por WhatsApp hasta confirmar sus tiempos de trabajo. */
export type CommercialPlan = { id: string; category: "truck" | "trailer"; name: L; price: number; includes: L[] };
const truckExterior = [
  L("Lavado a mano detallado de todo el chasis", "Detailed hand wash of the entire chassis"),
  L("Limpieza de rines", "Wheel cleaning"),
  L("Lavado a mano de las llantas", "Tire hand wash"),
];
const truckInterior = [
  L("Cepillado detallado del piso del camión", "Detailed scrubbing of the truck floor"),
  L("Limpieza a detalle del dashboard", "Detailed dashboard cleaning"),
  L("Limpieza detallada de los asientos", "Detailed seat cleaning"),
  L("Limpieza detallada de paños de puerta", "Detailed door panel cleaning"),
  L("Limpieza de todos los vidrios por dentro", "Cleaning of all interior windows"),
];
export const COMMERCIAL_PLANS: CommercialPlan[] = [
  { id: "truck-exterior", category: "truck", name: L("Exterior de camiones", "Truck exterior wash"), price: 89, includes: truckExterior },
  { id: "truck-interior", category: "truck", name: L("Interior de camiones", "Truck interior cleaning"), price: 149, includes: truckInterior },
  { id: "truck-complete", category: "truck", name: L("Interior + exterior", "Interior + exterior"), price: 239, includes: [...truckExterior, ...truckInterior] },
  { id: "trailer-dry-reefer", category: "trailer", name: L("Dry Van / Reefer", "Dry Van / Reefer"), price: 100, includes: [L("Limpieza exterior de la caja", "Exterior trailer box cleaning"), L("Limpieza de rines y llantas", "Wheel & tire cleaning")] },
  { id: "trailer-flatbed", category: "trailer", name: L("Flatbed", "Flatbed"), price: 79, includes: [L("Limpieza de toda la superficie", "Cleaning of the entire surface"), L("Limpieza de todas las llantas y rines", "Cleaning of all tires & wheels")] },
  { id: "trailer-lowboy", category: "trailer", name: L("LowBoy", "LowBoy"), price: 89, includes: [L("Limpieza de toda la superficie", "Cleaning of the entire surface"), L("Limpieza de rines y llantas", "Wheel & tire cleaning")] },
];
