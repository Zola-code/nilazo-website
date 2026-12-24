type Plausible = (event: string, options?: { props?: Record<string, string> }) => void;
/** Cookie-free event tracking. Does nothing until NEXT_PUBLIC_PLAUSIBLE_DOMAIN is set. */
export function track(event: string, props?: Record<string, string>) {
  if (typeof window === "undefined") return;
  (window as unknown as { plausible?: Plausible }).plausible?.(event, props ? { props } : undefined);
}
