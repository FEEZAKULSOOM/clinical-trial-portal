import mongoose from 'mongoose';
import dns from 'node:dns';

// Force DNS to public resolvers to resolve SRV records without ECONNREFUSED
dns.setServers(['8.8.8.8', '1.1.1.1']);

const connectDatabase = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/clinical_sourcing_portal';
    
    mongoose.connection.on('connected', () => {
      console.log('✓ MongoDB Engine: Connection established successfully.');
    });

    mongoose.connection.on('error', (err) => {
      console.error(`✗ MongoDB Connection Fault: ${err.message}`);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('! MongoDB Warning: Database connection terminated.');
    });

    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 5000,
      autoIndex: process.env.NODE_ENV !== 'production',
    });

  } catch (error) {
    console.error(`Fatal Initialization Error: ${error.message}`);
    process.exit(1);
  }
};

export default connectDatabase;