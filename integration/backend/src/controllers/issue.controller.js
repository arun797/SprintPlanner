
import * as issueService from "../services/issue.service.js";
import { parseId } from "../utils/validateId.js";

// GET ALL ISSUES

export const getAllIssues = async (req, res) => {
    try {
        const projectId = parseId(req.params.id);
        const filters = { ...req.query };

        // Validate project ID
        if (projectId === null) {
            return res.status(400).json({
                error: "Invalid project ID"
            });
        }

        // Validate sprint filter
        if (
            filters.sprintId !== undefined &&
            filters.sprintId !== "null"
        ) {
            const sprintId = parseId(filters.sprintId);

            if (sprintId === null) {
                return res.status(400).json({
                    error: "Invalid sprint ID"
                });
            }

            filters.sprintId = sprintId;
        }

        // Validate priority filter
        if (
            filters.priority !== undefined &&
            !["LOW", "MEDIUM", "HIGH", "CRITICAL"]
                .includes(filters.priority)
        ) {
            return res.status(400).json({
                error: "Invalid priority"
            });
        }

        // Validate issue type filter
        if (
            filters.type !== undefined &&
            !["STORY", "TASK", "BUG"].includes(filters.type)
        ) {
            return res.status(400).json({
                error: "Invalid issue type"
            });
        }

        // Validate search text
        if (
            filters.q !== undefined &&
            typeof filters.q !== "string"
        ) {
            return res.status(400).json({
                error: "Invalid search text"
            });
        }

        // Validate assignee filter
        if (filters.assignee !== undefined) {

            const assigneeId = parseId(filters.assignee);

            if (assigneeId === null) {
                return res.status(400).json({
                    error: "Invalid assignee ID"
                });
            }

            filters.assignee = assigneeId;
        }

        const issues = await issueService.getAllIssues(
            projectId,
            filters
        );

        return res.status(200).json(issues);

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            error: "Failed to fetch issues"
        });
    }
};


// GET ISSUE BY ID

export const getIssueById = async (req, res) => {
    try {

        const issueId = parseId(req.params.id);

        if (issueId === null) {
            return res.status(400).json({
                error: "Invalid issue ID"
            });
        }

        const issue = await issueService.getIssueById(issueId);

        if (!issue) {
            return res.status(404).json({
                error: "Issue not found"
            });
        }

        return res.status(200).json(issue);

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            error: "Failed to fetch issue"
        });
    }
};


// CREATE ISSUE

export const createIssue = async (req, res) => {
    try {

        const projectId = parseId(req.params.id);
        const userId = parseId(req.userId);
        const data = req.body;

        // Validate project ID
        if (projectId === null) {
            return res.status(400).json({
                error: "Invalid project ID"
            });
        }

        // Validate authenticated user
        if (userId === null) {
            return res.status(401).json({
                error: "Unauthorized"
            });
        }

        // Validate title
        if (
            typeof data?.title !== "string" ||
            !data.title.trim()
        ) {
            return res.status(400).json({
                error: "Title is required"
            });
        }

        if (data.title.trim().length > 200) {
            return res.status(400).json({
                error: "Title cannot exceed 200 characters"
            });
        }

        // Validate description
        if (
            data.description != null &&
            typeof data.description !== "string"
        ) {
            return res.status(400).json({
                error: "Invalid description"
            });
        }

        // Validate issue type
        if (!["STORY", "TASK", "BUG"].includes(data.type)) {
            return res.status(400).json({
                error: "Invalid issue type"
            });
        }

        // Validate priority
        if (
            data.priority !== undefined &&
            !["LOW", "MEDIUM", "HIGH", "CRITICAL"]
                .includes(data.priority)
        ) {
            return res.status(400).json({
                error: "Invalid priority"
            });
        }

        // Validate story points
        if (
            data.story_points != null &&
            ![1, 2, 3, 5, 8, 13].includes(data.story_points)
        ) {
            return res.status(400).json({
                error: "Invalid story points"
            });
        }

        // Validate assignee
        if (data.assignee_id != null) {

            const assigneeId = parseId(data.assignee_id);

            if (assigneeId === null) {
                return res.status(400).json({
                    error: "Invalid assignee ID"
                });
            }

            const isMember = await issueService.validateAssignee(
                projectId,
                assigneeId
            );

            if (!isMember) {
                return res.status(400).json({
                    error: "Assignee is not a member of this project"
                });
            }

            data.assignee_id = assigneeId;
        }

        data.title = data.title.trim();

        // Pass authenticated user ID as reporter
        const issue = await issueService.createIssue(
            projectId,
            data,
            userId
        );

        return res.status(201).json(issue);

    } catch (error) {
        console.error(error);

        if (error.code === "P2025") {
            return res.status(404).json({
                error: "Project not found"
            });
        }

        return res.status(500).json({
            error: "Failed to create issue"
        });
    }
};


// UPDATE ISSUE

export const updateIssue = async (req, res) => {
    try {

        const issueId = parseId(req.params.id);
        const data = req.body;

        // Validate issue ID
        if (issueId === null) {
            return res.status(400).json({
                error: "Invalid issue ID"
            });
        }

        // Validate request body
        if (
            !data ||
            typeof data !== "object" ||
            Array.isArray(data) ||
            Object.keys(data).length === 0
        ) {
            return res.status(400).json({
                error: "Update data is required"
            });
        }

        // Validate title
        if (data.title !== undefined) {

            if (
                typeof data.title !== "string" ||
                !data.title.trim()
            ) {
                return res.status(400).json({
                    error: "Title cannot be empty"
                });
            }

            if (data.title.trim().length > 200) {
                return res.status(400).json({
                    error: "Title cannot exceed 200 characters"
                });
            }

            data.title = data.title.trim();
        }

        // Validate description
        if (
            data.description != null &&
            typeof data.description !== "string"
        ) {
            return res.status(400).json({
                error: "Invalid description"
            });
        }

        // Validate status
        if (
            data.status !== undefined &&
            !["TODO", "IN_PROGRESS", "DONE"].includes(data.status)
        ) {
            return res.status(400).json({
                error: "Invalid status"
            });
        }

        // Validate priority
        if (
            data.priority !== undefined &&
            !["LOW", "MEDIUM", "HIGH", "CRITICAL"]
                .includes(data.priority)
        ) {
            return res.status(400).json({
                error: "Invalid priority"
            });
        }

        // Validate issue type
        if (
            data.type !== undefined &&
            !["STORY", "TASK", "BUG"].includes(data.type)
        ) {
            return res.status(400).json({
                error: "Invalid issue type"
            });
        }

        // Validate story points
        if (
            data.story_points != null &&
            ![1, 2, 3, 5, 8, 13].includes(data.story_points)
        ) {
            return res.status(400).json({
                error: "Invalid story points"
            });
        }

        // Check existing issue
        const existingIssue =
            await issueService.getIssueById(issueId);

        if (!existingIssue) {
            return res.status(404).json({
                error: "Issue not found"
            });
        }

        // Validate assignee
        if (data.assignee_id != null) {

            const assigneeId = parseId(data.assignee_id);

            if (assigneeId === null) {
                return res.status(400).json({
                    error: "Invalid assignee ID"
                });
            }

            const isMember = await issueService.validateAssignee(
                existingIssue.project_id,
                assigneeId
            );

            if (!isMember) {
                return res.status(400).json({
                    error: "Assignee is not a member of this project"
                });
            }

            data.assignee_id = assigneeId;
        }

        // Validate sprint
        if (data.sprint_id != null) {

            const sprintId = parseId(data.sprint_id);

            if (sprintId === null) {
                return res.status(400).json({
                    error: "Invalid sprint ID"
                });
            }

            const isValidSprint = await issueService.validateSprint(
                existingIssue.project_id,
                sprintId
            );

            if (!isValidSprint) {
                return res.status(400).json({
                    error: "Sprint does not belong to this project"
                });
            }

            data.sprint_id = sprintId;
        }

        const issue = await issueService.updateIssue(
            issueId,
            data
        );

        return res.status(200).json(issue);

    } catch (error) {
        console.error(error);

        if (error.code === "P2025") {
            return res.status(404).json({
                error: "Issue not found"
            });
        }

        return res.status(500).json({
            error: "Failed to update issue"
        });
    }
};


// DELETE ISSUE

export const deleteIssue = async (req, res) => {
    try {

        const issueId = parseId(req.params.id);

        if (issueId === null) {
            return res.status(400).json({
                error: "Invalid issue ID"
            });
        }

        await issueService.deleteIssue(issueId);

        return res.status(200).json({
            message: "Issue deleted successfully"
        });

    } catch (error) {
        console.error(error);

        if (error.code === "P2025") {
            return res.status(404).json({
                error: "Issue not found"
            });
        }

        return res.status(500).json({
            error: "Failed to delete issue"
        });
    }
};
// Get backlog issues
export const getBacklogIssues = async (req, res) => {
  try {
    const projectId = parseId(req.params.id);

    if (projectId === null) {
      return res.status(400).json({
        message: "Invalid project ID",
      });
    }

    const issues = await issueService.getAllIssues(
      projectId,
      { sprintId: "null" }
    );

    return res.status(200).json({
      message: "Backlog issues fetched successfully",
      data: issues,
    });

  } catch (error) {
    console.error("Get backlog issues error:", error);

    return res.status(500).json({
      message: "Failed to fetch backlog issues",
    });
  }
};


// Move issue to sprint
export const moveIssueToSprint = async (req, res) => {
  try {
    const issueId = parseId(req.params.id);
    const sprintId = parseId(req.body.sprint_id);

    if (issueId === null || sprintId === null) {
      return res.status(400).json({
        message: "Valid issue ID and sprint ID are required",
      });
    }

    const result = await issueService.moveIssueToSprintService(
      issueId,
      sprintId
    );

    if (result?.error === "ISSUE_NOT_FOUND") {
      return res.status(404).json({
        message: "Issue not found",
      });
    }

    if (result?.error === "SPRINT_NOT_FOUND") {
      return res.status(404).json({
        message: "Sprint not found in this project",
      });
    }

    return res.status(200).json({
      message: "Issue moved to sprint successfully",
      data: result,
    });

  } catch (error) {
    console.error("Move issue to sprint error:", error);

    return res.status(500).json({
      message: "Failed to move issue to sprint",
    });
  }
};


// Move issue back to backlog
export const moveIssueToBacklog = async (req, res) => {
  try {
    const issueId = parseId(req.params.id);

    if (issueId === null) {
      return res.status(400).json({
        message: "Invalid issue ID",
      });
    }

    const result = await issueService.moveIssueToBacklogService(issueId);

    if (result?.error === "ISSUE_NOT_FOUND") {
      return res.status(404).json({
        message: "Issue not found",
      });
    }

    return res.status(200).json({
      message: "Issue moved to backlog successfully",
      data: result,
    });

  } catch (error) {
    console.error("Move issue to backlog error:", error);

    return res.status(500).json({
      message: "Failed to move issue to backlog",
    });
  }
};