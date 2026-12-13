import request from "supertest";
import app from "../src/app.js";
import prisma from "../src/config/prisma.js";
describe("Attachments API", () => {
    let token;
    let kiranToken;
    let issueId;
    let userId;
    const createdAttachmentIds = new Set();
    const fileBuffer = Buffer.from("%PDF-1.4\nTest attachment\n%%EOF");
    beforeAll(async () => {
        const arunResponse = await request(app)
            .post("/api/auth/login")
            .send({
                email: "arun@gmail.com",
                password: "Sprint@123"
            });
        expect(arunResponse.status).toBe(200);
        token = arunResponse.body.data.token;
        userId = arunResponse.body.data.user.id;
        const kiranResponse = await request(app)
            .post("/api/auth/login")
            .send({
                email: "kiran@gmail.com",
                password: "Sprint@123"
            });
        expect(kiranResponse.status).toBe(200);
        kiranToken = kiranResponse.body.data.token;
        const project = await prisma.projects.findUnique({
            where: { key: "SPR" }
        });
        expect(project).not.toBeNull();
        const issue = await prisma.issues.findFirst({
            where: { project_id: project.id }
        });
        expect(issue).not.toBeNull();
        issueId = issue.id.toString();
    });
    // Helper function to upload temporary attachments
    async function createTestAttachment() {
        const response = await request(app)
            .post(`/api/issues/${issueId}/attachments`)
            .set("Authorization", `Bearer ${token}`)
            .attach("file", fileBuffer, {
                filename: "test-document.pdf",
                contentType: "application/pdf"
            });
        if (response.body.id) {
            createdAttachmentIds.add(response.body.id);
        }
        expect(response.status).toBe(201);
        return response.body;
    }
    // Test 1: Upload attachment
    test("Should upload an attachment successfully", async () => {
        const attachment = await createTestAttachment();
        expect(attachment.file_name).toBe("test-document.pdf");
        expect(attachment.file_type).toBe("application/pdf");
        expect(attachment.issue_id).toBe(issueId);
        expect(attachment.uploaded_by).toBe(userId);
        expect(attachment.file_size).toBe(fileBuffer.length);
    });
    // Test 2: Get all attachments
    test("Should return all attachments for an issue", async () => {
        const attachment = await createTestAttachment();
        const response = await request(app)
            .get(`/api/issues/${issueId}/attachments`)
            .set("Authorization", `Bearer ${token}`);
        expect(response.status).toBe(200);
        expect(Array.isArray(response.body)).toBe(true);
        expect(
            response.body.some(item => item.id === attachment.id)
        ).toBe(true);
    });
    // Test 3: Download attachment
    test("Should download an attachment successfully", async () => {
        const attachment = await createTestAttachment();
        const response = await request(app)
            .get(`/api/attachments/${attachment.id}/download`)
            .set("Authorization", `Bearer ${token}`);
        expect(response.status).toBe(200);
        expect(response.headers["content-disposition"])
            .toContain("test-document.pdf");
        expect(Buffer.isBuffer(response.body)).toBe(true);
        expect(response.body.equals(fileBuffer)).toBe(true);
    });
    // Test 4: Delete own attachment
    test("Should delete own attachment successfully", async () => {
        const attachment = await createTestAttachment();
        const response = await request(app)
            .delete(`/api/attachments/${attachment.id}`)
            .set("Authorization", `Bearer ${token}`);
        expect(response.status).toBe(200);
        const deletedAttachment = await prisma.attachments.findUnique({
            where: { id: BigInt(attachment.id) }
        });
        expect(deletedAttachment).toBeNull();
    });
    // Test 5: Attachment ownership validation
    test("Should prevent deleting another user's attachment", async () => {
        const attachment = await createTestAttachment();
        const response = await request(app)
            .delete(`/api/attachments/${attachment.id}`)
            .set("Authorization", `Bearer ${kiranToken}`);
        expect(response.status).toBe(403);
        const originalAttachment = await prisma.attachments.findUnique({
            where: { id: BigInt(attachment.id) }
        });
        expect(originalAttachment).not.toBeNull();
    });
    // Test 6: Allow other project members to download
    test("Should allow project members to download attachments", async () => {
        const attachment = await createTestAttachment();
        const response = await request(app)
            .get(`/api/attachments/${attachment.id}/download`)
            .set("Authorization", `Bearer ${kiranToken}`);
        expect(response.status).toBe(200);
        expect(Buffer.isBuffer(response.body)).toBe(true);
        expect(response.body.equals(fileBuffer)).toBe(true);
    });
    // Test 7: Restrict non-project members
    test("Should restrict non-project members", async () => {
        const outsiderEmail = `outsider-${Date.now()}@example.com`;
        try {
            const signupResponse = await request(app)
                .post("/api/auth/signup")
                .send({
                    name: "Attachment Test Outsider",
                    email: outsiderEmail,
                    password: "Sprint@123"
                });
            expect(signupResponse.status).toBe(201);
            const loginResponse = await request(app)
                .post("/api/auth/login")
                .send({
                    email: outsiderEmail,
                    password: "Sprint@123"
                });
            expect(loginResponse.status).toBe(200);
            const outsiderToken = loginResponse.body.data.token;
            const attachment = await createTestAttachment();
            const listResponse = await request(app)
                .get(`/api/issues/${issueId}/attachments`)
                .set("Authorization", `Bearer ${outsiderToken}`);
            expect(listResponse.status).toBe(403);
            const downloadResponse = await request(app)
                .get(`/api/attachments/${attachment.id}/download`)
                .set("Authorization", `Bearer ${outsiderToken}`);
            expect(downloadResponse.status).toBe(403);
            const deleteResponse = await request(app)
                .delete(`/api/attachments/${attachment.id}`)
                .set("Authorization", `Bearer ${outsiderToken}`);
            expect(deleteResponse.status).toBe(403);
            const uploadResponse = await request(app)
                .post(`/api/issues/${issueId}/attachments`)
                .set("Authorization", `Bearer ${outsiderToken}`)
                .attach("file", fileBuffer, {
                    filename: "unauthorized.pdf",
                    contentType: "application/pdf"
                });
            if (uploadResponse.body.id) {
                createdAttachmentIds.add(uploadResponse.body.id);
            }
            expect(uploadResponse.status).toBe(403);
        } finally {
            await prisma.users.deleteMany({
                where: { email: outsiderEmail }
            });
        }
    });
    // Test 8: Reject unsupported file types
    test("Should reject unsupported file types", async () => {
        const response = await request(app)
            .post(`/api/issues/${issueId}/attachments`)
            .set("Authorization", `Bearer ${token}`)
            .attach("file", Buffer.from("Test text file"), {
                filename: "test.txt",
                contentType: "text/plain"
            });
        if (response.body.id) {
            createdAttachmentIds.add(response.body.id);
        }
        expect(response.status).toBe(400);
    });
    // Test 9: Reject unauthenticated requests
    test("Should reject requests without authentication", async () => {
        const response = await request(app)
            .get(`/api/issues/${issueId}/attachments`);
        expect(response.status).toBe(401);
    });
    // Remove temporary attachments and disconnect Prisma
    afterAll(async () => {
        try {
            if (createdAttachmentIds.size > 0) {
                await prisma.attachments.deleteMany({
                    where: {
                        id: {
                            in: [...createdAttachmentIds].map(
                                id => BigInt(id)
                            )
                        }
                    }
                });
            }
        } finally {
            await prisma.$disconnect();
        }
    });
});