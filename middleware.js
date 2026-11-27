import { NextResponse } from 'next/server';

const AUTH_COOKIE = 'vy_preview_auth';
const THIRTY_DAYS_SECONDS = 60 * 60 * 24 * 30;
const REALM = 'Basic realm="Antigravity Workspace Guide", charset="UTF-8"';

function sanitizeNextPath(raw) {
  if (!raw || !raw.startsWith('/') || raw.startsWith('//')) {
    return '/';
  }
  return raw;
}

function setAuthCookie(res, token, req) {
  const isHttps =
    req.nextUrl.protocol === 'https:' ||
    req.headers.get('x-forwarded-proto') === 'https';
  res.cookies.set(AUTH_COOKIE, token, {
    httpOnly: true,
    secure: isHttps,
    sameSite: isHttps ? 'none' : 'lax',
    path: '/',
    maxAge: THIRTY_DAYS_SECONDS,
  });
}

function decodeBasicAuth(encoded) {
  try {
    const raw = atob(encoded);
    const bytes = Uint8Array.from(raw, (c) => c.charCodeAt(0));
    const utf8 = new TextDecoder('utf-8').decode(bytes);
    const decoded = utf8 === raw ? raw : utf8;
    const idx = decoded.indexOf(':');
    if (idx === -1) return null;
    return [decoded.slice(0, idx), decoded.slice(idx + 1)];
  } catch {
    return null;
  }
}

function renderLoginHtml(nextPath, hasError) {
  const escapedNext = nextPath
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;');
  const errorBlock = hasError
    ? '<p style="color:#f87171;font-size:13px;margin:0 0 14px;font-weight:600;">Invalid username or password.</p>'
    : '';
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="robots" content="noindex, nofollow" />
  <title>Antigravity Workspace Guide — Sign In</title>
</head>
<body style="margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#0A0A0A;color:#F5F5F5;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;padding:24px;">
  <form method="POST" action="/__preview_auth" style="width:100%;max-width:380px;background:#171717;border:1px solid rgba(255,255,255,0.08);border-radius:14px;padding:28px;box-shadow:0 24px 60px rgba(0,0,0,0.6);">
    <div style="font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#3B82F6;font-weight:700;margin-bottom:6px;">VELYON PRIVATE ACCESS</div>
    <h1 style="margin:0 0 8px;font-size:20px;font-weight:700;">Antigravity Workspace Guide</h1>
    <p style="margin:0 0 18px;font-size:13px;color:#A3A3A3;line-height:1.5;">Sign in with your Antigravity access credentials to unlock this preview.</p>
    ${errorBlock}
    <input type="hidden" name="next" value="${escapedNext}" />
    <label style="display:block;font-size:12px;color:#D4D4D4;margin-bottom:6px;">Username</label>
    <input name="username" type="text" required autocomplete="username" style="width:100%;box-sizing:border-box;padding:10px 12px;margin-bottom:14px;border-radius:8px;border:1px solid rgba(255,255,255,0.12);background:#262626;color:#F5F5F5;font-size:14px;" />
    <label style="display:block;font-size:12px;color:#D4D4D4;margin-bottom:6px;">Password</label>
    <input name="password" type="password" required autocomplete="current-password" style="width:100%;box-sizing:border-box;padding:10px 12px;margin-bottom:18px;border-radius:8px;border:1px solid rgba(255,255,255,0.12);background:#262626;color:#F5F5F5;font-size:14px;" />
    <button type="submit" style="width:100%;padding:11px 16px;border:0;border-radius:8px;background:#3B82F6;color:#fff;font-size:14px;font-weight:700;cursor:pointer;">Unlock Platform</button>
  </form>
</body>
</html>`;
}

export async function middleware(req) {
  const validUser = process.env.BASIC_AUTH_USER;
  const validPassword = process.env.BASIC_AUTH_PASSWORD;
  const previewToken = process.env.PREVIEW_TOKEN;

  if (!validUser || !validPassword) {
    return new NextResponse('Authentication not configured.', {
      status: 500,
      headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' },
    });
  }

  if (req.nextUrl.pathname.replace(/\/$/, '') === '/__preview_auth') {
    if (req.method !== 'POST') {
      return new NextResponse(renderLoginHtml('/', false), {
        status: 401,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-store',
          'X-Robots-Tag': 'noindex, nofollow',
        },
      });
    }
    try {
      const bodyText = await req.text();
      const params = new URLSearchParams(bodyText);
      const user = (params.get('username') ?? '').trim();
      const pwd = (params.get('password') ?? '').trim();
      const nextPath = sanitizeNextPath(params.get('next'));
      if (user === validUser && pwd === validPassword) {
        const res = NextResponse.redirect(new URL(nextPath, req.url), 303);
        if (previewToken) {
          setAuthCookie(res, previewToken, req);
        }
        return res;
      }
      return new NextResponse(renderLoginHtml(nextPath, true), {
        status: 401,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-store',
          'X-Robots-Tag': 'noindex, nofollow',
        },
      });
    } catch {
      return new NextResponse(renderLoginHtml('/', true), {
        status: 401,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-store',
          'X-Robots-Tag': 'noindex, nofollow',
        },
      });
    }
  }

  const cookieVal = req.cookies.get(AUTH_COOKIE)?.value;
  if (previewToken && cookieVal && cookieVal === previewToken) {
    return NextResponse.next();
  }

  const queryToken = req.nextUrl.searchParams.get('preview');
  if (previewToken && queryToken && queryToken === previewToken) {
    const cleanUrl = req.nextUrl.clone();
    cleanUrl.searchParams.delete('preview');
    const res = NextResponse.redirect(cleanUrl, 302);
    setAuthCookie(res, previewToken, req);
    return res;
  }

  const basicAuth = req.headers.get('authorization');
  if (basicAuth) {
    const [scheme, authValue] = basicAuth.split(' ');
    if (scheme && scheme.toLowerCase() === 'basic' && authValue) {
      const parsed = decodeBasicAuth(authValue);
      if (parsed && parsed[0] === validUser && parsed[1] === validPassword) {
        const res = NextResponse.next();
        if (previewToken) {
          setAuthCookie(res, previewToken, req);
        }
        return res;
      }
    }
  }

  const nextTarget = sanitizeNextPath(`${req.nextUrl.pathname}${req.nextUrl.search}`);
  return new NextResponse(renderLoginHtml(nextTarget, false), {
    status: 401,
    headers: {
      'WWW-Authenticate': REALM,
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex, nofollow',
    },
  });
}

export const config = {
  matcher: '/((?!_next/static|_next/image|favicon.ico).*)',
};
