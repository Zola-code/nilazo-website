"use client";
import { useActionState } from "react";
import { login } from "../actions";
export function LoginForm() {
  const [s, act, busy] = useActionState(login, {});
  return (
    <form action={act} className="mt-8 space-y-4">
      <label className="block font-medium">Password<input className="field mt-2" type="password" name="password" autoComplete="current-password" required autoFocus /></label>
      {s.error && <p role="alert" className="text-[#ffb4b4]">{s.error}</p>}
      <button className="btn btn-primary w-full" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}
