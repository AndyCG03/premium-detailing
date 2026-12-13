// Vercel Function: devuelve el país del visitante según su IP (header que agrega Vercel).
// Se usa para elegir el idioma inicial del sitio. No guarda nada.
export function GET(request: Request) {
  const country = request.headers.get("x-vercel-ip-country") ?? "";
  return Response.json({ country }, { headers: { "cache-control": "no-store" } });
}
