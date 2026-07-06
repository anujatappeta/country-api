// Load environment variables from .env file
require('dotenv').config();

const app = require('./app');
const { connectDB } = require('./config/db');

const PORT = process.env.PORT || 5000;

// Establish database connection and start Express server
const startServer = async () => {
  await connectDB();
  
  const server = app.listen(PORT, () => {
    console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
  });

  // Graceful shutdown handling
  const shutdown = async (signal) => {
    console.log(`\nReceived ${signal}. Starting graceful shutdown...`);
    server.close(async () => {
      console.log('HTTP server closed.');
      const { disconnectDB } = require('./config/db');
      await disconnectDB();
      console.log('Database disconnected. Graceful shutdown complete.');
      process.exit(0);
    });

    // Force exit after 10s if graceful shutdown hangs
    setTimeout(() => {
      console.error('Could not close connections in time, forcefully shutting down');
      process.exit(1);
    }, 10000);
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));

  // nodemon sends SIGUSR2 when restarting
  process.once('SIGUSR2', async () => {
    console.log('\nNodemon restarting. Cleaning up MongoDB Memory Server...');
    const { disconnectDB } = require('./config/db');
    await disconnectDB();
    process.kill(process.pid, 'SIGUSR2');
  });
};

startServer();
