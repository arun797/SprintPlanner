import * as attachmentService from "../services/attachment.service.js";
import { parseId } from "../utils/validateId.js";
export const getAllAttachments = async (req, res) => {
    try {
        const issueId = parseId(req.params.id);
        const attachments = await attachmentService.getAllAttachments(issueId);
        return res.status(200).json(attachments);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            error: "Failed to fetch attachments"
        });
    }
};
export const createAttachment = async (req, res) => {
    try {
        const issueId = parseId(req.params.id);
        const userId = parseId(req.userId);
        if (!req.file || req.file.size === 0) {
            return res.status(400).json({
                error: "Please select a non-empty file"
            });
        }
        if (req.file.originalname.length > 255) {
            return res.status(400).json({
                error: "File name is too long"
            });
        }
        const attachment = await attachmentService.createAttachment(
            issueId,
            userId,
            req.file
        );
        return res.status(201).json(attachment);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            error: "Failed to upload attachment"
        });
    }
};
export const downloadAttachment = async (req, res) => {
    try {
        const attachmentId = parseId(req.params.id);
        const attachment = await attachmentService.getAttachmentById(
            attachmentId
        );
        if (!attachment) {
            return res.status(404).json({
                error: "Attachment not found"
            });
        }
        res.attachment(attachment.file_name);
        res.setHeader("Content-Type", "application/octet-stream");
        res.setHeader("X-Content-Type-Options", "nosniff");
        res.setHeader("Cache-Control", "private, no-store");
        res.setHeader("Content-Length", attachment.file_size);
        return res.send(Buffer.from(attachment.file_data));
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            error: "Failed to download attachment"
        });
    }
};
export const deleteAttachment = async (req, res) => {
    try {
        const attachmentId = parseId(req.params.id);
        await attachmentService.deleteAttachment(attachmentId);
        return res.status(200).json({
            message: "Attachment deleted successfully"
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            error: "Failed to delete attachment"
        });
    }
};