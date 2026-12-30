import mongoose from "mongoose";

export default async function connectDB() {
  try {
    await mongoose.connect(process.env.MONGO_URL);
    console.log("База данных подключена");
  } catch (err) {
    console.log("Ошибка подключения к базе данных: " + err);
    process.exit(1);
  }
}
