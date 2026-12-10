import prisma from "../config/prisma.js";

// Get sprint completion summary
export const getSprintReportService = async (sprintId) => {
  const sprint = await prisma.sprints.findUnique({
    where: {
      id: BigInt(sprintId),
    },
    include: {
      sprint_reports: true,
      issues: {
        select: {
          id: true,
          title: true,
          status: true,
          story_points: true,
        },
      },
    },
  });

  if (!sprint) {
    return null;
  }

  // Use saved report for completed sprints
  const savedReport =
    sprint.state === "COMPLETED"
      ? sprint.sprint_reports
      : null;

  const completedIssues = sprint.issues.filter(
    (issue) => issue.status === "DONE"
  );

  const incompleteIssues = sprint.issues.filter(
    (issue) => issue.status !== "DONE"
  );

  const totalIssues =
    savedReport?.total_issues ?? sprint.issues.length;

  const completedCount =
    savedReport?.completed_issues ?? completedIssues.length;

  const incompleteCount =
    savedReport?.incomplete_issues ?? incompleteIssues.length;

  const plannedStoryPoints =
    savedReport?.planned_story_points ??
    sprint.issues.reduce(
      (total, issue) => total + (issue.story_points || 0),
      0
    );

  const completedStoryPoints =
    savedReport?.completed_story_points ??
    completedIssues.reduce(
      (total, issue) => total + (issue.story_points || 0),
      0
    );

  const completionPercentage =
    totalIssues === 0
      ? 0
      : Number(
          ((completedCount / totalIssues) * 100).toFixed(2)
        );

  return {
    sprint: {
      id: sprint.id,
      name: sprint.name,
      goal: sprint.goal,
      state: sprint.state,
      start_date: sprint.start_date,
      end_date: sprint.end_date,
      completed_at: sprint.completed_at,
    },

    summary: {
      totalIssues,
      completedIssues: completedCount,
      incompleteIssues: incompleteCount,
      plannedStoryPoints,
      completedStoryPoints,
      completionPercentage,
    },

    completedIssueList: completedIssues,
    incompleteIssueList: incompleteIssues,
  };
};

// Get completed sprint history of a project
export const getCompletedSprintHistoryService = async (projectId) => {
  const sprints = await prisma.sprints.findMany({
    where: {
      project_id: BigInt(projectId),
      state: "COMPLETED",
    },

    include: {
      sprint_reports: true,
    },

    orderBy: {
      completed_at: "desc",
    },
  });

  return sprints.map((sprint) => {
    const report = sprint.sprint_reports;

    return {
      id: sprint.id,
      name: sprint.name,
      goal: sprint.goal,
      start_date: sprint.start_date,
      end_date: sprint.end_date,
      completed_at: sprint.completed_at,

      totalIssues: report?.total_issues ?? 0,
      completedIssues: report?.completed_issues ?? 0,
      incompleteIssues: report?.incomplete_issues ?? 0,

      plannedStoryPoints: report?.planned_story_points ?? 0,
      completedStoryPoints: report?.completed_story_points ?? 0,

      completionPercentage:
        report && report.total_issues > 0
          ? Number(
              (
                (report.completed_issues / report.total_issues) *
                100
              ).toFixed(2)
            )
          : 0,
    };
  });
};