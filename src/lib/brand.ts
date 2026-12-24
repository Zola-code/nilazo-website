/**
 * The one place to change the site's colours.
 * The CSS (through variables set in app/layout.tsx) and every 3D scene read from here.
 */
export const brand = {
  charcoal: "#101114", // primary background
  graphite: "#191B20", // secondary background
  violet: "#7856FF", // primary accent
  cyan: "#58D9E8", // secondary accent
  white: "#FFFFFF",
  muted: "#A5A7B0",
  line: "rgba(255,255,255,0.10)",
  studio: "#E4E4E8", // light sections
  studioInk: "#101114",
  studioMuted: "#555862",
} as const;

export const brandCss = `:root{${Object.entries(brand)
  .map(([k, v]) => `--b-${k.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase())}:${v}`)
  .join(";")}}`;
