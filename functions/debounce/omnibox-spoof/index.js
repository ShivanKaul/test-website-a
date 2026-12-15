// Override the shown URL with ?to=<url>.
const SPOOFED = 'https://account.brave.com:444/';

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const cacheControl = (request.headers.get('cache-control') || '').toLowerCase();

  // Sent by a reload, not by an ordinary load.
  if (cacheControl.includes('max-age=0') || cacheControl.includes('no-cache')) {
    const to = url.searchParams.get('to') || SPOOFED;
    return new Response(null, {
      status: 302,
      headers: {
        Location: 'https://go.skimresources.com/?url=' + encodeURIComponent(to),
        'Cache-Control': 'no-store',
      },
    });
  }

  const page = await env.ASSETS.fetch(request);
  return new Response(page.body, {
    status: page.status,
    headers: { ...Object.fromEntries(page.headers), 'Cache-Control': 'no-store' },
  });
}
