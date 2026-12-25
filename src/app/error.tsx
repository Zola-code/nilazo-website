"use client";
import { useEffect } from "react";
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <main className="wrap flex min-h-screen flex-col items-start justify-center">
      <h1 className="text-[clamp(1.66rem,4.76vw,4.08rem)]">Something went wrong.</h1>
      <p className="lead mt-6 text-muted">The problem is on our side. Trying again often fixes it.</p>
      <button type="button" onClick={reset} className="btn btn-primary mt-8">Try again</button>
    </main>
  );
}
