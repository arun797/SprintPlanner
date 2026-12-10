
import express from "express";

import {
  moveIssueToSprint,
  moveIssueToBacklog,
  getBacklogIssues,
} from "../controllers/issue.controller.js";

import {
  updateIssueStatus,
} from "../controllers/board.controller.js";

import projectAccess from "../middleware/project-access.middleware.js";
import authorize from "../middleware/authorize.middleware.js";

const router = express.Router();

// Move issue into sprint
router.patch(
  "/:id/sprint",
  projectAccess,
  authorize("ADMIN", "MEMBER"),
  moveIssueToSprint
);

// Move issue back to backlog
router.patch(
  "/:id/backlog",
  projectAccess,
  authorize("ADMIN", "MEMBER"),
  moveIssueToBacklog
);

// Update issue status
router.patch(
  "/:id/status",
  projectAccess,
  authorize("ADMIN", "MEMBER"),
  updateIssueStatus
);

router.get(
  "/projects/:projectId/backlog",
  projectAccess,
  authorize("ADMIN", "MEMBER"),
  getBacklogIssues
);


export default router;
