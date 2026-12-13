import prisma from "../config/prisma.js";
// Get all members of a project
export const getMembersService = async (projectId, userId) => {
  const membership = await prisma.project_members.findFirst({
    where: {
      project_id: BigInt(projectId),
      user_id: BigInt(userId)
    }
  });

  if (!membership) {
    throw new Error("Project not found or access denied");
  }

  const members = await prisma.project_members.findMany({
    where: {
      project_id: BigInt(projectId)
    },
    include: {
      users: {
        select: {
          id: true,
          name: true,
          email: true,
          avatar_color: true
        }
      }
    },
    orderBy: {
      created_at: "asc"
    }
  });

  return members.map((member) => ({
    id: member.id.toString(),
    role: member.role,
    created_at: member.created_at,
    user: {
      ...member.users,
      id: member.users.id.toString()
    }
  }));
};

// Add a member to a project
export const addMemberService = async (
  projectId,
  userId,
  newMemberEmail
) => {
  const admin = await prisma.project_members.findFirst({
    where: {
      project_id: BigInt(projectId),
      user_id: BigInt(userId),
      role: "ADMIN"
    }
  });

  if (!admin) {
    throw new Error("Admin permission required");
  }

  const newUser = await prisma.users.findUnique({
    where: {
      email: newMemberEmail
    }
  });

  if (!newUser) {
    throw new Error("User not found");
  }

  const member = await prisma.project_members.create({
    data: {
      project_id: BigInt(projectId),
      user_id: newUser.id,
      role: "MEMBER"
    },
    include: {
      users: {
        select: {
          id: true,
          name: true,
          email: true,
          avatar_color: true
        }
      }
    }
  });

  return {
    id: member.id.toString(),
    role: member.role,
    user: {
      ...member.users,
      id: member.users.id.toString()
    }
  };
};

// Remove a member from a project
export const removeMemberService = async (
  projectId,
  userId,
  memberUserId
) => {
  const admin = await prisma.project_members.findFirst({
    where: {
      project_id: BigInt(projectId),
      user_id: BigInt(userId),
      role: "ADMIN"
    }
  });

  if (!admin) {
    throw new Error("Admin permission required");
  }

  if (BigInt(userId) === BigInt(memberUserId)) {
    throw new Error("Admin cannot remove themselves");
  }

  const member = await prisma.project_members.findFirst({
    where: {
      project_id: BigInt(projectId),
      user_id: BigInt(memberUserId)
    }
  });

  if (!member) {
    throw new Error("Member not found");
  }

  await prisma.project_members.delete({
    where: {
      id: member.id
    }
  });

  return {
    message: "Member removed successfully"
  };
};
