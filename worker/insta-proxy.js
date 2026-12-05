// Relais Cloudflare Worker : photo de profil Instagram via InstaGapi, sans jamais exposer la clé API.
//
//   GET https://<ton-worker>.workers.dev/?u=pseudo   ->   { "pic": "data:image/jpeg;base64,..." }
//
// La clé (secret INSTAGAPI_KEY) est enregistrée dans Cloudflare, jamais dans le site.
// L'offre gratuite d'InstaGapi = 30 requêtes par mois : chaque pseudo est donc gardé 30 jours en cache
// (les appels suivants pour ce pseudo ne consomment rien), et seuls les sites autorisés peuvent appeler le relais.

const ALLOWED_ORIGINS = [
  'https://www.fokalpress.fr',
  'https://fokalpress.fr',
  'http://localhost:8000',
  'http://127.0.0.1:8000',
  'http://localhost:5500',
  'http://127.0.0.1:5500',
];
const CACHE_SECONDS = 30 * 24 * 3600;
const MAX_IMAGE_BYTES = 600 * 1024;

function cors(origin) {
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Vary': 'Origin',
  };
}

function json(body, status, origin, extra = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...cors(origin), ...extra },
  });
}

function toBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(binary);
}

export default {
  async fetch(request, env, ctx) {
    const origin = request.headers.get('Origin') || '';
    if (!ALLOWED_ORIGINS.includes(origin)) return new Response('Origine non autorisée', { status: 403 });
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(origin) });
    if (request.method !== 'GET') return json({ error: 'méthode refusée' }, 405, origin);

    const user = (new URL(request.url).searchParams.get('u') || '').toLowerCase();
    if (!/^[a-z0-9._]{1,30}$/.test(user)) return json({ error: 'pseudo invalide' }, 400, origin);

    // 1. Cache (un pseudo déjà demandé ne coûte aucune requête API)
    const cacheKey = new Request('https://insta-cache.internal/' + user);
    const cache = caches.default;
    const hit = await cache.match(cacheKey);
    if (hit) return json(await hit.json(), 200, origin, { 'X-Cache': 'HIT' });

    // 2. API InstaGapi
    if (!env.INSTAGAPI_KEY) return json({ error: 'clé API non configurée' }, 500, origin);
    const api = await fetch('https://api.instagapi.com/api/user/info?username_or_id=' + encodeURIComponent(user), {
      headers: { 'X-Api-Key': env.INSTAGAPI_KEY },
    });
    if (!api.ok) return json({ error: 'API Instagram ' + api.status }, api.status === 404 ? 404 : 502, origin);
    const info = await api.json();
    const picUrl = info && info.data && (info.data.profile_pic_url_hd || info.data.profile_pic_url);
    if (!picUrl) return json({ error: 'pas de photo' }, 404, origin);

    // 3. Téléchargement de l'image côté serveur (le CDN Instagram n'autorise pas les appels depuis un navigateur)
    const img = await fetch(picUrl);
    const type = (img.headers.get('Content-Type') || '').split(';')[0];
    if (!img.ok || !/^image\/(jpeg|png|webp)$/.test(type)) return json({ error: 'image indisponible' }, 502, origin);
    const buf = await img.arrayBuffer();
    if (buf.byteLength > MAX_IMAGE_BYTES) return json({ error: 'image trop lourde' }, 502, origin);

    const body = { pic: `data:${type};base64,${toBase64(buf)}` };
    ctx.waitUntil(cache.put(cacheKey, new Response(JSON.stringify(body), {
      headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=' + CACHE_SECONDS },
    })));
    return json(body, 200, origin, { 'X-Cache': 'MISS' });
  },
};
