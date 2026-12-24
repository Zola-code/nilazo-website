// Re-renders the 3D stills in public/posters from the running site.
// Usage: npm run build && npm start, then: CHROME=/path/to/chrome node scripts/render-posters.mjs [http://localhost:3000] [name ...]
import { chromium } from "playwright-core";
import sharp from "sharp";

const base = process.argv[2] ?? "http://localhost:3000";
const only = process.argv.slice(3);
const browser = await chromium.launch({ executablePath: process.env.CHROME, args: ["--no-sandbox", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const css = `*{visibility:hidden!important}.shoot .live,.shoot .live *{visibility:visible!important;opacity:1!important}`;

async function run(names, viewport, suffix, tier) {
  const page = await browser.newPage({ viewport, deviceScaleFactor: suffix ? 1.6 : 1 });
  page.setDefaultTimeout(90_000);
  await page.goto(`${base}/?3d=${tier}`);
  for (const name of names) {
    if (only.length && !only.includes(name + suffix)) continue;
    const el = page.locator(`[data-scene="${name}"]`).first();
    await el.evaluate((n) => n.scrollIntoView({ block: "center", behavior: "instant" }));
    await page.waitForFunction((n) => document.querySelector(`[data-scene="${n}"]`)?.dataset.live === "true", name);
    // The About scene is scroll-driven, so its still is taken at the end of the sequence
    if (name === "about") await page.evaluate(() => { const t = document.querySelector('[data-scene="about"]').closest('.wrap').parentElement; window.scrollTo({ top: t.getBoundingClientRect().bottom + scrollY - innerHeight - 2, behavior: "instant" }); });
    await page.waitForTimeout(name.startsWith("service") || name === "why" || name === "yard" ? 1500 : name === "about" ? 12000 : 8000);
    await el.evaluate((n) => n.classList.add("shoot"));
    const tag = await page.addStyleTag({ content: css });
    const clip = await el.evaluate((n) => { const r = n.getBoundingClientRect(); return { x: Math.max(0, r.x), y: Math.max(0, r.y), width: Math.min(innerWidth, r.right) - Math.max(0, r.x), height: Math.min(innerHeight, r.bottom) - Math.max(0, r.y) }; });
    const png = await page.screenshot({ clip });
    await tag.evaluate((n) => n.remove());
    await el.evaluate((n) => n.classList.remove("shoot"));
    await sharp(png).webp({ quality: 84 }).toFile(`public/posters/${name}${suffix}.webp`);
    console.log(name + suffix);
  }
  await page.close();
}
const services = ["website", "ecommerce", "ai", "marketing", "management", "software"].map((s) => `service-${s}`);
const desktop = { width: 1600, height: 900 };
await Promise.all([
  run(["hero"], desktop, "", "high"),
  run(["about", "ecosystem"], desktop, "", "low"),
  run([...services, "yard", "why", "globe"], desktop, "", "low"),
  run(["hero"], { width: 480, height: 1040 }, "-m", "low"),
]);
await browser.close();
