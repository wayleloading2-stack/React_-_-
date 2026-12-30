import express from "express";
import path from "path";
import dotenv from "dotenv";
dotenv.config();
import cors from "cors";
import { fileURLToPath } from "url";
import fileUpload from "express-fileupload";

import connectDB from "./src/config/db.js";
import userRouter from "./src/routes/userRoute.js";
import bookRouter from "./src/routes/bookRoute.js";
import categoryRouter from "./src/routes/categoryRoute.js";
import bookController from "./src/controllers/bookController.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

app.use(express.json());
app.use(fileUpload({}));
app.use("/uploads", express.static(path.resolve(__dirname, "uploads")));
app.use(cors());

connectDB().then(() => bookController.seedBooks());

app.use("/api/user", userRouter);
app.use("/api/book", bookRouter);
app.use("/api/category", categoryRouter);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log("Сервер запущен на порту:", PORT);
});
