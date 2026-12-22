import { verifyToken } from "./auth";

export function readToken(req) {
  const header = req.headers.authorization;
  if (header && header.startsWith("Bearer ")) return header.slice(7);
  const cookie = req.headers.cookie || "";
  const match = cookie.match(/(?:^|;\s*)auth_token=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : null;
}

export function requireUser(req, res) {
  const payload = verifyToken(readToken(req));
  if (!payload) {
    res.status(401).json({ error: "Unauthorized" });
    return null;
  }
  return payload;
}

export function requireAdmin(req, res) {
  const payload = requireUser(req, res);
  if (!payload) return null;
  if (payload.role !== "admin") {
    res.status(403).json({ error: "Forbidden" });
    return null;
  }
  return payload;
}
