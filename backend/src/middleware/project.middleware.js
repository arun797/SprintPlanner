import { validateProjectMember } from "../services/membership.service.js";
import { parseId } from "../utils/validateId.js";

export const requireProjectMember = async (req, res, next) => {
    try {
        const projectId = parseId(req.params.id);
        const userId = parseId(req.userId);

        console.log("Project middleware is running");
        console.log("Project ID:", projectId);
        console.log("User ID:", userId);

        if (projectId === null) {
            return res.status(400).json({
                error: "Invalid project ID"
            });
        }

        if (userId === null) {
            return res.status(401).json({
                error: "Unauthorized"
            });
        }

        const isMember = await validateProjectMember(
            projectId,
            userId
        );

        console.log("Membership status:", isMember);

        if (!isMember) {
            return res.status(403).json({
                error: "Access denied. You are not a project member"
            });
        }

        next();

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            error: "Failed to validate project membership"
        });
    }
};