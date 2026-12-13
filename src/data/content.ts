// Contenido editable del sitio (valores por defecto). El backoffice (Admin › Contenido) los sobrescribe al cargar.
import { L } from "../lib/l";

export const HERO = {
  lines: { es: ["Tu vehículo representa", "tu imagen. Nosotros", "cuidamos cada detalle."], en: ["Your vehicle represents", "your image. We care", "for every detail."] },
  subtitle: L(
    "Detailing para Autos, Trocas, SUVs, VANs, Camiones y Tráilers. Llegamos a tu casa u oficina con todo el equipo: todo pensado en su tiempo y comodidad.",
    "Detailing for Cars, Pickups, SUVs, Vans, Trucks and Trailers. We come to your home or office fully equipped, all designed around your time and comfort.",
  ),
};

export const SEO = {
  // Lo que se ve al compartir el link (WhatsApp, Facebook…). Siempre en español.
  share: {
    title: "Detallado profesional de Autos y Camiones en todo Houston",
    description: "Lavado y detallado a domicilio para autos, SUVs, trocas, camiones y flotas en todo Houston. Escríbenos por WhatsApp o llama al +1 (346) 846-2792.",
  },
  title: L("Lavado y Detallado de Carros a Domicilio en Houston | Premium", "Mobile Car Detailing & Premium Car Wash in Houston, TX | Premium"),
  description: L(
    "Lavado de carros y detailing premium a domicilio en Houston: autos, SUVs, trocas y vans. Reserva en línea o llama al (346) 846-2792.",
    "Premium mobile car detailing and hand wash at your home or office in Houston. Cars, SUVs, trucks & vans. Book online or call (346) 846-2792.",
  ),
};

export type Faq = { q: L; a: L };
const FAQ_PAIRS: [L, L][] = [
  [L("¿Cuánto dura el servicio?", "How long does it take?"),
   L("Express: 1 h · Full: 1:30 h · Premium: 2 h. Puede variar según el tamaño y la condición del vehículo.", "Express: 1 h · Full: 1:30 h · Premium: 2 h. It may vary with vehicle size and condition.")],
  [L("¿Necesitan agua o electricidad?", "Do you need my water or power?"), // TODO confirmar
   L("Llegamos con nuestro propio equipo. Si tienes una toma de agua o luz cerca nos ayuda, pero no es obligatorio.", "We bring our own equipment. A nearby water spigot or outlet helps, but isn't required.")],
  [L("¿Dónde hacen el servicio?", "Where do you do the service?"),
   L("100% a domicilio: en tu casa, oficina o donde tengamos espacio para estacionar la van junto a tu vehículo.", "100% mobile: at your home, office, or anywhere we can park the van next to your vehicle.")],
  [L("¿Qué pasa si mi vehículo está muy sucio?", "What if my vehicle is really dirty?"),
   L("Lo evaluamos al llegar. Pelo de mascota, manchas difíciles o suciedad extrema tienen un cargo adicional que te confirmamos antes de empezar.", "We assess it on arrival. Pet hair, tough stains or extreme dirt carry an extra charge that we confirm with you before starting.")],
  [L("¿Puedo cancelar o cambiar mi cita?", "Can I cancel or reschedule?"),
   L("Sí. Cambios y cancelaciones sin costo con al menos 24 horas de anticipación. Revisa la política de cancelación.", "Yes. Changes and cancellations are free with at least 24 hours' notice. See our cancellation policy.")],
  [L("¿Qué formas de pago aceptan?", "What payment methods do you accept?"), // TODO confirmar métodos
   L("Tarjeta, efectivo, Zelle y Cash App. Pagas al terminar el servicio.", "Card, cash, Zelle and Cash App. You pay when the job is done.")],
  [L("¿Atienden flotas comerciales?", "Do you service commercial fleets?"),
   L("Sí. Tenemos precios por volumen para 5+ y 10+ vehículos y planes semanales o quincenales.", "Yes. We offer volume pricing for 5+ and 10+ vehicles plus weekly or bi-weekly plans.")],
];
export const FAQS: Faq[] = FAQ_PAIRS.map(([q, a]) => ({ q, a }));

// ⚠️ Reseñas de EJEMPLO — reemplazar por reales (ver REVISION-LEGAL-EEUU.md, punto 1)
export type Review = { n: string; v: string; t: string };
export const REVIEWS: Review[] = [
  { n: "Carlos M.", v: "Ford F-150", t: "Mi troca quedó como nueva. Llegaron puntuales a la casa y el interior huele increíble." },
  { n: "Jessica R.", v: "Honda CR-V", t: "I have two dogs and there wasn't a single hair left. 100% recommend." },
  { n: "Luis G.", v: "Tesla Model 3", t: "Atención de otro nivel. Se nota que les importa el detalle." },
  { n: "Ana P.", v: "Toyota Sienna", t: "Con tres niños la van era un desastre. Ahora parece de agencia." },
  { n: "Mike T.", v: "Chevy Silverado", t: "Fast, professional and the price was exactly what they quoted." },
  { n: "Daniela S.", v: "BMW X5", t: "Loved that they came to my office. Booked in two minutes." },
];

export type GalleryItem = { title: L; before: string; after: string };
export const GALLERY = {
  isMock: true, // true = muestra "Imagen de referencia"
  items: [
    { title: L("Interior", "Interior"), before: "/assets/images/mock/interior-antes.webp", after: "/assets/images/mock/interior-despues.webp" },
    { title: L("Rines y llantas", "Wheels & tires"), before: "/assets/images/mock/rines-antes.webp", after: "/assets/images/mock/rines-despues.webp" },
    { title: L("Pelo de mascota", "Pet hair"), before: "/assets/images/mock/mascota-antes.webp", after: "/assets/images/mock/mascota-despues.webp" },
    { title: L("Pickup exterior", "Pickup exterior"), before: "/assets/images/mock/pickup-antes.webp", after: "/assets/images/mock/pickup-despues.webp" },
  ] as GalleryItem[],
};
