import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function NotFound() {
  return (
    <main className="shell missing-page">
      <p>404</p>
      <h1>Page not found</h1>
      <Link href="/" className="pill">
        <ArrowLeft size={17} /> Back to studio
      </Link>
    </main>
  );
}
