// Entry-point language routing for "/" only.
//   1. a saved language choice (cookie "lang", set by every page) wins
//   2. otherwise pick by visitor country: Ukraine -> /uk/, Poland -> /pl/
//   3. everyone else (and crawlers / link previews) get the English page
const BY_COUNTRY = { UA: '/uk/', PL: '/pl/' };
const BY_COOKIE = { uk: '/uk/', pl: '/pl/' };
const BOT = /bot|crawl|spider|slurp|facebookexternalhit|embedly|preview|telegram|whatsapp|linkedin|discord|slack|twitter/i;

function pickTarget(request) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return null;
  if (BOT.test(request.headers.get('User-Agent') || '')) return null;

  const saved = /(?:^|;\s*)lang=(en|uk|pl)(?:;|$)/.exec(request.headers.get('Cookie') || '');
  if (saved) return BY_COOKIE[saved[1]] || null;

  const country = (request.headers.get('CF-IPCountry') || (request.cf && request.cf.country) || '').toUpperCase();
  return BY_COUNTRY[country] || null;
}

export async function onRequest(context) {
  const target = pickTarget(context.request);
  if (!target) return context.next();

  const url = new URL(context.request.url);
  return new Response(null, {
    status: 302,
    headers: {
      Location: target + url.search,
      'Cache-Control': 'private, no-store',
      Vary: 'Cookie, CF-IPCountry',
    },
  });
}
