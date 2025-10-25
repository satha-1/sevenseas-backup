const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');
const path = require('path');
const { env } = require('./config/env');

// Route files
const authRoutes = require('./routes/authRoutes');
const siteRoutes = require('./routes/siteRoutes');
const lotRoutes = require('./routes/lotRoutes');
const agreementRoute = require('./routes/agreementRoutes');
const clientRoute = require('./routes/clientRoutes');
const teamRoute = require('./routes/teamRoutes');
const commissionRequestRoute = require('./routes/commissionRequestRoutes');
const commissionRoute = require('./routes/commissionRoutes');
const deedRoute = require('./routes/deedRoutes');
const discountRoute = require('./routes/discountRoutes');
const costRoute = require('./routes/costRoutes');

// Create Express app
const app = express();

// Body parser
app.use(express.json());

// Cookie parser
app.use(cookieParser());

// Dev logging middleware
if (env === 'development') {
  app.use(morgan('dev'));
}



const allowedOrigin = 'https://sevenseas-client.onrender.com'
app.use(cors({
  origin: allowedOrigin,
  credentials: true,
}));



// Mount routers
app.use('/api/auth', authRoutes);
app.use('/api/sites', siteRoutes);
app.use('/api/lots', lotRoutes);
app.use('/api/agreements', agreementRoute);
app.use('/api/clients', clientRoute);
app.use('/api/teams', teamRoute)
app.use('/api/commission', commissionRequestRoute);
app.use('/api/commission-summery', commissionRoute);
app.use('/api/deeds', deedRoute);
app.use('/api/discounts', discountRoute);
app.use('/api/site-costs', costRoute);

// Error handler
app.use(require('./middleware/error'));

module.exports = app;