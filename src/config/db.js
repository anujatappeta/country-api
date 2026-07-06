const mongoose = require('mongoose');

let mongod = null;

/**
 * Connects to MongoDB. If Atlas connection fails (e.g., due to IP Whitelisting)
 * or no URI is provided, it gracefully falls back to MongoMemoryServer so the
 * application remains fully functional in any environment.
 */
const connectDB = async () => {
  let mongoURI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/country_db';
  const isAtlas = process.env.MONGO_URI && 
                  !process.env.MONGO_URI.includes('127.0.0.1') && 
                  !process.env.MONGO_URI.includes('localhost');

  if (isAtlas) {
    try {
      console.log('Connecting to MongoDB Atlas cluster...');
      // Fail fast with 6-second timeout if IP is not whitelisted
      const conn = await mongoose.connect(mongoURI, { serverSelectionTimeoutMS: 6000 });
      console.log(`MongoDB Connected (Atlas): ${conn.connection.host}`);
      return;
    } catch (error) {
      console.warn(`\n⚠️ MongoDB Atlas connection failed: ${error.message}`);
      console.warn('Falling back to local/in-memory database server...\n');
    }
  }

  // Fallback connection
  try {
    const { MongoMemoryServer } = require('mongodb-memory-server');
    console.log('Starting MongoDB Memory Server...');
    mongod = await MongoMemoryServer.create();
    const memoryURI = mongod.getUri();
    const conn = await mongoose.connect(memoryURI);
    console.log(`MongoDB Connected (Memory Server): ${conn.connection.host}`);
  } catch (error) {
    console.error(`Failed to start MongoDB Memory Server: ${error.message}`);
    const localURI = 'mongodb://127.0.0.1:27017/country_db';
    console.log(`Attempting connection to local MongoDB database: ${localURI}`);
    try {
      const conn = await mongoose.connect(localURI, { serverSelectionTimeoutMS: 5000 });
      console.log(`MongoDB Connected (Local): ${conn.connection.host}`);
    } catch (fallbackError) {
      console.error(`MongoDB local fallback connection error: ${fallbackError.message}`);
      console.error('CRITICAL: Could not connect to MongoDB Atlas, MongoMemoryServer, or local MongoDB instance.');
      process.exit(1);
    }
  }
};

/**
 * Disconnects from MongoDB and stops the memory server if active.
 */
const disconnectDB = async () => {
  try {
    await mongoose.disconnect();
    if (mongod) {
      await mongod.stop();
      console.log('MongoDB Memory Server stopped.');
    }
  } catch (error) {
    console.error(`MongoDB disconnect error: ${error.message}`);
  }
};

module.exports = {
  connectDB,
  disconnectDB
};
