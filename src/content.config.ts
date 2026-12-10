/**
 * Typed content collections. Edit content in src/content/**; components never hard-code copy.
 *
 * Honesty rules (enforced by review + `npm run content:todo`):
 * - Every fact must trace back to the CV or the brief. Unknowns are written as `TODO(alperen): …`.
 * - `copyStatus: draft` marks wording Alperen hasn't approved yet.
 */
import { defineCollection, reference } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

const copyStatus = z.enum(['draft', 'approved']).default('draft');

/** 'YYYY-MM', or null when the date is still unknown (render as TODO). */
const yearMonth = z
  .string()
  .regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Use YYYY-MM')
  .nullable();

/* ---------------------------------------------------------------- profile */
const profile = defineCollection({
  loader: file('src/content/profile.yaml'),
  schema: z.object({
    name: z.string(),
    location: z.string(),
    email: z.email(),
    /** Hero H1 and the line under it. */
    /** Professional headline, as on LinkedIn. */
    headline: z.string(),
    hero: z.object({ greeting: z.string(), line: z.string() }),
    /** Short home-page intro, 1–3 paragraphs. */
    intro: z.array(z.string()).min(1),
    /** Long-form About story, in order. */
    about: z.array(z.object({ heading: z.string(), body: z.array(z.string()).min(1) })),
    howIWork: z.array(z.string()),
    lookingFor: z.string(),
    /** CV-specific summary (2–3 sentences), not the home intro. */
    cvSummary: z.string(),
    /** Spoken languages, shown on About and /cv. */
    languages: z.array(z.object({ name: z.string(), level: z.string() })).min(1),
    education: z.object({
      school: z.string(),
      degree: z.string(),
      start: yearMonth,
      end: yearMonth,
      status: z.string(),
    }),
    socials: z.object({ linkedin: z.url().nullable(), github: z.url().nullable() }),
    copyStatus,
  }),
});

/* ------------------------------------------------------------- experience */
const experience = defineCollection({
  loader: file('src/content/experience.yaml'),
  schema: z.object({
    /** Organisation or program as shown on the site (program names, not "Intern, Google"). */
    org: z.string(),
    /** Short label for the journey chart; the full `org` name is used everywhere else. */
    short: z.string(),
    /** Program that also issued a certificate (shown as a tag on the journey entry). */
    certificate: z.boolean().default(false),
    /** Local-language name of the organisation or program, if useful. */
    orgLocal: z.string().optional(),
    /** Optional role title. Omitted where the program name says it all. */
    role: z.string().nullable(),
    /** work/independent -> "Experience"; program -> "Programs & Academies". */
    kind: z.enum(['work', 'program', 'independent']),
    mode: z.string().nullable(),
    location: z.string().nullable(),
    start: yearMonth,
    end: yearMonth,
    /** Free-text duration when dates are unknown, e.g. "~2 years". */
    /** Shown instead of dates when only years are known (entry stays off the dated axis). */
    dateLabel: z.string().optional(),
    /** Journey placement. Entries without dates or era stay off the journey trace until known. */
    era: z.enum(['web3', 'enterprise', 'ai']).nullable().default(null),
    /** Journey trace shape for this segment. */
    /** Journey trace shape. null = drawn as a short blip. */
    waveform: z.enum(['noise', 'square', 'rise', 'carrier']).nullable().default(null),
    /** Facts waiting on Alperen, shown as a TODO marker on review pages. */
    pending: z.string().optional(),
    /** One sentence for the journey node (must make sense without animation). */
    summary: z.string(),
    highlights: z.array(z.string()).default([]),
    projects: z.array(reference('projects')).default([]),
    order: z.number(),
    copyStatus,
  }),
});

/* ------------------------------------------------------------------- home */
/** UI copy for the home, About, CV and 404 pages (headings, short intros, calls to action). */
const home = defineCollection({
  loader: file('src/content/home.yaml'),
  schema: z.object({
    projects: z.object({ heading: z.string(), all: z.string() }),
    journey: z.object({
      heading: z.string(),
      intro: z.string(),
      ch1: z.string(),
      ch2: z.string(),
      leadIn: z.string(),
      certificate: z.string(),
      education: z.string(),
      listLabel: z.string(),
      caseStudy: z.string(),
      previous: z.string(),
      next: z.string(),
    }),
    skills: z.object({ heading: z.string(), intro: z.string() }),
    certificates: z.object({ heading: z.string() }),
    contact: z.object({ heading: z.string(), body: z.string() }),
    about: z.object({
      title: z.string(),
      lead: z.string(),
      story: z.string(),
      howIWork: z.string(),
      languages: z.string(),
      education: z.string(),
      next: z.string(),
    }),
    cv: z.object({
      title: z.string(),
      download: z.string(),
      print: z.string(),
      experience: z.string(),
      programs: z.string(),
      projects: z.string(),
      skills: z.string(),
      education: z.string(),
      certificates: z.string(),
      languages: z.string(),
    }),
    notFound: z.object({ title: z.string(), readout: z.string(), body: z.string(), links: z.string() }),
    palette: z.object({
      title: z.string(),
      placeholder: z.string(),
      empty: z.string(),
      hint: z.string(),
      open: z.string(),
      gm: z.string(),
    }),
    copyStatus,
  }),
});

/* --------------------------------------------------------------- projects */
const projects = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    /** Secondary name, e.g. the project's own name in the repo. */
    subtitle: z.string().optional(),
    summary: z.string().max(200),
    /** Where it was built: event, program or "Personal project". */
    context: z.string(),
    role: z.string(),
    /** null = solo / not applicable (the Team row is hidden); unknown = a TODO(alperen) string. */
    team: z.string().nullable(),
    period: z.string().nullable(),
    stack: z.array(z.string()).min(1),
    featured: z.boolean().default(false),
    order: z.number(),
    /** Diagram data id in src/diagrams (phase 5). */
    diagram: z.string().nullable().default(null),
    links: z
      .object({
        repo: z.url().nullable().default(null),
        demos: z.array(z.object({ label: z.string(), href: z.url() })).default([]),
        video: z.url().nullable().default(null),
      })
      .default({ repo: null, demos: [], video: null }),
    copyStatus,
  }),
});

/* ----------------------------------------------------------- certificates */
const certificates = defineCollection({
  loader: file('src/content/certificates.yaml'),
  schema: z.object({
    name: z.string(),
    issuer: z.string(),
    year: z.number().int().nullable(),
    url: z.url().nullable(),
    topics: z.array(z.string()).default([]),
    /** Not shown on the public site while set (awaiting confirmation). */
    pending: z.string().optional(),
    order: z.number(),
  }),
});

/* ----------------------------------------------------------------- skills */
const skills = defineCollection({
  loader: file('src/content/skills.yaml'),
  schema: z.object({
    label: z.string(),
    order: z.number(),
    items: z
      .array(
        z.object({
          name: z.string(),
          /** Proof: where this skill was actually used. No proof, no skill. */
          experience: z.array(reference('experience')).default([]),
          projects: z.array(reference('projects')).default([]),
        }),
      )
      .min(1),
  }),
});

/* ------------------------------------------------------------- early work */
/** Small early projects: a short list, not case studies. */
const earlyWork = defineCollection({
  loader: file('src/content/early-work.yaml'),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    year: z.number().int().nullable(),
    link: z.url().nullable(),
    order: z.number(),
  }),
});

/* ------------------------------------------------------------------ notes */
const notes = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/notes' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    summary: z.string(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(true),
  }),
});

export const collections = { profile, home, experience, projects, earlyWork, certificates, skills, notes };
