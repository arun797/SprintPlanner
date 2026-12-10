
import express from "express";
import cors from "cors";
import prisma from "./config/prisma.js";

import sprintRoutes from "./routes/sprint.routes.js";
import issueRoutes from "./routes/issue.routes.js";
import boardRoutes from "./routes/board.routes.js";
import reportRoutes from "./routes/report.routes.js";
import authRoutes from "./routes/auth.routes.js";

import authenticate from "./middleware/auth.middleware.js";

const app = express();

app.use(cors({
  origin: true
}));

app.use(express.json());
app.use("/api/auth", authRoutes);

// Health check - Public API
app.get("/api/health", async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;

    res.status(200).json({
      message: "SprintBoard backend connected to PostgreSQL",
      database: "Connected",
    });
  } catch (error) {
    console.error("Database error:", error.message);

    res.status(500).json({
      message: "Database connection failed",
    });
  }
});

// Authentication APIs - Public signup and login,
// protected /me and logout are protected inside auth.routes.js


// Protected Sprint APIs
app.use("/api", authenticate, sprintRoutes);

// Protected Issue APIs
app.use("/api/issues", authenticate, issueRoutes);

// Protected Board APIs
app.use("/api", authenticate, boardRoutes);

// Protected Report APIs
app.use("/api", authenticate, reportRoutes);

app.get("/", (req, res) => {
  res.status(200).json({
    message: "Welcome to SprintBoard API",
  });
});

export default app;
