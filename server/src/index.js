require('dotenv').config();
const app = require('./app');
const { connectDB } = require('./config/db');
const { seedIfEmpty } = require('./utils/seed');

const PORT = process.env.PORT || 5001;

async function start() {
  try {
    await connectDB();
    await seedIfEmpty();
    const server = app.listen(PORT, () => {
      console.log(`[API] Student Management Portal running on http://localhost:${PORT}`);
    });
    server.on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        console.error(`[API] Port ${PORT} is already in use. Change PORT in server/.env (and client/vite.config.js) or stop the other process.`);
      } else {
        console.error('[API] Server error:', err);
      }
      process.exit(1);
    });
  } catch (err) {
    console.error('[API] Failed to start server:', err);
    process.exit(1);
  }
}

start();
