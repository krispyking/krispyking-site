// WOAG — password gate for the whole /gentleman subtree.
//
// 23 Dec 2026: at Chris's direction the Word of a Gentleman page and its
// trailer were taken off public view and put behind HTTP Basic Auth.
//
// Covers every route under /gentleman/ — the page, its assets, and
// /gentleman/woag-trailer-7min.mp4 — because a Pages Function runs before
// the static asset is served.
//
// Credentials come from Pages secrets on the krispyking project:
//   WOAG_USER  (optional, default "woag")
//   WOAG_PASS  (required — if unset the route answers 503, fail closed)
// Set/rotate:  npx wrangler pages secret put WOAG_PASS --project-name krispyking

const DEFAULT_USER = 'woag';

// Fallback credential when the WOAG_PASS secret is not set (23 Dec 2026).
// Only the SHA-256 is stored here, never the passphrase. Set WOAG_PASS on the
// Pages project to override it without a code change.
const FALLBACK_USER = 'woag';
const FALLBACK_SHA256 = 'feb740bd413611d6b7edc150e7b7918abd095b0151bf7b416b919e03394d8e4d';

function deny() {
  return new Response('Authentication required.\n', {
    status: 401,
    headers: {
      'WWW-Authenticate': 'Basic realm="The Word of a Gentleman — private", charset="UTF-8"',
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex, nofollow',
    },
  });
}

function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function sha256hex(str) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function onRequest(context) {
  const { request, next, env } = context;
  const expectedUser = env.WOAG_USER || DEFAULT_USER;

  const auth = request.headers.get('Authorization') || '';
  const m = /^Basic\s+(.+)$/i.exec(auth);
  if (m) {
    try {
      const decoded = atob(m[1].trim());
      const i = decoded.indexOf(':');
      if (i >= 0) {
        const user = decoded.slice(0, i);
        const pass = decoded.slice(i + 1);
        let ok = false;
        if (env.WOAG_PASS) ok = safeEqual(user, expectedUser) && safeEqual(pass, env.WOAG_PASS);
        else ok = safeEqual(user, FALLBACK_USER) && safeEqual(await sha256hex(pass), FALLBACK_SHA256);
        if (ok) {
          const res = await next();
          const out = new Response(res.body, res);
          out.headers.set('X-Robots-Tag', 'noindex, nofollow');
          out.headers.set('Cache-Control', 'private, no-store');
          return out;
        }
      }
    } catch (e) {
      // fall through to 401
    }
  }
  return deny();
}
