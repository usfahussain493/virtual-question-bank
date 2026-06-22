import dns from "dns";
dns.setDefaultResultOrder("ipv4first");
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import morgan from "morgan";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
import userRouter from "./routes/user.js";
import questionRouter from "./routes/question.js";
import categoryRouter from "./routes/category.js";
import notificationRoutes from "./routes/notification.js";
import test from "./routes/test.js";
import messageRoutes from "./routes/messageRoutes.js";

const app = express();

const allowedOrigins = [
  ...(process.env.CLIENT_URL || "").split(",").map((url) => url.trim()),
  "http://localhost:3000",
].filter(Boolean);

app.use(morgan("dev"));
app.use(express.json({ limit: "30mb", extended: true }));
app.use(express.urlencoded({ limit: "30mb", extended: true }));
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
  })
);
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/users", userRouter);
app.use("/questions", questionRouter);
app.use("/categories", categoryRouter);
app.use("/test", test);
app.use("/notification", notificationRoutes);
app.use("/messages", messageRoutes);


const MONGODB_URL = process.env.MONGODB_URL || "mongodb://127.0.0.1:27017/virtualQuestion";
const port = process.env.PORT || 8000;

mongoose
  .connect(MONGODB_URL)
  .then(() => {
    app.listen(port, () => {
      console.log(`Server running on port ${port}`);
    });
  })
  .catch((error) => console.log(`${error} did not connect`));
