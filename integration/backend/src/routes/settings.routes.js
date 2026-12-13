
import express from "express";

import authenticate from "../middleware/auth.middleware.js";
import projectAccess from "../middleware/project-access.middleware.js";
import authorize, {
    authorizeGlobal
} from "../middleware/authorize.middleware.js";

import {
    getProfile,
    updateProfile,
    changePassword,
    getNotifications,
    updateNotifications,
    getProjectSettings,
    updateProjectSettings,
    getApplicationSettings,
    updateApplicationSettings
} from "../controllers/settings.controller.js";

const router = express.Router();


// All routes require login
router.use(authenticate);


// ------------------------------------
// PERSONAL SETTINGS
// ------------------------------------

router.get("/profile", getProfile);
router.patch("/profile", updateProfile);

router.patch("/password", changePassword);

router.get("/notifications", getNotifications);
router.patch("/notifications", updateNotifications);


// ------------------------------------
// PROJECT SETTINGS
// ------------------------------------

// Project ADMIN and Global ADMIN can view
router.get(
    "/projects/:projectId",
    projectAccess,
    getProjectSettings
);

// Only Project ADMIN and Global ADMIN can update
router.patch(
    "/projects/:projectId",
    projectAccess,
    authorize("ADMIN"),
    updateProjectSettings
);


// ------------------------------------
// GLOBAL APPLICATION SETTINGS
// ------------------------------------

router.get(
    "/application",
    authorizeGlobal("ADMIN"),
    getApplicationSettings
);

router.patch(
    "/application",
    authorizeGlobal("ADMIN"),
    updateApplicationSettings
);

export default router;
