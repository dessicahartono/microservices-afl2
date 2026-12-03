// Session disimpan di cookie bertanda tangan agar dapat dibaca web1 dan web2.
const crypto = require('crypto');
const { SESSION_SECRET, SESSION_HOURS } = require('../config');

function sign(value) {
  return crypto.createHmac('sha256', SESSION_SECRET).update(value).digest('hex');
}

function createSession(username) {
  const expires = Date.now() + SESSION_HOURS * 60 * 60 * 1000;
  const payload = Buffer.from(JSON.stringify({ u: username, e: expires })).toString('base64url');
  return payload + '.' + sign(payload);
}

function readSession(req) {
  const raw = (req.headers.cookie || '')
    .split(';')
    .map((c) => c.trim())
    .find((c) => c.startsWith('session='));
  if (!raw) return null;
  const [payload, sig] = raw.slice('session='.length).split('.');
  if (!payload || !sig) return null;
  const expected = sign(payload);
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString());
    if (Date.now() > data.e) return null;
    return data.u;
  } catch (err) {
    return null;
  }
}

function setSessionCookie(res, username) {
  res.setHeader(
    'Set-Cookie',
    `session=${createSession(username)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${SESSION_HOURS * 3600}`
  );
}

function clearSessionCookie(res) {
  res.setHeader('Set-Cookie', 'session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0');
}

function requireLogin(req, res, next) {
  const username = readSession(req);
  if (!username) return res.redirect('/login');
  req.username = username;
  next();
}

function redirectIfLoggedIn(req, res, next) {
  if (readSession(req)) return res.redirect('/dashboard');
  next();
}

module.exports = { readSession, setSessionCookie, clearSessionCookie, requireLogin, redirectIfLoggedIn };
