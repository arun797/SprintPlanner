
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import prisma from "../config/prisma.js";

// SIGNUP
// Public signup always creates a normal USER.
// Never accept role from the request body.
export const signupUser = async (name, email, password) => {
    const existingUser = await prisma.users.findUnique({
        where: { email }
    });

    if (existingUser) {
        throw new Error("Email already registered");
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.users.create({
        data: {
            name,
            email,
            password_hash: hashedPassword,
            role: "USER"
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

    return {
        ...user,
        id: user.id.toString()
    };
};


// LOGIN
export const loginUser = async (email, password) => {
    const user = await prisma.users.findUnique({
        where: { email }
    });

    if (!user) {
        throw new Error("Invalid email or password");
    }

    const isPasswordValid = await bcrypt.compare(
        password,
        user.password_hash
    );

    if (!isPasswordValid) {
        throw new Error("Invalid email or password");
    }

    const token = jwt.sign(
        { sub: user.id.toString() },
        process.env.JWT_SECRET,
        {
            algorithm: "HS256",
            expiresIn: "1d"
        }
    );

    return {
        token,
        user: {
            id: user.id.toString(),
            name: user.name,
            email: user.email,
            role: user.role,
            avatar_color: user.avatar_color
        }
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
