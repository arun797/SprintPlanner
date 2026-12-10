
import prisma from "../config/prisma.js";
import { parseId } from "../utils/validateId.js";
import { validateProjectMember } from "../services/membership.service.js";

export const requireIssueAccess = async (req, res, next) => {

    try {

        const issueId = parseId(req.params.id);
        const userId = parseId(req.userId);
        if (issueId === null) {
            return res.status(400).json({
                error: "Invalid issue ID"
            });
        }
        if (userId === null) {
            return res.status(401).json({
                error: "Unauthorized"
            });
        }
        const issue = await prisma.issues.findUnique({
            where: {
                id: issueId
            },
            select: {
                project_id: true
            }
        });
        if (!issue) {
            return res.status(404).json({
                error: "Issue not found"
            });
        }
        const isMember = await validateProjectMember(
            issue.project_id,
            userId
        );
        if (!isMember) {
            return res.status(403).json({
                error: "Access denied"
            });
        }
        next();
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            error: "Failed to validate issue access"
        });
    }
};
