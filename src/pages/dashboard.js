import { verifyToken } from "../lib/auth";

export async function getServerSideProps({ req }) {
  const cookie = req.headers.cookie || "";
  const match = cookie.match(/(?:^|;\s*)auth_token=([^;]+)/);
  const payload = match ? verifyToken(decodeURIComponent(match[1])) : null;
  if (!payload) {
    return { redirect: { destination: "/login", permanent: false } };
  }
  return { props: { email: payload.email, role: payload.role } };
}

export default function Dashboard({ email, role }) {
  return (
    <main style={{ maxWidth: 640, margin: "48px auto", fontFamily: "sans-serif" }}>
      <h1>Protected API dashboard</h1>
      <p>Signed in as {email} ({role})</p>
    </main>
  );
}
