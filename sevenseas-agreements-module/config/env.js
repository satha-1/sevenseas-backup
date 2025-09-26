const dotenv = require('dotenv');

dotenv.config();

// Check for required environment variables
const requiredEnv = [
  'MONGO_URI',
  'JWT_SECRET',
  'JWT_EXPIRE',
];

requiredEnv.forEach(env => {
  if (!process.env[env]) {
    throw new Error(`Environment variable ${env} is missing`);
  }
});

module.exports = {
  env: process.env.NODE_ENV || 'development',
  port: process.env.PORT || 5003,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpire: process.env.JWT_EXPIRE,
  mongoUri: process.env.MONGO_URI,
};