
import * as service from "../services/settings.service.js";

// =====================================
// COMMON ERROR HANDLER
// =====================================

const handleError = (res, error) => {
    console.error("SETTINGS CONTROLLER ERROR:", error);

    if (error.code === "P2002") {
        return res.status(409).json({
            success: false,
            message: "Record already exists"
        });
    }

    if (error.code === "P2025") {
        return res.status(404).json({
            success: false,
            message: "Requested record not found"
        });
    }

    const message = error.message || "Something went wrong";

    const status =
        message.toLowerCase().includes("not found") ? 404 :
        message.toLowerCase().includes("already") ? 409 :
        message.toLowerCase().includes("incorrect") ? 400 :
        message.toLowerCase().includes("invalid") ? 400 :
        message.toLowerCase().includes("required") ? 400 :
        message.toLowerCase().includes("must") ? 400 :
        message.toLowerCase().includes("provided") ? 400 :
        message.toLowerCase().includes("cannot") ? 400 :
        message.toLowerCase().includes("different") ? 400 :
        500;

    return res.status(status).json({
        success: false,
        message: status === 500
            ? "Internal server error"
            : message
    });
};

// =====================================
// COMMON ASYNC HANDLER
// =====================================

const run = (handler) => async (req, res) => {
    try {
        const data = await handler(req);

        return res.status(200).json({
            success: true,
            data
        });
    } catch (error) {
        return handleError(res, error);
    }
};

// =====================================
// 1. PROFILE SETTINGS
// =====================================

export const getProfile = run((req) => {
    return service.getProfileService(req.userId);
});

export const updateProfile = run((req) => {
    const { name, avatar_color } = req.body;

    if (
        name !== undefined &&
        (
            typeof name !== "string" ||
            name.trim().length < 2 ||
            name.trim().length > 100
        )
    ) {
        throw new Error("Name must be between 2 and 100 characters");
    }

    if (
        avatar_color !== undefined &&
        avatar_color !== null &&
        (
            typeof avatar_color !== "string" ||
            !/^#[0-9A-Fa-f]{6}$/.test(avatar_color)
        )
    ) {
        throw new Error("Avatar color must be a valid hex color");
    }

    return service.updateProfileService(
        req.userId,
        { name, avatar_color }
    );
});

// =====================================
// 2. SECURITY / PASSWORD
// =====================================

export const changePassword = run((req) => {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
        throw new Error(
            "Current password and new password are required"
        );
    }

    if (
        typeof currentPassword !== "string" ||
        typeof newPassword !== "string"
    ) {
        throw new Error("Passwords must be strings");
    }

    if (
        newPassword.length < 8 ||
        Buffer.byteLength(newPassword, "utf8") > 72
    ) {
        throw new Error(
            "New password must be at least 8 characters and at most 72 bytes"
        );
    }

    return service.changePasswordService(
        req.userId,
        currentPassword,
        newPassword
    );
});

// =====================================
// 3. NOTIFICATION SETTINGS
// =====================================

export const getNotifications = run((req) => {
    return service.getNotificationsService(req.userId);
});

export const updateNotifications = run((req) => {
    const allowed = [
        "email_notifications",
        "in_app_notifications",
        "sprint_updates",
        "issue_updates",
        "comment_updates"
    ];

    for (const [key, value] of Object.entries(req.body)) {
        if (
            !allowed.includes(key) ||
            typeof value !== "boolean"
        ) {
            throw new Error(
                `Invalid notification preference: ${key}`
            );
        }
    }

    return service.updateNotificationsService(
        req.userId,
        req.body
    );
});

// =====================================
// 4. APPEARANCE SETTINGS
// =====================================

export const getAppearance = run((req) => {
    return service.getAppearanceService(req.userId);
});

export const updateAppearance = run((req) => {
    const { theme, compact_mode } = req.body;

    if (
        theme !== undefined &&
        !["LIGHT", "DARK", "SYSTEM"].includes(theme)
    ) {
        throw new Error("Theme must be LIGHT, DARK or SYSTEM");
    }

    if (
        compact_mode !== undefined &&
        typeof compact_mode !== "boolean"
    ) {
        throw new Error("compact_mode must be true or false");
    }

    return service.updateAppearanceService(
        req.userId,
        { theme, compact_mode }
    );
});

// =====================================
// 5. PROJECT DETAILS
// =====================================

export const getProjectSettings = run((req) => {
    return service.getProjectSettingsService(
        req.params.projectId
    );
});

export const updateProjectSettings = run((req) => {
    const { name, key, description } = req.body;

    if (
        name !== undefined &&
        (
            typeof name !== "string" ||
            name.trim().length < 2 ||
            name.trim().length > 150
        )
    ) {
        throw new Error(
            "Project name must be between 2 and 150 characters"
        );
    }

    if (
        key !== undefined &&
        (
            typeof key !== "string" ||
            !/^[A-Za-z0-9]{2,5}$/.test(key)
        )
    ) {
        throw new Error(
            "Project key must contain 2 to 5 letters or numbers"
        );
    }

    if (
        description !== undefined &&
        description !== null &&
        typeof description !== "string"
    ) {
        throw new Error("Description must be a string or null");
    }

    return service.updateProjectSettingsService(
        req.params.projectId,
        { name, key, description }
    );
});

// =====================================
// 6. PROJECT MEMBERS
// =====================================

export const getProjectMembers = run((req) => {
    return service.getProjectMembersService(
        req.params.projectId
    );
});

export const addProjectMember = run((req) => {
    const { email, role } = req.body;

    if (!email || typeof email !== "string") {
        throw new Error("Member email is required");
    }

    if (
        role !== undefined &&
        !["ADMIN", "MEMBER"].includes(role)
    ) {
        throw new Error("Project role must be ADMIN or MEMBER");
    }

    return service.addProjectMemberService(
        req.params.projectId,
        { email, role }
    );
});

export const updateProjectMember = run((req) => {
    const { role } = req.body;

    if (!["ADMIN", "MEMBER"].includes(role)) {
        throw new Error("Project role must be ADMIN or MEMBER");
    }

    return service.updateProjectMemberService(
        req.params.projectId,
        req.params.userId,
        role
    );
});

export const removeProjectMember = run((req) => {
    return service.removeProjectMemberService(
        req.params.projectId,
        req.params.userId
    );
});

// =====================================
// 7. PROJECT PERMISSIONS
// =====================================

export const getProjectPermissions = run((req) => {
    return service.getProjectPermissionsService(
        req.params.projectId
    );
});

export const updateProjectPermissions = run((req) => {
    const allowed = [
        "allow_member_issue_creation",
        "allow_member_issue_movement",
        "allow_member_comments"
    ];

    for (const [key, value] of Object.entries(req.body)) {
        if (
            !allowed.includes(key) ||
            typeof value !== "boolean"
        ) {
            throw new Error(`Invalid project permission: ${key}`);
        }
    }

    return service.updateProjectPermissionsService(
        req.params.projectId,
        req.body
    );
});

// =====================================
// 8. GLOBAL APPLICATION DETAILS
// =====================================

export const getApplicationSettings = run(() => {
    return service.getApplicationSettingsService();
});

export const updateApplicationSettings = run((req) => {
    return service.updateApplicationSettingsService(
        req.userId,
        req.body
    );
});

// =====================================
// 9. GLOBAL USER MANAGEMENT
// =====================================

export const getGlobalUsers = run(() => {
    return service.getGlobalUsersService();
});

export const updateGlobalUser = run((req) => {
    const { name, role } = req.body;

    if (
        name !== undefined &&
        (
            typeof name !== "string" ||
            name.trim().length < 2 ||
            name.trim().length > 100
        )
    ) {
        throw new Error("Name must be between 2 and 100 characters");
    }

    if (
        role !== undefined &&
        !["ADMIN", "USER"].includes(role)
    ) {
        throw new Error("Global role must be ADMIN or USER");
    }

    // Prevent a Global Admin from demoting their own account.
    if (
        req.params.userId === req.userId &&
        role === "USER"
    ) {
        throw new Error(
            "You cannot remove your own Global Admin role"
        );
    }

    return service.updateGlobalUserService(
        req.params.userId,
        { name, role }
    );
});

// =====================================
// 10. GLOBAL PERMISSIONS
// =====================================

export const getGlobalPermissions = run(() => {
    return service.getGlobalPermissionsService();
});

export const updateGlobalPermissions = run((req) => {
    const allowed = [
        "allow_user_signup",
        "allow_project_creation"
    ];

    for (const [key, value] of Object.entries(req.body)) {
        if (
            !allowed.includes(key) ||
            typeof value !== "boolean"
        ) {
            throw new Error(`Invalid global permission: ${key}`);
        }
    }

    return service.updateGlobalPermissionsService(
        req.userId,
        req.body
    );
});

// =====================================
// 11. SYSTEM CONFIGURATION
// =====================================

export const getSystemConfiguration = run(() => {
    return service.getSystemConfigurationService();
});

export const updateSystemConfiguration = run((req) => {
    const allowed = [
        "session_timeout_minutes",
        "max_attachment_size_mb"
    ];

    for (const [key, value] of Object.entries(req.body)) {
        if (
            !allowed.includes(key) ||
            !Number.isInteger(value) ||
            value <= 0
        ) {
            throw new Error(
                `Invalid system configuration: ${key}`
            );
        }
    }

    return service.updateSystemConfigurationService(
        req.userId,
        req.body
    );
});

// =====================================
// 12. MAINTENANCE MODE
// =====================================

export const updateMaintenanceMode = run((req) => {
    const { maintenance_mode } = req.body;

    if (typeof maintenance_mode !== "boolean") {
        throw new Error(
            "maintenance_mode must be true or false"
        );
    }

    return service.updateMaintenanceModeService(
        req.userId,
        maintenance_mode
    );
});
