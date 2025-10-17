const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');
const { env } = require('./config/env');

const agreementRoute = require('./routes/agreementRoutes');
const discountRequestRoute = require('./routes/discountRequestRoutes');

const app = express();
app.use(express.json());
app.use(cookieParser());

if (env === 'development') {
  app.use(morgan('dev'));
}

app.use(cors());
app.use('/api/agreements', agreementRoute);
app.use('/api/discount-requests', discountRequestRoute);

app.use(require('./middleware/error'));

module.exports = app;