
// ==========================================
// PROJECT ROLE AUTHORIZATION
// ==========================================

const authorize = (...allowedRoles) => {
    return (req, res, next) => {

        // Check authentication
        if (!req.userId) {
            return res.status(401).json({
                success: false,
                message: "Authentication required"
            });
        }

        // Check project role
        if (
            !req.projectRole ||
            !allowedRoles.includes(req.projectRole)
        ) {
            return res.status(403).json({
                success: false,
                message: "You do not have permission in this project"
            });
        }

        return next();
    };
};


// ==========================================
// GLOBAL ROLE AUTHORIZATION
// ==========================================

export const authorizeGlobal = (...allowedRoles) => {
    return (req, res, next) => {

        // Check authentication
        if (!req.userId) {
            return res.status(401).json({
                success: false,
                message: "Authentication required"
            });
        }

        // Check global role
        if (
            !req.globalRole ||
            !allowedRoles.includes(req.globalRole)
        ) {
            return res.status(403).json({
                success: false,
                message: "Global administrator permission required"
            });
        }

        return next();
    };
};


export default authorize;
