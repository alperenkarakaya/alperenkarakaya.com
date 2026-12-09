import { getCollection, getEntry, type CollectionEntry } from 'astro:content';

/** The single profile entry (EN only at launch). */
export async function getProfile() {
  const entry = await getEntry('profile', 'en');
  if (!entry) throw new Error('profile.yaml must contain an "en" entry');
  return entry.data;
}

/** Home page UI copy. */
export async function getHome() {
  const entry = await getEntry('home', 'en');
  if (!entry) throw new Error('home.yaml must contain an "en" entry');
  return entry.data;
}

const byOrder = <T extends { data: { order: number } }>(a: T, b: T) => a.data.order - b.data.order;

export const getExperience = async () => (await getCollection('experience')).sort(byOrder);
/** Jobs and independent work, shown under "Experience". */
export const getWork = async () => (await getExperience()).filter((e) => e.data.kind !== 'program');
/** Programs, academies and bootcamps, shown under "Programs & Academies". */
export const getPrograms = async () => (await getExperience()).filter((e) => e.data.kind === 'program');
export const getProjects = async () => (await getCollection('projects')).sort(byOrder);
export const getFeaturedProjects = async () => (await getProjects()).filter((p) => p.data.featured);
export const getEarlyWork = async () => (await getCollection('earlyWork')).sort(byOrder);
export const getCertificates = async () => (await getCollection('certificates')).sort(byOrder);
/** Certificates safe to publish (no pending confirmation). */
export const getPublicCertificates = async () => (await getCertificates()).filter((c) => !c.data.pending);
export const getSkills = async () => (await getCollection('skills')).sort(byOrder);

/**
 * Resolves every cross-reference (skills -> experience/projects, experience -> projects)
 * and throws at build time if one points nowhere.
 */
export async function assertReferences() {
  const ids = {
    experience: new Set((await getCollection('experience')).map((e) => e.id)),
    projects: new Set((await getCollection('projects')).map((e) => e.id)),
  };
  const missing: string[] = [];
  const check = (from: string, ref: { collection: string; id: string }) => {
    const set = ids[ref.collection as keyof typeof ids];
    if (!set?.has(ref.id)) missing.push(`${from} -> ${ref.collection}/${ref.id}`);
  };
  for (const e of await getCollection('experience'))
    e.data.projects.forEach((r) => check(`experience/${e.id}`, r));
  for (const g of await getCollection('skills'))
    for (const item of g.data.items) {
      item.experience.forEach((r) => check(`skills/${g.id}/${item.name}`, r));
      item.projects.forEach((r) => check(`skills/${g.id}/${item.name}`, r));
    }
  if (missing.length) throw new Error(`Broken content references:\n${missing.join('\n')}`);
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "2024-08" -> "Aug 2024"; null -> null */
export function formatYearMonth(ym: string | null): string | null {
  if (!ym) return null;
  const [y, m] = ym.split('-');
  return `${MONTHS[Number(m) - 1]} ${y}`;
}

export type Experience = CollectionEntry<'experience'>;
export type Project = CollectionEntry<'projects'>;
