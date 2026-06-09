import mongoose from 'mongoose';
import { env } from './env.js';

export const connectToDatabase = async () => {
  mongoose.set('strictQuery', true);

  await mongoose.connect(env.mongoUri, {
    serverSelectionTimeoutMS: 8000
  });

  console.info(`MongoDB connected: ${mongoose.connection.host}`);
};

export const disconnectFromDatabase = async () => {
  await mongoose.disconnect();
};
