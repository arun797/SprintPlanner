
import bcrypt from "bcrypt";
import prisma from "../config/prisma.js";

// ------------------------------------
// PROFILE
// ------------------------------------

export const getProfileService = async (userId) => {
    const user = await prisma.users.findUnique({
        where: { id: BigInt(userId) },
        select: {
            id: true,
            name: true,
            email: true,
            role: true,
            avatar_color: true,
            created_at: true
        }
    });

    if (!user) {
        throw new Error("User not found");
    }

    return {
        ...user,
        id: user.id.toString()
    };
};


export const updateProfileService = async (userId, data) => {
    const updateData = {};

    if (data.name !== undefined) {
        updateData.name = data.name.trim();
    }

    if (data.avatar_color !== undefined) {
        updateData.avatar_color = data.avatar_color;
    }

    if (Object.keys(updateData).length === 0) {
        throw new Error("No profile fields provided");
    }

    const user = await prisma.users.update({
        where: { id: BigInt(userId) },
        data: updateData,
        select: {
            id: true,
            name: true,
            email: true,
            role: true,
            avatar_color: true,
            created_at: true
        }
    });

    return {
        ...user,
        id: user.id.toString()
    };
};


// ------------------------------------
// CHANGE PASSWORD
// ------------------------------------

export const changePasswordService = async (
    userId,
    currentPassword,
    newPassword
) => {
    const user = await prisma.users.findUnique({
        where: { id: BigInt(userId) },
        select: {
            id: true,
            password_hash: true
        }
    });

    if (!user) {
        throw new Error("User not found");
    }

    const isValid = await bcrypt.compare(
        currentPassword,
        user.password_hash
    );

    if (!isValid) {
        throw new Error("Current password is incorrect");
    }

    const samePassword = await bcrypt.compare(
        newPassword,
        user.password_hash
    );

    if (samePassword) {
        throw new Error("New password must be different from current password");
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await prisma.users.update({
        where: { id: BigInt(userId) },
        data: {
            password_hash: hashedPassword
        }
    });

    return {
        message: "Password changed successfully"
    };
};


// ------------------------------------
// NOTIFICATION PREFERENCES
// ------------------------------------

export const getNotificationsService = async (userId) => {
    const preferences = await prisma.notification_preferences.upsert({
        where: {
            user_id: BigInt(userId)
        },
        create: {
            user_id: BigInt(userId)
        },
        update: {}
    });

    return {
        id: preferences.id.toString(),
        email_notifications: preferences.email_notifications,
        in_app_notifications: preferences.in_app_notifications,
        sprint_updates: preferences.sprint_updates,
        issue_updates: preferences.issue_updates,
        comment_updates: preferences.comment_updates
    };
};


export const updateNotificationsService = async (userId, data) => {
    const allowedFields = [
        "email_notifications",
        "in_app_notifications",
        "sprint_updates",
        "issue_updates",
        "comment_updates"
    ];

    const updateData = {};

    for (const field of allowedFields) {
        if (data[field] !== undefined) {
            updateData[field] = data[field];
        }
    }

    if (Object.keys(updateData).length === 0) {
        throw new Error("No notification preferences provided");
    }

    const preferences = await prisma.notification_preferences.upsert({
        where: {
            user_id: BigInt(userId)
        },
        create: {
            user_id: BigInt(userId),
            ...updateData
        },
        update: updateData
    });

    return {
        id: preferences.id.toString(),
        email_notifications: preferences.email_notifications,
        in_app_notifications: preferences.in_app_notifications,
        sprint_updates: preferences.sprint_updates,
        issue_updates: preferences.issue_updates,
        comment_updates: preferences.comment_updates
    };
};


// ------------------------------------
// PROJECT SETTINGS
// ------------------------------------

export const getProjectSettingsService = async (projectId) => {
    const project = await prisma.projects.findUnique({
        where: {
            id: BigInt(projectId)
        },
        select: {
            id: true,
            name: true,
            key: true,
            description: true,
            owner_id: true,
            created_at: true
        }
    });

    if (!project) {
        throw new Error("Project not found");
    }

    return {
        ...project,
        id: project.id.toString(),
        owner_id: project.owner_id.toString()
    };
};


export const updateProjectSettingsService = async (
    projectId,
    data
) => {
    const updateData = {};

    if (data.name !== undefined) {
        updateData.name = data.name.trim();
    }

    if (data.description !== undefined) {
        updateData.description = data.description;
    }

    if (data.key !== undefined) {
        updateData.key = data.key.trim().toUpperCase();
    }

    if (Object.keys(updateData).length === 0) {
        throw new Error("No project settings provided");
    }

    const project = await prisma.projects.update({
        where: {
            id: BigInt(projectId)
        },
        data: updateData,
        select: {
            id: true,
            name: true,
            key: true,
            description: true,
            owner_id: true,
            created_at: true
        }
    });

    return {
        ...project,
        id: project.id.toString(),
        owner_id: project.owner_id.toString()
    };
};


// ------------------------------------
// APPLICATION SETTINGS
// ------------------------------------

const DEFAULT_APP_SETTINGS = {
    app_name: "SprintBoard",
    maintenance_mode: false,
    allow_member_issue_creation: true
};


export const getApplicationSettingsService = async () => {
    const savedSettings = await prisma.application_settings.findMany();

    const settings = { ...DEFAULT_APP_SETTINGS };

    for (const item of savedSettings) {
        settings[item.setting_key] = item.setting_value;
    }

    return settings;
};


export const updateApplicationSettingsService = async (
    userId,
    data
) => {
    const allowedFields = [
        "app_name",
        "maintenance_mode",
        "allow_member_issue_creation"
    ];

    const entries = Object.entries(data);

    if (entries.length === 0) {
        throw new Error("No application settings provided");
    }

    for (const [key, value] of entries) {
        if (!allowedFields.includes(key)) {
            throw new Error(`Invalid application setting: ${key}`);
        }

        if (key === "app_name" &&
            (typeof value !== "string" || !value.trim() || value.length > 100)) {
            throw new Error("App name must be between 1 and 100 characters");
        }

        if (
            (key === "maintenance_mode" ||
             key === "allow_member_issue_creation") &&
            typeof value !== "boolean"
        ) {
            throw new Error(`${key} must be true or false`);
        }

        await prisma.application_settings.upsert({
            where: {
                setting_key: key
            },
            create: {
                setting_key: key,
                setting_value: value,
                updated_by: BigInt(userId)
            },
            update: {
                setting_value: value,
                updated_by: BigInt(userId)
            }
        });
    }

    return getApplicationSettingsService();
};
