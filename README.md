# Nilazo

The website of Nilazo, a digital solutions agency: an interactive 3D site with a portfolio, an enquiry form and a private admin area.

**We Build Digital. We Engineer Growth.**

![The Nilazo home page: a white 3D workshop, dashboard, robot and phone shop joined by orange lines](docs/screenshots/hero.webp)

## Contents

- [What it does](#what-it-does)
- [Screenshots](#screenshots)
- [Built with](#built-with)
- [Run it on your computer](#run-it-on-your-computer)
- [Settings](#settings)
- [Change the content](#change-the-content)
- [Project structure](#project-structure)
- [How the 3D adapts](#how-the-3d-adapts)
- [Security](#security)
- [Put it online](#put-it-online)
- [Before launch](#before-launch)
- [Credits and rights](#credits-and-rights)

## What it does

- **3D scenes** that respond to the cursor and to scrolling, with a different illustration for each of the six services.
- **An interactive map of the services** that shows how each one works with the others.
- **A portfolio** with a page for each project. Demonstration projects are clearly labelled and can be tried on the page.
- **An enquiry form** that checks each field, saves to a database and can also send an email.
- **An admin area** at `/admin` to add projects, upload pictures and read enquiries.
- **Layouts for phones, tablets and computers**, with keyboard support, reduced motion and still pictures where 3D is not available.
- **Search engine basics**: page descriptions, a sitemap, `robots.txt` and a sharing image.

## Screenshots

| Services | How the services connect |
| --- | --- |
| ![Service cards with 3D illustrations](docs/screenshots/services.webp) | ![Six 3D platforms connected to a central hub](docs/screenshots/ecosystem.webp) |
| **Portfolio** | **On a phone** |
| ![The Zani Eatery project in the portfolio](docs/screenshots/portfolio.webp) | ![Three phone screens from the site](docs/screenshots/mobile.webp) |

## Built with

| Part | Tools |
| --- | --- |
| Site | Next.js 16, React 19, TypeScript, Tailwind CSS 4 |
| 3D | Three.js, React Three Fiber |
| Motion | GSAP, Framer Motion, Lenis |
| Data | PostgreSQL |
| Email (optional) | Resend |

## Run it on your computer

You need [Node.js](https://nodejs.org) 20.12 or newer. PostgreSQL is only needed for enquiries and the admin area.

```bash
git clone https://github.com/Zola-code/nilazo-website.git
cd nilazo-website
npm install
npm run dev
```

Open <http://localhost:3000>. Without a database the site still works, and the enquiry form tells visitors that it is unavailable.

To turn on enquiries and the admin area:

1. Copy the example settings: `cp .env.example .env.local`
2. In `.env.local`, fill in `DATABASE_URL`, `APP_SECRET` and `ADMIN_PASSWORD`.
3. Create the tables: `npm run db:migrate`
4. Restart `npm run dev`, then sign in at <http://localhost:3000/admin>.

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the site for development |
| `npm run build` | Builds the site for production |
| `npm start` | Runs the production build |
| `npm run typecheck` | Checks the TypeScript code |
| `npm run db:migrate` | Creates or updates the database tables |

## Settings

Settings are environment variables. Keep them in `.env.local`, which Git ignores. Never commit passwords or keys.

| Variable | Needed for | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Launch | The full address of the site, such as `https://example.com` |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Contact details | Hidden on the site if empty |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Contact details | Digits only, with the country code |
| `NEXT_PUBLIC_LINKEDIN_URL`, `NEXT_PUBLIC_INSTAGRAM_URL`, `NEXT_PUBLIC_FACEBOOK_URL` | Footer links | Hidden if empty |
| `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` | Analytics | Optional and cookie-free |
| `DATABASE_URL` | Enquiries and admin | A PostgreSQL address |
| `DATABASE_CA_CERT` | Database | Only for a private certificate authority |
| `APP_SECRET` | Enquiries and admin | At least 32 random characters: `openssl rand -hex 32` |
| `ADMIN_PASSWORD` | Admin | At least 12 characters |
| `RESEND_API_KEY`, `ENQUIRY_FROM`, `ENQUIRY_TO` | Enquiry emails | Optional |

`NEXT_PUBLIC_` values are visible to visitors and are fixed when the site is built.

## Change the content

| To change | Go to |
| --- | --- |
| Services, process, FAQ and most wording | `src/lib/content.ts` |
| Section headings and layout | `src/components/sections/` |
| Projects | `/admin` on the running site, or `src/lib/projects.ts` |
| Colours, on the page and in every 3D scene | `src/lib/brand.ts` |
| Fonts | `src/app/globals.css` |
| 3D models and scenes | `src/three/` |

Real projects appear before the demonstrations, which drop away once there are four real ones.

After changing colours or 3D models, update the still pictures while the site is running. This needs Chrome:

```bash
CHROME=/path/to/chrome node scripts/render-posters.mjs http://localhost:3000
```

## Project structure

```text
db/migrations/     Database tables
docs/screenshots/  Pictures used in this README
preview/           Entry point for a static preview (scripts/build-preview.mjs)
public/            Logo, project pictures and 3D stills
scripts/           Database, font, preview and still picture tools
src/app/           Pages, admin area and API routes
src/components/    Page sections, forms and interface parts
src/fonts/         Heading font and its licence
src/lib/           Content, colours, projects, database and validation
src/three/         3D scenes, models and materials
```

## How the 3D adapts

- **Capable computers** get the full effects, with ambient occlusion and depth of field.
- **Phones, tablets and modest computers** get lighter materials and a lower resolution.
- **Reduced motion, data saver, no WebGL or a very low frame rate** get still pictures.

Add `?3d=high`, `?3d=low` or `?3d=off` to the address to try each one. Scenes load as they come near the screen and pause when they leave it.

## Security

- The server checks every enquiry again, whatever the browser sent.
- Enquiries are limited to five every 15 minutes per visitor, with a hidden field that catches bots.
- Requests from other websites are refused.
- Visitor addresses are stored only as a one-way code.

## Put it online

**Vercel:** import this repository, add the settings above, and run `npm run db:migrate` once with the production `DATABASE_URL`.

**Docker:**

```bash
docker build --build-arg NEXT_PUBLIC_SITE_URL=https://example.com -t nilazo .
docker run -p 3000:3000 --env-file .env.production nilazo
```

Pass the other `NEXT_PUBLIC_` values as build arguments too. Create `.env.production` with the rest, without quotation marks around the values. Run the container behind a proxy that sets `X-Forwarded-For` and `X-Forwarded-Host` itself.

`GET /api/health` reports whether the site and its database are working.

## Before launch

- [ ] Add the contact email, WhatsApp number and social links
- [ ] Set the domain in `NEXT_PUBLIC_SITE_URL`
- [ ] Have the Privacy Policy and Terms reviewed. They are drafts, not legal advice.
- [ ] Send a test enquiry and check that it arrives

## Credits and rights

Text is set in [Unbounded](https://github.com/googlefonts/unbounded). Headings use Nilazo Display, a version of Unbounded redrawn for this site with `scripts/build-font.py`. Both are under the SIL Open Font License, included in `src/fonts/OFL.txt`.

No licence is given for reusing the rest of this repository. The Nilazo name and logo belong to Nilazo, and the Zani Eatery name, logo and photos belong to their owner.
