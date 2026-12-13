import prisma from "../config/prisma.js";
const attachmentFields = {
    id: true,
    issue_id: true,
    uploaded_by: true,
    file_name: true,
    file_type: true,
    file_size: true,
    created_at: true,
    users: {
        select: {
            id: true,
            name: true,
            avatar_color: true
        }
    }
};
export const getAllAttachments = async (issueId) => {
    return await prisma.attachments.findMany({
        where: {
            issue_id: BigInt(issueId)
        },
        select: attachmentFields,
        orderBy: {
            created_at: "desc"
        }
    });
};
export const createAttachment = async (issueId, userId, file) => {
    return await prisma.attachments.create({
        data: {
            issue_id: BigInt(issueId),
            uploaded_by: BigInt(userId),
            file_name: file.originalname,
            file_type: file.mimetype,
            file_size: file.size,
            file_data: file.buffer
        },
        select: attachmentFields
    });
};
export const getAttachmentById = async (attachmentId) => {
    return await prisma.attachments.findUnique({
        where: {
            id: BigInt(attachmentId)
        }
    });
};
export const deleteAttachment = async (attachmentId) => {
    return await prisma.attachments.delete({
        where: {
            id: BigInt(attachmentId)
        },
        select: {
            id: true
        }
    });
};