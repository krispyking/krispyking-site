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

export async function onRequest(context) {
  const { request, next, env } = context;
  const expectedPass = env.WOAG_PASS;
  if (!expectedPass) {
    return new Response('This page is not available.\n', { status: 503, headers: { 'Cache-Control': 'no-store' } });
  }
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
        if (safeEqual(user, expectedUser) && safeEqual(pass, expectedPass)) {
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
