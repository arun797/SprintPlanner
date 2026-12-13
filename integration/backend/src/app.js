
import express from "express";
import cors from "cors";

import projectRoutes from "./routes/project.routes.js";
import memberRoutes from "./routes/member.routes.js";
import dashboardRoutes from "./routes/dashboard.routes.js";

// Authentication middleware
import authenticate from "./middleware/auth.middleware.js";

// Existing routes
import authRoutes from "./routes/auth.routes.js";
import issueRoutes from "./routes/issue.routes.js";
import commentRoutes from "./routes/comment.routes.js";

// Intern C routes
import sprintRoutes from "./routes/sprint.routes.js";
import boardRoutes from "./routes/board.routes.js";
import reportRoutes from "./routes/report.routes.js";
import settingsRoutes from "./routes/settings.routes.js";
const app = express();

app.use("/api/settings", settingsRoutes);

// BigInt JSON serialization
app.set("json replacer", (key, value) => {
    return typeof value === "bigint"
        ? value.toString()
        : value;
});

// Global middleware
app.use(cors());
app.use(express.json());

// Health API
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "SprintBoard API is running"
    });
});

// Authentication routes - Public signup/login
app.use("/api/auth", authRoutes);

// Dashboard
app.use("/api/dashboard", authenticate, dashboardRoutes);

// Intern A - Projects and Members
app.use("/api/projects", authenticate, projectRoutes);
app.use("/api/projects", authenticate, memberRoutes);

// Intern B - Issues and Backlog
app.use("/api", issueRoutes);

// Intern B - Comments
app.use("/api", commentRoutes);

// Intern C - Sprints, Board and Reports
app.use("/api", authenticate, sprintRoutes);
app.use("/api", authenticate, boardRoutes);
app.use("/api", authenticate, reportRoutes);

// 404 Error Handler
app.use((req, res) => {
    return res.status(404).json({
        success: false,
        message: "Route not found"
    });
});

// Global Error Handler
app.use((error, req, res, next) => {

    if (res.headersSent) {
        return next(error);
    }

    console.error(error);

    const status = error.status === 400 ? 400 : 500;

    return res.status(status).json({
        success: false,
        message: status === 400
            ? "Invalid request body"
            : "Internal server error"
    });
});

export default app;
