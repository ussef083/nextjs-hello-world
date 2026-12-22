export default function handler(req, res) {
  const loggedIn = /(?:^|;\s*)auth_session=/.test(req.headers.cookie || "");
  if (!loggedIn) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  return res.status(200).json({ ok: true, email: "demo@example.com", role: "demo" });
}
