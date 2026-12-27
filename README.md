# Aarya Patel — Portfolio

A single-page portfolio for **Aarya Patel, AI/ML Engineer**, built with Next.js (App Router), React, Tailwind CSS v4, TypeScript, and Framer Motion.

The visual language — deep maroon, warm gold, heavy display type, outlined numerals, segmented capability bars, alternating project gallery, timeline cards, and a split footer with a marquee — follows the "Personal Portfolio Website Design" editorial layout, with all imagery replaced by custom typographic/SVG artwork (no personal photos).

## Sections

1. **Hero** — left-aligned oversized name (both lines in off-white), rotating role titles, Resume + scroll-to-explore actions
2. **About Me** — profile card + four count-up stat cards (old portfolio architecture) and a scrolling toolkit marquee
3. **Skills & Capabilities** — capability poster, animated segmented proficiency bars, and four "What I Bring" rows with tools
4. **Featured Projects** — alternating gallery for EmoSense, AutoML Framework, and CareerLens with custom SVG covers
5. **Open Source** — seven merged pull requests across three repositories
6. **Education** — foundation card, ML Specialization, Smart India Hackathon 2025, B.Tech AI/ML with CGPA
7. **Dev Activity** — live GitHub contribution graph and LeetCode stats + submission heatmap
8. **Contact** — validated contact form delivered by email, plus footer panel and marquee band

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
npm run build   # production build
npm run start   # serve the production build
npm run lint    # eslint
```

## Environment variables

Create `.env.local` (already present locally, not committed):

| Variable | Required | Purpose |
| --- | --- | --- |
| `RESEND_API_KEY` | Yes (for contact form) | Sends contact form submissions through Resend |
| `CONTACT_INBOX` | No | Overrides the delivery inbox (defaults to the site owner's inbox) |
| `NEXT_PUBLIC_SITE_URL` | No | Canonical URL for metadata, sitemap, robots and OG tags |

## Content

All personal content — profile, skills, projects, open-source pull requests, education, socials and footer links — lives in [`src/data/portfolio.ts`](src/data/portfolio.ts). Updating that file keeps the page, JSON-LD, API routes and contact form in sync.

## API routes

- `GET /api/github` — scrapes the public GitHub contribution calendar and profile stats (cached 1 hour)
- `GET /api/leetcode` — fetches solved-problem stats and the submission calendar from LeetCode's GraphQL endpoint (cached 1 hour)
- `POST /api/contact` — validates with Zod, rate-limits (3 requests / 10 min / IP) and sends an email via Resend

## Project structure

```
src/
  app/                 layout, page, global styles, metadata routes, OG image, API routes
  components/
    activity/          GitHub + LeetCode panels (client, live data)
    art/               skills poster, project covers
    forms/             contact form (react-hook-form + zod)
    sections/          hero, about, skills, projects, open-source, education,
                       dev-activity, contact, footer
    ui/                CTA button, reveal animation, skill bars, typing text
  data/portfolio.ts    single source of truth for content
  lib/                 schemas, rate limiting, site URL, utilities
```
