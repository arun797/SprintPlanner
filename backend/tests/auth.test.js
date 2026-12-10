import request from "supertest";
import app from "../src/app.js";
import prisma from "../src/config/prisma.js";
describe("Authentication API", () => {

    let token;

    beforeAll(async () => {

        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: "arun@gmail.com",
                password: "Sprint@123"
            });

        expect(response.status).toBe(200);

        token = response.body.data.token;

        expect(token).toBeTruthy();
    });

    test("Should allow access with a valid JWT token", async () => {

        const response = await request(app)
            .get("/api/auth/me")
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(200);
        expect(response.body.success).toBe(true);
        expect(response.body.data.email).toBe("arun@gmail.com");
    });

    test("Should reject requests without a JWT token", async () => {

        const response = await request(app)
            .get("/api/auth/me");

        expect(response.status).toBe(401);
        expect(response.body.success).toBe(false);
        expect(response.body.message)
            .toBe("Authentication token required");
    });

    test("Should reject requests with an invalid JWT token", async () => {

        const response = await request(app)
            .get("/api/auth/me")
            .set("Authorization", "Bearer invalid-token");

        expect(response.status).toBe(401);
        expect(response.body.success).toBe(false);
        expect(response.body.message)
            .toBe("Invalid or expired token");
    });

    afterAll(async () => {
        await prisma.$disconnect();
    });

});