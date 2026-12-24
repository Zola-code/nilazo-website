// Builds preview/dist: the whole site as static files with relative paths. Run after `npm run build`.
import { cp, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { build } from "esbuild";

const root = path.resolve(import.meta.dirname, "..");
const out = path.join(root, "preview/dist");
await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
const env = { NEXT_PUBLIC_ASSET_PREFIX: ".", NEXT_PUBLIC_SHOW_PLACEHOLDERS: "1", NODE_ENV: "production" };
await build({
  entryPoints: [path.join(root, "preview/main.tsx")], outdir: path.join(out, "js"), bundle: true, splitting: true, format: "esm", minify: true, jsx: "automatic", target: "es2022",
  define: { "process.env": JSON.stringify(env), ...Object.fromEntries(Object.entries(env).map(([k, v]) => [`process.env.${k}`, JSON.stringify(v)])) },
  plugins: [{ name: "shims", setup(b) {
    const map = { "next/link": "link.tsx", "next/navigation": "navigation.ts", "@/lib/project-store": "project-store.ts" };
    b.onResolve({ filter: /^(next\/(link|navigation)|@\/lib\/project-store)$/ }, (a) => ({ path: path.join(root, "preview/shims", map[a.path]) }));
  } }],
  tsconfig: path.join(root, "tsconfig.json"),
});
// Reuse the stylesheet and fonts that Next.js produced
const chunks = path.join(root, ".next/static/chunks");
const css = (await Promise.all((await readdir(chunks)).filter((f) => f.endsWith(".css")).map((f) => readFile(path.join(chunks, f), "utf8")))).join("\n");
await mkdir(path.join(out, "fonts"));
const wanted = new Set();
const fixed = css.replace(/url\((["']?)([^)"']*\/)([^/)"']+\.(?:woff2?))\1\)/g, (_, q, __, f) => (wanted.add(f), `url(./fonts/${f})`));
for (const f of wanted) await cp(path.join(root, ".next/static/media", f), path.join(out, "fonts", f));
const brand = (await readFile(path.join(root, ".next/server/app/index.html"), "utf8")).match(/<style>(:root\{--b-[^<]+)<\/style>/)[1];
await writeFile(path.join(out, "site.css"), brand + fixed);
await cp(path.join(root, "public/posters"), path.join(out, "posters"), { recursive: true });
await cp(path.join(root, "public/work"), path.join(out, "work"), { recursive: true });
await cp(path.join(root, "public/brand"), path.join(out, "brand"), { recursive: true });
await writeFile(path.join(out, "index.html"), `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Nilazo website preview</title>
<meta name="claude:search" content="A dark, interactive 3D website for a digital solutions agency. Visitors explore six services in floating 3D scenes, try four demonstration projects, read the process, engagement options and FAQ, and see the project enquiry form. Also: agency landing page, marketing site, portfolio.">
<link rel="stylesheet" href="./site.css"></head>
<body><div id="root" style="min-height:100vh"></div><script type="module" src="./js/main.js"></script></body></html>`);
console.log("preview/dist is ready");
