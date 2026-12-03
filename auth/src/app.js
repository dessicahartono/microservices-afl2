const express = require('express');
const { PORT, FIREBASE_PROJECT_ID } = require('./config');
const { waitForDatabase } = require('./db');
const routes = require('./routes');

const app = express();

app.use(express.json());
app.get('/health', (req, res) => res.json({ status: 'ok' }));
app.use(routes);

waitForDatabase()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`[auth] Berjalan di port ${PORT}. Login Google: ${FIREBASE_PROJECT_ID ? 'aktif' : 'nonaktif'}`);
    });
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
