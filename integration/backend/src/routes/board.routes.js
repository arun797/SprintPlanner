import express from "express";

import {
  getActiveSprintBoard,
  updateIssueStatus
} from "../controllers/board.controller.js";

import projectAccess from "../middleware/project-access.middleware.js";

import { requireIssueAccess } from "../middleware/issue.middleware.js";
import authenticate from "../middleware/auth.middleware.js";
const router = express.Router();

// View active sprint board
router.get(
  "/projects/:projectId/board",
  authenticate,
  projectAccess,
  getActiveSprintBoard
);

// Update issue status from board
router.patch(
  "/issues/:id/status",
  authenticate,
  requireIssueAccess,
  updateIssueStatus
);

export default router;