const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');
const path = require('path');
const { env } = require('./config/env');

const paymentRoute = require('./routes/paymentRoute');

const app = express();
app.use(express.json());
app.use(cookieParser());

if (env === 'development') {
  app.use(morgan('dev'));
}
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    service: 'sevenseas-payment-module',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});
app.use('/uploads', express.static(path.join(__dirname, 'public', 'uploads')));
app.use('/api/payments', paymentRoute);

app.use(require('./middleware/error'));

module.exports = app;
