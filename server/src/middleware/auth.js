import jwt from "jsonwebtoken";
import User from "../models/User.js";

const accessTokenCookieName = "ai_landing_token";

export const issueToken = (user) => {
  const payload = {
    sub: user._id.toString(),
    role: user.role,
  };
  const secret = process.env.JWT_SECRET || "dev-secret-change-me";
  const expiresIn = process.env.JWT_EXPIRES_IN || "1h";
  return jwt.sign(payload, secret, { expiresIn });
};

export const setAuthCookie = (res, token) => {
  const isProd = process.env.NODE_ENV === "production";
  res.cookie(accessTokenCookieName, token, {
    httpOnly: true,
    sameSite: isProd ? "none" : "lax",
    secure: isProd,
    maxAge: 1000 * 60 * 60, // 1 hour
  });
};

export const clearAuthCookie = (res) => {
  res.clearCookie(accessTokenCookieName);
};

export const requireAuth = async (req, res, next) => {
  try {
    const token = req.cookies[accessTokenCookieName];
    if (!token) {
      return res.status(401).json({ message: "Not authenticated" });
    }
    const secret = process.env.JWT_SECRET || "dev-secret-change-me";
    const decoded = jwt.verify(token, secret);
    const user = await User.findById(decoded.sub);
    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }
    req.user = user;
    next();
  } catch (err) {
    console.error("Auth error", err);
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};

export const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({ message: "Admin access required" });
  }
  next();
};

