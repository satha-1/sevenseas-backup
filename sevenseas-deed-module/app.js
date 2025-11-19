const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');
const { env } = require('./config/env');

const deedRoute = require('./routes/deedRoutes');

const app = express();
app.use(express.json());
app.use(cookieParser());

if (env === 'development') {
  app.use(morgan('dev'));
}

app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    service: 'sevenseas-deed-module',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});
app.use('/api/deeds', deedRoute);

app.use(require('./middleware/error'));

module.exports = app;