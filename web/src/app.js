const path = require('path');
const express = require('express');
const expressLayouts = require('express-ejs-layouts');
const config = require('./config');
const authRoutes = require('./routes/auth');
const dashboardRoutes = require('./routes/dashboard');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(expressLayouts);

app.locals.instance = config.INSTANCE;
app.locals.googleEnabled = config.GOOGLE_ENABLED;
// Escape "<" agar JSON aman disisipkan ke dalam tag <script>.
app.locals.firebaseConfigJson = JSON.stringify(config.FIREBASE).replace(/</g, '\\u003c');

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: false }));

app.get('/health', (req, res) => res.json({ status: 'ok', instance: config.INSTANCE }));
app.use(authRoutes);
app.use(dashboardRoutes);

app.listen(config.PORT, () => console.log(`[${config.INSTANCE}] Web berjalan di port ${config.PORT}`));
