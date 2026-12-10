/** Command palette items. Built at build time (PaletteIsland.astro) and run in the island. */
export type Action =
  | { kind: 'go'; href: string }
  | { kind: 'open'; href: string }
  | { kind: 'copy'; text: string; done: string }
  | { kind: 'theme'; mode: 'system' | 'light' | 'dark' }
  | { kind: 'gm' };

export interface Command {
  id: string;
  group: string;
  label: string;
  /** Extra words that match the query (not shown). */
  keywords?: string;
  /** Short mono hint on the right, e.g. a path. */
  hint?: string;
  /** Only listed when the query matches this exactly (the easter egg). */
  secret?: string;
  action: Action;
}
