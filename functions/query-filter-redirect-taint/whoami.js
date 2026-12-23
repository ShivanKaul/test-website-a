// Reports what this request carried: cookie names, Origin and Sec-Fetch-*.
//   default        JSON, no CORS headers (readable only by a same-origin caller)
//   ?allow=<origin> JSON, and Access-Control-Allow-Origin only if Origin equals <origin>
//   ?view=html     HTML page for iframes and top-level navigations; it also
//                  posts the result to its opener, if any
export async function onRequestGet({ request }) {
  const url = new URL(request.url);
  const h = request.headers;
  const cookies = (h.get('cookie') || '')
    .split(';')
    .map((c) => c.trim().split('=')[0])
    .filter((name) => name.startsWith('qf_'));
  const seen = {
    cookies,
    origin: h.get('origin'),
    secFetchSite: h.get('sec-fetch-site'),
    secFetchMode: h.get('sec-fetch-mode'),
    secFetchDest: h.get('sec-fetch-dest'),
  };

  if (url.searchParams.get('view') === 'html') {
    const json = JSON.stringify(seen).replace(/</g, '\\u003c');
    const html = `<!doctype html>
<html lang="en">
<head><title>What the request carried</title></head>
<body>
  <pre id="seen"></pre>
  <script>
    const seen = ${json};
    window.__seen = seen;
    document.getElementById('seen').textContent = JSON.stringify(seen, null, 2);
    const id = new URLSearchParams(location.search).get('id');
    if (window.opener) window.opener.postMessage({ id, seen }, location.origin);
  </script>
</body>
</html>`;
    return new Response(html, {
      headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' },
    });
  }

  const headers = new Headers({ 'content-type': 'application/json', 'cache-control': 'no-store' });
  const allow = url.searchParams.get('allow');
  if (allow && h.get('origin') === allow) {
    headers.set('access-control-allow-origin', allow);
  }
  return new Response(JSON.stringify(seen), { headers });
}
