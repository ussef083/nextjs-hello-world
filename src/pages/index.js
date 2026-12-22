import Link from "next/link";

export default function Home() {
  return (
    <main style={{ maxWidth: 640, margin: "48px auto", fontFamily: "sans-serif" }}>
      <h1>API Auth Demo</h1>
      <p>Authenticated API fixtures for the security workflow verification.</p>
      <p><Link href="/login">Sign in</Link></p>
    </main>
  );
}
