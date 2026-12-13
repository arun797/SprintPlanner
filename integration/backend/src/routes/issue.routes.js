// import express from "express";
// import * as issueController from "../controllers/issue.controller.js";
// import authenticate from "../middleware/auth.middleware.js";
// import { requireProjectMember } from "../middleware/project.middleware.js";
// const router = express.Router();
// router.get("/projects/:id/issues", authenticate,requireProjectMember,issueController.getAllIssues);
// router.get("/issues/:id", authenticate,requireProjectMember,issueController.getIssueById);
// router.post("/projects/:id/issues",authenticate,requireProjectMember, issueController.createIssue);
// router.patch("/issues/:id",authenticate,requireProjectMember,issueController.updateIssue)
// router.delete("/issues/:id", issueController.deleteIssue);
// export default router;
import express from "express";

import * as issueController from "../controllers/issue.controller.js";

import authenticate from "../middleware/auth.middleware.js";

import { requireProjectMember } from "../middleware/project.middleware.js";

import { requireIssueAccess } from "../middleware/issue.middleware.js";
// console.log("authenticate:", typeof authenticate);

// console.log("requireProjectMember:", typeof requireProjectMember);

// console.log("requireIssueAccess:", typeof requireIssueAccess);

// console.log("getAllIssues:", typeof issueController.getAllIssues);

// console.log("getIssueById:", typeof issueController.getIssueById);

// console.log("createIssue:", typeof issueController.createIssue);

// console.log("updateIssue:", typeof issueController.updateIssue);

// console.log("deleteIssue:", typeof issueController.deleteIssue);

const router = express.Router();

// GET ALL ISSUES
router.get(
    "/projects/:id/issues",
    authenticate,
    requireProjectMember,
    issueController.getAllIssues
);

// CREATE ISSUE
router.post(
    "/projects/:id/issues",
    authenticate,
    requireProjectMember,
    issueController.createIssue
);

// GET ISSUE BY ID
router.get(
    "/issues/:id",
    authenticate,
    requireIssueAccess,
    issueController.getIssueById
);

// UPDATE ISSUE
router.patch(
    "/issues/:id",
    authenticate,
    requireIssueAccess,
    issueController.updateIssue
);

// DELETE ISSUE
router.delete(
    "/issues/:id",
    authenticate,
    requireIssueAccess,
    issueController.deleteIssue
);
// GET BACKLOG ISSUES
router.get(
    "/issues/projects/:id/backlog",
    authenticate,
    requireProjectMember,
    issueController.getBacklogIssues
);

// MOVE ISSUE TO SPRINT
router.patch(
    "/issues/:id/sprint",
    authenticate,
    requireIssueAccess,
    issueController.moveIssueToSprint
);

// MOVE ISSUE TO BACKLOG
router.patch(
    "/issues/:id/backlog",
    authenticate,
    requireIssueAccess,
    issueController.moveIssueToBacklog
);

export default router;