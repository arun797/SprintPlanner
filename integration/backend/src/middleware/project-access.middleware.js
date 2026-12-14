
import prisma from "../config/prisma.js";

const projectAccess = async (req, res, next) => {
    try {

        // ======================================
        // 1. CHECK AUTHENTICATION
        // ======================================

        const userId = req.userId;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Authentication required"
            });
        }


        // ======================================
        // 2. GET PROJECT ID
        // ======================================

        let projectId;

        if (req.params.projectId) {

            projectId = req.params.projectId;

        } else if (req.params.id) {

            // When route contains sprint ID,
            // get its related project ID.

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


        // ======================================
        // 3. VALIDATE PROJECT ID
        // ======================================

        if (
            !projectId ||
            !/^\d+$/.test(String(projectId))
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid project ID"
            });
        }

        req.projectId = String(projectId);


        // ======================================
        // 4. CHECK PROJECT EXISTS
        // ======================================

        const project = await prisma.projects.findUnique({
            where: {
                id: BigInt(projectId)
            },
            select: {
                id: true,
                owner_id: true
            }
        });

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found"
            });
        }


        // ======================================
        // 5. GLOBAL ADMIN ACCESS
        // ======================================

        if (req.globalRole === "ADMIN") {

            req.projectRole = "ADMIN";
            req.userRole = "ADMIN";
            req.isGlobalAdmin = true;

            return next();
        }


        // ======================================
        // 6. CHECK PROJECT MEMBERSHIP
        // ======================================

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


        // ======================================
        // 7. ASSIGN PROJECT ROLE
        // ======================================

        req.projectRole = membership.role;
        req.userRole = membership.role;
        req.isGlobalAdmin = false;

        return next();

    } catch (error) {

        console.error("PROJECT ACCESS ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Project access verification failed"
        });

    }
};

export default projectAccess;
