const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');
const { env } = require('./config/env');

const commissionRequestRoute = require('./routes/commissionRequestRoutes');
const commissionRoute = require('./routes/commissionRoutes');
const withdrawalRoute = require('./routes/withdrawalRoutes');

const app = express();
app.use(express.json());
app.use(cookieParser());

if (env === 'development') {
  app.use(morgan('dev'));
}

app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    service: 'sevenseas-commision-module',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});
app.use('/api/commission', commissionRequestRoute);
app.use('/api/commission-summery', commissionRoute);
app.use('/api/withdrawals', withdrawalRoute);

app.use(require('./middleware/error'));

module.exports = app;