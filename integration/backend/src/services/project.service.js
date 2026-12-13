
import prisma from "../config/prisma.js";

// Convert BigInt IDs into strings for JSON
const formatProject = (project) => ({
  ...project,
  id: project.id.toString(),
  owner_id: project.owner_id.toString(),
  _count: project._count || undefined
});

// CREATE PROJECT
export const createProjectService = async (
  name,
  key,
  description,
  userId
) => {
  return await prisma.$transaction(async (tx) => {

    const project = await tx.projects.create({
      data: {
        name,
        key,
        description: description || null,
        owner_id: BigInt(userId)
      }
    });

    // Add project creator as ADMIN
    await tx.project_members.create({
      data: {
        project_id: project.id,
        user_id: BigInt(userId),
        role: "ADMIN"
      }
    });

    return formatProject(project);
  });
};

// GET ALL PROJECTS - SEARCH + PAGINATION
export const getProjectsService = async (
  userId,
  { search, page, limit }
) => {

  const where = {
    project_members: {
      some: {
        user_id: BigInt(userId)
      }
    }
  };

  if (search) {
    where.OR = [
      { name: { contains: search, mode: "insensitive" } },
      { key: { contains: search, mode: "insensitive" } }
    ];
  }

  const skip = (page - 1) * limit;

  const [projects, total] = await prisma.$transaction([
    prisma.projects.findMany({
      where,
      skip,
      take: limit,
      orderBy: {
        created_at: "desc"
      },
      include: {
        _count: {
          select: {
            project_members: true,
            issues: true
          }
        }
      }
    }),

    prisma.projects.count({ where })
  ]);

  return {
    projects: projects.map(formatProject),
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    }
  };
};

// GET PROJECT BY ID
export const getProjectByIdService = async (id, userId) => {

  const project = await prisma.projects.findFirst({
    where: {
      id: BigInt(id),
      project_members: {
        some: {
          user_id: BigInt(userId)
        }
      }
    },
    include: {
      _count: {
        select: {
          project_members: true,
          issues: true,
          sprints: true
        }
      }
    }
  });

  if (!project) {
    throw new Error("Project not found or membership required");
  }

  return formatProject(project);
};

// UPDATE PROJECT
export const updateProjectService = async (id, userId, data) => {

  const membership = await prisma.project_members.findFirst({
    where: {
      project_id: BigInt(id),
      user_id: BigInt(userId)
    }
  });

  if (!membership) {
    throw new Error("Project membership required");
  }

  if (membership.role !== "ADMIN") {
    throw new Error("Admin permission required");
  }

  const updateData = {};

  if (data.name !== undefined) {
    updateData.name = data.name.trim();
  }

  if (data.key !== undefined) {
    updateData.key = data.key.trim().toUpperCase();
  }

  if (data.description !== undefined) {
    updateData.description = data.description;
  }

  const project = await prisma.projects.update({
    where: {
      id: BigInt(id)
    },
    data: updateData
  });

  return formatProject(project);
};

// DELETE PROJECT
export const deleteProjectService = async (id, userId) => {

  const membership = await prisma.project_members.findFirst({
    where: {
      project_id: BigInt(id),
      user_id: BigInt(userId)
    }
  });

  if (!membership) {
    throw new Error("Project membership required");
  }

  if (membership.role !== "ADMIN") {
    throw new Error("Admin permission required");
  }

  await prisma.projects.delete({
    where: {
      id: BigInt(id)
    }
  });

  return {
    message: "Project deleted successfully"
  };
};
