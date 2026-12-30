/**
 * Generates clean, free, open-source procedural SFX & subtle documentary score
 * for HASHIMA ISLAND: THE FORGOTTEN ISLAND (48 kHz stereo PCM WAV).
 */
import fs from 'node:fs';
import path from 'node:path';

const OUT = path.resolve('public/hashima/audio/sfx');
fs.mkdirSync(OUT, {recursive: true});

const SR = 48000;

function writeWav(filename, left, right) {
  const n = left.length;
  const buf = Buffer.alloc(44 + n * 4);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + n * 4, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(2, 22);
  buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 4, 28);
  buf.writeUInt16LE(4, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) {
    const l = Math.max(-0.98, Math.min(0.98, left[i]));
    const r = Math.max(-0.98, Math.min(0.98, right[i]));
    buf.writeInt16LE(Math.round(l * 32767), 44 + i * 4);
    buf.writeInt16LE(Math.round(r * 32767), 44 + i * 4 + 2);
  }
  fs.writeFileSync(path.join(OUT, filename), buf);
  console.log(`wrote ${filename} (${(n / SR).toFixed(1)}s)`);
}

function lcg(seed) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296 - 0.5;
  };
}

// 1. Ocean surf loop (12s) — slow rolling East China Sea waves against concrete seawalls
{
  const dur = 12;
  const n = dur * SR;
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  const rnd = lcg(11);
  let lpL = 0, lpR = 0, lp2L = 0, lp2R = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const wave1 = 0.55 + 0.45 * Math.sin((t / 6.0) * Math.PI * 2);
    const wave2 = 0.65 + 0.35 * Math.sin((t / 4.0) * Math.PI * 2 + 1.2);
    const nL = rnd() * 2;
    const nR = rnd() * 2;
    lpL += (nL - lpL) * (0.015 + wave1 * 0.032);
    lpR += (nR - lpR) * (0.015 + wave2 * 0.032);
    lp2L += (lpL - lp2L) * 0.08;
    lp2R += (lpR - lp2R) * 0.08;
    L[i] = lp2L * 0.42 * (0.55 + 0.45 * wave1);
    R[i] = lp2R * 0.42 * (0.55 + 0.45 * wave2);
  }
  writeWav('ocean-surf.wav', L, R);
}

// 2. Coastal wind loop (12s) — hollow wind sweeping between abandoned concrete towers
{
  const dur = 12;
  const n = dur * SR;
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  const rnd = lcg(23);
  let lpL = 0, lpR = 0, bpL = 0, bpR = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const gust = 0.5 + 0.5 * Math.sin((t / 12) * Math.PI * 2);
    const whistle = 0.5 + 0.5 * Math.sin((t / 6) * Math.PI * 2 + 0.8);
    lpL += (rnd() * 2 - lpL) * (0.008 + gust * 0.016);
    lpR += (rnd() * 2 - lpR) * (0.008 + whistle * 0.016);
    bpL += (lpL - bpL) * 0.025;
    bpR += (lpR - bpR) * 0.025;
    L[i] = (lpL * 0.25 + (lpL - bpL) * 0.22) * (0.5 + gust * 0.5);
    R[i] = (lpR * 0.25 + (lpR - bpR) * 0.22) * (0.5 + whistle * 0.5);
  }
  writeWav('coastal-wind.wav', L, R);
}

// 3. Harbor steam & coal conveyor ambience (10s)
{
  const dur = 10;
  const n = dur * SR;
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  const rnd = lcg(37);
  let lp = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const steam = rnd() * 0.2;
    lp += (steam - lp) * 0.04;
    const chug = Math.sin(t * 2 * Math.PI * 52) * 0.08 + Math.sin(t * 2 * Math.PI * 104) * 0.03;
    const pulse = 0.72 + 0.28 * Math.sin(t * 2 * Math.PI * 1.4);
    L[i] = (lp * 0.65 + chug) * pulse;
    R[i] = (lp * 0.65 + chug * 0.9) * pulse;
  }
  writeWav('harbor-steam.wav', L, R);
}

// 4. Deep underground coal mine tunnel ambience (12s) — low stone resonance & distant dripping
{
  const dur = 12;
  const n = dur * SR;
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  const rnd = lcg(53);
  let lp = 0;
  const drips = [1.4, 3.8, 6.2, 8.9, 10.7];
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    lp += (rnd() * 0.6 - lp) * 0.008;
    const drone = Math.sin(t * 2 * Math.PI * 44) * 0.07 + Math.sin(t * 2 * Math.PI * 66) * 0.035;
    let drip = 0;
    for (const dt of drips) {
      const d = t - dt;
      if (d >= 0 && d < 0.14) {
        drip += Math.sin(d * 2 * Math.PI * (950 - d * 2400)) * Math.exp(-d * 34) * 0.18;
      }
    }
    L[i] = lp * 0.55 + drone + drip;
    R[i] = lp * 0.55 + drone * 0.95 + drip * 0.7;
  }
  writeWav('mine-tunnel.wav', L, R);
}

// 5. Distant harbor ferry horn (8s) — somber departure tone
{
  const dur = 8;
  const n = dur * SR;
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const env = t < 0.5 ? t / 0.5 : t < 3.4 ? 1 : Math.max(0, 1 - (t - 3.4) / 2.2);
    const sig =
      (Math.sin(t * 2 * Math.PI * 110) * 0.55 +
        Math.sin(t * 2 * Math.PI * 165) * 0.28 +
        Math.sin(t * 2 * Math.PI * 220) * 0.15) *
      env *
      0.26;
    L[i] = sig;
    R[i] = sig * 0.96;
  }
  writeWav('ferry-horn.wav', L, R);
}

// 6. Restraint somber documentary underscore (130s) — soft minor strings pad (D minor -> C -> Bb -> A)
{
  const dur = 130;
  const n = dur * SR;
  const L = new Float32Array(n);
  const R = new Float32Array(n);
  const chords = [
    [146.83, 174.61, 220.0], // Dm
    [130.81, 164.81, 196.0], // C
    [116.54, 146.83, 174.61], // Bb
    [110.0, 130.81, 164.81], // Am
  ];
  const barLen = 10.0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const idx = Math.floor(t / barLen) % chords.length;
    const local = t % barLen;
    const fadeBar = Math.min(1, local / 1.8) * Math.min(1, (barLen - local) / 1.8);
    const globalFade = Math.min(1, t / 3.0) * Math.min(1, (dur - t) / 5.0);
    const chord = chords[idx];
    let sL = 0, sR = 0;
    for (let k = 0; k < chord.length; k++) {
      const f = chord[k];
      const detune = 1 + (k - 1) * 0.0024;
      sL += Math.sin(t * 2 * Math.PI * f) * 0.10 + Math.sin(t * 2 * Math.PI * f * 0.5) * 0.05;
      sR += Math.sin(t * 2 * Math.PI * f * detune) * 0.10 + Math.sin(t * 2 * Math.PI * f * 0.5) * 0.05;
    }
    const breath = 0.78 + 0.22 * Math.sin(t * 0.31);
    const gain = (0.35 + 0.65 * fadeBar) * globalFade * breath;
    L[i] = sL * gain;
    R[i] = sR * gain;
  }
  writeWav('hashima-score.wav', L, R);
}
