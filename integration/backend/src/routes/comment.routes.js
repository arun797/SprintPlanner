import express from 'express'
import * as commentController from "../controllers/comment.controllers.js"
import authenticate from '../middleware/auth.middleware.js';
import { requireIssueAccess } from '../middleware/issue.middleware.js';
import { requireCommentOwner } from '../middleware/comment.middleware.js';
const router =express.Router()
router.get("/issues/:id/comments",authenticate,requireIssueAccess,commentController.getAllComments);
router.post("/issues/:id/comments",authenticate,requireIssueAccess,commentController.createComment);
router.patch("/comments/:id",authenticate,requireCommentOwner,commentController.updateComment);
router.delete("/comments/:id",authenticate,requireCommentOwner,commentController.deleteComment);
export default router;