
import express from "express";

import {
  getActiveSprintBoard
} from "../controllers/board.controller.js";

import projectAccess from "../middleware/project-access.middleware.js";

const router = express.Router();

// ADMIN + MEMBER: View active sprint board
router.get(
  "/projects/:projectId/board",
  projectAccess,
  getActiveSprintBoard
);

export default router;
