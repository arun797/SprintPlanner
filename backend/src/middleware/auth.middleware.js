import jwt from "jsonwebtoken";
import { parseId } from "../utils/validateId.js";

const authenticate = (req, res, next) => {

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

        req.userId = userId.toString();

        next();

    } catch (error) {

        return res.status(401).json({
            success: false,
            message: "Invalid or expired token"
        });
    }
};

export default authenticate;