import request from "supertest";
import app from "../src/app.js";
import prisma from "../src/config/prisma.js";

describe("Issues API", () => {

    let token;
    let projectId;
    let existingIssueId;
    let restrictedProjectId;

    const createdIssueIds = new Set();

    // Login before executing tests
    beforeAll(async () => {

        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: "arun@gmail.com",
                password: "Sprint@123"
            });

        expect(response.status).toBe(200);

        token = response.body.data.token;

        const project = await prisma.projects.findUnique({
            where: { key: "SPR" }
        });

        projectId = project.id.toString();

        const issue = await prisma.issues.findFirst({
            where: { project_id: project.id }
        });

        existingIssueId = issue.id.toString();

        const restrictedProject =
            await prisma.projects.findUnique({
                where: { key: "SHUB" }
            });

        restrictedProjectId =
            restrictedProject.id.toString();
    });

    // Helper function to create temporary issues
    async function createTestIssue() {

        const response = await request(app)
            .post(`/api/projects/${projectId}/issues`)
            .set("Authorization", `Bearer ${token}`)
            .send({
                title: "Automated Testing Issue",
                description: "Created using Jest and Supertest",
                type: "TASK",
                priority: "HIGH",
                story_points: 5
            });

        if (response.body.id) {
            createdIssueIds.add(response.body.id);
        }

        expect(response.status).toBe(201);

        return response.body;
    }

    // Test 1: Get all issues
    test("Should return all project issues", async () => {

        const response = await request(app)
            .get(`/api/projects/${projectId}/issues`)
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(200);
        expect(Array.isArray(response.body)).toBe(true);
        expect(response.body.length).toBeGreaterThan(0);
    });

    // Test 2: Get single issue
    test("Should return issue details by ID", async () => {

        const response = await request(app)
            .get(`/api/issues/${existingIssueId}`)
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(200);
        expect(response.body.id).toBe(existingIssueId);
    });

    // Test 3: Create issue
    test("Should create an issue successfully", async () => {

        const issue = await createTestIssue();

        expect(issue.title).toBe("Automated Testing Issue");
        expect(issue.status).toBe("TODO");
        expect(issue.priority).toBe("HIGH");
        expect(issue.story_points).toBe(5);
        expect(issue.sprint_id).toBeNull();
        expect(issue.key).toMatch(/^SPR-\d+$/);
    });

    // Test 4: Update issue
    test("Should update an issue successfully", async () => {

        const issue = await createTestIssue();

        const response = await request(app)
            .patch(`/api/issues/${issue.id}`)
            .set("Authorization", `Bearer ${token}`)
            .send({
                title: "Updated Automated Testing Issue",
                status: "IN_PROGRESS",
                priority: "CRITICAL",
                story_points: 8
            });

        expect(response.status).toBe(200);

        expect(response.body.title)
            .toBe("Updated Automated Testing Issue");

        expect(response.body.status).toBe("IN_PROGRESS");
        expect(response.body.priority).toBe("CRITICAL");
        expect(response.body.story_points).toBe(8);
    });

    // Test 5: Delete issue
    test("Should delete an issue successfully", async () => {

        const issue = await createTestIssue();

        const response = await request(app)
            .delete(`/api/issues/${issue.id}`)
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(200);

        expect(response.body.message)
            .toBe("Issue deleted successfully");

        const deletedIssue = await request(app)
            .get(`/api/issues/${issue.id}`)
            .set("Authorization", `Bearer ${token}`);

        expect(deletedIssue.status).toBe(404);
    });

    // Test 6: Validate invalid issue data
    test("Should reject issue creation without title", async () => {

        const response = await request(app)
            .post(`/api/projects/${projectId}/issues`)
            .set("Authorization", `Bearer ${token}`)
            .send({
                type: "TASK",
                priority: "HIGH"
            });

        if (response.body.id) {
            createdIssueIds.add(response.body.id);
        }

        expect(response.status).toBe(400);
        expect(response.body.error).toBeDefined();
    });

    // Test 7: Project membership validation
    test("Should restrict non-project members", async () => {

        const response = await request(app)
            .get(`/api/projects/${restrictedProjectId}/issues`)
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(403);
        expect(response.body.error).toBeDefined();
    });

    // Remove temporary test records
    afterAll(async () => {

        try {
            if (createdIssueIds.size > 0) {

                await prisma.issues.deleteMany({
                    where: {
                        id: {
                            in: [...createdIssueIds].map(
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