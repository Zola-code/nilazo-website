import type { AnchorHTMLAttributes, Ref } from "react";
/** Turns site paths into in-page hashes. */
export default function Link({ href, ...p }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; ref?: Ref<HTMLAnchorElement> }) {
  const to = href.startsWith("/#") ? href.slice(1) : href === "/" ? "#home" : "#" + href.slice(1).replace("/", "-");
  return <a href={to} {...p} />;
}
