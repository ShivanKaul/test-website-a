// Sets two HttpOnly test cookies, one SameSite=Strict and one SameSite=Lax.
export async function onRequestGet() {
  const headers = new Headers({ 'content-type': 'text/plain', 'cache-control': 'no-store' });
  headers.append('set-cookie', 'qf_strict=1; Path=/; HttpOnly; SameSite=Strict');
  headers.append('set-cookie', 'qf_lax=1; Path=/; HttpOnly; SameSite=Lax');
  return new Response('cookies set', { headers });
}
