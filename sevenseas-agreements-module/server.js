const app = require('./app');
const connectDB = require('./config/db');
const { port } = require('./config/env');

// Loading models
require('./models/Agreement');
require('./models/Client');
require('./models/Lot');
require('./models/Site');
require('./models/Team');
require('./models/User');

// Connect to database
connectDB();

const server = app.listen(port, () => {
  console.log(`Server running in ${process.env.NODE_ENV} mode on port ${port}`);
});

process.on('unhandledRejection', (err) => {
  console.error(`Error: ${err.message}`);
  server.close(() => process.exit(1));
});
