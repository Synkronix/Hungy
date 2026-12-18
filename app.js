require('dotenv').config();
const express = require('express');
const session = require('express-session');
const SequelizeStore = require('connect-session-sequelize')(session.Store);
const sequelize = require('./config/database');
const expressLayouts = require('express-ejs-layouts');
const path = require('path');
const cron = require('node-cron');
const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');
const { MealReminder, User } = require('./models');

const app = express();

app.use(helmet({
    contentSecurityPolicy: false
}));

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(expressLayouts);
app.set('layout', 'layout');

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

const sessionStore = new SequelizeStore({ db: sequelize, tableName: 'sessions' });

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    message: 'Terlalu banyak percobaan. Coba lagi dalam 15 menit.'
});

app.use('/auth/login', authLimiter);
app.use('/auth/register', authLimiter);

app.use(session({
    secret: process.env.SESSION_SECRET || 'hungy-secret-key',
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 1000 * 60 * 60 * 24, httpOnly: true, sameSite: 'lax' }
}));

app.use((req, res, next) => {
  res.locals.userId = req.session?.userId || null;
  res.locals.userRole = req.session?.user?.role || req.session?.userRole || (req.session?.userId ? 'user' : null);
  res.locals.user = req.session?.user || null;
  next();
});

// Routes
app.use('/auth', require('./routes/auth'));
app.use('/user', require('./routes/user'));
app.use('/admin', require('./routes/admin'));
app.get('/', (req, res) => res.redirect('/auth/login'));

// Meal Reminder Cron (Every minute)
cron.schedule('* * * * *', async () => {
    const now = new Date();
    const currentTime = now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0');
    const activeReminders = await MealReminder.findAll({ where: { jam: currentTime, aktif: true }, include: User });
    activeReminders.forEach(r => {
        console.log(`[REMINDER] ${r.User.nama}: Waktunya ${r.label_jadwal}!`);
    });
});

const PORT = process.env.PORT || 3000;

async function startServer() {
  try {
    await sequelize.authenticate();
    await sessionStore.sync(); // Pastikan tabel sessions siap sebelum menerima request
    app.listen(PORT, () => {
      console.log(`Server berjalan di http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Gagal koneksi ke database:', err);
  }
}

startServer();

