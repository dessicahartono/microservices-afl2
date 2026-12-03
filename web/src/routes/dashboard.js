const express = require('express');
const authClient = require('../authClient');
const { readSession, clearSessionCookie, requireLogin } = require('../middleware/session');

const router = express.Router();

router.get('/', (req, res) => {
  res.redirect(readSession(req) ? '/dashboard' : '/login');
});

router.get('/dashboard', requireLogin, async (req, res) => {
  const result = await authClient.getUser(req.username);
  if (result.status === 404) {
    clearSessionCookie(res);
    return res.redirect('/login');
  }

  // Dashboard tetap ditampilkan saat auth-service tidak tersedia.
  const user = result.ok ? result.data : {};
  res.render('dashboard', {
    title: 'Dashboard',
    page: 'dashboard',
    username: req.username,
    via: user.provider === 'google' ? `Google (${user.email})` : 'username dan password',
    email: user.email || null,
    loginPopup: req.query.login === '1',
  });
});

module.exports = router;
