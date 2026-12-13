
import express from "express";

import {
  fetchProjectSprints,
  fetchSprintById,
  createSprint,
  updateSprint,
  deleteSprint,
  startSprint,
  completeSprint,
  fetchSprintIssues,
  fetchMySprints
} from "../controllers/sprint.controller.js";

import projectAccess from "../middleware/project-access.middleware.js";
import authorize from "../middleware/authorize.middleware.js";
import authenticate from "../middleware/auth.middleware.js";

const router = express.Router();

// View project sprints - Global ADMIN and Project MEMBER/ADMIN
router.get(
  "/projects/:projectId/sprints",
  authenticate,
  projectAccess,
  fetchProjectSprints
);

// View sprint details
router.get(
  "/sprints/:id",
  authenticate,
  projectAccess,
  fetchSprintById
);

// View sprint issues
router.get(
  "/sprints/:id/issues",
  authenticate,
  projectAccess,
  fetchSprintIssues
);

// Create sprint - Project ADMIN or Global ADMIN
router.post(
  "/projects/:projectId/sprints",
  authenticate,
  projectAccess,
  authorize("ADMIN"),
  createSprint
);

// Update sprint - Project ADMIN or Global ADMIN
router.patch(
  "/sprints/:id",
  authenticate,
  projectAccess,
  authorize("ADMIN"),
  updateSprint
);

// Delete sprint - Project ADMIN or Global ADMIN
router.delete(
  "/sprints/:id",
  authenticate,
  projectAccess,
  authorize("ADMIN"),
  deleteSprint
);

// Start sprint - Project ADMIN or Global ADMIN
router.post(
  "/sprints/:id/start",
  authenticate,
  projectAccess,
  authorize("ADMIN"),
  startSprint
);

// Complete sprint - Project ADMIN or Global ADMIN
router.post(
  "/sprints/:id/complete",
  authenticate,
  projectAccess,
  authorize("ADMIN"),
  completeSprint
);

// Get all sprints of logged-in user's projects
// Global ADMIN can view all projects' sprints
router.get(
  "/my-sprints",
  authenticate,
  fetchMySprints
);

export default router;
