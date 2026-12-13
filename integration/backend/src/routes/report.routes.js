
import express from "express";

import {
  getSprintReport,
  getCompletedSprintHistory,
} from "../controllers/report.controller.js";

import projectAccess from "../middleware/project-access.middleware.js";

const router = express.Router();

// ADMIN + MEMBER: View individual sprint report
router.get(
  "/sprints/:id/report",
  projectAccess,
  getSprintReport
);

// ADMIN + MEMBER: View completed sprint history
router.get(
  "/projects/:projectId/reports/sprints",
  projectAccess,
  getCompletedSprintHistory
);

export default router;
