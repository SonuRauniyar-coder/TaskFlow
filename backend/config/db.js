const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`✅ MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ MongoDB connection error: ${error.message}`);
    console.error('⚠️  Please update MONGODB_URI in backend/.env with a valid MongoDB Atlas connection string.');
    console.error('   See: https://www.mongodb.com/atlas → Create free cluster → Get connection string');
  }
};

module.exports = connectDB;
