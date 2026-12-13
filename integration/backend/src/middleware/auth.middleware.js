
import jwt from "jsonwebtoken";
import prisma from "../config/prisma.js";
import { parseId } from "../utils/validateId.js";

const authenticate = async (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            success: false,
            message: "Authentication token required"
        });
    }

    const token = authHeader.split(" ")[1];

    try {
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET,
            { algorithms: ["HS256"] }
        );

        const userId = parseId(decoded.sub);

        if (userId === null) {
            return res.status(401).json({
                success: false,
                message: "Invalid user ID"
            });
        }

        const user = await prisma.users.findUnique({
            where: {
                id: BigInt(userId)
            },
            select: {
                id: true,
                role: true
            }
        });

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User account not found"
            });
        }

        req.userId = user.id.toString();
        req.globalRole = user.role;

        next();

    } catch (error) {
        console.error("AUTHENTICATION ERROR:", error);

        return res.status(401).json({
            success: false,
            message: "Invalid or expired token"
        });
    }
};

export default authenticate;
