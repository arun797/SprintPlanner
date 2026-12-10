
import jwt from "jsonwebtoken";

const authenticate = (req, res, next) => {

  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Authentication token required"
    });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    req.userId = decoded.sub;

    next();

  } catch (error) {
    console.log("JWT ERROR:", error.name);
    console.log("JWT MESSAGE:", error.message);
    
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token"
    });
  }
};

export default authenticate;
