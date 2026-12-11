const dns = require('dns');
const mongoose = require('mongoose');

const MONGO_OPTIONS = {
  serverSelectionTimeoutMS: 10000,
  family: 4,
};

const connectDB = async () => {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is not defined in environment variables.');
  }

  mongoose.set('strictQuery', true);

  try {
    const conn = await mongoose.connect(uri, MONGO_OPTIONS);
    console.log(`MongoDB connected: ${conn.connection.host} (${conn.connection.name})`);
    return conn;
  } catch (error) {
    // Windows/ISP DNS resolvers sometimes refuse Node's SRV lookup for mongodb+srv:// URIs.
    // Retry using public DNS resolvers (Google/Cloudflare) before failing.
    const isSrvRefused =
      uri.startsWith('mongodb+srv://') &&
      (error.code === 'ECONNREFUSED' ||
        error.syscall === 'querySrv' ||
        String(error.message).includes('querySrv'));

    if (isSrvRefused) {
      console.warn(
        'System DNS refused SRV lookup for MongoDB Atlas. Retrying with public DNS (8.8.8.8, 1.1.1.1)...'
      );
      dns.setServers(['8.8.8.8', '8.8.4.4', '1.1.1.1']);
      const conn = await mongoose.connect(uri, MONGO_OPTIONS);
      console.log(`MongoDB connected: ${conn.connection.host} (${conn.connection.name})`);
      return conn;
    }

    throw error;
  }
};

module.exports = connectDB;
