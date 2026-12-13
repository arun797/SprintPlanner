import prisma from "../config/prisma.js";

// Issue relationships
const issueRelations = {

    projects: {
        select: {
            id: true,
            key: true,
            name: true
        }
    },

    users_issues_assignee_idTousers: {
        select: {
            id: true,
            name: true,
            avatar_color: true
        }
    },

    users_issues_reporter_idTousers: {
        select: {
            id: true,
            name: true,
            avatar_color: true
        }
    },

    sprints: {
        select: {
            id: true,
            name: true,
            state: true
        }
    }
};


// FORMAT ISSUE
const formatIssue = (issue) => {

    if (!issue) {
        return null;
    }

    const {
        projects,
        users_issues_assignee_idTousers,
        users_issues_reporter_idTousers,
        sprints,
        ...issueData
    } = issue;

    return {
        ...issueData,

        key: `${projects.key}-${issue.number}`,

        project: projects,

        assignee: users_issues_assignee_idTousers,

        reporter: users_issues_reporter_idTousers,

        sprint: sprints
    };
};


// GET ALL ISSUES
export const getAllIssues = async (projectId, filters = {}) => {

    const where = {
        project_id: BigInt(projectId)
    };

    // Backlog and sprint filter
    if (filters.sprintId === "null") {

        where.sprint_id = null;

    } else if (filters.sprintId !== undefined) {

        where.sprint_id = BigInt(filters.sprintId);
    }

    // Priority filter
    if (filters.priority) {

        where.priority = filters.priority;
    }

    // Issue type filter
    if (filters.type) {

        where.type = filters.type;
    }

    // Assignee filter
    if (filters.assignee !== undefined) {

        where.assignee_id = BigInt(filters.assignee);
    }

    const issues = await prisma.issues.findMany({

        where,

        include: issueRelations,

        orderBy: {
            backlog_order: "asc"
        }
    });

    const issuesWithDetails = issues.map(formatIssue);

    // Search by issue title or issue key
    if (filters.q) {

        const searchText = filters.q.trim().toLowerCase();

        return issuesWithDetails.filter(issue =>

            issue.title.toLowerCase().includes(searchText) ||

            issue.key.toLowerCase().includes(searchText)
        );
    }

    return issuesWithDetails;
};


// GET ISSUE BY ID
export const getIssueById = async (issueId) => {

    const issue = await prisma.issues.findUnique({

        where: {
            id: BigInt(issueId)
        },

        include: issueRelations
    });

    return formatIssue(issue);
};


// CREATE ISSUE
export const createIssue = async (projectId, data, userId) => {

    return await prisma.$transaction(async (tx) => {

        // Increment project issue number
        const project = await tx.projects.update({

            where: {
                id: BigInt(projectId)
            },

            data: {
                next_issue_number: {
                    increment: 1
                }
            }
        });

        // Create new issue
        const issue = await tx.issues.create({

            data: {

                project_id: BigInt(projectId),

                number: project.next_issue_number - 1,

                title: data.title,

                description: data.description,

                type: data.type,

                priority: data.priority || "MEDIUM",

                status: "TODO",

                story_points: data.story_points,

                assignee_id: data.assignee_id == null
                    ? null
                    : BigInt(data.assignee_id),

                // Authenticated user
                reporter_id: BigInt(userId),

                // New issue belongs to backlog
                sprint_id: null,

                backlog_order: 0
            },

            include: issueRelations
        });

        return formatIssue(issue);
    });
};


// UPDATE ISSUE
export const updateIssue = async (issueId, data) => {

    const issue = await prisma.issues.update({

        where: {
            id: BigInt(issueId)
        },

        data: {

            title: data.title,

            description: data.description,

            type: data.type,

            priority: data.priority,

            status: data.status,

            story_points: data.story_points,

            assignee_id: data.assignee_id === undefined
                ? undefined
                : data.assignee_id === null
                    ? null
                    : BigInt(data.assignee_id),

            sprint_id: data.sprint_id === undefined
                ? undefined
                : data.sprint_id === null
                    ? null
                    : BigInt(data.sprint_id),

            updated_at: new Date()
        },

        include: issueRelations
    });

    return formatIssue(issue);
};


// DELETE ISSUE
export const deleteIssue = async (issueId) => {

    return await prisma.issues.delete({

        where: {
            id: BigInt(issueId)
        }
    });
};


// VALIDATE ASSIGNEE
export const validateAssignee = async (projectId, assigneeId) => {

    const member = await prisma.project_members.findFirst({

        where: {

            project_id: BigInt(projectId),

            user_id: BigInt(assigneeId)
        }
    });

    return member !== null;
};


// VALIDATE SPRINT
export const validateSprint = async (projectId, sprintId) => {

    const sprint = await prisma.sprints.findFirst({

        where: {

            id: BigInt(sprintId),

            project_id: BigInt(projectId)
        }
    });

    return sprint !== null;
};
// Move issue to a sprint
export const moveIssueToSprintService = async (issueId, sprintId) => {
  const issue = await prisma.issues.findUnique({
    where: {
      id: BigInt(issueId),
    },
    select: {
      id: true,
      project_id: true,
    },
  });

  if (!issue) {
    return { error: "ISSUE_NOT_FOUND" };
  }

  // Check whether sprint belongs to the same project
  const sprint = await prisma.sprints.findFirst({
    where: {
      id: BigInt(sprintId),
      project_id: issue.project_id,
    },
  });

  if (!sprint) {
    return { error: "SPRINT_NOT_FOUND" };
  }

  const updatedIssue = await prisma.issues.update({
    where: {
      id: BigInt(issueId),
    },
    data: {
      sprint_id: BigInt(sprintId),
    },
    include: issueRelations,
  });

  return formatIssue(updatedIssue);
};


// Move issue back to backlog
export const moveIssueToBacklogService = async (issueId) => {
  const issue = await prisma.issues.findUnique({
    where: {
      id: BigInt(issueId),
    },
  });

  if (!issue) {
    return { error: "ISSUE_NOT_FOUND" };
  }

  const updatedIssue = await prisma.issues.update({
    where: {
      id: BigInt(issueId),
    },
    data: {
      sprint_id: null,
      backlog_order: 0,
    },
    include: issueRelations,
  });

  return formatIssue(updatedIssue);
};