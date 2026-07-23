import mongoose from "mongoose";

const uri =
  "mongodb+srv://palashshrote58_db_user:KvLLFd2FHLx9Yo4Z@cluster0.zaxn61f.mongodb.net/devTinder";

const connectDB = async()=> {
    try{
        await mongoose.connect(uri);
        console.log('Connected to DB');
    } catch (e) {
        console.log('Db connection failed: ', e);
        process.exit(1);
    }
};

export default connectDB;