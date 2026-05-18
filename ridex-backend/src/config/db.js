// src/config/db.js
import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ MongoDB connection failed: ${error.message}`);
    process.exit(1);// stop the server if DB fails — no point running without DB
    //If your database is down and server keeps running,
    // every API call will crash anyway. Better to fail loudly
    // and immediately so you know something is wrong.
  }
};

export default connectDB;