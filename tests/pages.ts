/** Routes covered by visual + a11y checks. Add new pages here as phases land. */
export const PAGES = [
  { name: 'home', path: '/' },
  { name: 'work', path: '/projects' },
  { name: 'case-gks', path: '/projects/gks-credit-scoring' },
  { name: 'case-kobi', path: '/projects/kobi-assistant' },
  { name: 'case-thesis', path: '/projects/ai-text-generator' },
  { name: 'case-pd', path: '/projects/partial-discharge-detector' },
  { name: 'case-mcp', path: '/projects/marketing-campaign-planner' },
  { name: 'about', path: '/about' },
  { name: 'cv', path: '/cv' },
  { name: '404', path: '/404' },
  { name: 'styleguide', path: '/styleguide' },
  { name: 'content', path: '/dev/content' },
] as const;

export const WIDTHS = [375, 768, 1440] as const;
export const SCHEMES = ['light', 'dark'] as const;
