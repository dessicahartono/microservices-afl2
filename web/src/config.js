const os = require('os');

function required(name) {
  const value = process.env[name];
  if (!value) throw new Error(`Environment variable ${name} wajib diisi.`);
  return value;
}

// Login Google nonaktif jika konfigurasi Firebase tidak lengkap.
const FIREBASE = {
  apiKey: process.env.FIREBASE_API_KEY || '',
  authDomain: process.env.FIREBASE_AUTH_DOMAIN || '',
  projectId: process.env.FIREBASE_PROJECT_ID || '',
};

module.exports = {
  PORT: process.env.PORT || 3000,
  INSTANCE: process.env.INSTANCE_NAME || os.hostname(),
  SESSION_SECRET: required('SESSION_SECRET'),
  SESSION_HOURS: 8,
  FIREBASE,
  GOOGLE_ENABLED: Boolean(FIREBASE.apiKey && FIREBASE.authDomain && FIREBASE.projectId),
  AUTH_URL: process.env.AUTH_URL || 'http://auth:4000',
};
