
import express from "express";

import authenticate from "../middleware/auth.middleware.js";
import projectAccess from "../middleware/project-access.middleware.js";
import authorize, {
    authorizeGlobal
} from "../middleware/authorize.middleware.js";

import * as controller from "../controllers/settings.controller.js";

const router = express.Router();

// ==========================================
// AUTHENTICATION
// All settings routes require login
// ==========================================

router.use(authenticate);


// ==========================================
// 1. ACCOUNT SETTINGS
// All authenticated users
// ==========================================

// Profile
router.get("/profile", controller.getProfile);
router.patch("/profile", controller.updateProfile);

// Password / Security
router.patch("/password", controller.changePassword);

// Notifications
router.get("/notifications", controller.getNotifications);
router.patch("/notifications", controller.updateNotifications);

// Appearance
router.get("/appearance", controller.getAppearance);
router.patch("/appearance", controller.updateAppearance);


// ==========================================
// 2. PROJECT ADMIN SETTINGS
// Project members can view
// Project ADMIN can modify
// ==========================================

// Project details
router.get(
    "/projects/:projectId",
    projectAccess,
    controller.getProjectSettings
);

router.patch(
    "/projects/:projectId",
    projectAccess,
    authorize("ADMIN"),
    controller.updateProjectSettings
);


// Project members
router.get(
    "/projects/:projectId/members",
    projectAccess,
    controller.getProjectMembers
);

router.post(
    "/projects/:projectId/members",
    projectAccess,
    authorize("ADMIN"),
    controller.addProjectMember
);

router.patch(
    "/projects/:projectId/members/:userId",
    projectAccess,
    authorize("ADMIN"),
    controller.updateProjectMember
);

router.delete(
    "/projects/:projectId/members/:userId",
    projectAccess,
    authorize("ADMIN"),
    controller.removeProjectMember
);


// Project permissions
router.get(
    "/projects/:projectId/permissions",
    projectAccess,
    controller.getProjectPermissions
);

router.patch(
    "/projects/:projectId/permissions",
    projectAccess,
    authorize("ADMIN"),
    controller.updateProjectPermissions
);


// 
// 3. GLOBAL SETTINGS
// Only Global ADMIN
//

// Application details
router.get(
    "/global/application",
    authorizeGlobal("ADMIN"),
    controller.getApplicationSettings
);

router.patch(
    "/global/application",
    authorizeGlobal("ADMIN"),
    controller.updateApplicationSettings
);


// Global user management
router.get(
    "/global/users",
    authorizeGlobal("ADMIN"),
    controller.getGlobalUsers
);

router.patch(
    "/global/users/:userId",
    authorizeGlobal("ADMIN"),
    controller.updateGlobalUser
);


// Global permissions
router.get(
    "/global/permissions",
    authorizeGlobal("ADMIN"),
    controller.getGlobalPermissions
);

router.patch(
    "/global/permissions",
    authorizeGlobal("ADMIN"),
    controller.updateGlobalPermissions
);


// System configuration
router.get(
    "/global/system",
    authorizeGlobal("ADMIN"),
    controller.getSystemConfiguration
);

router.patch(
    "/global/system",
    authorizeGlobal("ADMIN"),
    controller.updateSystemConfiguration
);


// Maintenance mode
router.patch(
    "/global/maintenance",
    authorizeGlobal("ADMIN"),
    controller.updateMaintenanceMode
);


export default router;
