import prisma from "../config/prisma.js";
import { parseId } from "../utils/validateId.js";
import { validateProjectMember } from "../services/membership.service.js";

export const requireCommentOwner = async (req, res, next) => {
    try {

        const commentId = parseId(req.params.id);
        const userId = parseId(req.userId);

        // Validate comment ID
        if (commentId === null) {
            return res.status(400).json({
                error: "Invalid comment ID"
            });
        }

        // Validate authenticated user
        if (userId === null) {
            return res.status(401).json({
                error: "Unauthorized"
            });
        }

        // Find comment
        const comment = await prisma.comments.findUnique({
            where: {
                id: commentId
            }
        });

        if (!comment) {
            return res.status(404).json({
                error: "Comment not found"
            });
        }

        // Find related issue
        const issue = await prisma.issues.findUnique({
            where: {
                id: comment.issue_id
            }
        });

        if (!issue) {
            return res.status(404).json({
                error: "Issue not found"
            });
        }

        // Validate project membership
        const isMember = await validateProjectMember(
            issue.project_id,
            userId
        );

        if (!isMember) {
            return res.status(403).json({
                error: "You are not a member of this project"
            });
        }

        // Validate comment ownership
        if (comment.author_id !== userId) {
            return res.status(403).json({
                error: "You can only modify your own comments"
            });
        }

        next();

    } catch (error) {

        console.error(error);

        return res.status(500).json({
            error: "Failed to validate comment ownership"
        });
    }
};