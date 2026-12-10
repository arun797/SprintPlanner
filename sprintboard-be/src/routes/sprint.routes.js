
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

const router = express.Router();

// View sprints - ADMIN and MEMBER
router.get(
  "/projects/:projectId/sprints",
  projectAccess,
  fetchProjectSprints
);

router.get(
  "/sprints/:id",
  projectAccess,
  fetchSprintById
);

router.get(
  "/sprints/:id/issues",
  projectAccess,
  fetchSprintIssues
);

// Create sprint - ADMIN only
router.post(
  "/projects/:projectId/sprints",
  projectAccess,
  authorize("ADMIN"),
  createSprint
);

// Update sprint - ADMIN only
router.patch(
  "/sprints/:id",
  projectAccess,
  authorize("ADMIN"),
  updateSprint
);

// Delete sprint - ADMIN only
router.delete(
  "/sprints/:id",
  projectAccess,
  authorize("ADMIN"),
  deleteSprint
);

// Start sprint - ADMIN only
router.post(
  "/sprints/:id/start",
  projectAccess,
  authorize("ADMIN"),
  startSprint
);

// Complete sprint - ADMIN only
router.post(
  "/sprints/:id/complete",
  projectAccess,
  authorize("ADMIN"),
  completeSprint
);
// Get all sprints of logged-in user's projects
router.get("/my-sprints", fetchMySprints);
export default router;
