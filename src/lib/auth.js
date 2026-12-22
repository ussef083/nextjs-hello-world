import crypto from "crypto";

function getJwtSecret() {
  const secret = process.env.JWT_SECRET || process.env.AUTH_SECRET;
  if (!secret) {
    throw new Error(
      "Missing JWT_SECRET (or AUTH_SECRET) environment variable. " +
        "Set it to a long random value before starting the server.",
    );
  }
  return secret;
}

export function signToken(payload) {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getJwtSecret())
    .update(body)
    .digest("base64url");
  return body + "." + sig;
}

export function verifyToken(token) {
  if (!token || !token.includes(".")) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  let expected;
  try {
    expected = crypto
      .createHmac("sha256", getJwtSecret())
      .update(body)
      .digest("base64url");
  } catch {
    return null;
  }
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    return JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
  } catch {
    return null;
  }
}
