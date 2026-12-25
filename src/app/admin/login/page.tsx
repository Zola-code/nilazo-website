import { adminReady } from "@/lib/auth";
import { hasDb } from "@/lib/db";
import { LoginForm } from "./LoginForm";

export const dynamic = "force-dynamic";
export default function Login() {
  return (
    <main className="mx-auto max-w-sm pt-16">
      <h1 className="text-2xl">Sign in</h1>
      {adminReady() && hasDb() ? <LoginForm /> : <p className="mt-4 text-muted">The editor is switched off. Set DATABASE_URL and an ADMIN_PASSWORD of at least 12 characters to use it.</p>}
    </main>
  );
}
