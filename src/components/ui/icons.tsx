import paths from "@/lib/icon-paths.json";
import { glyphs, type Glyph } from "@/lib/glyphs";

export const Arrow = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden><path d="M2 9h13M10 4l5 5-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

const custom: Record<string, React.ReactNode> = {
  "OpenAI APIs": <><path d="M8 5 2 12l6 7M16 5l6 7-6 7" /><path d="m13.6 4-3.2 16" /></>,
  "AI agents": <><rect x="4" y="8" width="16" height="11" rx="3.5" /><path d="M12 8V4M9 13v1.5M15 13v1.5" /><circle cx="12" cy="3" r="1" /></>,
  "Workflow automation": <><rect x="2.5" y="3" width="7" height="7" rx="2" /><rect x="14.5" y="14" width="7" height="7" rx="2" /><path d="M9.5 6.500H15a3 3 0 0 1 3 3V14" /></>,
  AWS: <><path d="M7 17.500a4.500 4.500 0 0 1-.6-8.960A6 6 0 0 1 18 10a3.800 3.800 0 0 1-.5 7.500Z" /></>,
  LinkedIn: <><path d="M4.500 9.500V20M10 20V9.500M10 14c0-2.600 1.700-4.300 4.100-4.300S18.500 11.400 18.500 14v6" /><circle cx="4.500" cy="5" r=".9" fill="currentColor" /></>,
  Email: <><rect x="2.500" y="5" width="19" height="14" rx="2.500" /><path d="m3.500 7 8.500 6 8.500-6" /></>,
};

export function BrandIcon({ name, size = 24 }: { name: string; size?: number }) {
  const d = (paths as Record<string, string>)[name];
  return d ? (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d={d} /></svg>
  ) : (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.900" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{custom[name]}</svg>
  );
}

export const GlyphIcon = ({ name, size = 28 }: { name: Glyph; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={glyphs[name]} /></svg>
);
