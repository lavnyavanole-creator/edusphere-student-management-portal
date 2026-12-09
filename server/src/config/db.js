const mongoose = require('mongoose');

let memoryServer = null;

async function connectDB() {
  const uri = process.env.MONGODB_URI || process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/student_portal';
  const allowFallback = process.env.ALLOW_MEMORY_DB_FALLBACK !== 'false';

  if (process.env.USE_MEMORY_DB === 'true') {
    return connectMemoryDB();
  }

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: allowFallback ? 2500 : 10000 });
    console.log(`[DB] Connected to MongoDB at ${uri}`);
    return { mode: 'mongodb', uri };
  } catch (err) {
    if (!allowFallback) {
      throw err;
    }
    console.warn(`[DB] Could not connect to ${uri} (${err.message}). Starting in-memory MongoDB...`);
    return connectMemoryDB();
  }
}

async function connectMemoryDB() {
  const { MongoMemoryServer } = require('mongodb-memory-server');
  if (!memoryServer) {
    memoryServer = await MongoMemoryServer.create();
  }
  const memUri = memoryServer.getUri();
  await mongoose.connect(memUri);
  console.log('[DB] Connected to in-memory MongoDB (development fallback)');
  return { mode: 'memory', uri: memUri };
}

async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}

module.exports = { connectDB, disconnectDB };
