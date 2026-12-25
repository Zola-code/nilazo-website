import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
export default function NotFound() {
  return (
    <main className="wrap flex min-h-screen flex-col justify-between py-8">
      <Link href="/"><Logo height={44} /></Link>
      <div><h1 className="text-[clamp(1.92rem,6.8vw,6.12rem)]">Nothing is built here yet.</h1><p className="lead mt-6 text-muted">The page you were looking for doesn&apos;t exist or has moved.</p><Link href="/" className="btn btn-primary mt-8">Back to the home page</Link></div>
      <span />
    </main>
  );
}
