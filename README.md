# Nilazo website

Next.js 16, TypeScript, Tailwind CSS 4, React Three Fiber, GSAP, Framer Motion and PostgreSQL.

## Run it

```bash
npm install
cp .env.example .env.local   # then fill it in
npm run db:migrate           # needs DATABASE_URL in your shell
npm run dev                  # http://localhost:3000
```

The site runs without a database. The enquiry form then tells visitors it is unavailable instead of losing their message.

## Where to change things

| What | Where |
| --- | --- |
| Colours, for the page and every 3D scene | `src/lib/brand.ts` |
| Fonts: Unbounded for text, and `src/fonts/nilazo-display-*.woff2` for headings and buttons (Unbounded redrawn, SIL Open Font License) | `src/app/globals.css`, `scripts/build-font.py` |
| Email, WhatsApp, social links, site address | environment variables, see `.env.example` |
| All page wording | `src/lib/content.ts` and `src/components/sections/` |
| Demonstration projects | `src/lib/projects.ts` |
| Real projects kept in code | `realProjects` in `src/lib/projects.ts` |
| Real projects and enquiries | `/admin` on the running site |
| 3D models, materials, scenes | `src/three/` |

After changing colours or models, re-render the stills shown when 3D is off:
`CHROME=/path/to/chrome node scripts/render-posters.mjs http://localhost:3000`

## Projects and enquiries

Set `DATABASE_URL`, `APP_SECRET` and `ADMIN_PASSWORD`, then sign in at `/admin`. Published projects appear before the demonstrations, which drop away once there are four real ones. To receive enquiries by email as well, set the three Resend variables.

## How the 3D adapts

- **Capable desktops** get real glass refraction, ambient occlusion and depth of field.
- **Phones, tablets and modest computers** get lighter materials and lower resolution.
- **Reduced motion, data saver, no WebGL, or a very low frame rate** get the pre-rendered stills.

Add `?3d=high`, `?3d=low` or `?3d=off` to the address to test each one. Scenes load as they near the screen and pause when they leave it. The small illustrations share one WebGL context (`src/three/stage.ts`).

## Deploy

**Vercel:** import the repository, add the environment variables, and run `npm run db:migrate` once against the production database.

**Docker:** `docker build --build-arg NEXT_PUBLIC_SITE_URL=https://example.com -t nilazo .` Public (`NEXT_PUBLIC_`) values are fixed at build time. The rest are read when the container starts. Run it behind a proxy that sets `X-Forwarded-For` and `X-Forwarded-Host` itself.

`GET /api/health` reports whether the site and its database are up.

## Before launch

- Fill in the business details and leave `NEXT_PUBLIC_SHOW_PLACEHOLDERS` unset.
- Have the Privacy Policy and Terms reviewed. They are working drafts, not legal advice.
