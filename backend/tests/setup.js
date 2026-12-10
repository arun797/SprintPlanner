import dotenv from "dotenv";

const result = dotenv.config({
    path: ".env.test",
    override: true,
    quiet: true
});

if (result.error || !result.parsed?.DATABASE_URL) {
    throw new Error("Test environment configuration missing");
}

const databaseName = new URL(
    process.env.DATABASE_URL
).pathname;

if (databaseName !== "/sprintboard_test") {
    throw new Error("Testing stopped: Incorrect database selected");
}

process.env.NODE_ENV = "test";