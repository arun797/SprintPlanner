import "dotenv/config";
import app from "./app.js";
import prisma from "./config/prisma.js";


const PORT = process.env.PORT || 3000;
async function startServer() {
    try {
        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET is missing");
        }
        await prisma.$connect();
        console.log("PostgreSQL Connected Successfully");
        const server = app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
            console.log("======================================");
            console.log("SprintBoard Backend API");
            console.log("======================================");
            console.log(`Health: http://localhost:${PORT}/api/health`);
            console.log(`Issues: http://localhost:${PORT}/api/projects/1/issues`);
            console.log(`Issue Details: http://localhost:${PORT}/api/issues/1`);
            console.log(`Backlog: http://localhost:${PORT}/api/projects/1/issues?sprintId=null`);
            console.log(`Comments: http://localhost:${PORT}/api/issues/1/comments`);
            console.log(`Login: http://localhost:${PORT}/api/auth/login`);
            console.log("======================================");
        });

        server.on("error", (error) => {
            console.error("Server Error:", error.message);
            process.exit(1);
        });

    } catch (error) {
        console.error("Startup Failed:", error.message);
        process.exit(1);
    }
}

startServer();