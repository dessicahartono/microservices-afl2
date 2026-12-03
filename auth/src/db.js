const mysql = require('mysql2/promise');
const { DB } = require('./config');

const pool = mysql.createPool({
  ...DB,
  // MySQL memakai sertifikat self-signed.
  ssl: { rejectUnauthorized: false },
  waitForConnections: true,
  connectionLimit: 10,
});

async function waitForDatabase(retries = 30) {
  for (let i = 1; i <= retries; i++) {
    try {
      await pool.query('SELECT 1');
      console.log('[auth] Terhubung ke database.');
      return;
    } catch (err) {
      console.log(`[auth] Database belum siap (${i}/${retries}): ${err.code || err.message}. Coba lagi 2 detik...`);
      await new Promise((r) => setTimeout(r, 2000));
    }
  }
  throw new Error('Gagal terhubung ke database.');
}

module.exports = { pool, waitForDatabase };
