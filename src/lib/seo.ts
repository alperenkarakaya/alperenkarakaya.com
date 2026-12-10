/**
 * Structured data (JSON-LD) and Open Graph helpers. Everything comes from the content collections.
 * Values that still hold a TODO(alperen) marker are left out, never published as facts.
 * Never includes a phone number.
 */
import { site } from '../config/site';
import { hasTodo } from './todo';
import type { CollectionEntry } from 'astro:content';

type Json = Record<string, unknown>;
type Profile = CollectionEntry<'profile'>['data'];
type Project = CollectionEntry<'projects'>;

export const PERSON_ID = `${site.url}/#person`;
export const WEBSITE_ID = `${site.url}/#website`;

/** Drop TODO-marked strings, empty strings and empty arrays (recursively shallow). */
const clean = (o: Json): Json =>
  Object.fromEntries(
    Object.entries(o).filter(([, v]) => {
      if (v === null || v === undefined || v === '') return false;
      if (typeof v === 'string') return !hasTodo(v);
      if (Array.isArray(v)) return v.length > 0;
      return true;
    }),
  );

/** Canonical URL for a path: no trailing slash, except the root itself. */
export const urlFor = (path: string) =>
  path === '/' ? `${site.url}/` : new URL(path, site.url).href.replace(/\/$/, '');

/** OG image file name for a path: "/" -> "home", "/projects/x" -> "projects-x". */
export const ogSlug = (path: string) =>
  path === '/' ? 'home' : path.replace(/^\//, '').replaceAll('/', '-');

export function person(profile: Profile, knowsAbout: string[]): Json {
  const [city, country] = profile.location.split(',').map((s) => s.trim());
  return clean({
    '@type': 'Person',
    '@id': PERSON_ID,
    name: profile.name,
    url: `${site.url}/`,
    jobTitle: profile.headline,
    description: profile.intro[0],
    email: `mailto:${profile.email}`,
    address: clean({
      '@type': 'PostalAddress',
      addressLocality: city,
      addressCountry: country === 'Türkiye' ? 'TR' : country,
    }),
    alumniOf: clean({ '@type': 'CollegeOrUniversity', name: profile.education.school }),
    knowsLanguage: profile.languages.map((l) => l.name),
    knowsAbout: knowsAbout.filter((k) => !hasTodo(k)),
    sameAs: [profile.socials.linkedin, profile.socials.github].filter((u): u is string => !!u),
  });
}

/** Minimal reference to the Person, for pages that don't carry the full entity. */
export const personRef = (profile: Profile): Json => ({
  '@type': 'Person',
  '@id': PERSON_ID,
  name: profile.name,
  url: `${site.url}/`,
});

export const website = (profile: Profile): Json => ({
  '@type': 'WebSite',
  '@id': WEBSITE_ID,
  url: `${site.url}/`,
  name: profile.name,
  inLanguage: site.locale,
  publisher: { '@id': PERSON_ID },
});

export const profilePage = (path: string, name: string, personEntity: Json): Json => ({
  '@type': 'ProfilePage',
  url: urlFor(path),
  name,
  isPartOf: { '@id': WEBSITE_ID },
  mainEntity: personEntity,
});

export function caseStudy(p: Project, profile: Profile, image: string): Json {
  return clean({
    '@type': p.data.links.repo ? ['CreativeWork', 'SoftwareSourceCode'] : 'CreativeWork',
    '@id': `${urlFor(`/projects/${p.id}`)}#work`,
    name: p.data.title,
    alternateName: p.data.subtitle,
    headline: p.data.title,
    description: p.data.summary,
    url: urlFor(`/projects/${p.id}`),
    image,
    inLanguage: site.locale,
    keywords: p.data.stack.join(', '),
    codeRepository: p.data.links.repo,
    author: personRef(profile),
    isPartOf: { '@id': WEBSITE_ID },
  });
}

export const breadcrumbs = (items: { name: string; path: string }[]): Json => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map((it, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: it.name,
    item: urlFor(it.path),
  })),
});

export const workIndex = (projects: Project[], name: string): Json => ({
  '@type': 'CollectionPage',
  url: urlFor('/projects'),
  name,
  isPartOf: { '@id': WEBSITE_ID },
  mainEntity: {
    '@type': 'ItemList',
    itemListElement: projects.map((p, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      url: urlFor(`/projects/${p.id}`),
      name: p.data.title,
    })),
  },
});

/** Wrap entities in one @graph document, safe to inline in a <script> tag. */
export const ldJson = (entities: Json[]) =>
  JSON.stringify({ '@context': 'https://schema.org', '@graph': entities }).replace(/</g, '\\u003c');

/** The full Person entity, with knowsAbout taken from the skills collection. */
export async function personLd(): Promise<Json> {
  const { getProfile, getSkills } = await import('./content');
  const [profile, skills] = await Promise.all([getProfile(), getSkills()]);
  return person(
    profile,
    skills.flatMap((g) => g.data.items.map((i) => i.name)),
  );
}
