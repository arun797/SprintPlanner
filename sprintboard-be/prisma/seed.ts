
import prisma from "../src/config/prisma.js";
import bcrypt from "bcryptjs";

async function main() {
  console.log("Starting database seeding...");

  // 1. USERS TABLE
  const passwordHash = await bcrypt.hash("Sprint@123", 10);

  const userData = [
    { name: "Maha Laskhmi", email: "maha@gmail.com", avatar_color: "#3498DB" },
    { name: "Priyanshi", email: "priya@gmail.com", avatar_color: "#E74C3C" },
    { name: "Kiran Reddy", email: "kiran@gmail.com", avatar_color: "#2ECC71" },
    { name: "Rupa Reddy", email: "rupa@gmail.com", avatar_color: "#9B59B6" },
    { name: "Arun Kumar", email: "arun@gmail.com", avatar_color: "#F39C12" },
  ];

  const users = [];

  for (const user of userData) {
    const result = await prisma.users.upsert({
      where: { email: user.email },
      update: {},
      create: {
        ...user,
        password_hash: passwordHash,
      },
    });
    users.push(result);
  }

  console.log("1. Users inserted");

  // 2. PROJECTS TABLE
  const projectData = [
    {
      name: "SprintBoard",
      key: "SPR",
      description: "Agile Project Management System",
      owner_id: users[0].id,
    },
    {
      name: "ServiceHub",
      key: "SHUB",
      description: "IT Service Management System",
      owner_id: users[1].id,
    },
  ];

  const projects = [];

  for (const project of projectData) {
    const result = await prisma.projects.upsert({
      where: { key: project.key },
      update: {},
      create: project,
    });
    projects.push(result);
  }

  console.log("2. Projects inserted");

  // 3. PROJECT MEMBERS TABLE
  const memberData = [
    { project_id: projects[0].id, user_id: users[0].id, role: "ADMIN" },
  { project_id: projects[0].id, user_id: users[1].id, role: "MEMBER" },
  { project_id: projects[0].id, user_id: users[2].id, role: "MEMBER" },
  { project_id: projects[0].id, user_id: users[3].id, role: "MEMBER" },
  { project_id: projects[0].id, user_id: users[4].id, role: "MEMBER" },
  { project_id: projects[1].id, user_id: users[1].id, role: "ADMIN" },
  { project_id: projects[1].id, user_id: users[0].id, role: "MEMBER" },
    
  ];

  for (const member of memberData) {
    await prisma.project_members.upsert({
      where: {
        project_id_user_id: {
          project_id: member.project_id,
          user_id: member.user_id,
        },
      },
      update: {},
      create: member,
    });
  }

  console.log("3. Project members inserted");

  // 4. SPRINTS TABLE
  const sprintData = [
    {
      name: "Sprint 1",
      goal: "Project setup and authentication",
      start_date: new Date("2026-11-01"),
      end_date: new Date("2026-11-14"),
      state: "COMPLETED",
    },
    {
      name: "Sprint 2",
      goal: "Dashboard and issue management",
      start_date: new Date("2026-11-15"),
      end_date: new Date("2026-11-29"),
      state: "ACTIVE",
    },
    {
      name: "Sprint 3",
      goal: "Reports and testing",
      start_date: new Date("2026-11-30"),
      end_date: new Date("2026-12-14"),
      state: "PLANNED",
    },
  ];

  const sprints = [];

  for (const sprint of sprintData) {
    const existing = await prisma.sprints.findFirst({
      where: {
        project_id: projects[0].id,
        name: sprint.name,
      },
    });

    const result = existing
      ? await prisma.sprints.update({
          where: { id: existing.id },
          data: sprint,
        })
      : await prisma.sprints.create({
          data: {
            ...sprint,
            project_id: projects[0].id,
          },
        });

    sprints.push(result);
  }

  console.log("4. Sprints inserted");

  // 5. ISSUES TABLE
  const issueData = [
    {
      number: 1,
      title: "Create Login Page",
      description: "Develop user login interface",
      type: "STORY",
      status: "DONE",
      priority: "HIGH",
      story_points: 5,
      sprint_id: sprints[0].id,
      assignee_id: users[2].id,
      reporter_id: users[0].id,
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
      reporter_id: users[0].id,
    },
    {
      number: 3,
      title: "Create Dashboard",
      description: "Build project dashboard",
      type: "STORY",
      status: "IN_PROGRESS",
      priority: "HIGH",
      story_points: 8,
      sprint_id: sprints[1].id,
      assignee_id: users[3].id,
      reporter_id: users[1].id,
    },
    {
      number: 4,
      title: "Create Sprint API",
      description: "Develop Sprint CRUD APIs",
      type: "TASK",
      status: "TODO",
      priority: "MEDIUM",
      story_points: 5,
      sprint_id: sprints[1].id,
      assignee_id: users[2].id,
      reporter_id: users[1].id,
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
      reporter_id: users[1].id,
    },
    {
      number: 6,
      title: "Create Reports",
      description: "Develop sprint progress reports",
      type: "STORY",
      status: "TODO",
      priority: "MEDIUM",
      story_points: 5,
      sprint_id: sprints[2].id,
      assignee_id: users[3].id,
      reporter_id: users[0].id,
    },
    {
      number: 7,
      title: "Improve UI Design",
      description: "Improve application UI",
      type: "TASK",
      status: "TODO",
      priority: "LOW",
      story_points: 3,
      sprint_id: null,
      assignee_id: users[3].id,
      reporter_id: users[0].id,
    },
    {
      number: 8,
      title: "Add Notifications",
      description: "Implement notification functionality",
      type: "STORY",
      status: "TODO",
      priority: "MEDIUM",
      story_points: 5,
      sprint_id: null,
      assignee_id: users[2].id,
      reporter_id: users[1].id,
    },
  ];

  const issues = [];

  for (const issue of issueData) {
    const result = await prisma.issues.upsert({
      where: {
        project_id_number: {
          project_id: projects[0].id,
          number: issue.number,
        },
      },
      update: {},
      create: {
        ...issue,
        project_id: projects[0].id,
      },
    });

    issues.push(result);
  }

  console.log("5. Issues inserted");

  // 6. COMMENTS TABLE
  const commentData = [
    {
      issue_id: issues[0].id,
      author_id: users[2].id,
      body: "Login page completed successfully",
    },
    {
      issue_id: issues[1].id,
      author_id: users[0].id,
      body: "Database setup verified",
    },
    {
      issue_id: issues[2].id,
      author_id: users[3].id,
      body: "Dashboard UI development is in progress",
    },
    {
      issue_id: issues[3].id,
      author_id: users[1].id,
      body: "Sprint API development started",
    },
    {
      issue_id: issues[4].id,
      author_id: users[4].id,
      body: "Login bug identified and pending fix",
    },
  ];

  for (const comment of commentData) {
    const existing = await prisma.comments.findFirst({
      where: {
        issue_id: comment.issue_id,
        author_id: comment.author_id,
        body: comment.body,
      },
    });

    if (!existing) {
      await prisma.comments.create({
        data: comment,
      });
    }
  }

  console.log("6. Comments inserted");

  console.log("All six tables seeded successfully!");
}

main()
  .catch((error) => {
    console.error("Database seeding failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
