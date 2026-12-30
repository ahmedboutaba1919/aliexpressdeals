/**
 * api/auth.js — Authentification administrateur côté serveur (Vercel Serverless Function).
 *
 * Variables d'environnement requises sur Vercel (Settings -> Environment Variables) :
 *   - ADMIN_USERNAME      : votre pseudo administrateur (ex. "ahmed")
 *   - ADMIN_PASSWORD_HASH : empreinte générée par `node scripts/hash-password.mjs`
 *                           (format: scrypt:<salt>:<hashHex>)
 *                           (repli accepté : ADMIN_PASSWORD si vous préférez, mais
 *                            ADMIN_PASSWORD_HASH est recommandé)
 *   - SESSION_SECRET      : longue chaîne aléatoire (>= 32 caractères) pour signer le cookie
 *
 * Endpoints :
 *   GET  /api/auth          -> vérifie si la session est valide ({ authenticated: true/false })
 *   POST /api/auth?action=login   -> vérifie pseudo + mot de passe et pose un cookie HttpOnly signé
 *   POST /api/auth?action=logout  -> supprime le cookie de session
 */

const crypto = require('crypto');

const COOKIE_NAME = 'ml_admin_session';
const SESSION_TTL_SECONDS = 60 * 60 * 24; // 24 heures

function setSecurityHeaders(res) {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'same-origin');
}

function parseCookies(cookieHeader) {
  const cookies = {};
  if (!cookieHeader) return cookies;
  for (const part of String(cookieHeader).split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) cookies[key] = decodeURIComponent(val);
  }
  return cookies;
}

function safeEqualText(a, b) {
  const hashA = crypto.createHash('sha256').update(String(a)).digest();
  const hashB = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function verifyPassword(inputPassword, expectedHash, fallbackPlainPassword) {
  if (typeof inputPassword !== 'string' || !inputPassword) return false;

  if (expectedHash && expectedHash.startsWith('scrypt:')) {
    const parts = expectedHash.split(':');
    if (parts.length !== 3) return false;
    const [, salt, storedHex] = parts;
    if (!salt || !storedHex) return false;
    try {
      const derived = crypto.scryptSync(inputPassword, salt, 64);
      const stored = Buffer.from(storedHex, 'hex');
      if (derived.length !== stored.length) return false;
      return crypto.timingSafeEqual(derived, stored);
    } catch {
      return false;
    }
  }

  if (fallbackPlainPassword) {
    return safeEqualText(inputPassword, fallbackPlainPassword);
  }

  return false;
}

function signSession(username, secret) {
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const payload = Buffer.from(JSON.stringify({ u: username, exp }), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifySessionToken(token, secret) {
  if (!token || !secret || typeof token !== 'string') return null;
  const dotIdx = token.indexOf('.');
  if (dotIdx === -1) return null;
  const payload = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  if (!payload || !sig) return null;

  const expectedSig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!data || typeof data.exp !== 'number' || data.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return data;
  } catch {
    return null;
  }
}

function buildCookie(value, maxAge, isSecure) {
  const attrs = [
    `${COOKIE_NAME}=${encodeURIComponent(value)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${maxAge}`,
  ];
  if (isSecure) attrs.push('Secure');
  return attrs.join('; ');
}

function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') {
    return Promise.resolve(req.body);
  }
  return new Promise((resolve) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 8192) req.destroy();
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        resolve({});
      }
    });
    req.on('error', () => resolve({}));
  });
}

function getConfig() {
  const username = (process.env.ADMIN_USERNAME || '').trim();
  const passwordHash = (process.env.ADMIN_PASSWORD_HASH || '').trim();
  const plainPassword = process.env.ADMIN_PASSWORD || '';
  const secret = (process.env.SESSION_SECRET || '').trim();
  const configured = Boolean(username && (passwordHash || plainPassword) && secret.length >= 16);
  return { username, passwordHash, plainPassword, secret, configured };
}

module.exports = async function handler(req, res) {
  setSecurityHeaders(res);

  const cfg = getConfig();
  const isSecure =
    req.headers['x-forwarded-proto'] === 'https' ||
    Boolean(req.socket && req.socket.encrypted) ||
    Boolean(process.env.VERCEL);

  if (req.method === 'GET') {
    if (!cfg.configured) {
      return res.status(503).json({
        authenticated: false,
        configured: false,
        error: 'Variables d’environnement admin non configurées sur le serveur.',
      });
    }
    const cookies = parseCookies(req.headers.cookie);
    const session = verifySessionToken(cookies[COOKIE_NAME], cfg.secret);
    if (!session) {
      return res.status(401).json({ authenticated: false, configured: true });
    }
    return res.status(200).json({
      authenticated: true,
      configured: true,
      username: session.u,
    });
  }

  if (req.method === 'POST') {
    const reqUrl = new URL(req.url || '/api/auth', 'http://localhost');
    const action = reqUrl.searchParams.get('action') || (req.body && req.body.action) || 'login';

    if (action === 'logout') {
      res.setHeader('Set-Cookie', buildCookie('', 0, isSecure));
      return res.status(200).json({ ok: true, authenticated: false });
    }

    if (!cfg.configured) {
      return res.status(503).json({
        ok: false,
        configured: false,
        error: 'Configurez ADMIN_USERNAME, ADMIN_PASSWORD_HASH et SESSION_SECRET dans Vercel.',
      });
    }

    // Same-origin check for CSRF defense
    const origin = req.headers.origin;
    const host = req.headers.host;
    if (origin && host) {
      try {
        if (new URL(origin).host !== host) {
          return res.status(403).json({ ok: false, error: 'Origine refusée.' });
        }
      } catch {
        return res.status(403).json({ ok: false, error: 'Origine invalide.' });
      }
    }

    const body = await readJsonBody(req);
    const inputUser = String(body.username || '').trim();
    const inputPass = String(body.password || '');

    const userOk = safeEqualText(inputUser, cfg.username);
    const passOk = verifyPassword(inputPass, cfg.passwordHash, cfg.plainPassword);

    if (!userOk || !passOk) {
      // Petite temporisation anti brute-force
      await new Promise((r) => setTimeout(r, 450));
      return res.status(401).json({
        ok: false,
        error: 'Pseudo ou mot de passe incorrect.',
      });
    }

    const token = signSession(cfg.username, cfg.secret);
    res.setHeader('Set-Cookie', buildCookie(token, SESSION_TTL_SECONDS, isSecure));
    return res.status(200).json({
      ok: true,
      authenticated: true,
      username: cfg.username,
    });
  }

  res.setHeader('Allow', 'GET, POST');
  return res.status(405).json({ error: 'Méthode non autorisée.' });
};
