
import prisma from "../config/prisma.js";
import { parseId } from "../utils/validateId.js";

export const requireIssueAccess = async (req, res, next) => {
    try {
        const issueId = parseId(req.params.id);
        const userId = parseId(req.userId);

        if (issueId === null) {
            return res.status(400).json({
                success: false,
                message: "Invalid issue ID"
            });
        }

        if (userId === null) {
            return res.status(401).json({
                success: false,
                message: "Authentication required"
            });
        }

        const issue = await prisma.issues.findUnique({
            where: {
                id: BigInt(issueId)
            },
            select: {
                project_id: true
            }
        });

        if (!issue) {
            return res.status(404).json({
                success: false,
                message: "Issue not found"
            });
        }

        const projectId = issue.project_id.toString();

        // Global ADMIN can access issues in every project.
        if (req.globalRole === "ADMIN") {
            req.projectId = projectId;
            req.projectRole = "ADMIN";
            req.userRole = "ADMIN";
            req.issueProjectId = projectId;
            return next();
        }

        const membership = await prisma.project_members.findUnique({
            where: {
                project_id_user_id: {
                    project_id: issue.project_id,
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

        req.projectId = projectId;
        req.projectRole = membership.role;
        req.userRole = membership.role;
        req.issueProjectId = projectId;

        next();

    } catch (error) {
        console.error("ISSUE ACCESS ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to validate issue access"
        });
    }
};
