const path = require('path');
const fs = require('fs');
const app = require('./app');
const connectDB = require('./config/db');
const { port } = require('./config/env');

// Loading models
require('./models/Payment');
require('./models/User');

// Connect to database
connectDB();

const uploadDir = path.join(__dirname, 'public', 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
  console.log(`Created directory: ${uploadDir}`);
}

const server = app.listen(port, () => {
  console.log(`Server running in ${process.env.NODE_ENV} mode on port ${port}`);
});

process.on('unhandledRejection', (err) => {
  console.error(`Error: ${err.message}`);
  server.close(() => process.exit(1));
});
