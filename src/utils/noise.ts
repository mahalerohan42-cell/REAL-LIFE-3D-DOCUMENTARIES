/**
 * Deterministic 2D value noise, FBM, and ridged-multifractal noise helpers.
 * Powers natural jagged mountain ridges, fractured rocks, realistic PBR maps,
 * wispy clouds, and organic terrain contours without external assets.
 */

function hash2D(ix: number, iy: number, seed: number): number {
  let n = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function fade(t: number): number {
  return t * t * t * (t * (t * 6 - 15) + 10);
}

export function noise2D(x: number, y: number, seed = 1): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = fade(x - ix);
  const fy = fade(y - iy);

  const a = hash2D(ix, iy, seed);
  const b = hash2D(ix + 1, iy, seed);
  const c = hash2D(ix, iy + 1, seed);
  const d = hash2D(ix + 1, iy + 1, seed);

  const ab = a + (b - a) * fx;
  const cd = c + (d - c) * fx;
  return ab + (cd - ab) * fy;
}

export function fbm2D(
  x: number,
  y: number,
  octaves = 5,
  seed = 1,
  lacunarity = 2.05,
  gain = 0.5,
): number {
  let value = 0;
  let amplitude = 0.5;
  let frequency = 1;
  let norm = 0;

  for (let i = 0; i < octaves; i++) {
    value += amplitude * noise2D(x * frequency, y * frequency, seed + i * 31);
    norm += amplitude;
    frequency *= lacunarity;
    amplitude *= gain;
  }
  return value / norm;
}

/**
 * Ridged multifractal noise — produces sharp realistic alpine arêtes, peaks,
 * cliffs, and eroded ridges instead of smooth rounded hills.
 */
export function ridgedFbm2D(
  x: number,
  y: number,
  octaves = 5,
  seed = 7,
  lacunarity = 2.12,
  gain = 0.52,
): number {
  let sum = 0;
  let weight = 1;
  let amplitude = 0.5;
  let frequency = 1;
  let norm = 0;

  for (let i = 0; i < octaves; i++) {
    const n = noise2D(x * frequency, y * frequency, seed + i * 47);
    let signal = 1 - Math.abs(n * 2 - 1);
    signal *= signal;
    signal *= weight;
    weight = Math.max(0.15, Math.min(1, signal * 1.8));
    sum += signal * amplitude;
    norm += amplitude;
    frequency *= lacunarity;
    amplitude *= gain;
  }
  return sum / Math.max(0.0001, norm);
}
