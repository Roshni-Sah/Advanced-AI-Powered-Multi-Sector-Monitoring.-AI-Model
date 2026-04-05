import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const connectDB = async (retries = 5) => {
  for (let i = 0; i < retries; i++) {
    try {
      const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:21017/sentrix', {
        bufferCommands: false,
        serverSelectionTimeoutMS: 5000,
      });
      console.log(`MongoDB Connected: ${conn.connection.host}`);
      return conn;
    } catch (error: any) {
      console.error(`MongoDB connection error (Attempt ${i + 1}/${retries}):`, error.message);
      if (i === retries - 1) {
        console.error('Max retries reached. Continuing without MongoDB persistence.');
        return null;
      }
      await new Promise(resolve => setTimeout(resolve, 5000));
    }
  }
};

export default connectDB;
