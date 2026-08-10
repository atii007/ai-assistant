import mongoose from "mongoose";
import type { ConnectOptions } from "mongoose";

const connectToDB = async (): Promise<void> => {
  try {
    const MONGODB_URI = process.env.MONGODB_URI;

    if (!MONGODB_URI) {
      throw new Error("MONGODB_URI is not defined in environment variables");
    }

    const options: ConnectOptions = {
      serverSelectionTimeoutMS: 5000,
      family: 4,
      dbName: process.env.MONGODB_DB_NAME || "hrms_ai",
    };

    console.info("Connecting to Database...");

    await mongoose.connect(MONGODB_URI, options);

    console.info("Connected to Database");
  } catch (error) {
    console.error(
      "Error connecting to Database:",
      error instanceof Error ? error.message : error,
    );

    throw error;
  }
};

const databaseConnection = async (): Promise<typeof mongoose> => {
  if (mongoose.connection.readyState === 1) {
    console.info("Using existing Database connection");
    return mongoose;
  }

  if (mongoose.connection.readyState === 2) {
    console.info("Database connection is already in progress");
    await mongoose.connection.asPromise();
    return mongoose;
  }

  await connectToDB();

  return mongoose;
};

export default databaseConnection;
