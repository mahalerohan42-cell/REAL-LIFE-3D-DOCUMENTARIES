/**
 * Free Procedural Documentary Music & SFX Generator for Pripyat
 * (100% offline, pure Node.js, zero paid assets or licenses).
 *
 * Outputs inside public/pripyat/audio/sfx/:
 *   - documentary-score.wav (130s somber minor-key string/cello ambient drone)
 *   - wind-overcast.wav     (12s looping cold Ukrainian autumn wind)
 *   - city-ambience.wav     (12s subtle distant 1980s town murmur/breeze)
 *   - plant-hum.wav         (12s low 50 Hz transformer / cooling-tower hum)
 *   - reactor-rumble.wav    (8s restrained deep structural rumble for Scene 4)
 *   - bus-idle.wav          (10s subtle diesel bus idle rumble for Scene 6)
 */
import fs from 'node:fs';
import path from 'node:path';

const SAMPLE_RATE = 44100;
const OUT_DIR = path.resolve(process.cwd(), 'public/pripyat/audio/sfx');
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
  const buf = Buffer.alloc(44 + numSamples * 2);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + numSamples * 2, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(SAMPLE_RATE, 24);
  buf.writeUInt32LE(SAMPLE_RATE * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(numSamples * 2, 40);

  for (let i = 0; i < numSamples; i++) {
    const v = Math.max(-1, Math.min(1, samples[i]));
    buf.writeInt16LE(Math.round(v * 32767), 44 + i * 2);
  }
  const dst = path.join(OUT_DIR, filename);
  fs.writeFileSync(dst, buf);
  console.log(`Generated ${path.relative(process.cwd(), dst)} (${(numSamples / SAMPLE_RATE).toFixed(1)}s)`);
}

function makeDocumentaryScore(durationSec = 130) {
  const n = SAMPLE_RATE * durationSec;
  const out = new Float32Array(n);
  // Subtle D minor / A minor documentary chord progression evolving slowly over 130s
  const chords = [
    [73.42, 110.0, 146.83, 174.61], // Dm
    [65.41, 98.0, 130.81, 164.81],  // C
    [58.27, 87.31, 116.54, 146.83], // Bb
    [55.0, 82.41, 110.0, 130.81],   // Am
  ];
  const segLen = 16.25;

  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const cIdx = Math.floor(t / segLen) % chords.length;
    const nextIdx = (cIdx + 1) % chords.length;
    const posInSeg = (t % segLen) / segLen;
    const blend = Math.max(0, Math.min(1, (posInSeg - 0.72) / 0.28));

    let s = 0;
    for (let k = 0; k < 4; k++) {
      const f1 = chords[cIdx][k];
      const f2 = chords[nextIdx][k];
      const vibrato = 1 + Math.sin(2 * Math.PI * (0.18 + k * 0.05) * t) * 0.0025;
      const w1 =
        (Math.sin(2 * Math.PI * f1 * vibrato * t) * 0.65 +
          Math.sin(2 * Math.PI * f1 * 2 * vibrato * t) * 0.22 +
          Math.sin(2 * Math.PI * f1 * 0.5 * t) * 0.13) *
        (1 - blend);
      const w2 =
        (Math.sin(2 * Math.PI * f2 * vibrato * t) * 0.65 +
          Math.sin(2 * Math.PI * f2 * 2 * vibrato * t) * 0.22 +
          Math.sin(2 * Math.PI * f2 * 0.5 * t) * 0.13) *
        blend;
      s += (w1 + w2) * (k === 0 ? 0.34 : 0.22);
    }

    // Tension dip during the disaster moment (44s - 66s)
    const tension = t > 44 && t < 68 ? 1.15 : 0.85;
    // Fade in 3s, fade out 5s
    const fadeIn = Math.min(1, t / 3.0);
    const fadeOut = Math.min(1, (durationSec - t) / 5.0);
    out[i] = s * tension * fadeIn * fadeOut * 0.35;
  }
  return out;
}

function makeWindOvercast(durationSec = 12) {
  const n = SAMPLE_RATE * durationSec;
  const out = new Float32Array(n);
  const rand = seededNoise(6001);
  let lp1 = 0;
  let lp2 = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const cutoff = 0.011 + 0.009 * Math.sin(2 * Math.PI * t * 0.14);
    lp1 += cutoff * (rand() - lp1);
    lp2 += cutoff * 0.7 * (lp1 - lp2);
    out[i] = lp2 * (0.55 + 0.35 * Math.sin(2 * Math.PI * t * 0.08 + 0.4)) * 2.1;
  }
  const fade = Math.round(SAMPLE_RATE * 0.6);
  for (let i = 0; i < fade; i++) {
    const g = i / fade;
    out[i] *= g;
    out[n - 1 - i] *= g;
  }
  return out;
}

function makeCityAmbience(durationSec = 12) {
  const n = SAMPLE_RATE * durationSec;
  const out = new Float32Array(n);
  const rand = seededNoise(6002);
  let lp = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    lp += 0.008 * (rand() - lp);
    const air = lp * 1.4;
    const distantTraffic = Math.sin(2 * Math.PI * 58 * t) * 0.02 * (0.5 + 0.5 * Math.sin(2 * Math.PI * t * 0.12));
    out[i] = (air + distantTraffic) * 0.65;
  }
  const fade = Math.round(SAMPLE_RATE * 0.5);
  for (let i = 0; i < fade; i++) {
    const g = i / fade;
    out[i] *= g;
    out[n - 1 - i] *= g;
  }
  return out;
}

function makePlantHum(durationSec = 12) {
  const n = SAMPLE_RATE * durationSec;
  const out = new Float32Array(n);
  const rand = seededNoise(6003);
  let lp = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    lp += 0.02 * (rand() - lp);
    // Authentic European/Soviet 50 Hz mains transformer hum + harmonic
    const hum = Math.sin(2 * Math.PI * 50 * t) * 0.18 + Math.sin(2 * Math.PI * 100 * t) * 0.09;
    out[i] = (hum + lp * 0.45) * 0.72;
  }
  const fade = Math.round(SAMPLE_RATE * 0.5);
  for (let i = 0; i < fade; i++) {
    const g = i / fade;
    out[i] *= g;
    out[n - 1 - i] *= g;
  }
  return out;
}

function makeReactorRumble(durationSec = 8) {
  const n = SAMPLE_RATE * durationSec;
  const out = new Float32Array(n);
  const rand = seededNoise(6004);
  let lp = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    lp += 0.014 * (rand() - lp);
    const sub = Math.sin(2 * Math.PI * (42 - t * 1.4) * t) * 0.35;
    const env = Math.min(1, t / 0.8) * Math.min(1, (durationSec - t) / 1.8);
    out[i] = (sub + lp * 1.2) * env * 0.65;
  }
  return out;
}

function makeBusIdle(durationSec = 10) {
  const n = SAMPLE_RATE * durationSec;
  const out = new Float32Array(n);
  const rand = seededNoise(6005);
  let lp = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    lp += 0.018 * (rand() - lp);
    const chug = 0.6 + 0.4 * Math.sin(2 * Math.PI * 14 * t);
    const engine = Math.sin(2 * Math.PI * 46 * t) * chug * 0.22 + Math.sin(2 * Math.PI * 92 * t) * 0.08;
    out[i] = (engine + lp * 0.5) * 0.6;
  }
  const fade = Math.round(SAMPLE_RATE * 0.5);
  for (let i = 0; i < fade; i++) {
    const g = i / fade;
    out[i] *= g;
    out[n - 1 - i] *= g;
  }
  return out;
}

writeWav('documentary-score.wav', makeDocumentaryScore(130));
writeWav('wind-overcast.wav', makeWindOvercast(12));
writeWav('city-ambience.wav', makeCityAmbience(12));
writeWav('plant-hum.wav', makePlantHum(12));
writeWav('reactor-rumble.wav', makeReactorRumble(8));
writeWav('bus-idle.wav', makeBusIdle(10));
