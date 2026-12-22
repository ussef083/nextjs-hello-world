import { signToken } from "../../../lib/auth";
import { findUserByCredentials, getPublicUser } from "../../../lib/users";

export default function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }
  const found = findUserByCredentials(req.body?.email, req.body?.password);
  if (!found) {
    return res.status(401).json({ error: "Invalid credentials" });
  }
  const token = signToken({
    sub: found.id,
    email: found.email,
    name: found.name,
    role: found.role,
  });
  res.setHeader(
    "Set-Cookie",
    "auth_token=" + token + "; Path=/; HttpOnly; SameSite=Lax",
  );
  return res.status(200).json({
    token,
    user: getPublicUser(found),
  });
}
