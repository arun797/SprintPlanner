import request from "supertest";
import app from "../src/app.js";
import prisma from "../src/config/prisma.js";

describe("Backlog API", () => {

    let token;
    let projectId;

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
    });

    // Test 1: Get backlog issues
    test("Should return only backlog issues", async () => {

        const response = await request(app)
            .get(`/api/projects/${projectId}/issues`)
            .query({ sprintId: "null" })
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(200);
        expect(Array.isArray(response.body)).toBe(true);
        expect(response.body.length).toBeGreaterThan(0);

        response.body.forEach(issue => {
            expect(issue.sprint_id).toBeNull();
        });
    });

    // Test 2: Filter by priority
    test("Should filter issues by priority", async () => {

        const response = await request(app)
            .get(`/api/projects/${projectId}/issues`)
            .query({ priority: "HIGH" })
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(200);
        expect(response.body.length).toBeGreaterThan(0);

        response.body.forEach(issue => {
            expect(issue.priority).toBe("HIGH");
        });
    });

    // Test 3: Filter by type
    test("Should filter issues by type", async () => {

        const response = await request(app)
            .get(`/api/projects/${projectId}/issues`)
            .query({ type: "TASK" })
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(200);
        expect(response.body.length).toBeGreaterThan(0);

        response.body.forEach(issue => {
            expect(issue.type).toBe("TASK");
        });
    });

    // Test 4: Search by title and issue key
    test("Should search issues by title and key", async () => {

        const titleResponse = await request(app)
            .get(`/api/projects/${projectId}/issues`)
            .query({ q: "Login" })
            .set("Authorization", `Bearer ${token}`);

        expect(titleResponse.status).toBe(200);
        expect(titleResponse.body.length).toBeGreaterThan(0);

        titleResponse.body.forEach(issue => {
            expect(issue.title.toLowerCase())
                .toContain("login");
        });

        const keyResponse = await request(app)
            .get(`/api/projects/${projectId}/issues`)
            .query({ q: "SPR-1" })
            .set("Authorization", `Bearer ${token}`);

        expect(keyResponse.status).toBe(200);

        expect(
            keyResponse.body.some(issue => issue.key === "SPR-1")
        ).toBe(true);

        keyResponse.body.forEach(issue => {
            expect(
                issue.key.toLowerCase().includes("spr-1") ||
                issue.title.toLowerCase().includes("spr-1")
            ).toBe(true);
        });
    });

    // Disconnect database
    afterAll(async () => {
        await prisma.$disconnect();
    });

});