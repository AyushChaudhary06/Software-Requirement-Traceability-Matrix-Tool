import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import { connectDB } from "./config/db.js";
import { errorHandler, notFound } from "./middleware/error.js";
import { authRoutes } from "./routes/authRoutes.js";
import { activityRoutes } from "./routes/activityRoutes.js";
import { bugRoutes } from "./routes/bugRoutes.js";
import { changeRequestRoutes } from "./routes/changeRequestRoutes.js";
import { dashboardRoutes } from "./routes/dashboardRoutes.js";
import { impactRoutes } from "./routes/impactRoutes.js";
import { matrixRoutes } from "./routes/matrixRoutes.js";
import { projectRoutes } from "./routes/projectRoutes.js";
import { requirementRoutes } from "./routes/requirementRoutes.js";
import { testCaseRoutes } from "./routes/testCaseRoutes.js";

dotenv.config();

const app = express();
const port = process.env.PORT || 5001;
const configuredOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim());

app.use(helmet());
app.use(cors({
  origin(origin, callback) {
    const isLocalDev = /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin || "");
    if (!origin || configuredOrigins.includes(origin) || isLocalDev) {
      callback(null, true);
      return;
    }
    callback(new Error("Origin not allowed by CORS"));
  },
  credentials: true
}));
app.use(express.json({ limit: "1mb" }));
app.use(morgan("dev"));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "rtm-api" });
});

app.use("/api/auth", authRoutes);
app.use("/api/activity", activityRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/requirements", requirementRoutes);
app.use("/api/test-cases", testCaseRoutes);
app.use("/api/bugs", bugRoutes);
app.use("/api/change-requests", changeRequestRoutes);
app.use("/api/matrix", matrixRoutes);
app.use("/api/impact", impactRoutes);
app.use("/api/dashboard", dashboardRoutes);

app.use(notFound);
app.use(errorHandler);

connectDB()
  .then(() => {
    app.listen(port, () => console.log(`RTM API running on ${port}`));
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
