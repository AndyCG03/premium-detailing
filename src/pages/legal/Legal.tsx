import { Link, useParams } from "react-router-dom";
import { useEffect, type ReactNode } from "react";
import { BUSINESS } from "../../config/business";
import { useLang } from "../../i18n";

// ⚠️ BORRADORES (ES/EN): revisar con un abogado antes de publicar.
type Page = { title: string; body: ReactNode };

const buildES = (B: typeof BUSINESS): Record<string, Page> => ({
  privacidad: {
    title: "Política de privacidad",
    body: (
      <>
        <p>{B.name} ("Premium", "nosotros") respeta tu privacidad. Esta política explica qué datos recopilamos y cómo los usamos.</p>
        <h2>Datos que recopilamos</h2>
        <ul><li>Nombre, teléfono, email y dirección del servicio.</li><li>Datos del vehículo (tipo, marca, modelo, año) y notas que nos compartas.</li><li>Datos técnicos de navegación (cookies esenciales y, con tu consentimiento, analítica).</li></ul>
        <h2>Para qué los usamos</h2>
        <ul><li>Agendar, confirmar y prestar el servicio.</li><li>Enviarte confirmaciones y recordatorios por SMS, WhatsApp o email.</li><li>Mejorar nuestro sitio y servicio.</li></ul>
        <h2>Con quién los compartimos</h2>
        <p>Solo con proveedores que nos ayudan a operar (hosting, base de datos, mensajería y, si aplica, procesadores de pago). No vendemos tus datos.</p>
        <h2>Tus derechos</h2>
        <p>Puedes pedir acceso, corrección o eliminación de tus datos escribiendo a {B.email} o llamando al {B.phoneDisplay}.</p>
        <h2>Retención</h2>
        <p>Conservamos tus datos mientras seas cliente o según lo requiera la ley.</p>
      </>
    ),
  },
  terminos: {
    title: "Términos de servicio",
    body: (
      <>
        <p>Al reservar con {B.name} aceptas estos términos.</p>
        <h2>Servicio a domicilio</h2>
        <p>Prestamos el servicio en la dirección indicada. El cliente debe garantizar acceso al vehículo y espacio para estacionar nuestra van.</p>
        <h2>Precios</h2>
        <p>Los precios publicados son de referencia según el tipo de vehículo. El precio final puede variar según tamaño y condición (pelo de mascota, manchas, contaminación biológica, suciedad extrema). Cualquier ajuste se confirma contigo antes de empezar.</p>
        <h2>Objetos personales</h2>
        <p>Retira objetos de valor antes del servicio. No nos hacemos responsables por objetos dejados en el vehículo.</p>
        <h2>Condiciones preexistentes</h2>
        <p>No somos responsables por daños preexistentes (pintura deteriorada, rayones, piezas sueltas, tapicería dañada). Documentamos el estado del vehículo antes de empezar.</p>
        <h2>Garantía</h2>
        <p>Si no quedas satisfecho, avísanos dentro de 48 horas y regresamos a corregir sin costo.</p>
        <h2>Limitación de responsabilidad</h2>
        <p>Nuestra responsabilidad máxima se limita al monto pagado por el servicio. Estos términos se rigen por las leyes del Estado de Texas.</p>
      </>
    ),
  },
  cancelacion: {
    title: "Política de cancelación",
    body: (
      <>
        <ul>
          <li>Cancelaciones o cambios con <b>24 horas o más</b> de anticipación: sin costo.</li>
          <li>Cancelaciones con menos de 24 horas o no-show: podrá aplicarse un cargo. {/* TODO: definir monto/depósito */}</li>
          <li>Si al llegar no hay acceso al vehículo, se considera no-show.</li>
          <li>Por mal clima podemos reprogramar sin costo.</li>
        </ul>
        <p>Para cancelar o reprogramar llama o escribe al {B.phoneDisplay}.</p>
      </>
    ),
  },
  cookies: {
    title: "Política de cookies",
    body: (
      <>
        <p>Usamos cookies esenciales para que el sitio funcione (por ejemplo, recordar tu idioma o tu reserva en curso). Con tu consentimiento también usamos cookies de analítica y marketing para medir y mejorar nuestras campañas.</p>
        <p>Puedes bloquear o borrar cookies desde la configuración de tu navegador.</p>
      </>
    ),
  },
  sms: {
    title: "Términos de mensajes SMS",
    body: (
      <>
        <p>Al marcar la casilla de SMS aceptas recibir mensajes de {B.name} relacionados con tus reservas (confirmaciones, recordatorios, avisos de llegada) y, ocasionalmente, promociones.</p>
        <ul><li>Frecuencia variable de mensajes.</li><li>Pueden aplicar tarifas de mensajes y datos de tu operador.</li><li>Responde <b>STOP</b> para dejar de recibir mensajes y <b>HELP</b> para ayuda.</li><li>El consentimiento no es condición de compra.</li></ul>
        <p>Contacto: {B.phoneDisplay} · {B.email}</p>
      </>
    ),
  },
});

const buildEN = (B: typeof BUSINESS): Record<string, Page> => ({
  privacidad: {
    title: "Privacy policy",
    body: (
      <>
        <p>{B.name} ("Premium", "we") respects your privacy. This policy explains what data we collect and how we use it.</p>
        <h2>Data we collect</h2>
        <ul><li>Name, phone, email and service address.</li><li>Vehicle details (type, make, model, year) and any notes you share.</li><li>Technical browsing data (essential cookies and, with your consent, analytics).</li></ul>
        <h2>How we use it</h2>
        <ul><li>To schedule, confirm and perform the service.</li><li>To send confirmations and reminders by text, WhatsApp or email.</li><li>To improve our website and service.</li></ul>
        <h2>Who we share it with</h2>
        <p>Only with providers that help us operate (hosting, database, messaging and, where applicable, payment processors). We never sell your data.</p>
        <h2>Your rights</h2>
        <p>You can request access, correction or deletion of your data by emailing {B.email} or calling {B.phoneDisplay}.</p>
        <h2>Retention</h2>
        <p>We keep your data while you are a customer or as required by law.</p>
      </>
    ),
  },
  terminos: {
    title: "Terms of service",
    body: (
      <>
        <p>By booking with {B.name} you agree to these terms.</p>
        <h2>Mobile service</h2>
        <p>We perform the service at the address provided. The customer must ensure access to the vehicle and room to park our van.</p>
        <h2>Pricing</h2>
        <p>Published prices are a reference by vehicle type. The final price may vary with size and condition (pet hair, stains, biohazards, extreme dirt). Any adjustment is confirmed with you before we start.</p>
        <h2>Personal items</h2>
        <p>Please remove valuables before the service. We are not responsible for items left in the vehicle.</p>
        <h2>Pre-existing conditions</h2>
        <p>We are not responsible for pre-existing damage (failing paint, scratches, loose parts, damaged upholstery). We document the vehicle's condition before starting.</p>
        <h2>Guarantee</h2>
        <p>If you're not satisfied, let us know within 48 hours and we'll come back to fix it free of charge.</p>
        <h2>Limitation of liability</h2>
        <p>Our maximum liability is limited to the amount paid for the service. These terms are governed by the laws of the State of Texas.</p>
      </>
    ),
  },
  cancelacion: {
    title: "Cancellation policy",
    body: (
      <>
        <ul>
          <li>Cancellations or changes with <b>24 hours or more</b> notice: free.</li>
          <li>Cancellations with less than 24 hours' notice or no-shows: a fee may apply.</li>
          <li>If there is no access to the vehicle when we arrive, it counts as a no-show.</li>
          <li>We can reschedule for bad weather at no cost.</li>
        </ul>
        <p>To cancel or reschedule, call or text {B.phoneDisplay}.</p>
      </>
    ),
  },
  cookies: {
    title: "Cookie policy",
    body: (
      <>
        <p>We use essential cookies so the site works (for example, remembering your language or a booking in progress). With your consent we also use analytics and marketing cookies to measure and improve our campaigns.</p>
        <p>You can block or delete cookies in your browser settings.</p>
      </>
    ),
  },
  sms: {
    title: "SMS terms",
    body: (
      <>
        <p>By checking the SMS box you agree to receive messages from {B.name} about your bookings (confirmations, reminders, arrival notices) and, occasionally, promotions.</p>
        <ul><li>Message frequency varies.</li><li>Message and data rates may apply.</li><li>Reply <b>STOP</b> to opt out and <b>HELP</b> for help.</li><li>Consent is not a condition of purchase.</li></ul>
        <p>Contact: {B.phoneDisplay} · {B.email}</p>
      </>
    ),
  },
});


export function LegalPage() {
  const { slug = "" } = useParams();
  const { lang, tr } = useLang();
  const page = (lang === "es" ? buildES(BUSINESS) : buildEN(BUSINESS))[slug];
  useEffect(() => { window.scrollTo(0, 0); document.title = `${page?.title ?? "Legal"} | Premium`; }, [page]);
  if (!page) return <div className="container-p py-40 text-center">{tr("Página no encontrada.", "Page not found.")} <Link to="/" className="text-sky-300">{tr("Volver", "Go back")}</Link></div>;
  return (
    <article className="container-p max-w-3xl pb-24 pt-32">
      <p className="eyebrow">Legal</p>
      <h1 className="h-display mt-3 text-5xl">{page.title}</h1>
      <p className="mt-2 text-sm text-chrome-500">{tr("Última actualización", "Last updated")}: {tr(BUSINESS.legalUpdated)}</p>
      <div className="mt-10 space-y-4 text-chrome-300 [&_b]:text-chrome-100 [&_h2]:mt-8 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:uppercase [&_h2]:text-chrome-100 [&_li]:ml-5 [&_li]:list-disc [&_ul]:space-y-2">
        {page.body}
      </div>
    </article>
  );
}
