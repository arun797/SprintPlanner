import request from "supertest";
import app from "../src/app.js";
import prisma from "../src/config/prisma.js";

describe("Comments API", () => {

    let token;
    let kiranToken;
    let issueId;
    let userId;

    const createdCommentIds = new Set();

    // Login both users before testing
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

        const issue = await prisma.issues.findFirst({
            where: { project_id: project.id }
        });

        issueId = issue.id.toString();
    });

    // Helper function to create temporary comments
    async function createTestComment() {

        const response = await request(app)
            .post(`/api/issues/${issueId}/comments`)
            .set("Authorization", `Bearer ${token}`)
            .send({
                body: "Automated testing comment"
            });

        if (response.body.id) {
            createdCommentIds.add(response.body.id);
        }

        expect(response.status).toBe(201);

        return response.body;
    }

    // Test 1: Create comment
    test("Should create a comment successfully", async () => {

        const comment = await createTestComment();

        expect(comment.body)
            .toBe("Automated testing comment");

        expect(comment.issue_id).toBe(issueId);
        expect(comment.author_id).toBe(userId);
        expect(comment.created_at).toBeDefined();
    });

    // Test 2: Get all comments
    test("Should return all comments for an issue", async () => {

        const comment = await createTestComment();

        const response = await request(app)
            .get(`/api/issues/${issueId}/comments`)
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(200);
        expect(Array.isArray(response.body)).toBe(true);

        expect(
            response.body.some(item => item.id === comment.id)
        ).toBe(true);
    });

    // Test 3: Update own comment
    test("Should update own comment successfully", async () => {

        const comment = await createTestComment();

        const response = await request(app)
            .patch(`/api/comments/${comment.id}`)
            .set("Authorization", `Bearer ${token}`)
            .send({
                body: "Updated automated testing comment"
            });

        expect(response.status).toBe(200);

        expect(response.body.body)
            .toBe("Updated automated testing comment");

        expect(response.body.author_id).toBe(userId);
    });

    // Test 4: Delete own comment
    test("Should delete own comment successfully", async () => {

        const comment = await createTestComment();

        const response = await request(app)
            .delete(`/api/comments/${comment.id}`)
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(200);

        expect(response.body.message)
            .toBe("Comment deleted successfully");

        const deletedComment =
            await prisma.comments.findUnique({
                where: {
                    id: BigInt(comment.id)
                }
            });

        expect(deletedComment).toBeNull();
    });

    // Test 5: Comment ownership validation
    test("Should prevent modifying another user's comment", async () => {

        const comment = await createTestComment();

        // Kiran tries to update Arun's comment
        const updateResponse = await request(app)
            .patch(`/api/comments/${comment.id}`)
            .set("Authorization", `Bearer ${kiranToken}`)
            .send({
                body: "Unauthorized update"
            });

        expect(updateResponse.status).toBe(403);

        expect(updateResponse.body.error)
            .toBe("You can only modify your own comments");

        // Kiran tries to delete Arun's comment
        const deleteResponse = await request(app)
            .delete(`/api/comments/${comment.id}`)
            .set("Authorization", `Bearer ${kiranToken}`);

        expect(deleteResponse.status).toBe(403);

        expect(deleteResponse.body.error)
            .toBe("You can only modify your own comments");

        // Verify the original comment remains unchanged
        const originalComment =
            await prisma.comments.findUnique({
                where: {
                    id: BigInt(comment.id)
                }
            });

        expect(originalComment.body)
            .toBe("Automated testing comment");
    });

    // Remove temporary comments and disconnect Prisma
    afterAll(async () => {

        try {

            if (createdCommentIds.size > 0) {

                await prisma.comments.deleteMany({
                    where: {
                        id: {
                            in: [...createdCommentIds].map(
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