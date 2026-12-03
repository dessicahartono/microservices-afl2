function required(name) {
  const value = process.env[name];
  if (!value) throw new Error(`Environment variable ${name} wajib diisi.`);
  return value;
}

module.exports = {
  PORT: process.env.PORT || 4000,
  FIREBASE_PROJECT_ID: process.env.FIREBASE_PROJECT_ID || '',
  DB: {
    host: process.env.DB_HOST || 'db',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'appuser',
    password: required('DB_PASSWORD'),
    database: process.env.DB_NAME || 'microservices_db',
  },
};
