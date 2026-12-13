
import prisma from "../src/config/prisma.js";
import bcrypt from "bcrypt";

async function main() {
    console.log("=================================");
    console.log("SprintBoard Database Seeding...");
    console.log("=================================");

    // 1. PASSWORD HASH
    const password = await bcrypt.hash("Sprint@123", 10);

    // 2. CREATE USERS WITH GLOBAL ROLES
    const userData = [
    {
        name: "Maha Lakshmi",
        email: "maha@gmail.com",
        avatar_color: "#2563eb",
        role: "ADMIN"
    },
    {
        name: "Priyanshi",
        email: "priya@gmail.com",
        avatar_color: "#9333ea",
        role: "USER"
    },
    {
        name: "Kiran Reddy",
        email: "kiran@gmail.com",
        avatar_color: "#16a34a",
        role: "USER"
    },
    {
        name: "Rupa Reddy",
        email: "rupa@gmail.com",
        avatar_color: "#ea580c",
        role: "ADMIN"
    },
    {
        name: "Arun Kumar",
        email: "arun@gmail.com",
        avatar_color: "#dc2626",
        role: "ADMIN"
    }
];

    const users = [];

    for (const data of userData) {
        const user = await prisma.users.upsert({
            where: {
                email: data.email
            },
            update: {
                role: data.role,
                avatar_color: data.avatar_color
            },
            create: {
                ...data,
                password_hash: password
            }
        });

        users.push(user);
    }

    console.log("1. Users created successfully");

    // 3. CREATE PROJECTS
    const project = await prisma.projects.upsert({
        where: {
            key: "SPR"
        },
        update: {},
        create: {
            name: "SprintBoard",
            key: "SPR",
            description: "Sprint planning application",
            owner_id: users[0].id
        }
    });

    const serviceHub = await prisma.projects.upsert({
        where: {
            key: "SHUB"
        },
        update: {},
        create: {
            name: "ServiceHub",
            key: "SHUB",
            description: "Service management application",
            owner_id: users[1].id
        }
    });

    console.log("2. Projects created successfully");

    // 4. CREATE PROJECT MEMBERS
    for (let i = 0; i < users.length; i++) {
        await prisma.project_members.upsert({
            where: {
                project_id_user_id: {
                    project_id: project.id,
                    user_id: users[i].id
                }
            },
            update: {
                role: [0, 3, 4].includes(i) ? "ADMIN" : "MEMBER"
            },
            create: {
                project_id: project.id,
                user_id: users[i].id,
                role: [0, 3, 4].includes(i) ? "ADMIN" : "MEMBER"
            }
        });
    }

    const serviceHubMembers = [
        {
            user_id: users[1].id,
            role: "ADMIN"
        },
        {
            user_id: users[0].id,
            role: "MEMBER"
        }
    ];

    for (const member of serviceHubMembers) {
        await prisma.project_members.upsert({
            where: {
                project_id_user_id: {
                    project_id: serviceHub.id,
                    user_id: member.user_id
                }
            },
            update: {
                role: member.role
            },
            create: {
                project_id: serviceHub.id,
                ...member
            }
        });
    }

    console.log("3. Project members created successfully");

    // 5. CREATE SPRINTS
    // Only one ACTIVE sprint per project.
    // Dates are aligned with December 2026.

    const sprintData = [
        {
            name: "Sprint 1",
            goal: "Complete project setup and authentication",
            start_date: new Date("2026-11-01"),
            end_date: new Date("2026-11-14"),
            state: "COMPLETED",
            completed_at: new Date("2026-11-14")
        },
        {
            name: "Sprint 2",
            goal: "Develop dashboard and issues module",
            start_date: new Date("2026-12-01"),
            end_date: new Date("2026-12-15"),
            state: "ACTIVE",
            completed_at: null
        },
        {
            name: "Sprint 3",
            goal: "Complete reports and testing",
            start_date: new Date("2026-12-16"),
            end_date: new Date("2026-12-30"),
            state: "PLANNED",
            completed_at: null
        }
    ];

    const sprints = [];

    for (const data of sprintData) {
        let sprint = await prisma.sprints.findFirst({
            where: {
                project_id: project.id,
                name: data.name
            }
        });

        if (!sprint) {
            sprint = await prisma.sprints.create({
                data: {
                    project_id: project.id,
                    ...data
                }
            });
        } else {
            sprint = await prisma.sprints.update({
                where: {
                    id: sprint.id
                },
                data
            });
        }

        sprints.push(sprint);
    }

    console.log("4. Sprints created successfully");

    // 6. CREATE ISSUES
    const issueData = [
        {
            number: 1,
            title: "Create Login Page",
            description: "Develop login page with authentication",
            type: "STORY",
            status: "DONE",
            priority: "HIGH",
            story_points: 5,
            sprint_id: sprints[0].id,
            assignee_id: users[2].id,
            reporter_id: users[0].id
        },
        {
            number: 2,
            title: "Setup Database",
            description: "Configure PostgreSQL database",
            type: "TASK",
            status: "DONE",
            priority: "HIGH",
            story_points: 3,
            sprint_id: sprints[0].id,
            assignee_id: users[2].id,
            reporter_id: users[0].id
        },
        {
            number: 3,
            title: "Create Dashboard",
            description: "Develop main dashboard UI",
            type: "STORY",
            status: "IN_PROGRESS",
            priority: "HIGH",
            story_points: 8,
            sprint_id: sprints[1].id,
            assignee_id: users[3].id,
            reporter_id: users[1].id
        },
        {
            number: 4,
            title: "Create Sprint API",
            description: "Implement sprint management APIs",
            type: "TASK",
            status: "TODO",
            priority: "MEDIUM",
            story_points: 5,
            sprint_id: sprints[1].id,
            assignee_id: users[2].id,
            reporter_id: users[1].id
        },
        {
            number: 5,
            title: "Fix Login Bug",
            description: "Fix login validation issue",
            type: "BUG",
            status: "TODO",
            priority: "HIGH",
            story_points: 2,
            sprint_id: sprints[1].id,
            assignee_id: users[4].id,
            reporter_id: users[1].id
        },
        {
            number: 6,
            title: "Create Reports",
            description: "Implement sprint reports",
            type: "STORY",
            status: "TODO",
            priority: "MEDIUM",
            story_points: 5,
            sprint_id: sprints[2].id,
            assignee_id: users[3].id,
            reporter_id: users[0].id
        },
        {
            number: 7,
            title: "Improve UI Design",
            description: "Improve backlog and board UI",
            type: "TASK",
            status: "TODO",
            priority: "LOW",
            story_points: 3,
            sprint_id: null,
            assignee_id: users[3].id,
            reporter_id: users[0].id
        },
        {
            number: 8,
            title: "Add Notifications",
            description: "Implement application notifications",
            type: "STORY",
            status: "TODO",
            priority: "MEDIUM",
            story_points: 5,
            sprint_id: null,
            assignee_id: users[2].id,
            reporter_id: users[1].id
        }
    ];

    const issues = [];

    for (const data of issueData) {
        const issue = await prisma.issues.upsert({
            where: {
                project_id_number: {
                    project_id: project.id,
                    number: data.number
                }
            },
            update: {},
            create: {
                project_id: project.id,
                ...data,
                backlog_order: data.number
            }
        });

        issues.push(issue);
    }

    // Update next_issue_number
    const maxIssue = await prisma.issues.aggregate({
        where: {
            project_id: project.id
        },
        _max: {
            number: true
        }
    });

    await prisma.projects.update({
        where: {
            id: project.id
        },
        data: {
            next_issue_number: (maxIssue._max.number ?? 0) + 1
        }
    });

    console.log("5. Issues created successfully");

    // 7. CREATE COMMENTS
    const commentData = [
        {
            issue_id: issues[0].id,
            author_id: users[0].id,
            body: "Login page completed successfully."
        },
        {
            issue_id: issues[1].id,
            author_id: users[2].id,
            body: "PostgreSQL database setup completed."
        },
        {
            issue_id: issues[2].id,
            author_id: users[3].id,
            body: "Dashboard development is in progress."
        },
        {
            issue_id: issues[3].id,
            author_id: users[2].id,
            body: "Started working on Sprint API."
        },
        {
            issue_id: issues[4].id,
            author_id: users[4].id,
            body: "Checking the login validation issue."
        }
    ];

    for (const data of commentData) {
        const existingComment = await prisma.comments.findFirst({
            where: data
        });

        if (!existingComment) {
            await prisma.comments.create({
                data
            });
        }
    }

    console.log("6. Comments created successfully");

    // 8. CREATE SPRINT REPORT
    await prisma.sprint_reports.upsert({
        where: {
            sprint_id: sprints[0].id
        },
        update: {
            total_issues: 2,
            completed_issues: 2,
            incomplete_issues: 0,
            planned_story_points: 8,
            completed_story_points: 8
        },
        create: {
            sprint_id: sprints[0].id,
            total_issues: 2,
            completed_issues: 2,
            incomplete_issues: 0,
            planned_story_points: 8,
            completed_story_points: 8
        }
    });

    console.log("7. Sprint report created successfully");

    console.log("=================================");
    console.log("DATABASE SEEDED SUCCESSFULLY!");
    console.log("=================================");

    console.log("Test Login Credentials:");
    console.log("Admin: maha@gmail.com");
    console.log("Password: Sprint@123");
    console.log("---------------------------------");
    console.log("Other users:");
    console.log("priya@gmail.com");
    console.log("kiran@gmail.com");
    console.log("rupa@gmail.com");
    console.log("arun@gmail.com");
    console.log("Password: Sprint@123");
}

main()
    .catch((error) => {
        console.error("Seeding failed:", error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
