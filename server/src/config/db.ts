import mongoose from "mongoose";

const connectDB = async (): Promise<void> => {
  //Promise to return void since its not connected to the frontend and shouldn't return anything
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI as string);

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.log(`❌ MongoDB Connection Error: ${(error as Error).message}`);
    process.exit(1); //stop at the first error
  }
};

export default connectDB;
// agboolat765_db_user
// aFK0KyRqv9Xm1NKk
// mongodb+srv://agboolat765_db_user:aFK0KyRqv9Xm1NKk@cluster0.xtelwrs.mongodb.net/?appName=Cluster0
