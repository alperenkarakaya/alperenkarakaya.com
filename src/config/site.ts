/**
 * Site-wide settings and feature flags.
 * Facts about Alperen live in content collections (phase 3), not here.
 */
export const site = {
  name: 'Alperen Karakaya',
  url: 'https://alperenkarakaya.com',
  email: 'mail@alperenkarakaya.com',
  locale: 'en',
  /** TODO(alperen): LinkedIn and GitHub URLs (CONTENT_QUESTIONS Q10). Links render only when set. */
  socials: {
    linkedin: null as string | null,
    github: null as string | null,
  },
  flags: {
    notes: false,
    uses: false,
    i18n: false,
    /** 'none' | 'cloudflare' | 'plausible' | 'vercel' */
    analytics: 'none' as 'none' | 'cloudflare' | 'plausible' | 'vercel',
  },
  /** Primary navigation. Routes that don't exist yet are added in later phases. */
  nav: [
    { href: '/projects', label: 'Work' },
    { href: '/about', label: 'About' },
    { href: '/cv', label: 'CV' },
  ],
} as const;

export type Site = typeof site;
