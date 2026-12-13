
import * as commentService from "../services/comment.services.js";
import { parseId } from "../utils/validateId.js";

// GET ALL COMMENTS

export const getAllComments = async (req, res) => {
    try {

        const issueId = parseId(req.params.id);

        if (issueId === null) {
            return res.status(400).json({
                error: "Invalid issue ID"
            });
        }

        const comments = await commentService.getAllComments(issueId);

        if (comments === null) {
            return res.status(404).json({
                error: "Issue not found"
            });
        }

        return res.status(200).json(comments);

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            error: "Failed to fetch comments"
        });
    }
};


// CREATE COMMENT
export const createComment = async (req, res) => {
    try {

        const issueId = parseId(req.params.id);
        const userId = parseId(req.userId);
        const { body } = req.body || {};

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

        if (typeof body !== "string" || !body.trim()) {
            return res.status(400).json({
                error: "Comment body is required"
            });
        }

        const comment = await commentService.createComment(
            issueId,
            { body: body.trim() },
            userId
        );

        return res.status(201).json(comment);

    } catch (error) {

        console.error(error);

        if (error.code === "P2003") {
            return res.status(404).json({
                error: "Issue or author not found"
            });
        }

        return res.status(500).json({
            error: "Failed to create comment"
        });
    }
};



// UPDATE COMMENT

export const updateComment = async (req, res) => {
    try {

        const commentId = parseId(req.params.id);

        const { body } = req.body || {};

        // Validate comment ID
        if (commentId === null) {
            return res.status(400).json({
                error: "Invalid comment ID"
            });
        }

        // Validate comment body
        if (typeof body !== "string" || !body.trim()) {
            return res.status(400).json({
                error: "Comment body is required"
            });
        }

        const comment = await commentService.updateComment(
            commentId,
            body.trim()
        );

        return res.status(200).json(comment);

    } catch (error) {
        console.error(error);

        if (error.code === "P2025") {
            return res.status(404).json({
                error: "Comment not found"
            });
        }

        return res.status(500).json({
            error: "Failed to update comment"
        });
    }
};


// DELETE COMMENT

export const deleteComment = async (req, res) => {
    try {

        const commentId = parseId(req.params.id);

        if (commentId === null) {
            return res.status(400).json({
                error: "Invalid comment ID"
            });
        }

        await commentService.deleteComment(commentId);

        return res.status(200).json({
            message: "Comment deleted successfully"
        });

    } catch (error) {
        console.error(error);

        if (error.code === "P2025") {
            return res.status(404).json({
                error: "Comment not found"
            });
        }

        return res.status(500).json({
            error: "Failed to delete comment"
        });
    }
};
