import prisma from "../config/prisma.js";

export const getDashboardSummary = async (userId) => {

    const id = BigInt(userId);

    // Filter projects accessible to the logged-in user
    const projectFilter = {
        project_members: {
            some: {
                user_id: id
            }
        }
    };

    const [totalProjects, myIssues, members] =
        await Promise.all([

            // Total accessible projects
            prisma.projects.count({
                where: projectFilter
            }),

            // Issues assigned to the logged-in user
            prisma.issues.count({
                where: {
                    assignee_id: id,
                    projects: projectFilter
                }
            }),

            // Unique team members across accessible projects
            prisma.project_members.findMany({
                where: {
                    projects: projectFilter,
                    user_id: {
                        not: id
                    }
                },
                distinct: ["user_id"],
                select: {
                    user_id: true
                }
            })

        ]);

    return {
        totalProjects,
        myIssues,
        teamMembers: members.length
    };
};