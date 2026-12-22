import { useRouter } from "next/router";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "https://api.example.com";

export async function getServerSideProps({ req }) {
  const loggedIn = /(?:^|;\s*)auth_session=/.test(req.headers.cookie || "");
  if (!loggedIn) {
    return { redirect: { destination: "/login", permanent: false } };
  }
  return { props: { email: "demo@example.com", apiBase: API_BASE } };
}

export default function Dashboard({ email, apiBase }) {
  const router = useRouter();
  const note = typeof router.query.note === "string" ? router.query.note : "Welcome";

  return (
    <main style={{ maxWidth: 640, margin: "48px auto", fontFamily: "sans-serif" }}>
      <h1>Protected dashboard</h1>
      <p>Signed in as {email}</p>
      <p>{note}</p>
      <p>API base: {apiBase}</p>
    </main>
  );
}
