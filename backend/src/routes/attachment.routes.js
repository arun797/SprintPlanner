import express from "express";
import authenticate from "../middleware/auth.middleware.js";
import { requireIssueAccess } from "../middleware/issue.middleware.js";
import { uploadAttachment } from "../middleware/upload.middleware.js";
import {
    requireAttachmentAccess,
    requireAttachmentOwner
} from "../middleware/attachment.middleware.js";
import * as attachmentController from "../controllers/attachment.controller.js";
const router = express.Router();
router.get(
    "/issues/:id/attachments",
    authenticate,
    requireIssueAccess,
    attachmentController.getAllAttachments
);
router.post(
    "/issues/:id/attachments",
    authenticate,
    requireIssueAccess,
    uploadAttachment,
    attachmentController.createAttachment
);
router.get(
    "/attachments/:id/download",
    authenticate,
    requireAttachmentAccess,
    attachmentController.downloadAttachment
);
router.delete(
    "/attachments/:id",
    authenticate,
    requireAttachmentAccess,
    requireAttachmentOwner,
    attachmentController.deleteAttachment
);
export default router;