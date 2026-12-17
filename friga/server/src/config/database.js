const mongoose = require('mongoose');

/**
 * Connects to MongoDB Atlas using the MONGODB_URI environment variable.
 * The server only starts after this resolves successfully.
 */
const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error('MONGODB_URI environment variable is not set');
  }

  const conn = await mongoose.connect(uri);

  console.log(`[DB] MongoDB connected: ${conn.connection.host}`);
};

module.exports = connectDB;
