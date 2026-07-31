import express from "express";
import userRoutes from "./src/routes/user.route.js";
import PostRoutes from "./src/routes/post.route.js";
import cookieParser from "cookie-parser";
import { errorMiddleware } from "./src/middlewares/error.middleware.js";
import cors from "cors";
import CustomError from "./src/utils/CustomError.util.js";

const app = express();

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173", // frontend ka proper URL
    credentials: true, // cookies allow
  })
);

//~ tiny health check, handy to see if the server is actually up
app.get("/api/health", (req, res) => {
  res.json({ success: true, message: "server is up" });
});

// use the route
app.use("/api/user", userRoutes);
app.use("/api/post", PostRoutes);

//! anything that did not match above is a 404, send json instead of express html
app.use((req, res, next) => {
  next(new CustomError(404, `Route ${req.originalUrl} not found`));
});

app.use(errorMiddleware);
export default app;
