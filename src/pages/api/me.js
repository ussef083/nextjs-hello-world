import { requireUser } from "../../lib/request-auth";
import { USERS } from "../../lib/users";

export default function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }
  const payload = requireUser(req, res);
  if (!payload) return;
  const found = USERS.find((item) => item.id === payload.sub);
  if (!found) return res.status(404).json({ error: "User not found" });
  return res.status(200).json({
    id: found.id,
    email: found.email,
    name: found.name,
    role: found.role,
  });
}
