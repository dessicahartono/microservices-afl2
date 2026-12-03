const express = require('express');
const authClient = require('../authClient');
const { GOOGLE_ENABLED } = require('../config');
const { setSessionCookie, clearSessionCookie, redirectIfLoggedIn } = require('../middleware/session');

const router = express.Router();

function renderRegister(res, status, data = {}) {
  res.status(status).render('register', { title: 'Register', showGoogle: GOOGLE_ENABLED, ...data });
}

function renderLogin(res, status, data = {}) {
  res.status(status).render('login', { title: 'Login', showGoogle: GOOGLE_ENABLED, ...data });
}

router.get('/register', redirectIfLoggedIn, (req, res) => renderRegister(res, 200));

router.post('/register', async (req, res) => {
  const username = String(req.body.username || '').trim();
  const password = String(req.body.password || '');
  const confirm = String(req.body.confirm_password || '');
  const fail = (status, error) => renderRegister(res, status, { error, username });

  if (password !== confirm) return fail(400, 'Password dan Confirm Password tidak sama.');

  const result = await authClient.register(username, password);
  if (!result.ok) return fail(result.status, result.data.error);
  renderLogin(res, 200, { success: 'Register berhasil. Silakan login.', username });
});

router.get('/login', redirectIfLoggedIn, (req, res) => renderLogin(res, 200));

router.post('/login', async (req, res) => {
  const username = String(req.body.username || '').trim();
  const password = String(req.body.password || '');

  const result = await authClient.login(username, password);
  if (!result.ok) return renderLogin(res, result.status, { error: result.data.error, username });
  setSessionCookie(res, result.data.username);
  res.redirect('/dashboard?login=1');
});

router.post('/logout', (req, res) => {
  clearSessionCookie(res);
  res.redirect('/login');
});

router.post('/auth/firebase', express.json({ limit: '10kb' }), async (req, res) => {
  if (!GOOGLE_ENABLED) return res.status(404).json({ error: 'Login Google belum diaktifkan.' });

  const result = await authClient.google(String((req.body && req.body.idToken) || ''));
  if (!result.ok) return res.status(result.status).json({ error: result.data.error });
  setSessionCookie(res, result.data.username);
  res.json({ ok: true });
});

module.exports = router;
