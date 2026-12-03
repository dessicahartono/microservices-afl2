const express = require('express');
const bcrypt = require('bcryptjs');
const admin = require('firebase-admin');
const { pool } = require('./db');
const { FIREBASE_PROJECT_ID } = require('./config');

const router = express.Router();

if (FIREBASE_PROJECT_ID) {
  // verifyIdToken hanya membutuhkan projectId, tanpa service account.
  admin.initializeApp({ projectId: FIREBASE_PROJECT_ID });
}

function serverError(res, err) {
  console.error(err);
  res.status(500).json({ error: 'Terjadi kesalahan server. Coba lagi.' });
}

router.post('/register', async (req, res) => {
  const username = String(req.body.username || '').trim();
  const password = String(req.body.password || '');
  const fail = (status, error) => res.status(status).json({ error });

  if (!/^[A-Za-z0-9_]{3,30}$/.test(username)) {
    return fail(400, 'Username 3-30 karakter, hanya huruf, angka, dan garis bawah.');
  }
  if (password.length < 6) return fail(400, 'Password minimal 6 karakter.');

  try {
    const hash = await bcrypt.hash(password, 10);
    await pool.execute('INSERT INTO users (username, password_hash) VALUES (?, ?)', [username, hash]);
    res.status(201).json({ username });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return fail(409, 'Username sudah dipakai. Coba username lain.');
    serverError(res, err);
  }
});

router.post('/login', async (req, res) => {
  const username = String(req.body.username || '').trim();
  const password = String(req.body.password || '');

  try {
    const [rows] = await pool.execute('SELECT username, password_hash FROM users WHERE username = ?', [username]);
    const user = rows[0];
    if (user && !user.password_hash) {
      return res.status(401).json({ error: 'Akun ini terdaftar lewat Google. Gunakan tombol Masuk dengan Google.' });
    }
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ error: 'Username atau password salah.' });
    }
    res.json({ username: user.username });
  } catch (err) {
    serverError(res, err);
  }
});

/**
 * Membuat username unik dari bagian depan email.
 * @param {string} email
 * @returns {Promise<string>}
 */
async function uniqueUsername(email) {
  let base = (email.split('@')[0] || 'user').replace(/[^A-Za-z0-9_]/g, '_').slice(0, 24);
  if (base.length < 3) base = (base + 'user').slice(0, 24);
  for (let i = 0; i < 1000; i++) {
    const candidate = i === 0 ? base : `${base}_${i}`;
    const [rows] = await pool.execute('SELECT 1 FROM users WHERE username = ?', [candidate]);
    if (!rows.length) return candidate;
  }
  return `${base}_${Date.now()}`.slice(0, 30);
}

router.post('/google', async (req, res) => {
  if (!FIREBASE_PROJECT_ID) return res.status(404).json({ error: 'Login Google belum diaktifkan.' });

  let decoded;
  try {
    decoded = await admin.auth().verifyIdToken(String(req.body.idToken || ''));
  } catch (err) {
    return res.status(401).json({ error: 'Token Google tidak valid. Coba login lagi.' });
  }
  if (!decoded.firebase || decoded.firebase.sign_in_provider !== 'google.com') {
    return res.status(401).json({ error: 'Hanya login Google yang didukung.' });
  }

  try {
    const [rows] = await pool.execute('SELECT username FROM users WHERE firebase_uid = ?', [decoded.uid]);
    let username = rows[0] && rows[0].username;
    if (!username) {
      username = await uniqueUsername(decoded.email || '');
      await pool.execute(
        "INSERT INTO users (username, email, firebase_uid, provider) VALUES (?, ?, ?, 'google')",
        [username, decoded.email || null, decoded.uid]
      );
    }
    res.json({ username });
  } catch (err) {
    serverError(res, err);
  }
});

router.get('/users/:username', async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT username, provider, email FROM users WHERE username = ?', [req.params.username]);
    if (!rows[0]) return res.status(404).json({ error: 'User tidak ditemukan.' });
    res.json(rows[0]);
  } catch (err) {
    serverError(res, err);
  }
});

module.exports = router;
