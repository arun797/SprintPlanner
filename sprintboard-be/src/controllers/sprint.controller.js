import {
  getProjectSprintsService,
  getSprintByIdService,
  getSprintIssuesService,
  createSprintService,
  updateSprintService,
  deleteSprintService,
  startSprintService,
  completeSprintService, getMySprintsService

} from "../services/sprint.service.js";

const convertBigInt = (data) => {
  return JSON.parse(
    JSON.stringify(data, (key, value) =>
      typeof value === "bigint" ? value.toString() : value
    )
  );
};

const isValidId = (id) => /^\d+$/.test(id);

// GET /projects/:projectId/sprints
export const fetchProjectSprints = async (req, res) => {
  try {
    const { projectId } = req.params;

    if (!isValidId(projectId)) {
      return res.status(400).json({
        error: "Invalid project ID",
      });
    }

    const sprints = await getProjectSprintsService(projectId);

    res.status(200).json(convertBigInt(sprints));
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "Failed to fetch project sprints",
    });
  }
};

// GET /sprints/:id
export const fetchSprintById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        error: "Invalid sprint ID",
      });
    }

    const sprint = await getSprintByIdService(id);

    if (!sprint) {
      return res.status(404).json({
        error: "Sprint not found",
      });
    }

    res.status(200).json(convertBigInt(sprint));
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "Failed to fetch sprint",
    });
  }
};

// POST /projects/:projectId/sprints
export const createSprint = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { name, goal, start_date, end_date } = req.body;

    if (!isValidId(projectId)) {
      return res.status(400).json({
        error: "Invalid project ID",
      });
    }

    if (!name || !start_date || !end_date) {
      return res.status(400).json({
        error: "Name, start date and end date are required",
      });
    }

    const startDate = new Date(`${start_date}T00:00:00.000Z`);
    const endDate = new Date(`${end_date}T00:00:00.000Z`);

    if (
      Number.isNaN(startDate.getTime()) ||
      Number.isNaN(endDate.getTime())
    ) {
      return res.status(400).json({
        error: "Invalid date format. Use YYYY-MM-DD",
      });
    }

    if (endDate <= startDate) {
      return res.status(400).json({
        error: "End date must be after start date",
      });
    }

    const sprint = await createSprintService(projectId, {
      name,
      goal,
      start_date,
      end_date,
    });

    if (!sprint) {
      return res.status(404).json({
        error: "Project not found",
      });
    }

    res.status(201).json({
      message: "Sprint created successfully",
      data: convertBigInt(sprint),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "Failed to create sprint",
    });
  }
};

// PATCH /sprints/:id
export const updateSprint = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, goal, start_date, end_date } = req.body;

    if (!isValidId(id)) {
      return res.status(400).json({
        error: "Invalid sprint ID",
      });
    }

    if (
      name === undefined &&
      goal === undefined &&
      start_date === undefined &&
      end_date === undefined
    ) {
      return res.status(400).json({
        error: "Provide at least one field to update",
      });
    }

    const existingSprint = await getSprintByIdService(id);

    if (!existingSprint) {
      return res.status(404).json({
        error: "Sprint not found",
      });
    }

    const finalStart = start_date ?? existingSprint.start_date.toISOString().slice(0, 10);
    const finalEnd = end_date ?? existingSprint.end_date.toISOString().slice(0, 10);

    const startDate = new Date(`${finalStart}T00:00:00.000Z`);
    const endDate = new Date(`${finalEnd}T00:00:00.000Z`);

    if (
      Number.isNaN(startDate.getTime()) ||
      Number.isNaN(endDate.getTime())
    ) {
      return res.status(400).json({
        error: "Invalid date format. Use YYYY-MM-DD",
      });
    }

    if (endDate <= startDate) {
      return res.status(400).json({
        error: "End date must be after start date",
      });
    }

    const updatedSprint = await updateSprintService(id, {
      name,
      goal,
      start_date,
      end_date,
    });

    res.status(200).json({
      message: "Sprint updated successfully",
      data: convertBigInt(updatedSprint),
    });
  } catch (error) {
    if (error.message === "ONLY_PLANNED_SPRINT_CAN_BE_UPDATED") {
      return res.status(409).json({
        error: "Only Planned sprints can be updated",
      });
    }

    console.error(error);
    res.status(500).json({
      error: "Failed to update sprint",
    });
  }
};

// DELETE /sprints/:id
export const deleteSprint = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        error: "Invalid sprint ID",
      });
    }

    const deletedSprint = await deleteSprintService(id);

    if (!deletedSprint) {
      return res.status(404).json({
        error: "Sprint not found",
      });
    }

    res.status(200).json({
      message: "Sprint deleted successfully. Its issues returned to backlog.",
      data: convertBigInt(deletedSprint),
    });
  } catch (error) {
    if (error.message === "ONLY_PLANNED_SPRINT_CAN_BE_DELETED") {
      return res.status(409).json({
        error: "Only Planned sprints can be deleted",
      });
    }

    console.error(error);
    res.status(500).json({
      error: "Failed to delete sprint",
    });
  }
};

// POST /sprints/:id/start
export const startSprint = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        error: "Invalid sprint ID",
      });
    }

    const sprint = await startSprintService(id);

    if (!sprint) {
      return res.status(404).json({
        error: "Sprint not found",
      });
    }

    res.status(200).json({
      message: "Sprint started successfully",
      data: convertBigInt(sprint),
    });
  } catch (error) {
    if (error.message === "SPRINT_NOT_PLANNED") {
      return res.status(409).json({
        error: "Only Planned sprints can be started",
      });
    }

    if (error.message === "ANOTHER_SPRINT_ALREADY_ACTIVE") {
      return res.status(409).json({
        error: "Another sprint is already Active in this project",
      });
    }

    console.error(error);
    res.status(500).json({
      error: "Failed to start sprint",
    });
  }
};

// POST /sprints/:id/complete
export const completeSprint = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        error: "Invalid sprint ID",
      });
    }

    const result = await completeSprintService(id);

    if (!result) {
      return res.status(404).json({
        error: "Sprint not found",
      });
    }

    res.status(200).json({
      message: "Sprint completed successfully",
      data: convertBigInt(result),
    });
  } catch (error) {
    if (error.message === "ONLY_ACTIVE_SPRINT_CAN_BE_COMPLETED") {
      return res.status(409).json({
        error: "Only Active sprints can be completed",
      });
    }

    console.error(error);
    res.status(500).json({
      error: "Failed to complete sprint",
    });
  }
};
//fetch issues of a sprint
export const fetchSprintIssues = async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^\d+$/.test(id)) {
      return res.status(400).json({
        error: "Invalid sprint ID",
      });
    }

    const sprint = await getSprintByIdService(id);

    if (!sprint) {
      return res.status(404).json({
        error: "Sprint not found",
      });
    }

    const issues = await getSprintIssuesService(id);

    return res.status(200).json(convertBigInt(issues));
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      error: "Failed to fetch sprint issues",
    });
  }
};
// GET /my-sprints
export const fetchMySprints = async (req, res) => {
  try {
    const userId = req.userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required"
      });
    }

    const sprints = await getMySprintsService(userId);

    return res.status(200).json(
      convertBigInt(sprints)
    );

  } catch (error) {
    console.error("FETCH MY SPRINTS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch your sprints"
    });
  }
};
