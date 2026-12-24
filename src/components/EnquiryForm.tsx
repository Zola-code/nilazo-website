"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { engagements, formServices } from "@/lib/content";
import { track } from "@/lib/analytics";
import { onPrefill } from "@/lib/prefill";
import { validateEnquiry, type EnquiryField, type EnquiryInput } from "@/lib/enquiry";
import { site } from "@/lib/site";
import { Arrow } from "./ui/icons";

const empty: EnquiryInput = { name: "", business: "", email: "", phone: "", service: "", engagement: "", budget: "", message: "", website: "" };
type State = "idle" | "sending" | "sent" | "failed";

export function EnquiryForm() {
  const [v, setV] = useState(empty);
  const [errors, setErrors] = useState<Partial<Record<EnquiryField, string>>>({});
  const [state, setState] = useState<State>("idle");
  const [problem, setProblem] = useState("");
  const form = useRef<HTMLFormElement>(null);
  const done = useRef<HTMLHeadingElement>(null);
  const opened = useRef(0);

  useEffect(() => {
    opened.current = Date.now();
    return onPrefill((p) => setV((c) => ({ ...c, ...p })));
  }, []);
  useEffect(() => { if (state === "sent") done.current?.focus(); }, [state]);

  const set = (k: EnquiryField) => (e: { target: { value: string } }) => {
    const next = { ...v, [k]: e.target.value };
    setV(next);
    if (errors[k]) setErrors({ ...errors, [k]: validateEnquiry(next)[k] });
  };
  const blur = (k: EnquiryField) => () => v[k] && setErrors((c) => ({ ...c, [k]: validateEnquiry(v)[k] }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (state === "sending") return;
    const found = validateEnquiry(v);
    setErrors(found);
    const first = Object.keys(empty).find((k) => found[k as EnquiryField]);
    if (first) return form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
    setState("sending");
    try {
      const res = await fetch("/api/enquiries", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...v, elapsed: Date.now() - opened.current }) });
      const body = await res.json().catch(() => ({}));
      if (res.ok) {
        track("Enquiry sent", { service: v.service });
        setV(empty);
        return setState("sent");
      }
      if (body.errors) setErrors(body.errors);
      setProblem(body.message ?? "Something went wrong on our side and your enquiry was not sent. Please try again.");
    } catch {
      setProblem("We couldn't reach the server, so your enquiry was not sent. Check your connection and try again.");
    }
    setState("failed");
  }

  const field = (k: EnquiryField, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}, optional = false) => (
    <Field k={k} label={label} optional={optional} error={errors[k]}>
      <input {...props} {...aria(k, errors[k], !optional)} className="field" value={v[k]} onChange={set(k)} onBlur={blur(k)} />
    </Field>
  );

  return (
    <div className="rounded-3xl bg-graphite p-6 md:p-10">
      <AnimatePresence mode="wait" initial={false}>
        {state === "sent" ? (
          <motion.div key="done" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex min-h-[30rem] flex-col items-start justify-center">
            <svg width="72" height="72" viewBox="0 0 72 72" aria-hidden><rect width="72" height="72" rx="20" fill="var(--b-violet)" /><path d="m22 37 10 10 19-22" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /></svg>
            <h3 ref={done} tabIndex={-1} className="mt-8 text-4xl outline-none md:text-5xl">Your enquiry is in.</h3>
            <p className="lead mt-4 max-w-md text-white/75">Thank you. We&apos;ll read it properly and reply to the email address you gave us.</p>
            <button type="button" className="btn btn-ghost mt-8" onClick={() => { setState("idle"); opened.current = Date.now(); }}>Send another enquiry</button>
          </motion.div>
        ) : (
          <motion.form key="form" ref={form} noValidate onSubmit={submit} exit={{ opacity: 0 }} aria-label="Project enquiry" className="grid gap-5 sm:grid-cols-2">
            {field("name", "Full name", { autoComplete: "name" })}
            {field("business", "Business name", { autoComplete: "organization" }, true)}
            {field("email", "Email address", { type: "email", autoComplete: "email", inputMode: "email" })}
            {field("phone", "Phone number", { type: "tel", autoComplete: "tel", placeholder: "Include country code" }, true)}
            <Field k="service" label="Service required" error={errors.service}>
              <select {...aria("service", errors.service, true)} className="field" value={v.service} onChange={set("service")}>
                <option value="" disabled>Choose a service</option>
                {formServices.map((s) => <option key={s}>{s}</option>)}
              </select>
            </Field>
            <Field k="engagement" label="Engagement" optional error={errors.engagement}>
              <select {...aria("engagement", errors.engagement, false)} className="field" value={v.engagement} onChange={set("engagement")}>
                <option value="">Not sure yet</option>
                {engagements.map((e) => <option key={e.name}>{e.name}</option>)}
              </select>
            </Field>
            <div className="sm:col-span-2">{field("budget", "Estimated budget", { placeholder: "Amount and currency, or “not sure yet”" }, true)}</div>
            <div className="sm:col-span-2">
              <Field k="message" label="Project description" error={errors.message}>
                <textarea {...aria("message", errors.message, true)} rows={5} className="field resize-y" placeholder="What are you building, and what should it change for your business?" value={v.message} onChange={set("message")} onBlur={blur("message")} />
              </Field>
            </div>
            <div aria-hidden className="absolute -left-[9999px]"><label>Leave this empty<input name="website" tabIndex={-1} autoComplete="off" value={v.website} onChange={set("website")} /></label></div>
            <div className="sm:col-span-2">
              {state === "failed" && <p role="alert" className="mb-4 rounded-xl border border-[#ff8f8f]/60 px-4 py-3 text-[#ffb4b4]">{problem}{site.email && <> You can also email <a className="underline" href={`mailto:${site.email}`}>{site.email}</a>.</>}</p>}
              <button className="btn btn-primary w-full" disabled={state === "sending"}>{state === "sending" ? "Sending…" : <>Let&apos;s Build Something Great. <Arrow /></>}</button>
              <p className="mt-4 text-sm text-muted">We use these details only to respond to your enquiry. See our <a href="/privacy" className="text-white underline underline-offset-2">Privacy Policy</a>.</p>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}

const aria = (k: EnquiryField, error: string | undefined, required: boolean) => ({ id: `f-${k}`, name: k, "aria-invalid": !!error, "aria-required": required, "aria-describedby": error ? `e-${k}` : undefined });

function Field({ k, label, error, optional, children }: { k: string; label: string; error?: string; optional?: boolean; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={`f-${k}`} className="mb-2 block text-[0.95rem] font-medium">{label}{optional && <span className="font-normal text-muted"> (optional)</span>}</label>
      {children}
      {error && <p id={`e-${k}`} className="mt-1.5 text-sm text-[#ffb4b4]">{error}</p>}
    </div>
  );
}
