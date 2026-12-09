/**
 * Hero trace maths, shared by the static SVG (build time) and the canvas animation (client).
 * x in [0, 1] -> y in roughly [-1, 1].
 */
export function cleanSignal(x: number, phase = 0): number {
  const taper = Math.min(1, x / 0.06, (1 - x) / 0.06);
  return (
    taper *
    (0.62 * Math.sin(Math.PI * 2 * (3.2 * x + phase)) +
      0.26 * Math.sin(Math.PI * 2 * (7.9 * x + 0.1 + phase * 1.7)) +
      0.12 * Math.sin(Math.PI * 2 * (15.3 * x + 0.27 - phase * 0.6)))
  );
}

/** Cheap deterministic value noise in [-1, 1]. */
export function noise(x: number, t: number): number {
  const s = Math.sin(x * 917.3 + t * 13.7) * 43758.5453;
  const r = s - Math.floor(s);
  const s2 = Math.sin(x * 211.9 - t * 7.1) * 12543.123;
  return r + (s2 - Math.floor(s2)) - 1;
}

/** SVG path of the settled trace in a `width x height` viewBox. */
export function tracePath(width = 1000, height = 96, samples = 400): string {
  const mid = height / 2;
  const amp = height * 0.36;
  let d = '';
  for (let i = 0; i <= samples; i++) {
    const x = i / samples;
    const y = mid - cleanSignal(x) * amp;
    d += `${i ? 'L' : 'M'}${(x * width).toFixed(1)} ${y.toFixed(1)}`;
  }
  return d;
}
