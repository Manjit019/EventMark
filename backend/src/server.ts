import "./config/env";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { env } from "./config/env";
import { errorHandler } from "./middleware/errorHandler";

import authRoutes from "./modules/auth/auth.routes";
import userRoutes from "./modules/users/users.routes";
import eventRoutes from "./modules/events/events.routes";
import participantRoutes from "./modules/participants/participants.routes";
import registrationRoutes from "./modules/registrations/registrations.routes";
import attendanceRoutes from "./modules/attendance/attendance.routes";
import categoryRoutes from "./modules/categories/categories.routes";
import publicRoutes from "./modules/public/public.routes";
import path from "path";
import rateLimit from "express-rate-limit";

const app = express();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 min
  max: 20,
  message: { message: "Too many requests, please try again later" },
  standardHeaders: true,
  legacyHeaders: false,
});

const publicLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 30,
  message: {
    message: "Too many registration attempts, please try again later",
  },
});

app.use(cors({ origin: env.clientUrl, credentials: true }));
app.use(express.json());
app.use(cookieParser());
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

app.use("/api/auth",authLimiter, authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/participants", participantRoutes);
app.use("/api/registrations", registrationRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/public",publicLimiter, publicRoutes);

app.use(errorHandler);

app.listen(env.port, () => {
  console.log(`Server running on port ${env.port}`);
});
