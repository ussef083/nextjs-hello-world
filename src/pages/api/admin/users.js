import { requireAdmin } from "../../../lib/request-auth";
import { USERS } from "../../../lib/users";

export default function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }
  const payload = requireAdmin(req, res);
  if (!payload) return;
  return res.status(200).json({
    users: USERS.map((item) => ({
      id: item.id,
      email: item.email,
      name: item.name,
      role: item.role,
    })),
  });
}
