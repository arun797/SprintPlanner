

// import prisma from "../src/config/prisma.js";
// import bcrypt from 'bcrypt'
// async function main() {
//     const password=await bcrypt.hash('Arun@123',10)
//     const user=await prisma.users.upsert({
//         where:{
//             email:"arun@gmail.com"
//         },
//         update:{},
//         create:{
//             name : "Arun",
//             email:"arun@gmail.com",
//             password_hash:password
//         }
//     })
//     console.log("User created or alreday exits")
//     console.log(user.id,user.name,user.email)  


// const project=await prisma.projects.upsert({
//     where:{
//         key:"SB"
//     },
//     update:{},
//     create:{
//         name:"SprintBoard",
//         key:"SB",
//         description:"Sprint planning application",
//         owner_id:user.id
//     }
// })
// console.log("project create or alreday exits")
// console.log(project.id,project.name,project.key)
// const project_members=await prisma.project_members.upsert({
//     where:{
//         project_id_user_id:{
//             project_id:project.id,
//             user_id:user.id
//         }
//     },
//     update:{},
//     create:{
//         project_id: project.id,
//         user_id: user.id,
//         role: "ADMIN"
//     }
// })
// console.log("project_memeber craete or exits alreday")
// console.log(project_members.id,project_members.project_id,project_members.user_id,project_members.role)
// let sprint=await prisma.sprints.findFirst({
//     where:{
//         project_id:project.id,
//         name:"Sprint 1"
//     }
// })
// if(!sprint){
//     sprint=await prisma.sprints.create({
//         data:{
//             project_id:project.id,
//             name:"Sprint 1",
//             goal:"Complete issue and balog module",
//             start_date:new Date("2023-12-3"),
//             end_date:new Date("2026-12-15"),
//             state:"PLANNED"
//         }
//     })
// }
// console.log("Sprint craeetd or exits")
// console.log(sprint.id,sprint.name,sprint.state)
// const issue = await prisma.$transaction(async (tx) => {
//     const existingIssue = await tx.issues.findFirst({
//         where: {
//             project_id: project.id,
//             title: "Implement Issues API"
//         }
//     });
//     if (existingIssue) {
//         return existingIssue;
//     }
//     const updatedProject = await tx.projects.update({
//         where: {
//             id: project.id
//         },
//         data: {
//             next_issue_number: {
//                 increment: 1
//             }
//         }
//     });
//     return await tx.issues.create({
//         data: {
//             project_id: project.id,
//             sprint_id: sprint.id,
//             number: updatedProject.next_issue_number - 1,
//             title: "Implement Issues API",
//             description: "Develop CRUD operations",
//             type: "TASK",
//             status: "TODO",
//             priority: "HIGH",
//             story_points: 5,
//             assignee_id: user.id,
//             reporter_id: user.id,
//             backlog_order: 1
//         }
//     });
// });
// console.log("Issue created or already exists");
// console.log(issue.id, issue.title, issue.status);
// console.log(`${project.key}-${issue.number}`);
// let comment = await prisma.comments.findFirst({
//     where: {
//         issue_id: issue.id,
//         author_id: user.id,
//         body: "Started working on Issues API"
//     }
// });
// if (!comment) {
//     comment = await prisma.comments.create({
//         data: {
//             issue_id: issue.id,
//             author_id: user.id,
//             body: "Started working on Issues API"
//         }
//     });
// }
// console.log("Comment created or already exists");
// console.log(comment.id, comment.body);
// }
// main()
//     .catch((error)=>{
//         console.error(error)
//         process.exitCode=1
//     })
//     .finally(async()=>{
//         await prisma.$disconnect()
//     })


import prisma from "../src/config/prisma.js";
import bcrypt from "bcrypt";

async function main() {

    const password = await bcrypt.hash("Sprint@123", 10);

    // 1. CREATE USERS

    const userData = [
        {
            name: "Maha Lakshmi",
            email: "maha@gmail.com",
            avatar_color: "#2563eb"
        },
        {
            name: "Priyanshi",
            email: "priya@gmail.com",
            avatar_color: "#9333ea"
        },
        {
            name: "Kiran Reddy",
            email: "kiran@gmail.com",
            avatar_color: "#16a34a"
        },
        {
            name: "Rupa Reddy",
            email: "rupa@gmail.com",
            avatar_color: "#ea580c"
        },
        {
            name: "Arun Kumar",
            email: "arun@gmail.com",
            avatar_color: "#dc2626"
        }
    ];

    const users = [];

    for (const data of userData) {
        const user = await prisma.users.upsert({
            where: { email: data.email },
            update: {},
            create: {
                ...data,
                password_hash: password
            }
        });

        users.push(user);
    }

    console.log("Users seeded successfully");

    // 2. CREATE PROJECTS

    const project = await prisma.projects.upsert({
        where: { key: "SPR" },
        update: {},
        create: {
            name: "SprintBoard",
            key: "SPR",
            description: "Sprint planning application",
            owner_id: users[0].id
        }
    });

    const serviceHub = await prisma.projects.upsert({
        where: { key: "SHUB" },
        update: {},
        create: {
            name: "ServiceHub",
            key: "SHUB",
            description: "Service management application",
            owner_id: users[1].id
        }
    });

    console.log("Projects seeded successfully");

    // 3. CREATE PROJECT MEMBERS

    for (let i = 0; i < users.length; i++) {
        await prisma.project_members.upsert({
            where: {
                project_id_user_id: {
                    project_id: project.id,
                    user_id: users[i].id
                }
            },
            update: {},
            create: {
                project_id: project.id,
                user_id: users[i].id,
                role: i === 0 ? "ADMIN" : "MEMBER"
            }
        });
    }

    const serviceHubMembers = [
        { user_id: users[1].id, role: "ADMIN" },
        { user_id: users[0].id, role: "MEMBER" }
    ];

    for (const member of serviceHubMembers) {
        await prisma.project_members.upsert({
            where: {
                project_id_user_id: {
                    project_id: serviceHub.id,
                    user_id: member.user_id
                }
            },
            update: {},
            create: {
                project_id: serviceHub.id,
                ...member
            }
        });
    }

    console.log("Project members seeded successfully");

    // 4. CREATE SPRINTS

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
            start_date: new Date("2026-11-15"),
            end_date: new Date("2026-11-29"),
            state: "ACTIVE"
        },
        {
            name: "Sprint 3",
            goal: "Complete reports and testing",
            start_date: new Date("2026-11-30"),
            end_date: new Date("2026-12-14"),
            state: "PLANNED"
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
        }

        sprints.push(sprint);
    }

    console.log("Sprints seeded successfully");

    // 5. CREATE ISSUES

    const issueData = [
        {
            number: 1,
            title: "Create Login Page",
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

    // Update next issue number

    await prisma.$transaction(async (tx) => {

        const result = await tx.issues.aggregate({
            where: {
                project_id: project.id
            },
            _max: {
                number: true
            }
        });

        const currentProject = await tx.projects.findUnique({
            where: {
                id: project.id
            }
        });

        await tx.projects.update({
            where: {
                id: project.id
            },
            data: {
                next_issue_number: Math.max(
                    currentProject.next_issue_number,
                    (result._max.number ?? 0) + 1
                )
            }
        });
    });

    console.log("Issues seeded successfully");

    // 6. CREATE COMMENTS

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

    console.log("Comments seeded successfully");

    // 7. CREATE SPRINT REPORT

    await prisma.sprint_reports.upsert({
        where: {
            sprint_id: sprints[0].id
        },
        update: {},
        create: {
            sprint_id: sprints[0].id,
            total_issues: 2,
            completed_issues: 2,
            incomplete_issues: 0,
            planned_story_points: 8,
            completed_story_points: 8
        }
    });

    console.log("Sprint report seeded successfully");

    console.log("=================================");
    console.log("Database seeded successfully!");
    console.log("=================================");
}

main()
    .catch((error) => {
        console.error("Seeding failed:", error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
