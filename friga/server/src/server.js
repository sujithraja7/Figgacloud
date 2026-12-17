/**
 * server.js — Application entry point.
 *
 * Startup sequence:
 *   1. Load environment variables from .env
 *   2. Connect to MongoDB Atlas
 *   3. Start Express HTTP server
 *
 * The server will NOT start if MongoDB fails to connect.
 * This prevents the API from serving requests against a broken database.
 */

require('dotenv').config();

const app = require('./app');
const connectDB = require('./config/database');

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    // 1. Connect to database first
    await connectDB();

    // 2. Start listening only after DB is ready
    app.listen(PORT, () => {
      console.log(`[Server] TaskFlow API running on port ${PORT}`);
      console.log(`[Server] Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`[Server] Health check: http://localhost:${PORT}/api/health`);
    });
  } catch (error) {
    console.error('[Server] Failed to start:', error.message);
    process.exit(1); // exit with failure code so Render can detect the crash
  }
};

// ── Graceful shutdown ─────────────────────────────────────────────────────────
process.on('unhandledRejection', (reason) => {
  console.error('[Server] Unhandled Promise Rejection:', reason);
  process.exit(1);
});

process.on('uncaughtException', (error) => {
  console.error('[Server] Uncaught Exception:', error.message);
  process.exit(1);
});

startServer();
