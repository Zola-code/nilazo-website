/**
 * The one place to change the site's colours.
 * The CSS (through variables set in app/layout.tsx) and every 3D scene read from here.
 */
export const brand = {
  paper: "#EFEFF1", // page and 3D floor
  card: "#FFFFFF", // raised surfaces
  ink: "#1D1E22", // text
  muted: "#5C5E66", // secondary text
  line: "rgba(29,30,34,0.12)",
  orange: "#F58A2C", // the accent: glowing lines, highlights, main buttons
  ember: "#B04A00", // the accent darkened so small text stays readable on white
  silver: "#A9ABB3", // metal and inactive details
  sky: "#B1C1D8", // the closing section
  skyDeep: "#3F4F69",
} as const;

export const brandCss = `:root{${Object.entries(brand)
  .map(([k, v]) => `--b-${k.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase())}:${v}`)
  .join(";")}}`;
