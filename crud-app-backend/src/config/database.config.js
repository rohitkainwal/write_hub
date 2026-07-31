import mongoose from "mongoose";

export const connectDB = async () => {
  try {
    const client = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`mongodb connected successfully at ${client.connection.host}`);
  } catch (error) {
    console.log("mongodb connection failed", error);
    //! no db means nothing works, so stop here instead of running a broken server
    process.exit(1);
  }
};
