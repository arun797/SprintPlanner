import express from "express";

import {
  getActiveSprintBoard,
  updateIssueStatus
} from "../controllers/board.controller.js";

import projectAccess from "../middleware/project-access.middleware.js";

import { requireIssueAccess } from "../middleware/issue.middleware.js";

const router = express.Router();

// View active sprint board
router.get(
  "/projects/:projectId/board",
  projectAccess,
  getActiveSprintBoard
);

// Update issue status from board
router.patch(
  "/issues/:id/status",
  requireIssueAccess,
  updateIssueStatus
);

export default router;