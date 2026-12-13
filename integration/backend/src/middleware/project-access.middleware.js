
import prisma from "../config/prisma.js";

const projectAccess = async (req, res, next) => {
    try {
        const userId = req.userId;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Authentication required"
            });
        }

        let projectId;

        // Routes: /projects/:projectId/...
        if (req.params.projectId) {
            projectId = req.params.projectId;
        }

        // Routes: /sprints/:id/...
        else if (req.params.id) {
            const sprintId = req.params.id;

            if (!/^\d+$/.test(sprintId)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid sprint ID"
                });
            }

            const sprint = await prisma.sprints.findUnique({
                where: {
                    id: BigInt(sprintId)
                },
                select: {
                    project_id: true
                }
            });

            if (!sprint) {
                return res.status(404).json({
                    success: false,
                    message: "Sprint not found"
                });
            }

            projectId = sprint.project_id.toString();
        }

        if (!projectId || !/^\d+$/.test(projectId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid project ID"
            });
        }

        req.projectId = projectId;

        // Global ADMIN has application-wide project access.
        // This is virtual project-admin access; it does not
        // create a project_members database record.
        if (req.globalRole === "ADMIN") {
            req.projectRole = "ADMIN";
            req.userRole = "ADMIN"; // Backward compatibility
            return next();
        }

        // Normal users must be members of this project.
        const membership = await prisma.project_members.findUnique({
            where: {
                project_id_user_id: {
                    project_id: BigInt(projectId),
                    user_id: BigInt(userId)
                }
            },
            select: {
                role: true
            }
        });

        if (!membership) {
            return res.status(403).json({
                success: false,
                message: "You are not a member of this project"
            });
        }

        req.projectRole = membership.role;
        req.userRole = membership.role; // Backward compatibility

        next();

    } catch (error) {
        console.error("PROJECT ACCESS ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Project access verification failed"
        });
    }
};

export default projectAccess;
