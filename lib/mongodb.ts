import mongoose from 'mongoose';

interface MongooseCache {
  conn: typeof mongoose | mongoose.Connection | null;
  promise: Promise<typeof mongoose | mongoose.Connection> | null;
}

declare global {
  var mongoose: MongooseCache | undefined;
}

if (!globalThis.mongoose) {
  globalThis.mongoose = { conn: null, promise: null };
}

export async function connectDB() {
  let cached = globalThis.mongoose;
  if (!cached) {
    cached = globalThis.mongoose = { conn: null, promise: null };
  }

  if (cached.conn) {
    if (mongoose.connection.readyState === 1) {
      return cached.conn;
    }
    cached.conn = null;
    cached.promise = null;
  }

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('Please define MONGODB_URI in .env.local');
  }

  if (!cached.promise) {
    cached.promise = mongoose.connect(uri, {
      bufferCommands: false,
      serverSelectionTimeoutMS: 15000,
      connectTimeoutMS: 15000,
      socketTimeoutMS: 45000,
      maxPoolSize: 10,
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (error) {
    cached.promise = null;
    cached.conn = null;
    throw error;
  }

  return cached.conn;
}
