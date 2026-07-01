import mongoose from "mongoose";

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);

    console.log("Database connection details:");
    console.log({
      host: mongoose.connection.host,
      database: mongoose.connection.name,
      readyState: mongoose.connection.readyState
    });

    console.log("Database:", mongoose.connection.db.databaseName);
    
    const collections = await mongoose.connection.db
      .listCollections()
      .toArray();

    console.log("Collections:", collections);
  } catch (error) {
    console.error("Database connection failed:", error.message);
    process.exit(1);
  }
};

export default connectDB;