// The "Notify me" form of the "coming soon" page: saves the email address in Cloudflare KV and returns to the page,
// which shows the right message for `#joined`, `#invalid` or `#error`. It runs only for /notify (see wrangler.jsonc).

type Env = {
  EMAILS: { put(key: string, value: string): Promise<void> };
  LIMITER: { limit(options: { key: string }): Promise<{ success: boolean }> };
};

const EMAIL = /^[^\s@<>"',;:()[\]\\]+@[^\s@<>"',;:()[\]\\]+\.[^\s@<>"',;:()[\]\\.]{2,}$/;

async function save(request: Request, env: Env): Promise<'joined' | 'invalid' | 'error'> {
  // Only the form on our own page may send addresses.
  if (request.headers.get('Origin') !== new URL(request.url).origin) return 'error';
  if (Number(request.headers.get('Content-Length') ?? 0) > 2000) return 'error';

  const visitor = request.headers.get('CF-Connecting-IP') ?? 'unknown';
  if (!(await env.LIMITER.limit({ key: visitor })).success) return 'error';

  const form = await request.formData();
  // People do not see the "website" field; only spam programs fill it in.
  if (form.get('website')) return 'joined';

  const email = String(form.get('email') ?? '')
    .trim()
    .toLowerCase();
  if (email.length > 254 || !EMAIL.test(email)) return 'invalid';

  // The address is the key, so nobody is on the list twice. Nothing else about the visitor is kept.
  await env.EMAILS.put(email, new Date().toISOString().slice(0, 10));
  return 'joined';
}

const worker = {
  async fetch(request: Request, env: Env): Promise<Response> {
    let result = '';
    if (request.method === 'POST') {
      try {
        result = `#${await save(request, env)}`;
      } catch (error) {
        // The message never contains the address.
        console.error('notify failed', error instanceof Error ? error.name : 'unknown');
        result = '#error';
      }
    }
    return new Response(null, { status: 303, headers: { Location: `/${result}`, 'Cache-Control': 'no-store' } });
  },
};

export default worker;
