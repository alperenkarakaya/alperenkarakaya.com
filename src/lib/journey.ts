/**
 * Journey model: turns experience entries into lanes, tracks and SVG waveform paths.
 * Pure and deterministic so the build output (and the no-JS view) is the full picture.
 *
 * Layout in a 1000-unit wide coordinate space:
 *   [0 .. LEAD_IN)   "earlier" zone, before an axis break: undated entries and anything
 *                    that started before the axis (e.g. the education start)
 *   [LEAD_IN .. 1000] linear time axis from axisStart to axisEnd
 */
import type { CollectionEntry } from 'astro:content';

type Entry = CollectionEntry<'experience'>;
export type Waveform = 'noise' | 'square' | 'rise' | 'carrier' | 'blip';

export const WIDTH = 1000;
export const LEAD_IN = 120;
/** Where things that began before the axis start are drawn (inside the earlier zone). */
const EARLY_X = 30;
export const TRACK_H = 64;
const MID = TRACK_H / 2;
const AMP = 20;

const toMonth = (ym: string) => {
  const [y, m] = ym.split('-').map(Number);
  return (y ?? 0) * 12 + ((m ?? 1) - 1);
};

export interface Segment {
  id: string;
  short: string;
  /** Full name, for tooltips. */
  title: string;
  channel: 'CH1' | 'CH2';
  waveform: Waveform;
  x0: number;
  x1: number;
  /** Track index within the channel (overlaps get their own track). */
  track: number;
  path: string;
  /** Chronological index across both channels (draw-in order). */
  order: number;
  undated: boolean;
}

export interface Tick {
  x: number;
  label: string;
}

export interface JourneyModel {
  channels: { id: 'CH1' | 'CH2'; tracks: number }[];
  segments: Segment[];
  ticks: Tick[];
  education: { x0: number; x1: number } | null;
  /** Axis range in months since year 0 (end exclusive), for the measurement cursor. */
  axis: { m0: number; m1: number };
  /**
   * Entries in reading order: chronological (lead-ins first), then undated programs, which are
   * listed but not drawn (they can't be placed honestly on a time axis).
   */
  entries: Entry[];
}

/* ---------------------------------------------------------- waveform paths */

/** Small deterministic PRNG so "noise" is identical on every build. */
function prng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0xffffffff;
  };
}

const f = (n: number) => Math.round(n * 10) / 10;

export function waveformPath(kind: Waveform, x0: number, x1: number, seed = 1): string {
  const w = x1 - x0;
  const pts: [number, number][] = [];
  const push = (x: number, y: number) => pts.push([f(x), f(y)]);

  switch (kind) {
    case 'noise': {
      const rnd = prng(seed);
      const step = 4;
      for (let x = x0; x <= x1; x += step) {
        const edge = Math.min(1, (x - x0) / 12, (x1 - x) / 12);
        push(x, MID + (rnd() - 0.5) * 2 * AMP * edge * (0.4 + rnd() * 0.6));
      }
      push(x1, MID);
      break;
    }
    case 'square': {
      const period = 22;
      const a = AMP * 0.7;
      push(x0, MID);
      let x = x0 + 4;
      let high = true;
      push(x, MID);
      while (x < x1 - 4) {
        const y = high ? MID - a : MID + a;
        push(x, y);
        const nx = Math.min(x + period / 2, x1 - 4);
        push(nx, y);
        x = nx;
        high = !high;
      }
      push(x, MID);
      push(x1, MID);
      break;
    }
    case 'rise': {
      const period = 26;
      for (let x = x0; x <= x1; x += 1.5) {
        const t = (x - x0) / w;
        const env = Math.min(1, (x1 - x) / 10) * (0.25 + 0.75 * t);
        push(x, MID - Math.sin(((x - x0) / period) * Math.PI * 2) * AMP * env);
      }
      push(x1, MID);
      break;
    }
    case 'carrier': {
      const fast = 7;
      for (let x = x0; x <= x1; x += 0.75) {
        const t = (x - x0) / w;
        const env = Math.sin(t * Math.PI) * 0.85 + 0.15 * Math.min(1, (x1 - x) / 6, (x - x0) / 6);
        push(x, MID - Math.sin(((x - x0) / fast) * Math.PI * 2) * AMP * env);
      }
      push(x1, MID);
      break;
    }
    case 'blip': {
      const c = (x0 + x1) / 2;
      const half = Math.max(5, w / 2);
      push(x0, MID);
      for (let x = c - half; x <= c + half; x += 1) {
        const g = Math.exp(-(((x - c) / (half / 2.2)) ** 2));
        push(x, MID - g * AMP * 0.9);
      }
      push(x1, MID);
      break;
    }
  }
  return `M${pts.map((p) => p.join(' ')).join('L')}`;
}

/* ------------------------------------------------------------------ layout */

export function buildJourney(
  entries: Entry[],
  opts: { axisStart: string; axisEnd: string; education?: { start: string | null; end: string | null } },
): JourneyModel {
  const a0 = toMonth(opts.axisStart);
  const a1 = toMonth(opts.axisEnd) + 1;
  const xOf = (m: number) => (m < a0 ? EARLY_X : LEAD_IN + ((m - a0) / (a1 - a0)) * (WIDTH - LEAD_IN));

  // Which entries go on the journey: anything dated, plus undated independent/work entries
  // as a lead-in (programs need dates to be placed honestly).
  const onJourney = entries.filter(
    (e) => (e.data.start && e.data.end) || (!e.data.start && e.data.kind !== 'program'),
  );

  const listOnly = entries.filter((e) => !onJourney.includes(e)).sort((a, b) => a.data.order - b.data.order);

  const sorted = [...onJourney].sort((a, b) => {
    const am = a.data.start ? toMonth(a.data.start) : -Infinity;
    const bm = b.data.start ? toMonth(b.data.start) : -Infinity;
    return am - bm || a.data.order - b.data.order;
  });

  const segments: Segment[] = [];
  const tracksEnd: Record<'CH1' | 'CH2', number[]> = { CH1: [], CH2: [] };

  sorted.forEach((e, i) => {
    const channel = e.data.kind === 'program' ? 'CH2' : 'CH1';
    const undated = !e.data.start;
    // Undated entries, and dated ones that ended before the axis starts, go in the Earlier zone.
    const early = undated || toMonth(e.data.end as string) < a0;
    let x0: number;
    let x1: number;
    if (early) {
      x0 = 12;
      x1 = LEAD_IN - 12;
    } else {
      x0 = xOf(toMonth(e.data.start as string));
      x1 = xOf(toMonth(e.data.end as string) + 1);
    }
    const waveform: Waveform = e.data.waveform ?? 'blip';
    if (waveform === 'blip' && x1 - x0 < 14) {
      const c = (x0 + x1) / 2;
      x0 = c - 7;
      x1 = c + 7;
    }
    // Greedy interval packing: first track whose last segment ended before this one starts.
    const ends = tracksEnd[channel];
    // Back-to-back entries (one ends the month before the next starts) may share a track.
    let track = ends.findIndex((end) => end <= x0 + 0.5);
    if (track === -1) {
      track = ends.length;
      ends.push(x1);
    } else ends[track] = x1;

    segments.push({
      id: e.id,
      short: e.data.short,
      title: e.data.org,
      channel,
      waveform,
      x0,
      x1,
      track,
      path: waveformPath(waveform, x0, x1, i + 7),
      order: i,
      undated,
    });
  });

  const ticks: Tick[] = [];
  const firstYear = Math.ceil(a0 / 12);
  for (let y = firstYear; y * 12 < a1; y++) ticks.push({ x: xOf(y * 12), label: String(y) });

  const edu =
    opts.education?.start && opts.education.end
      ? { x0: xOf(toMonth(opts.education.start)), x1: xOf(toMonth(opts.education.end) + 1) }
      : null;

  return {
    channels: [
      { id: 'CH1', tracks: Math.max(1, tracksEnd.CH1.length) },
      { id: 'CH2', tracks: Math.max(1, tracksEnd.CH2.length) },
    ],
    segments,
    ticks,
    education: edu,
    axis: { m0: a0, m1: a1 },
    entries: [...sorted, ...listOnly],
  };
}
