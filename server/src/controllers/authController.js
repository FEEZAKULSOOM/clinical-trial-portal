import jwt from "jsonwebtoken";
import User from "../models/User.js";

const getJwtSecret = () => {
  if (process.env.JWT_SECRET) {
    return process.env.JWT_SECRET;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("JWT_SECRET environment variable must be set in production");
  }
  return "dev_only_aura_secret_change_in_prod";
};

const signToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      role: user.role,
      name: user.name,
      title: user.title,
      siteId: user.siteId,
    },
    getJwtSecret(),
    { expiresIn: process.env.JWT_EXPIRES_IN || "8h" }
  );
};

const sendTokenResponse = (user, statusCode, res) => {
  const token = signToken(user);
  const isProduction = process.env.NODE_ENV === "production";

  const cookieOptions = {
    expires: new Date(Date.now() + 8 * 60 * 60 * 1000), // 8 hours
    httpOnly: true, // Prevents client-side script access
    secure: isProduction, // HTTPS in production
    sameSite: isProduction ? "none" : "lax",
  };

  res.cookie("aura_token", token, cookieOptions);

  res.status(statusCode).json({
    success: true,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      title: user.title,
      siteId: user.siteId,
    },
  });
};

// @desc    Sign in staff & set HTTP-only cookie
// @route   POST /api/auth/login
export const login = async (req, res) => {
  try {
    const email = String(req.body?.email || "").trim().toLowerCase();
    const password = String(req.body?.password || "");

    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Enter your email and password." });
    }

    const user = await User.findOne({ email }).select("+password");

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ success: false, message: "Incorrect email or password." });
    }

    sendTokenResponse(user, 200, res);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc    Sign out & clear token cookie
// @route   POST /api/auth/logout
export const logout = (req, res) => {
  const isProduction = process.env.NODE_ENV === "production";

  res.cookie("aura_token", "none", {
    expires: new Date(Date.now() + 5 * 1000),
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
  });

  res.status(200).json({ success: true, message: "Signed out." });
};

// @desc    Get current session profile
// @route   GET /api/auth/me
export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: "Session expired or account not found." });
    }

    res.status(200).json({ success: true, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Seed default staff accounts if none exist
export const seedDefaultUsers = async () => {
  try {
    const count = await User.countDocuments();
    if (count === 0) {
      console.log("[AURA-AUTH] Seeding default staff accounts...");
      await User.create([
        {
          name: "Dr. Aditya Raj",
          email: "investigator@aura.com",
          password: process.env.SEED_INVESTIGATOR_PASSWORD || "InvestigatorAura2026!",
          role: "INVESTIGATOR",
          title: "Principal Investigator",
          siteId: "US-MA-001",
        },
        {
          name: "Nilesh Sahu",
          email: "administrator@aura.com",
          password: process.env.SEED_ADMIN_PASSWORD || "AdministratorAura2026!",
          role: "ADMIN",
          title: "Site Administrator",
          siteId: "US-MA-001",
        },
        {
          name: "Gaurav",
          email: "auditor@aura.com",
          password: process.env.SEED_AUDITOR_PASSWORD || "AuditorAura2026!",
          role: "AUDITOR",
          title: "Compliance Officer",
          siteId: "US-MA-001",
        },
      ]);
      console.log("[AURA-AUTH] Default staff accounts seeded.");
    }
  } catch (err) {
    console.error("[AURA-AUTH] Seeding error:", err.message);
  }
};
