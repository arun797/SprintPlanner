import express from "express";

import authenticate from "../middleware/auth.middleware.js";

import {
  getMembers,
  addMember,
  removeMember
} from "../controllers/member.controller.js";

const router = express.Router();

// Get project members
router.get("/:id/members", authenticate, getMembers);

// Add a member
router.post("/:id/members", authenticate, addMember);

// Remove a member
router.delete("/:id/members/:userId", authenticate, removeMember);

export default router;
