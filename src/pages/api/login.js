import crypto from "crypto";

function timingSafeEqualString(a, b) {
  const aBuf = Buffer.from(String(a));
  const bBuf = Buffer.from(String(b));
  if (aBuf.length !== bBuf.length) {
    // Compare against itself to keep timing consistent, then return false.
    crypto.timingSafeEqual(aBuf, aBuf);
    return false;
  }
  return crypto.timingSafeEqual(aBuf, bBuf);
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const expectedEmail = process.env.DEMO_USER_EMAIL;
  const expectedPassword = process.env.DEMO_USER_PASSWORD;
  if (!expectedEmail || !expectedPassword) {
    return res.status(503).json({ error: "Authentication is not configured" });
  }

  const email = String(req.body?.email || "");
  const password = String(req.body?.password || "");
  const emailMatches = timingSafeEqualString(email, expectedEmail);
  const passwordMatches = timingSafeEqualString(password, expectedPassword);

  if (emailMatches && passwordMatches) {
    const token = crypto.randomBytes(16).toString("hex");
    res.setHeader(
      "Set-Cookie",
      "auth_session=" + token + "; Path=/; HttpOnly; SameSite=Lax; Secure",
    );
    return res.status(200).json({ ok: true });
  }

  return res.status(401).json({ ok: false, error: "Invalid credentials" });
}
