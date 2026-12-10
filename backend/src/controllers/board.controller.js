
import {
  getActiveSprintBoardService,
  updateIssueStatusService,
} from "../services/board.service.js";

const convertBigInt = (data) => {
  return JSON.parse(
    JSON.stringify(data, (key, value) =>
      typeof value === "bigint" ? value.toString() : value
    )
  );
};

// GET /api/projects/:projectId/board
export const getActiveSprintBoard = async (req, res) => {
  try {
    const { projectId } = req.params;

    if (!/^\d+$/.test(projectId)) {
      return res.status(400).json({
        error: "Invalid project ID",
      });
    }

    const board = await getActiveSprintBoardService(projectId);

    if (!board) {
      return res.status(404).json({
        message: "No active sprint found for this project",
      });
    }

    return res.status(200).json(convertBigInt(board));
  } catch (error) {
    console.error("Board error:", error);

    return res.status(500).json({
      error: "Failed to fetch sprint board",
    });
  }
};

// PATCH /api/issues/:id/status
export const updateIssueStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!/^\d+$/.test(id)) {
      return res.status(400).json({
        error: "Invalid issue ID",
      });
    }

    if (!status) {
      return res.status(400).json({
        error: "Status is required",
      });
    }

    const updatedIssue = await updateIssueStatusService(id, status);

    return res.status(200).json({
      message: "Issue status updated successfully",
      data: convertBigInt(updatedIssue),
    });
  } catch (error) {
    if (error.message === "INVALID_STATUS") {
      return res.status(400).json({
        error: "Status must be TODO, IN_PROGRESS or DONE",
      });
    }

    if (error.message === "ISSUE_NOT_FOUND") {
      return res.status(404).json({
        error: "Issue not found",
      });
    }

    if (error.message === "ISSUE_NOT_IN_ACTIVE_SPRINT") {
      return res.status(409).json({
        error: "Only issues in an active sprint can be updated from the board",
      });
    }

    console.error("Update status error:", error);

    return res.status(500).json({
      error: "Failed to update issue status",
    });
  }
};
