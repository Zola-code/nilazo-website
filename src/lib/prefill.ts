/** Lets any call to action on the page fill in the enquiry form. */
export type Prefill = { service?: string; engagement?: string };
const NAME = "nilazo:prefill";
let pending: Prefill | null = null;
export function prefill(p: Prefill) {
  pending = p;
  window.dispatchEvent(new CustomEvent(NAME));
}
export function onPrefill(fn: (p: Prefill) => void) {
  const run = () => {
    if (pending) fn(pending);
    pending = null;
  };
  run();
  window.addEventListener(NAME, run);
  return () => window.removeEventListener(NAME, run);
}
