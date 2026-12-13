import prisma from "../config/prisma.js";

// Get all sprints belonging to a project
export const getProjectSprintsService = async (projectId) => {
  const sprints = await prisma.sprints.findMany({
    where: {
      project_id: BigInt(projectId),
    },

    include: {
      projects: true,
      issues: true,
    },

    orderBy: {
      id: "desc",
    },
  });

  return sprints.map((sprint) => ({
    ...sprint,

    issueCount: sprint.issues.length,

    totalStoryPoints: sprint.issues.reduce(
      (total, issue) => total + (issue.story_points || 0),
      0
    ),
  }));
};

// Get sprint by ID
export const getSprintByIdService = async (id) => {
  return await prisma.sprints.findUnique({
    where: {
      id: BigInt(id),
    },

    include: {
      projects: true,
      issues: true,
    },
  });
};

// Create sprint
export const createSprintService = async (projectId, data) => {
  const project = await prisma.projects.findUnique({
    where: {
      id: BigInt(projectId),
    },
  });

  if (!project) {
    return null;
  }

  return await prisma.sprints.create({
    data: {
      project_id: BigInt(projectId),
      name: data.name,
      goal: data.goal || null,

      start_date: new Date(
        `${data.start_date}T00:00:00.000Z`
      ),

      end_date: new Date(
        `${data.end_date}T00:00:00.000Z`
      ),

      state: "PLANNED",
    },

    include: {
      projects: true,
      issues: true,
    },
  });
};

// Update a planned sprint
export const updateSprintService = async (id, data) => {
  const sprintId = BigInt(id);

  const existingSprint = await prisma.sprints.findUnique({
    where: {
      id: sprintId,
    },
  });

  if (!existingSprint) {
    return null;
  }

  if (existingSprint.state !== "PLANNED") {
    throw new Error("ONLY_PLANNED_SPRINT_CAN_BE_UPDATED");
  }

  return await prisma.sprints.update({
    where: {
      id: sprintId,
    },

    data: {
      ...(data.name !== undefined && {
        name: data.name,
      }),

      ...(data.goal !== undefined && {
        goal: data.goal,
      }),

      ...(data.start_date !== undefined && {
        start_date: new Date(
          `${data.start_date}T00:00:00.000Z`
        ),
      }),

      ...(data.end_date !== undefined && {
        end_date: new Date(
          `${data.end_date}T00:00:00.000Z`
        ),
      }),
    },

    include: {
      projects: true,
      issues: true,
    },
  });
};

// Delete planned sprint and return issues to backlog
export const deleteSprintService = async (id) => {
  const sprintId = BigInt(id);

  return await prisma.$transaction(async (tx) => {
    const sprint = await tx.sprints.findUnique({
      where: {
        id: sprintId,
      },
    });

    if (!sprint) {
      return null;
    }

    if (sprint.state !== "PLANNED") {
      throw new Error("ONLY_PLANNED_SPRINT_CAN_BE_DELETED");
    }

    // Move sprint issues back to backlog
    await tx.issues.updateMany({
      where: {
        sprint_id: sprintId,
      },

      data: {
        sprint_id: null,
      },
    });

    // Delete sprint
    return await tx.sprints.delete({
      where: {
        id: sprintId,
      },
    });
  });
};

// Start planned sprint
export const startSprintService = async (id) => {
  const sprintId = BigInt(id);

  return await prisma.$transaction(async (tx) => {
    const sprint = await tx.sprints.findUnique({
      where: {
        id: sprintId,
      },
    });

    if (!sprint) {
      return null;
    }

    if (sprint.state !== "PLANNED") {
      throw new Error("SPRINT_NOT_PLANNED");
    }

    // Check whether another sprint is already active
    const activeSprint = await tx.sprints.findFirst({
      where: {
        project_id: sprint.project_id,
        state: "ACTIVE",
      },
    });

    if (activeSprint) {
      throw new Error("ANOTHER_SPRINT_ALREADY_ACTIVE");
    }

    return await tx.sprints.update({
      where: {
        id: sprintId,
      },

      data: {
        state: "ACTIVE",
      },

      include: {
        projects: true,
        issues: true,
      },
    });
  });
};

// Complete active sprint
export const completeSprintService = async (id) => {
  const sprintId = BigInt(id);

  return await prisma.$transaction(async (tx) => {
    const sprint = await tx.sprints.findUnique({
      where: {
        id: sprintId,
      },

      include: {
        issues: true,
      },
    });

    if (!sprint) {
      return null;
    }

    if (sprint.state !== "ACTIVE") {
      throw new Error("ONLY_ACTIVE_SPRINT_CAN_BE_COMPLETED");
    }

    const issues = sprint.issues;

    const totalIssues = issues.length;

    const completedIssues = issues.filter(
      (issue) => issue.status === "DONE"
    );

    const unfinishedIssues = issues.filter(
      (issue) => issue.status !== "DONE"
    );

    const plannedPoints = issues.reduce(
      (total, issue) =>
        total + Number(issue.story_points || 0),
      0
    );

    const completedPoints = completedIssues.reduce(
      (total, issue) =>
        total + Number(issue.story_points || 0),
      0
    );

    // Save sprint report before moving unfinished issues
    await tx.sprint_reports.create({
      data: {
        sprint_id: sprintId,
        total_issues: totalIssues,
        completed_issues: completedIssues.length,
        incomplete_issues: unfinishedIssues.length,
        planned_story_points: plannedPoints,
        completed_story_points: completedPoints,
      },
    });

    // Return unfinished issues to backlog
    await tx.issues.updateMany({
      where: {
        sprint_id: sprintId,

        status: {
          not: "DONE",
        },
      },

      data: {
        sprint_id: null,
      },
    });

    // Mark sprint as completed
    const completedSprint = await tx.sprints.update({
      where: {
        id: sprintId,
      },

      data: {
        state: "COMPLETED",
        completed_at: new Date(),
      },
    });

    return {
      sprint: completedSprint,

      summary: {
        totalIssues,
        completedIssues: completedIssues.length,
        unfinishedIssues: unfinishedIssues.length,
        plannedPoints,
        completedPoints,
        remainingPoints: plannedPoints - completedPoints,
      },
    };
  });
};

// Get all issues belonging to a sprint
export const getSprintIssuesService = async (sprintId) => {
  return await prisma.issues.findMany({
    where: {
      sprint_id: BigInt(sprintId),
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
    },
  });
};

// Get all sprints belonging to logged-in user's projects
// Global ADMIN: all projects
// Normal USER: only projects where the user is a member

export const getMySprintsService = async (userId) => {
  const user = await prisma.users.findUnique({
    where: {
      id: BigInt(userId),
    },
    select: {
      role: true,
    },
  });

  if (!user) {
    return [];
  }

  let where = {};

  if (user.role !== "ADMIN") {
    const memberships = await prisma.project_members.findMany({
      where: {
        user_id: BigInt(userId),
      },
      select: {
        project_id: true,
      },
    });

    const projectIds = memberships.map(
      (membership) => membership.project_id
    );

    if (projectIds.length === 0) {
      return [];
    }

    where = {
      project_id: {
        in: projectIds,
      },
    };
  }

  const sprints = await prisma.sprints.findMany({
    where,

    include: {
      projects: true,
      issues: true,
    },

    orderBy: {
      id: "desc",
    },
  });

  return sprints.map((sprint) => ({
    ...sprint,

    issueCount: sprint.issues.length,

    totalStoryPoints: sprint.issues.reduce(
      (total, issue) =>
        total + Number(issue.story_points || 0),
      0
    ),
  }));
};