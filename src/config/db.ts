import mongoose from 'mongoose';
import { env } from './env';

let connectPromise: Promise<typeof mongoose> | null = null;

export async function connectDB(): Promise<void> {
  if (mongoose.connection.readyState === 1) return;
  if (!env.MONGO_URI) {
    throw new Error('MONGO_URI environment variable is missing');
  }
  mongoose.set('strictQuery', true);
  if (!connectPromise) {
    connectPromise = mongoose
      .connect(env.MONGO_URI, {
        serverSelectionTimeoutMS: 15000,
      })
      .then((conn) => {
        console.log('[MongoDB] Connected successfully to Atlas cluster');
        return conn;
      })
      .catch((err) => {
        connectPromise = null;
        throw err;
      });
  }
  await connectPromise;
}
