import crypto from "crypto";

const DEMO_EMAIL = "demo@example.com";
const DEMO_PASSWORD = "demo-password-123";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }
  const email = String(req.body?.email || "");
  const password = String(req.body?.password || "");
  if (email === DEMO_EMAIL && password === DEMO_PASSWORD) {
    const token = crypto.randomBytes(16).toString("hex");
    res.setHeader(
      "Set-Cookie",
      "auth_session=" + token + "; Path=/; HttpOnly; SameSite=Lax",
    );
    return res.status(200).json({ ok: true });
  }
  return res.status(401).json({ ok: false, error: "Invalid credentials" });
}
