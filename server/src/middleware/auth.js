import jwt from "jsonwebtoken";
import { logAuditEvent } from "../utils/auditLogger.js";

const ROLE_LABELS = {
  INVESTIGATOR: "Principal Investigator",
  ADMIN: "Site Administrator",
  AUDITOR: "Compliance Officer",
};

const recentDenials = new Map();
const DEDUP_WINDOW_MS = 60 * 1000;

export const getRoleLabel = (role) => {
  const upper = String(role || "").toUpperCase();
  return ROLE_LABELS[upper] || upper || "Principal Investigator";
};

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
    const normalizedRole = String(decoded.role || "").toUpperCase();
    req.user = {
      ...decoded,
      role: normalizedRole,
      operatorLabel: getRoleLabel(normalizedRole),
    };
    next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: "Your session has expired or is invalid. Please sign in again.",
    });
  }
};

export const authorize = (...roles) => {
  const allowedUpper = roles.map((r) => String(r).toUpperCase());

  return async (req, res, next) => {
    const currentRole = String(req.user?.role || "").toUpperCase();
    const currentLabel = getRoleLabel(currentRole);

    if (!req.user || !allowedUpper.includes(currentRole)) {
      const requiredLabels = allowedUpper.map(getRoleLabel).join(" or ");
      const dedupKey = `${currentRole}:${req.method}:${req.originalUrl}`;
      const now = Date.now();
      const lastLogged = recentDenials.get(dedupKey) || 0;

      if (now - lastLogged > DEDUP_WINDOW_MS) {
        recentDenials.set(dedupKey, now);
        try {
          await logAuditEvent({
            operator: currentLabel,
            operatorRole: currentRole || "SYSTEM",
            action: "ACCESS_DENIED_403",
            targetId: req.params?.id || req.originalUrl || "API_ROUTE",
            previousValue: `Role:${currentLabel}`,
            newValue: `Required:${requiredLabels}`,
            reason: `Blocked ${currentLabel} from ${req.method} ${req.originalUrl}`,
          });
        } catch {
          // Do not block the 403 response if audit logging encounters a transient error
        }
      }

      return res.status(403).json({
        success: false,
        message: `403 Forbidden: Access requires ${requiredLabels} (${currentLabel} currently active).`,
      });
    }

    next();
  };
};