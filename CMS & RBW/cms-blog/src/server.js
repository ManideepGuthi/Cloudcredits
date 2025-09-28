const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const methodOverride = require('method-override');
const morgan = require('morgan');
const compression = require('compression');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const expressLayouts = require('express-ejs-layouts');

const config = require('./config');

const publicRoutes = require('./routes/public');
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/user');

async function start() {
  const app = express();

  // Connect to MongoDB
  await mongoose.connect(config.mongoUri);

  // View engine
  app.set('views', path.join(__dirname, 'views'));
  app.set('view engine', 'ejs');
  app.set('layout', 'layout');
  app.use(expressLayouts);

  // Security and perf
  app.use(helmet({ contentSecurityPolicy: false }));
  app.use(compression());
  app.use(morgan('dev'));

  // Static assets
  app.use(express.static(path.join(__dirname, '..', 'public')));

  // Body parsing
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());
  app.use(methodOverride('_method'));

  // Sessions
  app.use(
    session({
      secret: config.sessionSecret,
      resave: false,
      saveUninitialized: false,
      cookie: { secure: false, httpOnly: true, sameSite: 'lax' },
      store: MongoStore.create({ mongoUrl: config.mongoUri }),
    })
  );

  // Make session available in templates
  app.use((req, res, next) => {
    res.locals.session = req.session;
    next();
  });

  // Routes
  app.use('/', publicRoutes);
  app.use('/auth', authRoutes);
  app.use('/', userRoutes);

  // 404
  app.use((req, res) => {
    res.status(404).render('index', { posts: [], error: 'Page not found' });
  });

  app.listen(config.port, () => {
    console.log(`Server running on http://localhost:${config.port}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});


