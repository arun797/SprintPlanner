
import express from "express";
import cors from "cors";

import authenticate from "./middleware/auth.middleware.js";

// ROUTE IMPORTS
import authRoutes from "./routes/auth.routes.js";
import projectRoutes from "./routes/project.routes.js";
import memberRoutes from "./routes/member.routes.js";
import dashboardRoutes from "./routes/dashboard.routes.js";
import issueRoutes from "./routes/issue.routes.js";
import commentRoutes from "./routes/comment.routes.js";
import attachmentRoutes from "./routes/attachment.routes.js";

import sprintRoutes from "./routes/sprint.routes.js";
import boardRoutes from "./routes/board.routes.js";
import reportRoutes from "./routes/report.routes.js";
import settingsRoutes from "./routes/settings.routes.js";

// EXPRESS APP
const app = express();
// MIDDLEWARE
// Convert BigInt values into strings in JSON responses
app.set("json replacer", (key, value) => {
    return typeof value === "bigint"
        ? value.toString()
        : value;
});

app.use(cors());

app.use(express.json());


// ==========================================
// HEALTH CHECK
// ==========================================

app.get("/api/health", (req, res) => {
    return res.status(200).json({
        success: true,
        message: "SprintBoard API is running"
    });
});


// ==========================================
// AUTH ROUTES
// ==========================================

app.use("/api/auth", authRoutes);


// ==========================================
// DASHBOARD ROUTES
// ==========================================

app.use(
    "/api/dashboard",
    authenticate,
    dashboardRoutes
);


// ==========================================
// PROJECT ROUTES
// ==========================================

app.use(
    "/api/projects",
    authenticate,
    projectRoutes
);

app.use(
    "/api/projects",
    authenticate,
    memberRoutes
);


// ==========================================
// ISSUE ROUTES
// ==========================================

app.use("/api", issueRoutes);


// ==========================================
// COMMENT ROUTES
// ==========================================

app.use("/api", commentRoutes);


// ==========================================
// ATTACHMENT ROUTES
// ==========================================

app.use("/api", attachmentRoutes);


// ==========================================
// SPRINT ROUTES
// ==========================================

app.use(
    "/api",
    authenticate,
    sprintRoutes
);


// ==========================================
// BOARD ROUTES
// ==========================================

app.use(
    "/api",
    authenticate,
    boardRoutes
);


// ==========================================
// REPORT ROUTES
// ==========================================

app.use(
    "/api",
    authenticate,
    reportRoutes
);


// ==========================================
// SETTINGS ROUTES
// Authentication is already applied
// inside settings.routes.js
// ==========================================

app.use(
    "/api/settings",
    settingsRoutes
);


// ==========================================
// 404 HANDLER
// ==========================================

app.use((req, res) => {
    return res.status(404).json({
        success: false,
        message: "Route not found"
    });
});


// ==========================================
// GLOBAL ERROR HANDLER
// ==========================================

app.use((error, req, res, next) => {

    if (res.headersSent) {
        return next(error);
    }

    console.error("GLOBAL ERROR:", error);

    const status = error.status === 400 ? 400 : 500;

    return res.status(status).json({
        success: false,
        message:
            status === 400
                ? "Invalid request body"
                : "Internal server error"
    });

});


export default app;
