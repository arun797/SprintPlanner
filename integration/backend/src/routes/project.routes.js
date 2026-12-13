import express from "express";
import authenticate from "../middleware/auth.middleware.js";

import {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject
} from "../controllers/project.controller.js";

const router = express.Router();

router.get("/", authenticate, getProjects);
router.post("/", authenticate, createProject);
router.get("/:id", authenticate, getProjectById);
router.patch("/:id", authenticate, updateProject);
router.delete("/:id", authenticate, deleteProject);

export default router;