import { asset } from "@/lib/asset";

/** The supplied logo. "dark" is a lightened version for dark backgrounds. */
export function Logo({ ground = "dark", height = 40 }: { ground?: "dark" | "light"; height?: number }) {
  const mark = ground === "dark" ? "/brand/mark-on-dark.webp" : "/brand/mark.webp";
  const word = ground === "dark" ? "/brand/word-light.webp" : "/brand/word-dark.webp";
  return (
    <span className="flex items-center gap-2.5">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={asset(mark)} alt="" width={Math.round(height * 1.105)} height={height} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={asset(word)} alt="Nilazo Digital" width={Math.round(height * 0.72 * 2.549)} height={Math.round(height * 0.72)} />
    </span>
  );
}
