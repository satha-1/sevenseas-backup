const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');
const { env } = require('./config/env');

const siteRoutes = require('./routes/siteRoutes');
const lotRoutes = require('./routes/lotRoutes');

const app = express();
app.use(express.json());
app.use(cookieParser());

if (env === 'development') {
  app.use(morgan('dev'));
}

app.use(cors({
  origin: '*',
  credentials: true
}));

// Health check endpoint for Docker
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    service: 'sevenseas-agreements-module',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});
app.use('/api/sites', siteRoutes);
app.use('/api/lots', lotRoutes);

app.use(require('./middleware/error'));

module.exports = app;