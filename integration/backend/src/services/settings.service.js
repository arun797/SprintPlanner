
import bcrypt from "bcrypt";
import prisma from "../config/prisma.js";

// =====================================
// COMMON HELPERS
// =====================================

const toId = (id, label = "ID") => {
    if (!/^\d+$/.test(String(id))) {
        throw new Error(`Invalid ${label}`);
    }

    return BigInt(id);
};

const serializeUser = (user) => ({
    ...user,
    id: user.id.toString()
});

const serializeProject = (project) => ({
    ...project,
    id: project.id.toString(),
    owner_id: project.owner_id.toString()
});

const serializeMember = (member) => ({
    id: member.id.toString(),
    user_id: member.user_id.toString(),
    project_id: member.project_id.toString(),
    role: member.role,
    created_at: member.created_at,
    user: member.users
});

// =====================================
// DEFAULT APPLICATION SETTINGS
// =====================================

const DEFAULT_APP_SETTINGS = {
    app_name: "SprintBoard",
    app_description: "Agile Project Management System",
    support_email: "",
    maintenance_mode: false,
    allow_member_issue_creation: true,

    global_permissions: {
        allow_user_signup: true,
        allow_project_creation: true
    },

    system_configuration: {
        session_timeout_minutes: 60,
        max_attachment_size_mb: 10
    }
};

// =====================================
// APPLICATION SETTINGS HELPERS
// =====================================

const getStoredSettings = async () => {
    const rows = await prisma.application_settings.findMany();

    const settings = { ...DEFAULT_APP_SETTINGS };

    for (const row of rows) {
        settings[row.setting_key] = row.setting_value;
    }

    return settings;
};

const saveAppSettings = async (userId, data) => {
    const entries = Object.entries(data);

    await prisma.$transaction(
        entries.map(([key, value]) =>
            prisma.application_settings.upsert({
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
            })
        )
    );

    return getStoredSettings();
};

// =====================================
// 1. PROFILE SETTINGS
// =====================================

export const getProfileService = async (userId) => {
    const user = await prisma.users.findUnique({
        where: {
            id: toId(userId, "user ID")
        },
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

    return serializeUser(user);
};

export const updateProfileService = async (userId, data) => {
    const updateData = {};

    if (data.name !== undefined) {
        updateData.name = data.name.trim();
    }

    if (data.avatar_color !== undefined) {
        updateData.avatar_color = data.avatar_color;
    }

    if (!Object.keys(updateData).length) {
        throw new Error("No profile fields provided");
    }

    const user = await prisma.users.update({
        where: {
            id: toId(userId, "user ID")
        },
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

    return serializeUser(user);
};

// =====================================
// 2. SECURITY / PASSWORD SETTINGS
// =====================================

export const changePasswordService = async (
    userId,
    currentPassword,
    newPassword
) => {
    const user = await prisma.users.findUnique({
        where: {
            id: toId(userId, "user ID")
        },
        select: {
            id: true,
            password_hash: true
        }
    });

    if (!user) {
        throw new Error("User not found");
    }

    const valid = await bcrypt.compare(
        currentPassword,
        user.password_hash
    );

    if (!valid) {
        throw new Error("Current password is incorrect");
    }

    const same = await bcrypt.compare(
        newPassword,
        user.password_hash
    );

    if (same) {
        throw new Error(
            "New password must be different from current password"
        );
    }

    const password_hash = await bcrypt.hash(newPassword, 10);

    await prisma.users.update({
        where: {
            id: user.id
        },
        data: {
            password_hash
        }
    });

    return {
        message: "Password changed successfully"
    };
};

// =====================================
// 3. NOTIFICATION SETTINGS
// =====================================

const notificationFields = [
    "email_notifications",
    "in_app_notifications",
    "sprint_updates",
    "issue_updates",
    "comment_updates"
];

const serializeNotifications = (row) => ({
    id: row.id.toString(),
    email_notifications: row.email_notifications,
    in_app_notifications: row.in_app_notifications,
    sprint_updates: row.sprint_updates,
    issue_updates: row.issue_updates,
    comment_updates: row.comment_updates
});

export const getNotificationsService = async (userId) => {
    const id = toId(userId, "user ID");

    const row = await prisma.notification_preferences.upsert({
        where: {
            user_id: id
        },
        create: {
            user_id: id
        },
        update: {}
    });

    return serializeNotifications(row);
};

export const updateNotificationsService = async (userId, data) => {
    const updateData = {};

    for (const field of notificationFields) {
        if (data[field] !== undefined) {
            updateData[field] = data[field];
        }
    }

    if (!Object.keys(updateData).length) {
        throw new Error("No notification preferences provided");
    }

    const row = await prisma.notification_preferences.upsert({
        where: {
            user_id: toId(userId, "user ID")
        },
        create: {
            user_id: toId(userId, "user ID"),
            ...updateData
        },
        update: updateData
    });

    return serializeNotifications(row);
};

// =====================================
// 4. APPEARANCE SETTINGS
// =====================================

const serializeAppearance = (row) => ({
    id: row.id.toString(),
    theme: row.theme,
    compact_mode: row.compact_mode
});

export const getAppearanceService = async (userId) => {
    const id = toId(userId, "user ID");

    const row = await prisma.appearance_preferences.upsert({
        where: {
            user_id: id
        },
        create: {
            user_id: id
        },
        update: {}
    });

    return serializeAppearance(row);
};

export const updateAppearanceService = async (userId, data) => {
    const updateData = {};

    if (data.theme !== undefined) {
        if (!["LIGHT", "DARK", "SYSTEM"].includes(data.theme)) {
            throw new Error("Theme must be LIGHT, DARK or SYSTEM");
        }

        updateData.theme = data.theme;
    }

    if (data.compact_mode !== undefined) {
        if (typeof data.compact_mode !== "boolean") {
            throw new Error("compact_mode must be true or false");
        }

        updateData.compact_mode = data.compact_mode;
    }

    if (!Object.keys(updateData).length) {
        throw new Error("No appearance preferences provided");
    }

    const row = await prisma.appearance_preferences.upsert({
        where: {
            user_id: toId(userId, "user ID")
        },
        create: {
            user_id: toId(userId, "user ID"),
            ...updateData
        },
        update: updateData
    });

    return serializeAppearance(row);
};

// =====================================
// 5. PROJECT DETAILS SETTINGS
// =====================================

export const getProjectSettingsService = async (projectId) => {
    const project = await prisma.projects.findUnique({
        where: {
            id: toId(projectId, "project ID")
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

    return serializeProject(project);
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

    if (!Object.keys(updateData).length) {
        throw new Error("No project settings provided");
    }

    const project = await prisma.projects.update({
        where: {
            id: toId(projectId, "project ID")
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

    return serializeProject(project);
};

// =====================================
// 6. PROJECT MEMBERS SETTINGS
// =====================================

export const getProjectMembersService = async (projectId) => {
    const members = await prisma.project_members.findMany({
        where: {
            project_id: toId(projectId, "project ID")
        },
        orderBy: {
            created_at: "asc"
        },
        include: {
            users: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                    role: true,
                    avatar_color: true
                }
            }
        }
    });

    return members.map(serializeMember);
};

export const addProjectMemberService = async (projectId, data) => {
    const projectKey = toId(projectId, "project ID");

    if (!data.email || typeof data.email !== "string") {
        throw new Error("Member email is required");
    }

    const email = data.email.trim().toLowerCase();

    const role = data.role || "MEMBER";

    if (!["ADMIN", "MEMBER"].includes(role)) {
        throw new Error("Project role must be ADMIN or MEMBER");
    }

    const user = await prisma.users.findUnique({
        where: {
            email
        },
        select: {
            id: true,
            name: true,
            email: true,
            role: true,
            avatar_color: true
        }
    });

    if (!user) {
        throw new Error(
            "User not found. Ask the user to sign up first"
        );
    }

    const existing = await prisma.project_members.findUnique({
        where: {
            project_id_user_id: {
                project_id: projectKey,
                user_id: user.id
            }
        }
    });

    if (existing) {
        throw new Error("User is already a project member");
    }

    const member = await prisma.project_members.create({
        data: {
            project_id: projectKey,
            user_id: user.id,
            role
        },
        include: {
            users: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                    role: true,
                    avatar_color: true
                }
            }
        }
    });

    return serializeMember(member);
};

export const updateProjectMemberService = async (
    projectId,
    userId,
    role
) => {
    if (!["ADMIN", "MEMBER"].includes(role)) {
        throw new Error("Project role must be ADMIN or MEMBER");
    }

    const projectKey = toId(projectId, "project ID");
    const userKey = toId(userId, "user ID");

    const project = await prisma.projects.findUnique({
        where: {
            id: projectKey
        },
        select: {
            owner_id: true
        }
    });

    if (!project) {
        throw new Error("Project not found");
    }

    if (project.owner_id === userKey && role !== "ADMIN") {
        throw new Error("Project owner must remain an ADMIN");
    }

    const member = await prisma.project_members.update({
        where: {
            project_id_user_id: {
                project_id: projectKey,
                user_id: userKey
            }
        },
        data: {
            role
        },
        include: {
            users: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                    role: true,
                    avatar_color: true
                }
            }
        }
    });

    return serializeMember(member);
};

export const removeProjectMemberService = async (
    projectId,
    userId
) => {
    const projectKey = toId(projectId, "project ID");
    const userKey = toId(userId, "user ID");

    const project = await prisma.projects.findUnique({
        where: {
            id: projectKey
        },
        select: {
            owner_id: true
        }
    });

    if (!project) {
        throw new Error("Project not found");
    }

    if (project.owner_id === userKey) {
        throw new Error("Project owner cannot be removed");
    }

    await prisma.project_members.delete({
        where: {
            project_id_user_id: {
                project_id: projectKey,
                user_id: userKey
            }
        }
    });

    return {
        message: "Project member removed successfully"
    };
};

// =====================================
// 7. PROJECT PERMISSIONS
// =====================================

const defaultProjectPermissions = {
    allow_member_issue_creation: true,
    allow_member_issue_movement: true,
    allow_member_comments: true
};

export const getProjectPermissionsService = async (projectId) => {
    const id = toId(projectId, "project ID");

    const row = await prisma.project_permissions.upsert({
        where: {
            project_id: id
        },
        create: {
            project_id: id
        },
        update: {}
    });

    return {
        id: row.id.toString(),
        ...defaultProjectPermissions,
        allow_member_issue_creation:
            row.allow_member_issue_creation,
        allow_member_issue_movement:
            row.allow_member_issue_movement,
        allow_member_comments:
            row.allow_member_comments
    };
};

export const updateProjectPermissionsService = async (
    projectId,
    data
) => {
    const allowed = Object.keys(defaultProjectPermissions);

    const updateData = {};

    for (const key of allowed) {
        if (data[key] !== undefined) {
            if (typeof data[key] !== "boolean") {
                throw new Error(`${key} must be true or false`);
            }

            updateData[key] = data[key];
        }
    }

    if (!Object.keys(updateData).length) {
        throw new Error("No project permissions provided");
    }

    const row = await prisma.project_permissions.upsert({
        where: {
            project_id: toId(projectId, "project ID")
        },
        create: {
            project_id: toId(projectId, "project ID"),
            ...updateData
        },
        update: updateData
    });

    return {
        id: row.id.toString(),
        allow_member_issue_creation:
            row.allow_member_issue_creation,
        allow_member_issue_movement:
            row.allow_member_issue_movement,
        allow_member_comments:
            row.allow_member_comments
    };
};

// =====================================
// 8. GLOBAL APPLICATION DETAILS
// =====================================

export const getApplicationSettingsService = async () => {
    return getStoredSettings();
};

export const updateApplicationSettingsService = async (
    userId,
    data
) => {
    const allowed = [
        "app_name",
        "app_description",
        "support_email"
    ];

    const update = {};

    for (const [key, value] of Object.entries(data)) {
        if (!allowed.includes(key)) {
            throw new Error(`Invalid application detail: ${key}`);
        }

        if (typeof value !== "string" || value.length > 200) {
            throw new Error(`Invalid value for ${key}`);
        }

        update[key] = value.trim();
    }

    if (!Object.keys(update).length) {
        throw new Error("No application details provided");
    }

    return saveAppSettings(userId, update);
};

// =====================================
// 9. GLOBAL USER MANAGEMENT
// =====================================

export const getGlobalUsersService = async () => {
    const users = await prisma.users.findMany({
        select: {
            id: true,
            name: true,
            email: true,
            role: true,
            avatar_color: true,
            created_at: true
        },
        orderBy: {
            created_at: "desc"
        }
    });

    return users.map(serializeUser);
};

export const updateGlobalUserService = async (
    userId,
    data
) => {
    const update = {};

    if (data.name !== undefined) {
        if (
            typeof data.name !== "string" ||
            data.name.trim().length < 2
        ) {
            throw new Error("Name must contain at least 2 characters");
        }

        update.name = data.name.trim();
    }

    if (data.role !== undefined) {
        if (!["ADMIN", "USER"].includes(data.role)) {
            throw new Error("Global role must be ADMIN or USER");
        }

        update.role = data.role;
    }

    if (!Object.keys(update).length) {
        throw new Error("No user fields provided");
    }

    const user = await prisma.users.update({
        where: {
            id: toId(userId, "user ID")
        },
        data: update,
        select: {
            id: true,
            name: true,
            email: true,
            role: true,
            avatar_color: true,
            created_at: true
        }
    });

    return serializeUser(user);
};

// =====================================
// 10. GLOBAL PERMISSIONS
// =====================================

export const getGlobalPermissionsService = async () => {
    const settings = await getStoredSettings();

    return settings.global_permissions;
};

export const updateGlobalPermissionsService = async (
    userId,
    data
) => {
    const allowed = [
        "allow_user_signup",
        "allow_project_creation"
    ];

    for (const [key, value] of Object.entries(data)) {
        if (
            !allowed.includes(key) ||
            typeof value !== "boolean"
        ) {
            throw new Error(`Invalid global permission: ${key}`);
        }
    }

    if (!Object.keys(data).length) {
        throw new Error("No global permissions provided");
    }

    const current = await getGlobalPermissionsService();

    const updated = {
        ...current,
        ...data
    };

    const result = await saveAppSettings(userId, {
        global_permissions: updated
    });

    return result.global_permissions;
};

// =====================================
// 11. SYSTEM CONFIGURATION
// =====================================

export const getSystemConfigurationService = async () => {
    const settings = await getStoredSettings();

    return settings.system_configuration;
};

export const updateSystemConfigurationService = async (
    userId,
    data
) => {
    const allowed = [
        "session_timeout_minutes",
        "max_attachment_size_mb"
    ];

    for (const [key, value] of Object.entries(data)) {
        if (
            !allowed.includes(key) ||
            !Number.isInteger(value) ||
            value <= 0
        ) {
            throw new Error(`Invalid system configuration: ${key}`);
        }
    }

    if (!Object.keys(data).length) {
        throw new Error("No system configuration provided");
    }

    const current = await getSystemConfigurationService();

    const updated = {
        ...current,
        ...data
    };

    const result = await saveAppSettings(userId, {
        system_configuration: updated
    });

    return result.system_configuration;
};

// =====================================
// 12. MAINTENANCE MODE
// =====================================

export const updateMaintenanceModeService = async (
    userId,
    enabled
) => {
    if (typeof enabled !== "boolean") {
        throw new Error("Maintenance mode must be true or false");
    }

    const settings = await saveAppSettings(userId, {
        maintenance_mode: enabled
    });

    return {
        maintenance_mode: settings.maintenance_mode
    };
};
