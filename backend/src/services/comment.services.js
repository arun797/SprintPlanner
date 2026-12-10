
import prisma from "../config/prisma.js";

// GET ALL COMMENTS
export const getAllComments = async (issueId) => {
    const issue = await prisma.issues.findUnique({
        where: {
            id: BigInt(issueId)
        }
    });
    if (!issue) {
        return null;
    }
    const comments = await prisma.comments.findMany({
        where: {
            issue_id: BigInt(issueId)
        },
        include: {
            users: {
                select: {
                    id: true,
                    name: true,
                    avatar_color: true
                }
            }
        },
        orderBy: {
            created_at: "asc"
        }
    });
    return comments;
};
// CREATE COMMENT
export const createComment = async (issueId, data, userId) => {
    return await prisma.comments.create({
        data: {
            issue_id: BigInt(issueId),
            author_id: BigInt(userId),
            body: data.body
        }
    });
};
// UPDATE COMMENT
export const updateComment = async (commentId, body) => {
    const comment = await prisma.comments.update({
        where: {
            id: BigInt(commentId)
        },
        data: {
            body: body,
            updated_at: new Date()
        }
    });
    return comment;
};
// DELETE COMMENT
export const deleteComment = async (commentId) => {
    const comment = await prisma.comments.delete({
        where: {
            id: BigInt(commentId)
        }
    });
    return comment;
};
