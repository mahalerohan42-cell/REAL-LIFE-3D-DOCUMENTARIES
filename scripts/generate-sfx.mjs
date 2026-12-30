/**
 * Procedural Sound Effects Generator (100% Free, Pure Node.js, Zero Assets)
 *
 * Creates clean 44.1 kHz 16-bit mono WAV sound effects inside public/audio/sfx/:
 *   - ambient-wind.wav   (looping high-altitude wind)
 *   - ambient-ocean.wav  (looping coastal surf)
 *   - footsteps.wav      (rhythmic gravel footsteps)
 *   - dramatic-hit.wav   (cinematic documentary bass hit)
 *   - chime.wav          (clean discovery shimmer)
 *   - whoosh.wav         (scene transition sweep)
 */
import fs from 'node:fs';
import path from 'node:path';

const SAMPLE_RATE = 44100;
const OUT_DIR = path.resolve(process.cwd(), 'public/audio/sfx');
fs.mkdirSync(OUT_DIR, {recursive: true});

function seededNoise(seed) {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return (((t ^ (t >>> 14)) >>> 0) / 4294967296) * 2 - 1;
  };
}

function writeWav(filename, samples) {
  const numSamples = samples.length;
  const buffer = Buffer.alloc(44 + numSamples * 2);

  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + numSamples * 2, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16); // PCM chunk size
  buffer.writeUInt16LE(1, 20); // PCM format
  buffer.writeUInt16LE(1, 22); // Mono
  buffer.writeUInt32LE(SAMPLE_RATE, 24);
  buffer.writeUInt32LE(SAMPLE_RATE * 2, 28); // Byte rate
  buffer.writeUInt16LE(2, 32); // Block align
  buffer.writeUInt16LE(16, 34); // Bits per sample
  buffer.write('data', 36);
  buffer.writeUInt32LE(numSamples * 2, 40);

  for (let i = 0; i < numSamples; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    buffer.writeInt16LE(Math.round(clamped * 32767), 44 + i * 2);
  }

  const target = path.join(OUT_DIR, filename);
  fs.writeFileSync(target, buffer);
  console.log(`Generated ${path.relative(process.cwd(), target)} (${(numSamples / SAMPLE_RATE).toFixed(1)}s)`);
}

function makeAmbientWind(durationSec = 10) {
  const n = SAMPLE_RATE * durationSec;
  const out = new Float32Array(n);
  const rand = seededNoise(1001);
  let lp1 = 0;
  let lp2 = 0;

  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const white = rand();
    // Low-pass filter sweep for natural howling breeze
    const cutoff = 0.015 + 0.012 * Math.sin(2 * Math.PI * t * 0.2);
    lp1 += cutoff * (white - lp1);
    lp2 += cutoff * 0.8 * (lp1 - lp2);
    const swell = 0.55 + 0.4 * Math.sin(2 * Math.PI * t * 0.1 + 0.5);
    out[i] = lp2 * swell * 2.4;
  }

  // Smooth fade for seamless looping
  const fade = Math.round(SAMPLE_RATE * 0.5);
  for (let i = 0; i < fade; i++) {
    const g = i / fade;
    out[i] *= g;
    out[n - 1 - i] *= g;
  }
  return out;
}

function makeAmbientOcean(durationSec = 10) {
  const n = SAMPLE_RATE * durationSec;
  const out = new Float32Array(n);
  const rand = seededNoise(2002);
  let lp = 0;

  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const white = rand();
    const wave = 0.5 + 0.5 * Math.sin(2 * Math.PI * t * 0.2);
    const cutoff = 0.02 + wave * 0.08;
    lp += cutoff * (white - lp);
    out[i] = lp * (0.28 + wave * 0.55) * 1.4;
  }

  const fade = Math.round(SAMPLE_RATE * 0.5);
  for (let i = 0; i < fade; i++) {
    const g = i / fade;
    out[i] *= g;
    out[n - 1 - i] *= g;
  }
  return out;
}

function makeFootsteps(durationSec = 4) {
  const n = SAMPLE_RATE * durationSec;
  const out = new Float32Array(n);
  const rand = seededNoise(3003);
  const stepTimes = [0.15, 0.7, 1.25, 1.8, 2.35, 2.9, 3.45];

  for (const st of stepTimes) {
    const startIdx = Math.round(st * SAMPLE_RATE);
    const len = Math.round(0.16 * SAMPLE_RATE);
    let lp = 0;
    for (let j = 0; j < len && startIdx + j < n; j++) {
      const p = j / len;
      const env = Math.sin(Math.PI * Math.pow(p, 0.45)) * Math.exp(-p * 5.2);
      const crunch = rand();
      lp += 0.16 * (crunch - lp);
      const thud = Math.sin(2 * Math.PI * (78 - p * 35) * (j / SAMPLE_RATE)) * Math.exp(-p * 12);
      out[startIdx + j] += (lp * 0.55 + thud * 0.45) * env * 0.9;
    }
  }
  return out;
}

function makeDramaticHit(durationSec = 2.6) {
  const n = Math.round(SAMPLE_RATE * durationSec);
  const out = new Float32Array(n);
  const rand = seededNoise(4004);
  let lp = 0;

  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const freq = 92 * Math.exp(-t * 2.2) + 34;
    const sub = Math.sin(2 * Math.PI * freq * t);
    const env = Math.min(1, t / 0.015) * Math.exp(-t * 1.45);
    lp += 0.05 * (rand() - lp);
    out[i] = (sub * 0.8 + lp * 0.45) * env * 0.9;
  }
  return out;
}

function makeChime(durationSec = 2.2) {
  const n = Math.round(SAMPLE_RATE * durationSec);
  const out = new Float32Array(n);
  const freqs = [523.25, 659.25, 783.99, 1046.5];

  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    let sum = 0;
    freqs.forEach((f, idx) => {
      const start = idx * 0.09;
      if (t >= start) {
        const dt = t - start;
        const env = Math.min(1, dt / 0.01) * Math.exp(-dt * 2.4);
        sum += Math.sin(2 * Math.PI * f * dt) * env * 0.28;
      }
    });
    out[i] = sum;
  }
  return out;
}

function makeWhoosh(durationSec = 1.2) {
  const n = Math.round(SAMPLE_RATE * durationSec);
  const out = new Float32Array(n);
  const rand = seededNoise(5005);
  let lp = 0;

  for (let i = 0; i < n; i++) {
    const p = i / n;
    const env = Math.sin(Math.PI * p);
    const cutoff = 0.015 + env * 0.24;
    lp += cutoff * (rand() - lp);
    out[i] = lp * env * 1.5;
  }
  return out;
}

writeWav('ambient-wind.wav', makeAmbientWind(10));
writeWav('ambient-ocean.wav', makeAmbientOcean(10));
writeWav('footsteps.wav', makeFootsteps(4));
writeWav('dramatic-hit.wav', makeDramaticHit(2.6));
writeWav('chime.wav', makeChime(2.2));
writeWav('whoosh.wav', makeWhoosh(1.2));
