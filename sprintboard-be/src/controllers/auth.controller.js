
import {signupUser,loginUser,getCurrentUser} from "../services/auth.service.js";

// SIGNUP
export const signup = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required"
      });
    }

    const user = await signupUser(name, email, password);

    return res.status(201).json({
      success: true,
      message: "User registered successfully",
      user
    });

  } catch (error) {
    console.error("SIGNUP ERROR:", error);
    return res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// LOGIN
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required"
      });
    }

    const result = await loginUser(email, password);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      ...result
    });

  } catch (error) {
    return res.status(401).json({
      success: false,
      message: error.message
    });
  }
};

// GET CURRENT USER
export const getMe = async (req, res) => {
  try {
    const user = await getCurrentUser(req.userId);

    return res.status(200).json({
      success: true,
      user
    });

  } catch (error) {
    return res.status(404).json({
      success: false,
      message: error.message
    });
  }
};

// LOGOUT
export const logout = async (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Logout successful. Please remove the token from the client."
  });
};
