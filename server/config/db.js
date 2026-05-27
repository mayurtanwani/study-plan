const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/study-plan');
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    console.log('Ensure MongoDB is installed and running locally, or replace MONGODB_URI in the server/.env file with a MongoDB Atlas URL.');
    // Do not crash the server in dev mode, so we can see the errors and continue
  }
};

module.exports = connectDB;
