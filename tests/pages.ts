/** Routes covered by visual + a11y checks. Add new pages here as phases land. */
export const PAGES = [
  { name: 'home', path: '/' },
  { name: 'styleguide', path: '/styleguide' },
  { name: 'content', path: '/dev/content' },
] as const;

export const WIDTHS = [375, 768, 1440] as const;
export const SCHEMES = ['light', 'dark'] as const;
