# PLAN.md: alperenkarakaya.com rebuild

Status: **Phase 3 done; waiting for copy feedback on /dev/content before phase 4.**

### Decisions log
- 2026-12-09: Plan approved. D1 = A (Signal → Insight + title block + learned callouts), D3 = A (Phosphor Amber), D4 = A (Cloudflare Pages), **D5 = A (EN only at launch, TR later)**, **D6 = B (quiet easter egg, ⌘K only)**.
- 2026-12-09: **Display face = Funnel Display** (D2 modified: Funnel Display / Atkinson Hyperlegible Next / JetBrains Mono).
- Journey uses parallel lanes for overlapping roles and is the main signal moment; the hero trace stays subtle. Every journey segment must read without animation.
- "NFT fan" dropped from the hero; Web3 lives in the About story. Public CV PDF is generated without the phone number.
- 2026-12-09: Content split into **Experience** (work, independent) and **Programs & Academies**. Google AI & Technology Academy: Trainee, 12/2025–10/2026. McKinsey Forward, KYB Digital Academy and Commencis CloudCamp added as programs (details pending).
- 2026-12-09, **journey lanes** (mirrors the Experience / Programs split):
  - **CH1 · Experience:** Web3 → BSH.
  - **CH2 · Programs:** every program. Google AI & Technology Academy and Microsoft AI Innovators are longer, more prominent segments linked to the case studies they produced (KOBI Assistant, Marketing Campaign Planner). McKinsey Forward, KYB Digital Academy and Commencis CloudCamp are short blips.
  - **Education (optional):** a faint background lane for EEE, 09/2021–07/2026, kept only if it adds no clutter; dropped otherwise.
  - Entries without dates (Web3 and SCA Social & TNC Group today) appear only once dates are known; until then Web3 is drawn as an undated lead-in on CH1. That placement is a design call to confirm in phase 4.
- 2026-12-09, **queued for phase 4** (anti-template pass): sentence-case labels (no letter-spaced all caps); no middle-dot joined text; mono labels only where they carry information (CH1/CH2 channel names on the journey stay); dark theme moves from near-black to a visibly tinted cool graphite, then the contrast check runs again.
- 2026-12-10, **command palette on Preact, not React** (new runtime deps: `preact`, `@astrojs/preact`). React + react-dom is about 58 KB gzipped, over the 45 KB cap set in §5, so the fallback named there applies, written directly against Preact (no compat layer). The whole island is about 12 KB gzipped and loads on idle. It is still the only framework island.
- 2026-12-10, **CV PDF** is generated from `/cv` by `npm run cv:pdf` (print stylesheet, Playwright Chromium, already a dev dependency) instead of being supplied by hand. `npm run privacy` (part of `verify`) scans the build for the phone number and a deny-list, both read from the git-ignored private folder.
- 2026-12-10, **OG images** are rendered by `npm run og` with the installed Playwright Chromium from the built pages (the site's own fonts and trace) into `public/og/*.png`, and committed. No image library (satori/resvg) and nothing extra runs on Cloudflare. Sitemap and robots.txt are plain Astro endpoints, so no `@astrojs/sitemap`. RSS waits for the first note (the notes collection is empty).
Sources used: the brief and my CV (kept private, outside the repo).
Open decisions are tagged **[D1]…[D6]**. Each has options and a recommendation; decisions are logged as they are made.

---

## 1. Concept

### The story
A non-linear path: **Web3 markets → enterprise data plumbing → applied AI agents**, with an electrical engineer underneath. The site should make that path the main event. Every visitor should leave knowing three things:
1. I turn raw, noisy input into decisions: markets, data pipelines, PD spectra, invoice photos.
2. I got here the unusual way, and that's an advantage.
3. I'm honest about what I don't know yet, and that's why I keep getting better.

### [D1] Three directions (recommendation: **A, with the title-block detail from B**)

**A. Signal → Insight (refined from the brief)**
The site works as a signal chain: *input → conditioning → processing → output*.
- The hero trace starts as noise and settles into a clean waveform. The H1 sits on the trace's baseline as real HTML text, not text drawn on the canvas.
- The journey is one continuous trace, and its **waveform changes character per era**: spiky and irregular for Web3 (markets), a square wave for BSH (digital data transmission), a rising, cleaner trace for Google, and a modulated carrier for Microsoft (agents on top of cloud). The shape of the line tells the story before you read a word.
- Section labels borrow from instrument UI, set in mono: `CH1 · PROJECTS`, `CH2 · JOURNEY`. This is used sparingly.
- *Why it's mine:* the metaphor is literally my degree plus my BSH work (data transmission) plus the PD detector (spectra). It isn't borrowed.

**B. The Schematic**
The site reads like an engineering drawing sheet: a title block in the footer (`DRAWN BY A. KARAKAYA · REV 2026.12 · SHEET 1/1`), components with reference designators (`U1 KOBI Assistant`), projects shown as "datasheets", and the journey as a block diagram.
- *Pros:* very distinctive and calm, with a strong grid. *Cons:* static, and it can drift into cosplay. It says less about AI and transformation.

**C. Lab Notebook**
Graph-paper texture, margin annotations in a second hand, crossed-out first guesses ("~~I thought I knew AI~~ → went deeper"). Built around the humility line.
- *Pros:* the warmest voice and the most human. *Cons:* weakest "engineer" signal, and it is hard to keep crisp at 95+ Lighthouse with texture assets.

**Recommendation:** use **A** as the backbone. Borrow B's title block for the footer and B's datasheet layout for the case-study "spec" sidebar. Use C's annotation style for one tasteful thing: the "what I learned" callouts in case studies.

### Signature moments (all must degrade gracefully)
| Moment | Behaviour | Reduced motion / no JS |
|---|---|---|
| Hero trace | Canvas 2D. Noise decays into a clean waveform over about 1.4s, and scroll progress keeps cleaning it. The cursor acts as a scope cursor: a vertical line with a mono readout (`t=…  v=…`). Pauses offscreen and in background tabs. | A static, pre-rendered inline SVG of the clean trace (generated at build time, the same path math) |
| Journey trace | SVG path that draws in on scroll (`stroke-dashoffset`). Nodes are `<button>`s with `aria-expanded`, and hover/focus/tap opens a detail panel. Horizontal on ≥1024px, vertical on mobile. | Full trace is drawn. Details render as a plain, readable list (the semantic `<ol>` is the source and the SVG is decoration). |
| Architecture diagrams | SVG diagrams authored as data (nodes + edges). Packets travel along the edges when the diagram scrolls into view. Focusing a node highlights its edges and shows a caption. | Static diagram with a text description underneath (also the a11y alternative) |
| ⌘K palette | Navigate, copy email, switch language, toggle theme, open CV PDF, and **`gm`** (see easter egg) | Every action is also reachable from the normal UI |
| 404 | "Signal lost": a flatlined trace with an occasional glitch, the mono readout `NO CARRIER · 404`, and links to the main routes | Static flatline |
| Easter egg [D6] | Typing `gm` anywhere outside an input (or running it from ⌘K) briefly turns the trace into a jagged "2021 candle chart" and shows a toast: `gm. I started here.` Text only, with no NFT art. | Toast only |

---

## 2. Information architecture

```
/                       Hero → Intro → Featured projects (3) → Journey → Skills → Certificates → Contact
/projects               All projects (index), filterable later if the list grows
/projects/[slug]        Case study (MDX)
/about                  Long story · how I work · what I'm looking for now
/cv                     HTML resume + PDF download (phone-free version)
/notes, /notes/[slug]   MDX notes, built but hidden behind a flag until the first note exists
/uses                   Optional; hidden behind a flag until content exists
/404                    Signal lost
/rss.xml, /sitemap-index.xml, /robots.txt, /og/[...].png
/tr/...                 Mirror of everything above if TR is approved [D5]
```

**Home order rationale:** recruiters scan for proof first (projects), then the path (journey). The journey sits *after* the featured projects so the "why me" story lands once the visitor has seen that I can ship. The hero line plus the intro already tease the path.

**Featured three:** KOBI Assistant, Marketing Campaign Planner, Partial Discharge Detector (the EE × AI one). AlpBank and the Investment Calculator go in `/projects` as compact cards. They still get case-study pages, but short ones.

**Navigation:** Work · About · CV · (Notes), plus a theme toggle, a language toggle, and a ⌘K hint. The header is sticky, minimal, and 56px tall. The footer holds the title block: email (copy button), LinkedIn, GitHub, RSS, revision date, and the "Built with Astro, no template" line.

---

## 3. Design system

### 3.1 Typography [D2]
Every option is OFL-licensed, self-hosted, and subset to Latin + Latin-Ext (Turkish needs `ğ ş ı İ ç ö ü`, so this is verified in Phase 2).

| | Display | Text | Mono |
|---|---|---|---|
| **Pairing A (recommended): "Bench"** | **Bricolage Grotesque** (variable opsz/wdth/wght; ink traps give it character at large sizes and keep it calm when small) | **Atkinson Hyperlegible Next** (designed for legibility, with distinct `Il1` and `0O`; an a11y story that fits me) | **JetBrains Mono** (tabular figures, good for instrument readouts) |
| **Pairing B: "Datasheet"** | **Fraunces** (soft optical-size serif, editorial and warm) | **Source Sans 3** | **IBM Plex Mono** |

A feels engineered and contemporary. B feels editorial and more "writer". A suits the signal concept better.

**Type scale** (fluid, Utopia-style, 320→1440px; ratio 1.2 on mobile → 1.333 on desktop; base 17→19px):
```
--step--2  ~0.69→0.70rem   mono micro-labels (CH1 ·), captions
--step--1  ~0.83→0.89rem   meta, tags, footnotes
--step-0   ~1.06→1.19rem   body
--step-1   ~1.27→1.58rem   lead / card titles
--step-2   ~1.53→2.11rem   h3
--step-3   ~1.83→2.81rem   h2
--step-4   ~2.20→3.75rem   page titles
--step-5   ~2.64→5.00rem   hero display
```
Rules: body measure 62–68ch; line-height 1.55 for body, 1.05–1.15 for display; display tracking −0.02em; mono labels uppercase with +0.06em tracking; `font-variant-numeric: tabular-nums` on dates and readouts.

### 3.2 Colour tokens [D3]
One accent. Light and dark are designed separately: light is warm "paper datasheet", dark is cool "bench at night". All values are OKLCH. **Every pair is contrast-checked in Phase 2 (AA: 4.5 for text, 3 for UI and large text), and the values below get adjusted if they fail.**

Accent option A (recommended), **Phosphor Amber**: references amber P3-phosphor scopes without the hacker-green cliché. It is warm, rare in dev portfolios, and reads well on both themes.
Accent option B, **P7 Cyan**: the blue-white phosphor of old radar scopes. Cooler and more "AI", but more common.

| Token | Light | Dark | Use |
|---|---|---|---|
| `--bg` | `oklch(97.6% .006 85)` paper | `oklch(16.5% .008 255)` graphite | page |
| `--surface` | `oklch(99.2% .004 85)` | `oklch(20.5% .009 255)` | cards, panels |
| `--ink` | `oklch(22% .012 255)` | `oklch(94% .008 85)` | body text |
| `--ink-muted` | `oklch(47% .012 255)` | `oklch(72% .010 255)` | meta |
| `--line` | `oklch(88% .008 85)` | `oklch(30% .010 255)` | rules, grid, borders |
| `--grid` | `oklch(93% .006 85)` | `oklch(22% .008 255)` | faint scope graticule |
| `--accent` | `oklch(60% .150 58)` burnt amber | `oklch(81% .150 75)` phosphor amber | traces, focus ring, active |
| `--accent-text` | `oklch(50% .135 52)` | `oklch(84% .130 78)` | accent text at small size (AA) |
| `--accent-wash` | accent @ 10% | accent @ 14% | selection, hover wash |
| `--focus` | `= --accent-text`, 2px ring + 2px offset | same | focus-visible |

Status colours (error/success) exist only as tokens for the 404 page and toasts, and are never decorative.
Theme: `prefers-color-scheme` by default, with a 3-way toggle (system/light/dark) persisted in `localStorage`. An inline blocking script in `<head>` (<300B) prevents the flash.

### 3.3 Spacing and grid
- Fluid space scale on a 4px base: `--space-3xs … --space-3xl` (4→8 … 64→128px), plus one-up pairs (`--space-s-l`) for responsive gaps.
- Grid: 4 columns under 640px, 8 columns at 640–1024px, 12 columns above that. Content max 72rem, gutter `--space-s-m`, page margin `max(--space-s, 4vw)`.
- Prose column: 8/12 columns. Case studies: 8 columns of prose + a 4-column sticky "spec sheet" sidebar (role, team, stack, links).
- A faint graticule (scope grid) appears **only** behind the hero and the diagrams, never as a page-wide background.
- Radii: 2px on most things (instrument-like). Cards have a 1px `--line` border, **no shadows, no glass**.

### 3.4 Motion principles
1. **Motion carries information.** Draw-ins show signal flow, and packets show data direction. Nothing moves only to decorate.
2. **Short:** 120ms for micro (hover), 200ms for UI (panels, palette), 320ms for layout and view transitions. The only long animation is the hero settling (~1.4s, once).
3. **One easing family:** `--ease-out: cubic-bezier(.2,0,0,1)`, `--ease-in-out: cubic-bezier(.6,0,.2,1)`.
4. **Nothing loops in your peripheral vision.** The hero trace idles at low amplitude, stops offscreen, and stops after 30s of no input.
5. **`prefers-reduced-motion: reduce`:** no draw-ins, no idle loop, no packets. Opacity-only or instant state changes. View transitions become an instant swap.
6. Page transitions use **native cross-document View Transitions** (`@view-transition { navigation: auto }`), which needs zero JS. The H1 and the project card title morph into the case-study title. Browsers without support just navigate.

---

## 4. Component list

**Layout:** `BaseLayout` (head, SEO, theme script, skip link, landmarks), `Header`, `Nav`, `Footer/TitleBlock`, `Section` (with mono channel label), `Container/Grid`, `Prose`.
**Primitives:** `ChannelLabel`, `Tag`, `Button/LinkButton`, `CopyEmail` (clipboard + `aria-live` toast), `ThemeToggle`, `LangToggle`, `Toast`, `ExternalLink` (icon + sr text), `DraftBadge` (dev-only, marks DRAFT copy and `TODO(alperen)`).
**Home:** `HeroTrace` (canvas island + SVG fallback), `Intro`, `ProjectCard` (featured and compact variants), `JourneyTrace` (+ `JourneyNode`, `JourneyPanel`), `SkillGroups`, `CertificateList`, `ContactCTA`.
**Case study:** `CaseLayout`, `SpecSheet` (sticky sidebar), `ArchDiagram` (data-driven SVG: nodes/edges/packets), `LearnedCallout` (notebook annotation style), `StackList`, `ProjectPager` (prev/next).
**Global:** `CommandPalette` (the only framework island, lazy, `client:idle` + loads on ⌘K), `NotFoundTrace`, `EasterEgg` (tiny listener, no framework).
**Build-time:** `og/[...slug].png.ts` (satori → resvg), `JsonLd` (Person, WebSite, CreativeWork per project), `rss.xml.ts`.

---

## 5. Tech stack and why

| Area | Choice | Why |
|---|---|---|
| Framework | **Astro** (latest stable at scaffold), `output: 'static'` | The site is content-first, Astro ships zero JS by default, MDX + typed content collections are first-class, and it has built-in i18n routing and a Fonts API. Next.js would add a React runtime to every page for no gain; there is no server-rendered data here. **I'm not arguing for Next.** |
| Language | TypeScript `strict` (`astro/tsconfigs/strictest`) | Content schemas catch missing fields at build time |
| Content | Content Layer collections + **Zod** schemas; MDX for long-form, JSON/YAML for structured data | Text can be edited without touching components |
| Styling | **Vanilla CSS + custom properties + `@layer`** (reset, tokens, base, layout, components, utilities), Astro scoped styles | The design *is* the token set, every component is bespoke, there is no build dependency, and it is easy to read in 2 years. Tailwind v4 would be fine too, but utility classes would hide the design system that this site's craft depends on. |
| Interactivity | Vanilla TS in Astro `<script>`s for the hero, journey, diagrams, copy, and theme. **One React island** (via `@astrojs/react`) for the command palette. | React is used only where it earns its weight (focus management, a fuzzy list). If the gzipped bundle is over 45KB I'll switch the palette to Preact via compat at no API cost. |
| Motion | CSS, WAAPI, IntersectionObserver, View Transitions. **No GSAP/Motion.** | Nothing here needs a timeline library |
| Graphics | Canvas 2D (hero) and SVG (journey, diagrams, 404, OG). No 3D. | Light, and crisp at any DPR |
| Fonts | Astro Fonts API (local provider) if stable at scaffold time, otherwise `@fontsource-variable/*` + `fontaine` for `size-adjust` metric-matched fallbacks. Preload only the display + text regular. | Zero CLS from fonts |
| SEO | `@astrojs/sitemap`, `@astrojs/rss`, hand-written `<SEO>` component (canonical, OG, Twitter, hreflang), JSON-LD | Indexable, unlike the current Wix `noindex` |
| OG images | Build-time endpoint: **satori + @resvg/resvg-js**, one template that draws the page's own mini-trace | Every page gets its own card, and the site stays static |
| Quality | ESLint (flat config, `eslint-plugin-astro`, `jsx-a11y`), Prettier, `astro check`, **Playwright** (screenshots at 375/768/1440 × light/dark + smoke tests), **@axe-core/playwright**, **Lighthouse CI** (mobile budgets) | Automates the definition of done |
| Deploy [D4] | **Cloudflare Pages** (recommended) or Vercel | Static site, so either works. Cloudflare: free, fast in TR, analytics without cookies, and DNS lives in the same place. **Moving DNS off Wix must preserve the MX records for `mail@alperenkarakaya.com`** (checklist in Phase 8). |
| Analytics | One flag `site.analytics: 'none' \| 'cloudflare' \| 'plausible' \| 'vercel'` in `src/config/site.ts` | Privacy-friendly, with a single switch |
| Package manager | npm (Node 24 is installed) | No extra tooling to install |

**Performance budget (home, mobile):** HTML+CSS < 35KB gz · JS on first load < 12KB gz (theme + hero + journey; the palette is lazy) · fonts ≤ 3 preloaded-or-swapped files, < 110KB total · no third-party requests except analytics · LCP element = the hero H1 (text, not canvas).

**Planned folder structure**
```
src/
  config/site.ts            name, email, socials, flags (notes, uses, i18n, analytics)
  content/
    projects/{en,tr}/*.mdx
    notes/{en,tr}/*.mdx
    experience.yaml  certificates.yaml  skills.yaml  profile.{en,tr}.yaml
  content.config.ts         Zod schemas
  i18n/{en,tr}.json         UI strings
  components/{layout,ui,home,case,global}/
  diagrams/*.ts             node/edge data per project
  layouts/  pages/  styles/{reset,tokens,base,layout,utilities}.css
  lib/                      trace math (shared by hero, SVG fallback, OG, 404), seo, i18n helpers
public/  fonts/ cv/ favicon.svg
tests/   e2e/ visual/
content-source/             original CV etc. (private files git-ignored)
```

---

## 6. Content model (Zod, abbreviated)

- **projects**: `title, slug, summary, context (event/org), role, team?, period?, stack[], featured, order, links{repo?,demo?,video?}, diagram?, cover?, copyStatus: 'draft'|'approved', lang`. Body sections: Problem → My role → Architecture → Stack → What I learned → Links.
- **experience**: `id, org, role, mode, location, start, end?, era: 'web3'|'enterprise'|'ai', waveform: 'noise'|'square'|'rise'|'carrier', highlights[], skills[], copyStatus`.
- **certificates**: `name, issuer, year?, url?, topics[]`.
- **skills**: groups → items (each item lists the experience/project ids that prove it, so nothing is padded).
- **notes**: `title, date, summary, tags[], draft`.
- **profile**: tagline, intro, about sections, "looking for", voice lines.

**Honesty guards:**
- Any string containing `TODO(alperen)` renders a visible dev-only badge. `npm run content:todo` lists them all.
- The production build **warns** (and with `STRICT_CONTENT=1` **fails**) if a `TODO(alperen)` or `copyStatus: draft` item would ship.
- The phone number never enters the repo. The CV PDF in `public/cv/` is a phone-free version you supply.

---

## 7. Phased build plan

Each phase ends with: `npm run build && npm run lint && npm run check`, Playwright screenshots (375/768/1440 × light/dark) that I review myself and fix, a commit with a clear message, and a short report to you.

| # | Phase | Output | Done when |
|---|---|---|---|
| 1 | **Plan + questions** | PLAN.md, `git init` | **You approve D1–D6 and answer what you can** |
| 2 | Scaffold + design system | Astro + TS strict, lint/format/check, CSS layers + tokens, fonts with fallbacks, `BaseLayout`/Header/Footer title block, theme toggle (no flash), a `/styleguide` page (dev-only) showing type, colour and spacing, local conventions file (git-ignored), Playwright harness | Contrast checks pass, zero CLS on the styleguide, screenshots clean |
| 3 | Content collections | Schemas + all source content entered as data (EN), DRAFT copy written, TODO markers, `content:todo` script | `astro check` green, every fact traceable to the CV or brief |
| 4 | Home | Static sections first → then hero trace, journey trace, copy-email, view transitions | Works with JS off, Lighthouse home ≥ 95 ×4 |
| 5 | Case studies | `CaseLayout`, SpecSheet, `ArchDiagram` engine + diagrams for KOBI, MCP (Marketing Campaign Planner) and PD Detector; short pages for AlpBank and the Calculator | Diagrams keyboard-accessible with text alternatives |
| 6 | About, CV, 404, ⌘K, i18n | `/about`, `/cv` (+ print stylesheet), 404, palette, easter egg, TR routes + hreflang (if approved) | Full keyboard pass, palette traps/restores focus |
| 7 | SEO/OG/perf/a11y | OG images, JSON-LD, sitemap, robots, RSS, axe on every route, Lighthouse CI, 320px → 1920px sweep | Definition of done in brief §6 met and reported with numbers |
| 8 | Deploy docs | README (run/build/deploy/add project/note/cert), DEPLOY.md: Cloudflare/Vercel setup, Wix → new host DNS cutover **with an MX/email-safe checklist**, rollback plan, Search Console steps | You can deploy following only the docs |

### Launch checklist (Phase 8)

`npm run launch:check` enforces the items marked **[auto]**; it fails on any of them.

1. Close every `TODO(alperen)` and approve all draft copy (`npm run content:todo` is empty) **[auto]**.
2. Regenerate the CV PDF after the last content change: `npm run build && npm run cv:pdf`, then commit `public/alperen-karakaya-cv.pdf`. The check fails if the PDF contains the text "TODO" (5 today) or is older than the content **[auto]**.
3. Remove `/styleguide` and `/dev/content` **[auto]**.
4. Production build: `SITE_ENV=production npm run build` (no `noindex`) **[auto]**, privacy scan clean on the machine with the private sources **[auto]**.
5. Regenerate the OG images after the last copy change (`npm run og`) and spot-check them in a link preview.
6. Cloudflare: production branch, custom domain, then the DNS cutover from DEPLOY.md with the MX/email-safe checklist.
7. Search Console: verify the domain, submit `/sitemap.xml`.

---

## 8. Risks and how I'll handle them
- **Metaphor overload:** signal language is limited to the hero, the journey, the diagrams, the 404, and mono labels. Body copy stays plain English.
- **Canvas hurts LCP/INP:** the H1 is HTML. The canvas starts after first paint via `requestIdleCallback`, runs at DPR ≤ 2 and ≤ 60fps, and pauses offscreen.
- **Logos:** company names (Google, Microsoft, BSH) are text only, with no logos. No invented metrics.
- **Email downtime during the domain move:** Phase 8 records the current DNS (MX, SPF, DKIM, DMARC) **before** anything changes.
- **Originality:** I won't open or copy the code of the reference portfolios. Any snippet from an OSS repo goes into `CREDITS.md` with its licence.
