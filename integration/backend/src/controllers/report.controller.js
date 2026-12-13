
import {
  getSprintReportService,
  getCompletedSprintHistoryService,
} from "../services/report.service.js";

const convertBigInt = (data) => {
  return JSON.parse(
    JSON.stringify(data, (key, value) =>
      typeof value === "bigint" ? value.toString() : value
    )
  );
};

// GET /api/sprints/:id/report
export const getSprintReport = async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^\d+$/.test(id)) {
      return res.status(400).json({
        error: "Invalid sprint ID",
      });
    }

    const report = await getSprintReportService(id);

    if (!report) {
      return res.status(404).json({
        error: "Sprint not found",
      });
    }

    return res.status(200).json(convertBigInt(report));
  } catch (error) {
    console.error("Sprint report error:", error);

    return res.status(500).json({
      error: "Failed to fetch sprint report",
    });
  }
};

// GET /api/projects/:projectId/reports/sprints
export const getCompletedSprintHistory = async (req, res) => {
  try {
    const { projectId } = req.params;

    if (!/^\d+$/.test(projectId)) {
      return res.status(400).json({
        error: "Invalid project ID",
      });
    }

    const history = await getCompletedSprintHistoryService(projectId);

    return res.status(200).json(convertBigInt(history));
  } catch (error) {
    console.error("Sprint history error:", error);

    return res.status(500).json({
      error: "Failed to fetch completed sprint history",
    });
  }
};
