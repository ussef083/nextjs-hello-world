import { requireAdmin } from "../../../lib/request-auth";
import { getPublicUser, getUsers } from "../../../lib/users";

export default function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }
  const payload = requireAdmin(req, res);
  if (!payload) return;
  return res.status(200).json({
    users: getUsers().map(getPublicUser),
  });
}
