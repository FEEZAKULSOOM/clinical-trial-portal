import mongoose from "mongoose";

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`[AURA-DB] MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`[AURA-DB FATAL] ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;