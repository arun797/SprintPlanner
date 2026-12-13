
import prisma from "../config/prisma.js";
import { parseId } from "../utils/validateId.js";

export const requireProjectMember = async (req, res, next) => {
    try {
        const projectId = parseId(req.params.id);
        const userId = parseId(req.userId);

        if (projectId === null) {
            return res.status(400).json({
                success: false,
                message: "Invalid project ID"
            });
        }

        if (userId === null) {
            return res.status(401).json({
                success: false,
                message: "Authentication required"
            });
        }

        // Global ADMIN has access to every project.
        if (req.globalRole === "ADMIN") {
            req.projectId = projectId.toString();
            req.projectRole = "ADMIN";
            req.userRole = "ADMIN";
            return next();
        }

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
                message: "Access denied. You are not a project member"
            });
        }

        req.projectId = projectId.toString();
        req.projectRole = membership.role;
        req.userRole = membership.role;

        next();

    } catch (error) {
        console.error("PROJECT MEMBERSHIP ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to validate project membership"
        });
    }
};
