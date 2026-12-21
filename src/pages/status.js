import Link from "next/link";

export default function Status() {
  return (
    <main style={{ fontFamily: "system-ui", padding: "3rem" }}>
      <h1>Live verification status</h1>
      <p>This page was added for the Cowork live end-to-end verification.</p>
      <p>
        <Link href="/">Back to home</Link>
      </p>
    </main>
  );
}
