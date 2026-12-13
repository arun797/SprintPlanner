import request from "supertest";
import app from "../src/app.js";

describe("Health API", () => {

    test("Should return 200 and API running message", async () => {

        const response = await request(app)
            .get("/api/health");

        expect(response.status).toBe(200);

        expect(response.body.success).toBe(true);

        expect(response.body.message)
            .toBe("SprintBoard ApI is running");

    });

});