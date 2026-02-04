import express from "express";
import dotenv from "dotenv";
import connectDB from "./database/db.js";
import userRoute from "./routes/userRoute.js";
import watchlaterRoute from "./routes/watchlaterRoute.js";
import { verifyUser } from "./controllers/userControllers.js";

dotenv.config();

const app = express();

// middleware
app.use(express.json());

// test route
app.get("/", (req, res) => {
  res.json({ message: "Hello World!" });
});

// email verification
app.get("/verify/:token", verifyUser);

// routes
app.use("/api/user", userRoute);
app.use("/api/watchlater", watchlaterRoute);

// IMPORTANT: connect DB once
connectDB();

export default app;

