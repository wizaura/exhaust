import Link from "next/link";

export default function NotFound() {
  return (
    <main className="not-found">
      <h1>That sound isn&apos;t here.</h1>
      <p>It may have been renamed or removed.</p>
      <Link href="/" className="ad-button">
        See all exhausts
      </Link>
    </main>
  );
}
