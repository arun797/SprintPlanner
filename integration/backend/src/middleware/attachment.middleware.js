import prisma from "../config/prisma.js";
import { parseId } from "../utils/validateId.js";
import { validateProjectMember } from "../services/membership.service.js";
export const requireAttachmentAccess = async (req, res, next) => {
    try {
        const attachmentId = parseId(req.params.id);
        const userId = parseId(req.userId);
        if (attachmentId === null) {
            return res.status(400).json({
                error: "Invalid attachment ID"
            });
        }
        if (userId === null) {
            return res.status(401).json({
                error: "Unauthorized"
            });
        }
        const attachment = await prisma.attachments.findUnique({
            where: {
                id: attachmentId
            },
            select: {
                id: true,
                uploaded_by: true,
                issues: {
                    select: {
                        project_id: true
                    }
                }
            }
        });
        if (!attachment) {
            return res.status(404).json({
                error: "Attachment not found"
            });
        }
        const isMember = await validateProjectMember(
            attachment.issues.project_id,
            userId
        );
        if (!isMember) {
            return res.status(403).json({
                error: "Access denied"
            });
        }
        req.attachment = attachment;
        next();
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            error: "Failed to validate attachment access"
        });
    }
};
export const requireAttachmentOwner = (req, res, next) => {
    const userId = parseId(req.userId);
    if (req.attachment.uploaded_by !== userId) {
        return res.status(403).json({
            error: "You can only delete your own attachments"
        });
    }
    next();
};