const { AUTH_URL } = require('./config');

/**
 * Mengirim request ke auth-service. Kegagalan koneksi dikembalikan sebagai status 503.
 * @param {string} method
 * @param {string} path
 * @param {object} [body]
 * @returns {Promise<{ok: boolean, status: number, data: object}>}
 */
async function call(method, path, body) {
  try {
    const res = await fetch(AUTH_URL + path, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: body && JSON.stringify(body),
      signal: AbortSignal.timeout(10000),
    });
    const data = await res.json();
    return { ok: res.ok, status: res.status, data };
  } catch (err) {
    console.error(`auth-service gagal dihubungi (${path}):`, err.message);
    return { ok: false, status: 503, data: { error: 'Layanan login sedang tidak tersedia. Coba lagi.' } };
  }
}

module.exports = {
  register: (username, password) => call('POST', '/register', { username, password }),
  login: (username, password) => call('POST', '/login', { username, password }),
  google: (idToken) => call('POST', '/google', { idToken }),
  getUser: (username) => call('GET', `/users/${encodeURIComponent(username)}`),
};
