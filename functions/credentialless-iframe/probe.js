// Probe document for the /credentialless-iframe/ test, loaded inside an
// <iframe credentialless>. It reports the Cookie header it was requested with
// and what it can read from localStorage, document.cookie and a
// BroadcastChannel. It sends no COEP or CORP header on purpose.
//
// k=1p checks the top page's secrets, k=3p the site B iframe's secrets.
// The same file is deployed on test-website-b.

export async function onRequestGet({ request }) {
  const k = new URL(request.url).searchParams.get('k') === '3p' ? '3p' : '1p';
  const cookieHeader = request.headers.get('cookie') || '';

  const html = `<!doctype html><title>credentialless probe</title><script>
(async () => {
  const bc = await new Promise((resolve) => {
    const c = new BroadcastChannel('cl_bc_${k}');
    const t = setTimeout(() => { c.close(); resolve(null); }, 300);
    c.onmessage = (e) => { clearTimeout(t); c.close(); resolve(e.data); };
    c.postMessage('PING');
  });
  let ls = null;
  try { ls = localStorage.getItem('cl_secret_${k}'); } catch (e) { ls = 'error: ' + e.name; }
  parent.postMessage({
    type: 'cl-probe',
    credentialless: window.credentialless,
    localStorage: ls,
    documentCookie: document.cookie,
    cookieHeader: ${JSON.stringify(cookieHeader)},
    broadcastChannel: bc,
  }, '*');
})();
</script>`;

  return new Response(html, {
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}
