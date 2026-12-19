# Servamus Law — Website

*We Serve. We Protect. We Prevail.*

An editorial website for Servamus Law, built with **Next.js 16 (App Router)**, **React 19** and **TypeScript**. Every page is generated as static HTML at build time; only the two form endpoints run on the server.

Every piece of firm content lives in plain JSON files under `/content`. All firm-specific facts are **clearly marked placeholders**. See [PLACEHOLDERS.md](PLACEHOLDERS.md) for the full list of information Servamus needs to supply.

---

## 1. Run locally

Requirements: **Node.js 20.9 or later** (developed on Node 24).

```bash
npm install
npm run dev          # http://localhost:3000
```

Other scripts:

| Command | Purpose |
| --- | --- |
| `npm run build` | Production build (type-checks and pre-renders all pages) |
| `npm start` | Serve the production build locally |
| `npm run typecheck` | TypeScript check only |
| `npm run brand` | Regenerate the wordmark/monogram SVGs (see §5) |

Copy `.env.example` to `.env.local` to configure the site URL, form delivery and analytics.

---

## 2. Project structure

```
content/                  ← ALL editable content (JSON, CMS-ready)
  site.json               firm name, tagline, contact details, LinkedIn, pre-launch flag
  home.json               hero words, introduction, contact invitation
  we-are.json             the "We Are" narrative (order, visibility, layout, copy)
  firm.json               overview, philosophy, approach, values, history
  careers.json            careers page copy
  legal.json              privacy, disclaimer, terms, cookie policy templates
  practice-areas/*.json   one file per practice area
  people/*.json           one file per lawyer
  insights/*.json         one file per article / update / event
  vacancies/*.json        one file per open role (files starting with "_" are ignored)
public/
  brand/                  standalone logo files (SVG): stacked, inline, monogram, favicon
  admin/                  Decap CMS (content editor UI)
scripts/build-wordmark.mjs  converts the type lockups into SVG outlines
src/
  app/                    routes (App Router). Each folder is a URL.
    api/enquiry, api/careers   form endpoints (validation, spam protection, delivery)
    search-index.json          static global-search index
    sitemap.ts, robots.ts      SEO
  components/
    brand/                Wordmark + Monogram (generated outlines, currentColor)
    layout/               Header (mega menus, mobile drawer), Footer
    home/                 Hero, FluidBackground (WebGL), WeAre narrative
    search/               Global search dialog
    insights/ people/     listings, filters, article body, share controls
    forms/                EnquiryForm, CvForm
    ui/                   PageHeader, Portrait, ArchPlate, RowSection, JsonLd …
  lib/
    content.ts            server-only loaders (reads /content)
    content-shared.ts     types, taxonomies, helpers (client-safe)
    nav.ts                primary navigation (practice areas are generated)
    search.ts             search-index builder
    validation.ts         shared form validation
    deliver.ts            email/webhook delivery + rate limiting
  styles/
    tokens.css            DESIGN TOKENS — colour, type scale, grid, spacing, motion
    base.css              reset, type primitives, links, buttons, reveals
    layout.css            header, mega menu, drawer, search, footer
    home.css              hero and We Are compositions
    pages.css             internal page templates and forms
```

---

## 3. Design system

All values live in `src/styles/tokens.css`.

**Colour.** White `#FFFFFF` and soft white `#F7F8F9` are dominant. Cool grey `#E8ECEF` and pale blue `#DCE4EA` are used for dividers and quiet bands. Charcoal `#202831` is the primary text colour and the footer background; muted grey `#66717B` is secondary text. Slate blue `#405D74` is for links and small labels. Steel blue `#879DAD` and light blue-grey `#C2CFD9` are decorative only, because they are too light for small text. All text colours meet WCAG AA on their backgrounds.

**Type.** *Cormorant Garamond* (editorial serif) is used for statements, headings, lawyer names and "We Are". *Inter* (sans) is used for navigation, body text, labels and forms. Both are open-licensed (SIL OFL) and self-hosted at build time by `next/font`, so no request goes to Google at runtime. Licensed alternatives such as Canela or Neue Haas Grotesk can be dropped in by changing the two imports in `src/app/layout.tsx`.

**Grid.** Content is 1440px wide at most, with fluid margins of 20–72px and a 12-column grid with 16–32px gutters. Articles keep a ~65ch measure, portraits use a 4:5 ratio, and editorial images use 4:5, 3:4 or 16:10.

**Motion.** The hero is the only continuous motion. Elsewhere, headings and images get gentle scroll-linked reveals (CSS `animation-timeline: view()`). This is progressive enhancement: content is never hidden where the feature isn't supported, and nothing animates when the visitor prefers reduced motion.

### The hero
- **Fixed "We".** "We" is a separate, static element. The three words share one CSS grid cell, so the slot is always as wide as the longest word, which means zero layout shift. Each word reveals vertically through a soft mask, holds for 3.6 seconds, then slides on.
- **Background.** One WebGL fragment shader draws domain-warped noise in the brand palette, like light moving through glass or water. To stay light it renders at 35–50% resolution and is capped at about 30fps. It pauses when off-screen, when the tab is hidden, or when the visitor presses **Pause motion**.
- **Fallbacks.** With reduced motion, the background shows a single static frame and the words crossfade without movement. Without WebGL, a composed CSS gradient remains.
- **Screen readers.** They hear the full tagline once, as the page's `<h1>`.

---

## 4. Content management

### Editing the JSON directly
Edit any file in `/content` and redeploy. In development, changes appear on refresh.

- **Add a lawyer:** copy a file in `content/people/`, change `slug`, and fill in the fields. Put the portrait in `public/images/people/` and set `"portrait": "/images/people/name.jpg"`.
- **Add a practice area:** copy a file in `content/practice-areas/`. It appears automatically in the navigation, the homepage index, search and the sitemap.
- **Add an insight:** copy a file in `content/insights/`. The body is a list of blocks (`p`, `h2`, `h3`, `ul`, `quote`).
- **Open a vacancy:** copy `content/vacancies/_example-vacancy.json` to a name without the underscore and set `"published": true`. With no vacancies, the careers page shows a considered empty state.
- **Reorder or hide "We Are" sections:** reorder the `sections` array in `content/we-are.json`, or set `"enabled": false`. `variant` chooses the layout.
- **Hide anything:** set `"published": false`.

### Decap CMS (browser-based editor)
A ready configuration is in `public/admin/`. It edits the same JSON files through Git, with a drafts → review → publish workflow.

1. Push the project to a GitHub repository.
2. In `public/admin/config.yml`, set `backend.repo` to `owner/repository`.
3. Set up authentication. Either:
   - **Netlify:** enable Identity + Git Gateway and change `backend.name` to `git-gateway`, or
   - **Any host:** deploy a Decap OAuth provider (e.g. the `decap-proxy` Cloudflare Worker), register a GitHub OAuth app, and add `base_url` under `backend`.
4. Editors sign in at `https://your-domain/admin/`. Only people with write access to the repository can publish, which protects administrative access.

To edit locally without auth, uncomment `local_backend: true`, run `npx decap-server` in one terminal and `npm run dev` in another, then open `http://localhost:3000/admin/`.

> Moving to a headless CMS (Sanity, Contentful, Storyblok) later means replacing only the loader functions in `src/lib/content.ts`. Every component consumes the typed shapes in `content-shared.ts`.

---

## 5. Brand assets

The wordmark is a **provisional identity**, to be replaced with approved artwork if the firm commissions one.

- **Divider lockup (header, footer) — the primary mark:** SERVAMUS | LAW. Both words in Cormorant Garamond Medium at the same size, tracked +340, divided by a hairline rule that runs slightly beyond the cap height. LAW is tinted slate blue (mist on dark backgrounds).
- **Stacked lockup (secondary assets):** SERVAMUS in Cormorant Garamond Medium, tracked +160, with LAW in Inter Medium centred between two hairline rules beneath it.
- **Monogram (favicon, compact states, social avatars):** a geometric S made of two tangent arcs, with the upper bowl slightly smaller than the lower.

All are true SVG outlines, so they don't depend on fonts. Files are in `public/brand/`, including light versions for charcoal and slate backgrounds. To adjust the proportions, edit the constants in `scripts/build-wordmark.mjs` and run `npm run brand`.

---

## 6. Form delivery (external configuration required)

Both forms (`/contact` enquiry, `/careers` CV) are fully implemented: validation, accessible error messages, success and error states, spam protection, and a privacy/no-lawyer-client-relationship notice. Spam protection is a honeypot field, a minimum fill time and per-IP rate limiting.

**They need one delivery method configured before launch.** Set these in `.env.local` or your host's environment settings:

**Option A — email via [Resend](https://resend.com)** (recommended)
```
RESEND_API_KEY=re_xxxxxxxx
MAIL_FROM_EMAIL=website@your-domain        # domain must be verified in Resend
ENQUIRY_TO_EMAIL=enquiries@your-domain
CAREERS_TO_EMAIL=careers@your-domain       # optional; falls back to ENQUIRY_TO_EMAIL
```
CVs arrive as email attachments.

**Option B — webhook** (Zapier, Make, n8n, an internal system)
```
ENQUIRY_WEBHOOK_URL=https://…
CAREERS_WEBHOOK_URL=https://…
```
Each submission is POSTed as JSON. CVs are base64-encoded.

**Behaviour when unconfigured:**
- In development, submissions are accepted and logged, and the success message shows a "delivery not configured" note.
- In production, the endpoints return *503*, and the form shows a clear "not yet available" message with the firm's email address as an alternative.

**Recommended hardening for production traffic:** add Cloudflare Turnstile or hCaptcha to both forms, and replace the in-memory rate limiter in `src/lib/deliver.ts` with a shared store such as Upstash Redis.

---

## 7. SEO, accessibility and privacy

**SEO**
- Per-page titles, descriptions and canonical URLs, plus Open Graph and Twitter metadata.
- Article metadata (author, published time).
- `sitemap.xml` and `robots.txt` are generated from content.
- JSON-LD: `LegalService` for the firm (address, phone and email are added automatically once real values are entered), `Person` for profiles and `Article` for insights.
- **Pre-launch protection:** while `"prelaunch": true` in `content/site.json`, every page is `noindex` and `robots.txt` disallows crawling, so placeholder content can't be indexed. **Set it to `false` at launch.**

**Accessibility**
- Semantic landmarks, a skip link and a logical heading hierarchy.
- Dropdowns are disclosure buttons with `aria-expanded`. They support Escape (focus returns to the trigger), ArrowDown into the panel and arrow keys within it, close on click-outside, and stay open while the pointer moves into them.
- Search uses a native `<dialog>` (focus trap, Escape) with combobox semantics and an announced result count. It opens with Ctrl/⌘ + K or `/`.
- Focus is always visible.
- Forms have labels, error summaries that receive focus, `aria-invalid`, and `aria-describedby` hints.
- Motion respects reduced-motion settings, and the hero has a pause control.

**Privacy**
- The site sets no cookies.
- Optional cookieless analytics: set `NEXT_PUBLIC_PLAUSIBLE_DOMAIN`. If cookie-based analytics or a map embed are added later, add a consent banner and update the Cookie Policy.

**Security headers** (in `next.config.ts`): HSTS, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy` and `Permissions-Policy`.

---

## 8. Deployment

**Vercel (simplest)**
1. Push to GitHub and import the repository at vercel.com/new. The framework is detected automatically.
2. Add the environment variables from §6, plus `NEXT_PUBLIC_SITE_URL=https://www.your-domain`.
3. Add the custom domain. HTTPS is provisioned automatically.

**Any Node host**
1. Run `npm ci && npm run build`.
2. Run `npm start` (port 3000) behind a reverse proxy that terminates HTTPS.

**Netlify** works with its Next.js runtime, and pairs naturally with Decap's Git Gateway.

**Before launch**
1. Complete [PLACEHOLDERS.md](PLACEHOLDERS.md).
2. Configure form delivery.
3. Set `NEXT_PUBLIC_SITE_URL`.
4. Set `prelaunch` to `false`.
5. Submit `sitemap.xml` in Google Search Console.

**Maintenance**
- Run `npm outdated` monthly and update.
- Content lives in Git, so history and backups are inherent. Enable branch protection on `main`.

---

## 9. Testing completed

Checked in Chromium (the app's built-in browser) at 375px, 1024px, 1280px and 1440px:

- `npm run build` passes: TypeScript clean, all 38 routes generated.
- **Hero:** "We" was measured at identical position and size across a full cycle. The word slot width is constant and the text below doesn't move (zero layout shift). The words cycle Serve → Protect → Prevail. The shader renders, and the fallback and reduced-motion paths work.
- **Navigation:** desktop mega menus open on hover and click and close on Escape (focus returns to the trigger). The mobile drawer and accordion work. The header turns compact on scroll.
- **Search:** Ctrl+K opens it, results are grouped, and arrow keys plus Enter navigate.
- **Filters:** people (role, practice area) and insights (category, practice area, author, year, keyword) filter correctly. Filter state lives in the URL, so it's shareable and nav links like `/insights?category=…` work.
- **Enquiry form:** client validation and error summary work. The API returns 422 for invalid data, quietly drops honeypot and too-fast submissions, and accepts valid ones (development mode).
- **Layout:** no horizontal overflow at 375px on any page.

**Not yet tested:**
- Safari, Firefox and Edge on real devices. The code avoids engine-specific features, and scroll-linked reveals degrade gracefully where unsupported.
- Real email/webhook delivery, which needs credentials.
- Decap CMS sign-in, which needs a repository and an OAuth provider.
- The hero animation on low-power mobile hardware.
