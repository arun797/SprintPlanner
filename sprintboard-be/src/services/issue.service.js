
import prisma from "../config/prisma.js";

// Move issue from Backlog to Sprint
export const moveIssueToSprintService = async (issueId, sprintId) => {
  return await prisma.$transaction(async (tx) => {
    const issue = await tx.issues.findUnique({
      where: { id: BigInt(issueId) },
    });

    if (!issue) {
      throw new Error("ISSUE_NOT_FOUND");
    }

    const sprint = await tx.sprints.findUnique({
      where: { id: BigInt(sprintId) },
    });

    if (!sprint) {
      throw new Error("SPRINT_NOT_FOUND");
    }

    if (issue.project_id !== sprint.project_id) {
      throw new Error("PROJECT_MISMATCH");
    }

    if (!["PLANNED", "ACTIVE"].includes(sprint.state)) {
      throw new Error("SPRINT_NOT_AVAILABLE");
    }

    return await tx.issues.update({
      where: { id: BigInt(issueId) },
      data: {
        sprint_id: BigInt(sprintId),
      },
    });
  });
};

// Move issue from Sprint to Backlog
export const moveIssueToBacklogService = async (issueId) => {
  const issue = await prisma.issues.findUnique({
    where: { id: BigInt(issueId) },
  });

  if (!issue) {
    throw new Error("ISSUE_NOT_FOUND");
  }

  if (issue.sprint_id === null) {
    throw new Error("ISSUE_ALREADY_IN_BACKLOG");
  }

  return await prisma.issues.update({
    where: { id: BigInt(issueId) },
    data: {
      sprint_id: null,
    },
  });
};

export const getBacklogIssuesService = async (projectId) => {
  return await prisma.issues.findMany({
    where: {
      project_id: BigInt(projectId),
      sprint_id: null,
    },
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
      users_issues_reporter_idTousers: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });
};
