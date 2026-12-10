
import {
  createProjectService,
  getProjectsService,
  getProjectByIdService,
  updateProjectService,
  deleteProjectService
} from "../services/project.service.js";

const validId = (id) => /^\d+$/.test(id);

// CREATE PROJECT
export const createProject = async (req, res) => {
  try {
    const { name, key, description } = req.body;

    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof key !== "string" ||
      !key.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Project name and key are required"
      });
    }

    if (
      key.trim().length < 2 ||
      key.trim().length > 5 ||
      !/^[A-Za-z]+$/.test(key.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Project key must contain 2-5 letters"
      });
    }

    const project = await createProjectService(
      name.trim(),
      key.trim().toUpperCase(),
      description,
      req.userId
    );

    return res.status(201).json({
      success: true,
      message: "Project created successfully",
      data: project
    });

  } catch (error) {
    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "Project key already exists"
      });
    }

    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Project creation failed"
    });
  }
};

// GET ALL PROJECTS
export const getProjects = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(
      100,
      Math.max(1, parseInt(req.query.limit) || 10)
    );

    const { search } = req.query;

    const result = await getProjectsService(req.userId, {
      search,
      page,
      limit
    });

    return res.status(200).json({
      success: true,
      data: result.projects,
      pagination: result.pagination
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch projects"
    });
  }
};

// GET PROJECT BY ID
export const getProjectById = async (req, res) => {
  try {
    if (!validId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID"
      });
    }

    const project = await getProjectByIdService(
      req.params.id,
      req.userId
    );

    return res.status(200).json({
      success: true,
      data: project
    });

  } catch (error) {
    if (error.message === "Project not found or membership required") {
      return res.status(404).json({
        success: false,
        message: error.message
      });
    }

    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch project"
    });
  }
};

// UPDATE PROJECT
export const updateProject = async (req, res) => {
  try {
    if (!validId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID"
      });
    }

    const { name, description } = req.body;

    if (
      name !== undefined &&
      (typeof name !== "string" || !name.trim())
    ) {
      return res.status(400).json({
        success: false,
        message: "Project name cannot be empty"
      });
    }

    if (
      description !== undefined &&
      description !== null &&
      typeof description !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid project description"
      });
    }

    if (name === undefined && description === undefined) {
      return res.status(400).json({
        success: false,
        message: "Provide project name or description to update"
      });
    }

    const project = await updateProjectService(
      req.params.id,
      req.userId,
      req.body
    );

    return res.status(200).json({
      success: true,
      message: "Project updated successfully",
      data: project
    });

  } catch (error) {
    if (
      error.message === "Admin permission required" ||
      error.message === "Project membership required"
    ) {
      return res.status(403).json({
        success: false,
        message: error.message
      });
    }

    if (error.code === "P2025") {
      return res.status(404).json({
        success: false,
        message: "Project not found"
      });
    }

    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Project update failed"
    });
  }
};

// DELETE PROJECT
export const deleteProject = async (req, res) => {
  try {
    if (!validId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID"
      });
    }

    const result = await deleteProjectService(
      req.params.id,
      req.userId
    );

    return res.status(200).json({
      success: true,
      ...result
    });

  } catch (error) {
    if (
      error.message === "Admin permission required" ||
      error.message === "Project membership required"
    ) {
      return res.status(403).json({
        success: false,
        message: error.message
      });
    }

    if (error.code === "P2025") {
      return res.status(404).json({
        success: false,
        message: "Project not found"
      });
    }

    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Project deletion failed"
    });
  }
};
