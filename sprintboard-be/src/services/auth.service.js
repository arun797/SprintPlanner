
import prisma from "../config/prisma.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

// SIGNUP
export const signupUser = async (name, email, password) => {

  const existingUser = await prisma.users.findUnique({
    where: {
      email
    }
  });

  if (existingUser) {
    throw new Error("Email already registered");
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await prisma.users.create({
    data: {
      name,
      email,
      password_hash: hashedPassword
    },
    select: {
      id: true,
      name: true,
      email: true,
      avatar_color: true,
      created_at: true
    }
  });

  return {
    ...user,
    id: user.id.toString()
  };
};

// LOGIN
export const loginUser = async (email, password) => {

  const user = await prisma.users.findUnique({
    where: {
      email
    }
  });

  if (!user) {
    throw new Error("Invalid email or password");
  }

  const passwordMatch = await bcrypt.compare(
    password,
    user.password_hash
  );

  if (!passwordMatch) {
    throw new Error("Invalid email or password");
  }

  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured");
  }

  const token = jwt.sign(
    {
      sub: user.id.toString()
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || "1d"
    }
  );

  return {
    user: {
      id: user.id.toString(),
      name: user.name,
      email: user.email,
      avatar_color: user.avatar_color
    },
    token
  };
};

// GET CURRENT USER
export const getCurrentUser = async (userId) => {

  const user = await prisma.users.findUnique({
    where: {
      id: BigInt(userId)
    },
    select: {
      id: true,
      name: true,
      email: true,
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
