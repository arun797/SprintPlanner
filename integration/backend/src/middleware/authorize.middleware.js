
const authorize = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.userId) {
            return res.status(401).json({
                success: false,
                message: "Authentication required"
            });
        }

        if (!req.projectRole || !allowedRoles.includes(req.projectRole)) {
            return res.status(403).json({
                success: false,
                message: "You do not have permission in this project"
            });
        }

        next();
    };
};


// Global application role authorization
export const authorizeGlobal = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.userId) {
            return res.status(401).json({
                success: false,
                message: "Authentication required"
            });
        }

        if (!allowedRoles.includes(req.globalRole)) {
            return res.status(403).json({
                success: false,
                message: "Global administrator permission required"
            });
        }

        next();
    };
};

export default authorize;
