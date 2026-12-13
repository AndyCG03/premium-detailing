// Avisa a Bing / Yandex / Seznam / Naver (IndexNow) de todas las URLs del sitemap publicado.
// Uso, DESPUÉS de publicar:  npm run indexnow
// (Google no usa IndexNow: para Google se usa Search Console › Sitemaps.)
const SITE = "https://www.premiumdetailwork.com";
const KEY = "0b02952b4f5f965171a1f4901e3befbb"; // archivo de verificación: public/0b02952b4f5f965171a1f4901e3befbb.txt

const xml = await (await fetch(`${SITE}/sitemap.xml`)).text();
const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const r = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "content-type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host: new URL(SITE).host, key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList }),
});
console.log(`IndexNow: ${r.status} ${r.statusText} — ${urlList.length} URLs enviadas`);
