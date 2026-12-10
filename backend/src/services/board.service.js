
import prisma from "../config/prisma.js";

// Get active sprint board
export const getActiveSprintBoardService = async (projectId) => {
  const sprint = await prisma.sprints.findFirst({
    where: {
      project_id: BigInt(projectId),
      state: "ACTIVE",
    },
    include: {
      issues: {
        orderBy: {
          backlog_order: "asc",
        },
        include: {
          users_issues_assignee_idTousers: {
            select: {
              id: true,
              name: true,
              avatar_color: true,
            },
          },
        },
      },
    },
  });

  if (!sprint) {
    return null;
  }

  const todo = sprint.issues.filter(
    (issue) => issue.status === "TODO"
  );

  const inProgress = sprint.issues.filter(
    (issue) => issue.status === "IN_PROGRESS"
  );

  const done = sprint.issues.filter(
    (issue) => issue.status === "DONE"
  );

  return {
    sprint: {
      id: sprint.id,
      name: sprint.name,
      goal: sprint.goal,
      start_date: sprint.start_date,
      end_date: sprint.end_date,
      state: sprint.state,
    },
    columns: {
      todo,
      inProgress,
      done,
    },
  };
};

// Update issue status from board
export const updateIssueStatusService = async (issueId, status) => {
  const allowedStatuses = ["TODO", "IN_PROGRESS", "DONE"];

  if (!allowedStatuses.includes(status)) {
    throw new Error("INVALID_STATUS");
  }

  const issue = await prisma.issues.findUnique({
    where: {
      id: BigInt(issueId),
    },
    include: {
      sprints: true,
    },
  });

  if (!issue) {
    throw new Error("ISSUE_NOT_FOUND");
  }

  if (!issue.sprint_id || !issue.sprints || issue.sprints.state !== "ACTIVE") {
    throw new Error("ISSUE_NOT_IN_ACTIVE_SPRINT");
  }

  return await prisma.issues.update({
    where: {
      id: BigInt(issueId),
    },
    data: {
      status,
      updated_at: new Date(),
    },
  });
};
