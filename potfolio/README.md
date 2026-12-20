# Swaraj Singh — Portfolio

A Next.js App Router portfolio for fashion film, photography, and visual design. The interface uses GSAP, ScrollTrigger, SplitText, and Lenis for motion and scrolling.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Before deploying, run:

```bash
npm run lint
npm run build
```

## Project structure

```text
src/
  app/                  App Router pages, API routes, metadata, and global styles
  components/
    layout/             Navbar, mobile menu, cursor, scroll progress, footer
    sections/           Home, about, work, and contact page compositions
    ui/                 Reusable text/image reveals, buttons, counters, marquee
  context/              Persistent route-transition and Lenis contexts
  data/                 Site navigation, project data, and page copy
  hooks/                Lenis, media-query, and pointer helpers
  lib/                  Animation constants and contact-delivery integration
  libs/                 Shared GSAP plugin registration
```

## Add a project

Add a record to `src/data/projects.js` with a unique `slug`, title, category, year, description, cover/hero image URLs, and gallery URLs. The home carousel and work index use this data automatically; the project route creates static params and page metadata from the same list. Unknown slugs render the site’s not-found page.

Remote portfolio images currently use Unsplash. Add any additional remote image hosts to `images.remotePatterns` in `next.config.mjs`.

## Add a navigation page

Add the `{ label, href }` entry to `navigation` in `src/data/navigation.js`, then create `src/app/<route>/page.js` and page content as needed. The desktop and mobile navs use the shared list. Keep page metadata in the route’s `page.js`; the root title template appends the site name.

## Motion and design tokens

- Animation durations, easing, Lenis settings, cursor sizing, and carousel dimensions are centralized in `src/lib/constants.js`.
- Colors, fluid typography, spacing, and CSS easing tokens are in `src/app/globals.css` under `@theme`.
- GSAP plugins are registered once in `src/libs/gsap.js`.
- Page links use the persistent strip transition in `src/context/TransitionContext.jsx`. Browser back/forward navigation remains native.
- Interactive motion should honor `prefers-reduced-motion` through `useReducedMotion` and the global CSS fallback.

## Contact delivery

The contact form posts to `/api/contact`, which validates the payload on the server. Email delivery is intentionally disabled until a provider is selected: `src/lib/email.js` is the single integration point and currently returns an explicit 503 response instead of claiming a message was sent.

Copy `.env.example` to `.env.local` when configuring deployment settings. Add the provider credentials there and implement delivery in `sendContactEmail` before enabling success responses. No email credentials are required to run the portfolio locally.
