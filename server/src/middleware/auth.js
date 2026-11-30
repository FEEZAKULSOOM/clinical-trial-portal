import jwt from "jsonwebtoken";

const getJwtSecret = () => {
  if (process.env.JWT_SECRET) {
    return process.env.JWT_SECRET;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("JWT_SECRET environment variable must be set in production");
  }
  return "dev_only_aura_secret_change_in_prod";
};

export const protect = async (req, res, next) => {
  let token;

  // Read token from HTTP-only cookie or Authorization header
  if (req.cookies?.aura_token && req.cookies.aura_token !== "none") {
    token = req.cookies.aura_token;
  } else if (req.headers.authorization?.startsWith("Bearer")) {
    token = req.headers.authorization.split(" ")[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Sign in is required to access this workspace.",
    });
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret());
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: "Your session has expired or is invalid. Please sign in again.",
    });
  }
};

// Restrict route access to specific roles
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      const requiredRoles = roles.join(" or ");
      return res.status(403).json({
        success: false,
        message: `Access requires ${requiredRoles} role (${req.user?.role || "signed-out"} currently active).`,
      });
    }
    next();
  };
};
