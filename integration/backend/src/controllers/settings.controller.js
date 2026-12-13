
import {
    getProfileService,
    updateProfileService,
    changePasswordService,
    getNotificationsService,
    updateNotificationsService,
    getProjectSettingsService,
    updateProjectSettingsService,
    getApplicationSettingsService,
    updateApplicationSettingsService
} from "../services/settings.service.js";

const handleError = (res, error) => {
    const message = error.message || "Something went wrong";

    const status = message.includes("not found")
        ? 404
        : message.includes("already exists")
        ? 409
        : 400;

    return res.status(status).json({
        success: false,
        message
    });
};


// ------------------------------------
// PROFILE
// ------------------------------------

export const getProfile = async (req, res) => {
    try {
        const data = await getProfileService(req.userId);

        return res.status(200).json({
            success: true,
            data
        });
    } catch (error) {
        return handleError(res, error);
    }
};


export const updateProfile = async (req, res) => {
    try {
        const { name, avatar_color } = req.body;

        if (name !== undefined &&
            (typeof name !== "string" ||
             name.trim().length < 2 ||
             name.trim().length > 100)) {
            return res.status(400).json({
                success: false,
                message: "Name must be between 2 and 100 characters"
            });
        }

        if (avatar_color !== undefined &&
            avatar_color !== null &&
            (typeof avatar_color !== "string" ||
             !/^#[0-9A-Fa-f]{6}$/.test(avatar_color))) {
            return res.status(400).json({
                success: false,
                message: "Avatar color must be a valid hex color"
            });
        }

        const data = await updateProfileService(req.userId, {
            name,
            avatar_color
        });

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            data
        });
    } catch (error) {
        return handleError(res, error);
    }
};


// ------------------------------------
// PASSWORD
// ------------------------------------

export const changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                success: false,
                message: "Current password and new password are required"
            });
        }

        if (typeof newPassword !== "string" ||
            newPassword.length < 8 ||
            Buffer.byteLength(newPassword, "utf8") > 72) {
            return res.status(400).json({
                success: false,
                message: "New password must be at least 8 characters and at most 72 bytes"
            });
        }

        const data = await changePasswordService(
            req.userId,
            currentPassword,
            newPassword
        );

        return res.status(200).json({
            success: true,
            ...data
        });
    } catch (error) {
        return handleError(res, error);
    }
};


// ------------------------------------
// NOTIFICATIONS
// ------------------------------------

export const getNotifications = async (req, res) => {
    try {
        const data = await getNotificationsService(req.userId);

        return res.status(200).json({
            success: true,
            data
        });
    } catch (error) {
        return handleError(res, error);
    }
};


export const updateNotifications = async (req, res) => {
    try {
        const allowedFields = [
            "email_notifications",
            "in_app_notifications",
            "sprint_updates",
            "issue_updates",
            "comment_updates"
        ];

        for (const [key, value] of Object.entries(req.body)) {
            if (!allowedFields.includes(key) ||
                typeof value !== "boolean") {
                return res.status(400).json({
                    success: false,
                    message: `Invalid notification preference: ${key}`
                });
            }
        }

        const data = await updateNotificationsService(
            req.userId,
            req.body
        );

        return res.status(200).json({
            success: true,
            message: "Notification preferences updated",
            data
        });
    } catch (error) {
        return handleError(res, error);
    }
};


// ------------------------------------
// PROJECT SETTINGS
// ------------------------------------

export const getProjectSettings = async (req, res) => {
    try {
        const data = await getProjectSettingsService(
            req.params.projectId
        );

        return res.status(200).json({
            success: true,
            data
        });
    } catch (error) {
        return handleError(res, error);
    }
};


export const updateProjectSettings = async (req, res) => {
    try {
        const { name, key, description } = req.body;

        if (name !== undefined &&
            (typeof name !== "string" ||
             name.trim().length < 2 ||
             name.trim().length > 150)) {
            return res.status(400).json({
                success: false,
                message: "Project name must be between 2 and 150 characters"
            });
        }

        if (key !== undefined &&
            (typeof key !== "string" ||
             !/^[A-Za-z0-9]{2,5}$/.test(key))) {
            return res.status(400).json({
                success: false,
                message: "Project key must contain 2 to 5 letters or numbers"
            });
        }

        if (description !== undefined &&
            description !== null &&
            typeof description !== "string") {
            return res.status(400).json({
                success: false,
                message: "Description must be a string or null"
            });
        }

        const data = await updateProjectSettingsService(
            req.params.projectId,
            { name, key, description }
        );

        return res.status(200).json({
            success: true,
            message: "Project settings updated successfully",
            data
        });
    } catch (error) {
        if (error.code === "P2002") {
            return res.status(409).json({
                success: false,
                message: "Project key already exists"
            });
        }

        return handleError(res, error);
    }
};


// ------------------------------------
// APPLICATION SETTINGS
// ------------------------------------

export const getApplicationSettings = async (req, res) => {
    try {
        const data = await getApplicationSettingsService();

        return res.status(200).json({
            success: true,
            data
        });
    } catch (error) {
        return handleError(res, error);
    }
};


export const updateApplicationSettings = async (req, res) => {
    try {
        const data = await updateApplicationSettingsService(
            req.userId,
            req.body
        );

        return res.status(200).json({
            success: true,
            message: "Application settings updated successfully",
            data
        });
    } catch (error) {
        return handleError(res, error);
    }
};
