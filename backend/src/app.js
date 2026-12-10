import express from "express";
import cors from "cors";

import issueRoutes from "./routes/issue.routes.js";
import commentRoutes from "./routes/comment.routes.js";
import authRoutes from "./routes/auth.routes.js";

const app = express();

// BigInt JSON serialization
app.set("json replacer", (key, value) => {
    return typeof value === "bigint"
        ? value.toString()
        : value;
});

// Middleware
app.use(cors());
app.use(express.json());

// Health API
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "SprintBoard ApI is running"
    });
});

// Authentication Routes
app.use("/api/auth", authRoutes);

// Issues and Backlog Routes
app.use("/api", issueRoutes);

// Comments Routes
app.use("/api", commentRoutes);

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