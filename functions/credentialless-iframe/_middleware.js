// Makes the /credentialless-iframe/ page cross-origin isolated and gives it a
// first-party HttpOnly cookie. Other paths under the folder (the probe) pass
// through untouched, so the probe has no COEP or CORP header.

export async function onRequest(context) {
  const response = await context.next();
  const { pathname } = new URL(context.request.url);
  if (pathname !== '/credentialless-iframe/' && pathname !== '/credentialless-iframe/index.html') {
    return response;
  }

  const out = new Response(response.body, response);
  out.headers.set('Cross-Origin-Opener-Policy', 'same-origin');
  out.headers.set('Cross-Origin-Embedder-Policy', 'require-corp');
  out.headers.set('Cache-Control', 'no-store');
  out.headers.append('Set-Cookie', 'cl_1p_httponly=TOP_1P_HTTPONLY_SECRET; Path=/; HttpOnly; SameSite=Lax');
  return out;
}
