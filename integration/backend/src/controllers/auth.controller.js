import {
    signupUser,
    loginUser,
    getCurrentUser
} from "../services/auth.service.js";


// SIGNUP API
export const signup = async (req, res) => {

    try {

        const { name, email, password } = req.body || {};

        if (
            typeof name !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string" ||
            !name.trim() ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: "Name, email and password are required"
            });
        }

        if (
            name.trim().length > 100 ||
            email.trim().length > 150 ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid name or email"
            });
        }

        if (password.length < 8 || Buffer.byteLength(password, "utf8") > 72) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 8 characters and at most 72 bytes"
            });
        }

        const user = await signupUser(
            name.trim(),
            email.trim().toLowerCase(),
            password
        );

        return res.status(201).json({
            success: true,
            message: "User registered successfully",
            data: user
        });

    } catch (error) {

        if (
            error.message === "Email already registered" ||
            error.code === "P2002"
        ) {
            return res.status(409).json({
                success: false,
                message: "Email already registered"
            });
        }

        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Signup failed"
        });
    }
};


// LOGIN API
export const login = async (req, res) => {

    try {

        const { email, password } = req.body || {};

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password ||
            Buffer.byteLength(password, "utf8") > 72
        ) {
            return res.status(400).json({
                success: false,
                message: "Valid email and password are required"
            });
        }

        const result = await loginUser(
            email.trim().toLowerCase(),
            password
        );

        return res.status(200).json({
            success: true,
            message: "Login successful",
            data: result
        });

    } catch (error) {

        if (error.message === "Invalid email or password") {
            return res.status(401).json({
                success: false,
                message: error.message
            });
        }

        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Login failed"
        });
    }
};


// CURRENT USER API
export const me = async (req, res) => {

    try {

        const user = await getCurrentUser(req.userId);

        return res.status(200).json({
            success: true,
            data: user
        });

    } catch (error) {

        if (error.message === "User not found") {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch current user"
        });
    }
};