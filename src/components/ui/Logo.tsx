import { asset } from "@/lib/asset";

export function Logo({ height = 40 }: { height?: number }) {
  return (
    <span className="flex items-center gap-2.5">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={asset("/brand/mark.webp")} alt="" width={Math.round(height * 1.105)} height={height} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={asset("/brand/word-dark.webp")} alt="Nilazo Digital" width={Math.round(height * 0.72 * 2.549)} height={Math.round(height * 0.72)} />
    </span>
  );
}
