const mongoose = require("mongoose")


const connectDB = async () => {

  const DbUrl = process.env.DBURL
  try {
    await mongoose.connect(DbUrl, {

    });
    console.log('MongoDB connected successfully');
  } catch (error) {
    console.error('MongoDB failed:', error);
    process.exit(1);
  }
};


module.exports = connectDB;