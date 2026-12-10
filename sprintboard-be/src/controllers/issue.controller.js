
import {
  moveIssueToSprintService,
  moveIssueToBacklogService,
  getBacklogIssuesService,
} from "../services/issue.service.js";

const convertBigInt = (data) => {
  return JSON.parse(
    JSON.stringify(data, (key, value) =>
      typeof value === "bigint" ? value.toString() : value
    )
  );
};

const isValidId = (id) => /^\d+$/.test(id);

// PATCH /api/issues/:id/sprint
export const moveIssueToSprint = async (req, res) => {
  try {
    const { id } = req.params;
    const { sprint_id } = req.body;

    if (!isValidId(id) || !isValidId(String(sprint_id ?? ""))) {
      return res.status(400).json({
        error: "Valid issue ID and sprint ID are required",
      });
    }

    const issue = await moveIssueToSprintService(id, sprint_id);

    return res.status(200).json({
      message: "Issue moved to sprint successfully",
      data: convertBigInt(issue),
    });
  } catch (error) {
    const errors = {
      ISSUE_NOT_FOUND: [404, "Issue not found"],
      SPRINT_NOT_FOUND: [404, "Sprint not found"],
      PROJECT_MISMATCH: [400, "Issue and sprint belong to different projects"],
      SPRINT_NOT_AVAILABLE: [409, "Issue can only be moved to a Planned or Active sprint"],
    };

    if (errors[error.message]) {
      const [status, message] = errors[error.message];
      return res.status(status).json({ error: message });
    }

    console.error(error);
    return res.status(500).json({
      error: "Failed to move issue to sprint",
    });
  }
};

// PATCH /api/issues/:id/backlog
export const moveIssueToBacklog = async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^\d+$/.test(id)) {
      return res.status(400).json({
        error: "Invalid issue ID",
      });
    }

    const issue = await moveIssueToBacklogService(id);

    return res.status(200).json({
      message: "Issue moved to backlog successfully",
      data: convertBigInt(issue),
    });
  } catch (error) {
    if (error.message === "ISSUE_NOT_FOUND") {
      return res.status(404).json({ error: "Issue not found" });
    }

    if (error.message === "ISSUE_ALREADY_IN_BACKLOG") {
      return res.status(409).json({ error: "Issue is already in backlog" });
    }

    console.error(error);
    return res.status(500).json({
      error: "Failed to move issue to backlog",
    });
  }
};

export const getBacklogIssues = async (req, res) => {
  try {
    const { projectId } = req.params;

    if (!/^\d+$/.test(projectId)) {
      return res.status(400).json({
        error: "Invalid project ID",
      });
    }

    const issues = await getBacklogIssuesService(projectId);

    return res.status(200).json(convertBigInt(issues));
  } catch (error) {
    console.error("Backlog error:", error);

    return res.status(500).json({
      error: "Failed to fetch backlog issues",
    });
  }
};
