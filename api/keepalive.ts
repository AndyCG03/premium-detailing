// Vercel Cron (1 vez al día): hace una consulta real a Supabase para que el plan gratis
// no pause el proyecto por inactividad. No modifica datos.
// Requiere en Vercel › Settings › Environment Variables: VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY
// y (recomendado) CRON_SECRET para que nadie más pueda llamarlo.
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (secret && request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Unauthorized", { status: 401 });
  }
  const url = process.env.VITE_SUPABASE_URL;
  const key = process.env.VITE_SUPABASE_ANON_KEY;
  if (!url || !key) return Response.json({ ok: false, reason: "Supabase no configurado" });

  // Lecturas públicas permitidas por RLS: ajustes y contenido del sitio
  const headers = { apikey: key };
  const [settings, content] = await Promise.all([
    fetch(`${url}/rest/v1/settings?select=id&limit=1`, { headers }),
    fetch(`${url}/rest/v1/site_content?select=id&limit=1`, { headers }),
  ]);
  const ok = settings.ok && content.ok;
  return Response.json({ ok, settings: settings.status, content: content.status, at: new Date().toISOString() }, { status: ok ? 200 : 502 });
}
