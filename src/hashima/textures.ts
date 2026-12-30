import * as THREE from 'three';

function hash2d(x: number, y: number, seed = 17): number {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function fbm(x: number, y: number, octaves = 4, seed = 17): number {
  let v = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let o = 0; o < octaves; o++) {
    const ix = Math.floor(x * freq);
    const iy = Math.floor(y * freq);
    const fx = x * freq - ix;
    const fy = y * freq - iy;
    const ux = fx * fx * (3 - 2 * fx);
    const uy = fy * fy * (3 - 2 * fy);
    const a = hash2d(ix, iy, seed + o * 31);
    const b = hash2d(ix + 1, iy, seed + o * 31);
    const c = hash2d(ix, iy + 1, seed + o * 31);
    const d = hash2d(ix + 1, iy + 1, seed + o * 31);
    v += amp * (a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy);
    norm += amp;
    amp *= 0.5;
    freq *= 2;
  }
  return v / norm;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function configureTex(canvas: HTMLCanvasElement, rx = 1, ry = 1, srgb = true): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(canvas);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}

export interface PbrTextureSet {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
}

/**
 * Weathered Hashima reinforced concrete seawall texture (matches ref-03 & ref-06):
 * horizontal formwork pour seams, salt crusting, dark algae tide-line, rain streaks.
 */
export function createSeawallTextureSet(rx = 3, ry = 1, wetDark = true): PbrTextureSet {
  const size = 512;
  const [ac, ax] = makeCanvas(size, size);
  const [rc, rxCtx] = makeCanvas(size, size);
  const [bc, bx] = makeCanvas(size, size);

  const aImg = ax.createImageData(size, size);
  const rImg = rxCtx.createImageData(size, size);
  const bImg = bx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    const v = y / size; // 0 top, 1 waterline bottom
    const seam = y % 64 < 3 || y % 64 === 63 ? -26 : 0;
    const joint = Math.abs(Math.sin((v * Math.PI * 8))) < 0.04 ? -12 : 0;
    const wetBand = wetDark ? Math.max(0, (v - 0.62) / 0.38) : 0;
    const algaeBand = wetDark ? Math.exp(-Math.pow((v - 0.84) / 0.14, 2)) : 0;

    for (let x = 0; x < size; x++) {
      const u = x / size;
      const n1 = fbm(u * 10, v * 10, 5, 11);
      const streak = fbm(u * 28, v * 3.5, 4, 41);
      const fine = hash2d(x, y, 7) * 14 - 7;
      const vSeam = x % 128 < 2 ? -18 : 0;

      // Base warm-cool weathered concrete
      let base = 132 + (n1 - 0.5) * 48 - Math.max(0, streak - 0.48) * 62 + seam + vSeam + joint + fine;
      // Salt efflorescence speckles mid-wall
      const salt = streak < 0.33 && v > 0.2 && v < 0.72 ? 22 : 0;
      base += salt;
      // Dark wet tide band
      base *= 1 - wetBand * 0.46;

      const r = Math.max(18, Math.min(220, base - algaeBand * 16));
      const g = Math.max(20, Math.min(220, base + 2 + algaeBand * 6));
      const b = Math.max(18, Math.min(215, base - 2 - algaeBand * 22));

      const rough = Math.max(40, Math.min(250, 215 - wetBand * 130 + (n1 - 0.5) * 35 - salt * 0.4));
      const bump = Math.max(0, Math.min(255, 128 + (n1 - 0.5) * 90 + seam * 2 + vSeam * 1.5 + fine * 2));

      const i = (y * size + x) * 4;
      aImg.data[i] = r; aImg.data[i + 1] = g; aImg.data[i + 2] = b; aImg.data[i + 3] = 255;
      rImg.data[i] = rough; rImg.data[i + 1] = rough; rImg.data[i + 2] = rough; rImg.data[i + 3] = 255;
      bImg.data[i] = bump; bImg.data[i + 1] = bump; bImg.data[i + 2] = bump; bImg.data[i + 3] = 255;
    }
  }
  ax.putImageData(aImg, 0, 0);
  rxCtx.putImageData(rImg, 0, 0);
  bx.putImageData(bImg, 0, 0);
  return {
    map: configureTex(ac, rx, ry, true),
    roughnessMap: configureTex(rc, rx, ry, false),
    bumpMap: configureTex(bc, rx, ry, false),
  };
}

/**
 * Hashima reinforced-concrete apartment facade (matches ref-05, ref-06, ref-07).
 * Supports intact lived-in era (1950s–60s with curtains, laundry hints, warm lit rooms)
 * AND abandoned crumbling era (broken glass, spalled concrete, rust streaks, moss).
 */
export function createApartmentFacadeSet(
  cols = 8,
  rows = 7,
  mode: 'active' | 'declining' | 'abandoned' = 'abandoned',
  seed = 101
): PbrTextureSet {
  const size = 512;
  const [ac, ax] = makeCanvas(size, size);
  const [rc, rxCtx] = makeCanvas(size, size);
  const [bc, bx] = makeCanvas(size, size);

  // Base concrete wash
  ax.fillStyle = mode === 'active' ? '#9c988f' : mode === 'declining' ? '#8b877f' : '#7a7770';
  ax.fillRect(0, 0, size, size);
  rxCtx.fillStyle = '#d4d4d4';
  rxCtx.fillRect(0, 0, size, size);
  bx.fillStyle = '#909090';
  bx.fillRect(0, 0, size, size);

  // Add concrete mottling & vertical rust/rain streaks
  for (let i = 0; i < 650; i++) {
    const sx = hash2d(i, 1, seed) * size;
    const sy = hash2d(i, 2, seed) * size;
    const sw = 2 + hash2d(i, 3, seed) * 18;
    const sh = mode === 'active' ? 12 + hash2d(i, 4, seed) * 38 : 26 + hash2d(i, 4, seed) * 95;
    const dark = hash2d(i, 5, seed) > 0.32;
    const rust = mode !== 'active' && hash2d(i, 6, seed) > 0.80;
    const moss = mode === 'abandoned' && hash2d(i, 7, seed) > 0.83;
    ax.fillStyle = rust
      ? 'rgba(110,66,42,0.22)'
      : moss
      ? 'rgba(62,78,44,0.25)'
      : dark
      ? 'rgba(42,42,40,0.16)'
      : 'rgba(195,190,180,0.12)';
    ax.fillRect(sx, sy, sw, sh);
  }

  const cw = size / cols;
  const ch = size / rows;

  for (let r = 0; r < rows; r++) {
    // Concrete floor slab ledge shadow
    const sy = r * ch;
    ax.fillStyle = 'rgba(28,28,26,0.34)';
    ax.fillRect(0, sy, size, 4);
    ax.fillStyle = mode === 'active' ? '#aea9a0' : '#85827a';
    ax.fillRect(0, sy + ch - 8, size, 6);
    bx.fillStyle = '#c8c8c8';
    bx.fillRect(0, sy + ch - 8, size, 6);

    for (let c = 0; c < cols; c++) {
      const cx = c * cw;
      const cellRng = hash2d(c, r, seed + 55);

      // Pillar seam
      ax.fillStyle = 'rgba(30,30,28,0.25)';
      ax.fillRect(cx, sy, 2, ch);

      const wx = cx + cw * 0.14;
      const wy = sy + ch * 0.18;
      const ww = cw * 0.72;
      const wh = ch * 0.56;

      // Dark interior room void
      ax.fillStyle = mode === 'active' ? '#2c3135' : '#14171a';
      ax.fillRect(wx, wy, ww, wh);
      bx.fillStyle = '#303030';
      bx.fillRect(wx, wy, ww, wh);
      rxCtx.fillStyle = '#606060';
      rxCtx.fillRect(wx, wy, ww, wh);

      if (mode === 'active') {
        // Warm lived-in window lights & soft curtains (no glowing neon)
        if (cellRng > 0.62) {
          ax.fillStyle = `rgba(218, 186, 128, ${0.42 + cellRng * 0.28})`;
          ax.fillRect(wx + 2, wy + 2, ww - 4, wh - 4);
          rxCtx.fillStyle = '#383838';
          rxCtx.fillRect(wx + 2, wy + 2, ww - 4, wh - 4);
        } else if (cellRng > 0.30) {
          ax.fillStyle = 'rgba(195, 198, 200, 0.28)';
          ax.fillRect(wx + 2, wy + 2, ww * 0.42, wh - 4);
          ax.fillStyle = 'rgba(155, 170, 182, 0.22)';
          ax.fillRect(wx + ww * 0.52, wy + 2, ww * 0.44, wh - 4);
        }
        // Clean window mullions
        ax.strokeStyle = 'rgba(215, 212, 204, 0.62)';
        ax.lineWidth = 2;
        ax.strokeRect(wx, wy, ww, wh);
        ax.beginPath();
        ax.moveTo(wx + ww / 2, wy);
        ax.lineTo(wx + ww / 2, wy + wh);
        ax.stroke();
      } else if (mode === 'declining') {
        if (cellRng > 0.78) {
          ax.fillStyle = 'rgba(204, 170, 114, 0.34)';
          ax.fillRect(wx + 2, wy + 2, ww - 4, wh - 4);
        }
        ax.strokeStyle = 'rgba(145, 140, 132, 0.55)';
        ax.lineWidth = 2;
        ax.strokeRect(wx, wy, ww, wh);
        ax.beginPath();
        ax.moveTo(wx + ww / 2, wy);
        ax.lineTo(wx + ww / 2, wy + wh);
        ax.stroke();
      } else {
        // Abandoned: mostly hollow dark voids, jagged glass shards, rusted lintel bars
        if (cellRng > 0.55) {
          ax.fillStyle = 'rgba(72, 84, 92, 0.45)';
          ax.beginPath();
          ax.moveTo(wx, wy + wh);
          ax.lineTo(wx + ww * 0.35, wy + wh * 0.62);
          ax.lineTo(wx + ww * 0.52, wy + wh);
          ax.closePath();
          ax.fill();
        }
        if (cellRng > 0.35) {
          // Rusty crumbling lintel stain beneath window
          ax.fillStyle = 'rgba(84, 52, 34, 0.36)';
          ax.fillRect(wx + 1, wy + wh + 1, ww * 0.7, ch * 0.2);
        }
        // Broken vertical/concrete balcony railing pickets (matches ref-07 Building 65)
        ax.fillStyle = '#5c5a54';
        for (let p = 0; p < 6; p++) {
          if (hash2d(c * 10 + p, r, seed + 9) > 0.22) {
            ax.fillRect(wx + (p / 5.4) * ww, wy + wh * 0.68, 2.2, wh * 0.34);
          }
        }
      }

      // Deep balcony slab rail shadow
      ax.fillStyle = mode === 'active' ? '#8c887e' : '#585650';
      ax.fillRect(cx + 2, sy + ch - 12, cw - 4, 5);
    }
  }

  return {
    map: configureTex(ac, 1, 1, true),
    roughnessMap: configureTex(rc, 1, 1, false),
    bumpMap: configureTex(bc, 1, 1, false),
  };
}

/**
 * Arched steel-ribbed underground coal mine tunnel lining (matches ref-04).
 */
export function createMineTunnelTextureSet(rx = 3, ry = 5): PbrTextureSet {
  const size = 512;
  const [ac, ax] = makeCanvas(size, size);
  const [rc, rxCtx] = makeCanvas(size, size);
  const [bc, bx] = makeCanvas(size, size);

  const aImg = ax.createImageData(size, size);
  const rImg = rxCtx.createImageData(size, size);
  const bImg = bx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    const v = y / size;
    const rib = y % 64 < 10 ? 1 : 0;
    const ribEdge = y % 64 === 10 || y % 64 === 63 ? -20 : 0;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const n = fbm(u * 14, v * 14, 4, 71);
      const damp = fbm(u * 6, v * 18, 3, 93);
      const fine = hash2d(x, y, 29) * 14 - 7;
      const plank = x % 32 < 2 ? -18 : 0;
      const base = rib
        ? 88 + (n - 0.5) * 28 + fine
        : 58 + (n - 0.5) * 34 + plank + ribEdge + fine;
      const rust = rib ? Math.max(0, n - 0.42) * 34 : 0;
      const i = (y * size + x) * 4;
      aImg.data[i] = Math.max(12, Math.min(180, base + rust));
      aImg.data[i + 1] = Math.max(12, Math.min(175, base + rust * 0.45));
      aImg.data[i + 2] = Math.max(12, Math.min(170, base * 0.94));
      aImg.data[i + 3] = 255;

      const rgh = Math.max(38, Math.min(248, 220 - damp * 95 - (rib ? 55 : 0)));
      rImg.data[i] = rgh; rImg.data[i + 1] = rgh; rImg.data[i + 2] = rgh; rImg.data[i + 3] = 255;

      const bmp = Math.max(0, Math.min(255, rib ? 210 : 96 + (n - 0.5) * 70 + plank * 2));
      bImg.data[i] = bmp; bImg.data[i + 1] = bmp; bImg.data[i + 2] = bmp; bImg.data[i + 3] = 255;
    }
  }
  ax.putImageData(aImg, 0, 0);
  rxCtx.putImageData(rImg, 0, 0);
  bx.putImageData(bImg, 0, 0);
  return {
    map: configureTex(ac, rx, ry, true),
    roughnessMap: configureTex(rc, rx, ry, false),
    bumpMap: configureTex(bc, rx, ry, false),
  };
}

/**
 * Natural rippled ocean surface normal/bump & deep East China Sea albedo.
 */
export function createOceanTextureSet(rx = 18, ry = 18): {
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 512;
  const [bc, bx] = makeCanvas(size, size);
  const [rc, rxCtx] = makeCanvas(size, size);
  const bImg = bx.createImageData(size, size);
  const rImg = rxCtx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      const swell = Math.sin((u * 8 + v * 3) * Math.PI * 2) * 0.16;
      const chop = fbm(u * 18, v * 22, 4, 211) * 0.68;
      const ripple = fbm(u * 42, v * 36, 3, 307) * 0.24;
      const h = Math.max(0, Math.min(1, 0.45 + swell + (chop - 0.5) * 0.7 + (ripple - 0.5) * 0.35));
      const bVal = Math.floor(h * 255);
      // Slight foam roughness peaks on wave crests
      const foam = h > 0.76 ? (h - 0.76) * 2.5 : 0;
      const rVal = Math.floor(Math.max(18, Math.min(220, 42 + (1 - h) * 30 + foam * 145)));
      const i = (y * size + x) * 4;
      bImg.data[i] = bVal; bImg.data[i + 1] = bVal; bImg.data[i + 2] = bVal; bImg.data[i + 3] = 255;
      rImg.data[i] = rVal; rImg.data[i + 1] = rVal; rImg.data[i + 2] = rVal; rImg.data[i + 3] = 255;
    }
  }
  bx.putImageData(bImg, 0, 0);
  rxCtx.putImageData(rImg, 0, 0);
  return {
    bumpMap: configureTex(bc, rx, ry, false),
    roughnessMap: configureTex(rc, rx, ry, false),
  };
}

/**
 * Rusted marine steel / coal gantry truss texture.
 */
export function createRustedSteelTexture(rx = 2, ry = 2): PbrTextureSet {
  const size = 256;
  const [ac, ax] = makeCanvas(size, size);
  const [rc, rxCtx] = makeCanvas(size, size);
  const [bc, bx] = makeCanvas(size, size);
  const aImg = ax.createImageData(size, size);
  const rImg = rxCtx.createImageData(size, size);
  const bImg = bx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      const macro = fbm(u * 5, v * 5, 4, 83);
      const streak = fbm(u * 16, v * 3.5, 3, 127);
      const fine = hash2d(x, y, 47) * 14 - 7;
      // Blend painted weathered dark iron with subtle soft rust staining
      const rustMix = Math.max(0, Math.min(1, (macro * 0.65 + streak * 0.35 - 0.50) * 2.4));
      const r = 64 * (1 - rustMix) + 108 * rustMix + fine * 0.7;
      const g = 66 * (1 - rustMix) + 72 * rustMix + fine * 0.6;
      const b = 68 * (1 - rustMix) + 56 * rustMix + fine * 0.6;
      const rgh = 152 + rustMix * 68 + fine;
      const bmp = 122 + (macro - 0.5) * 48 + fine * 1.4;
      const i = (y * size + x) * 4;
      aImg.data[i] = Math.max(24, Math.min(180, r));
      aImg.data[i + 1] = Math.max(24, Math.min(170, g));
      aImg.data[i + 2] = Math.max(24, Math.min(165, b));
      aImg.data[i + 3] = 255;
      rImg.data[i] = Math.max(80, Math.min(248, rgh));
      rImg.data[i + 1] = Math.max(80, Math.min(248, rgh));
      rImg.data[i + 2] = Math.max(80, Math.min(248, rgh));
      rImg.data[i + 3] = 255;
      bImg.data[i] = Math.max(0, Math.min(255, bmp));
      bImg.data[i + 1] = Math.max(0, Math.min(255, bmp));
      bImg.data[i + 2] = Math.max(0, Math.min(255, bmp));
      bImg.data[i + 3] = 255;
    }
  }
  ax.putImageData(aImg, 0, 0);
  rxCtx.putImageData(rImg, 0, 0);
  bx.putImageData(bImg, 0, 0);
  return {
    map: configureTex(ac, rx, ry, true),
    roughnessMap: configureTex(rc, rx, ry, false),
    bumpMap: configureTex(bc, rx, ry, false),
  };
}

/**
 * Weathered crushed earth / cracked courtyard asphalt / dust texture.
 */
export function createGroundConcreteTexture(rx = 6, ry = 6, overgrown = false): PbrTextureSet {
  const size = 256;
  const [ac, ax] = makeCanvas(size, size);
  const [rc, rxCtx] = makeCanvas(size, size);
  const [bc, bx] = makeCanvas(size, size);
  const aImg = ax.createImageData(size, size);
  const rImg = rxCtx.createImageData(size, size);
  const bImg = bx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const n = fbm((x / size) * 12, (y / size) * 12, 4, 151);
      const fine = hash2d(x, y, 59) * 16 - 8;
      const grassPatch = overgrown && n > 0.56 ? (n - 0.56) * 2.2 : 0;
      const base = 104 + (n - 0.5) * 44 + fine;
      const r = base * (1 - grassPatch) + 64 * grassPatch;
      const g = base * (1 - grassPatch) + 84 * grassPatch;
      const b = base * (1 - grassPatch) + 46 * grassPatch;
      const rgh = 215 + (n - 0.5) * 30;
      const bmp = 128 + (n - 0.5) * 90 + fine * 2;
      const i = (y * size + x) * 4;
      aImg.data[i] = Math.max(20, Math.min(200, r));
      aImg.data[i + 1] = Math.max(22, Math.min(200, g));
      aImg.data[i + 2] = Math.max(20, Math.min(195, b));
      aImg.data[i + 3] = 255;
      rImg.data[i] = rgh; rImg.data[i + 1] = rgh; rImg.data[i + 2] = rgh; rImg.data[i + 3] = 255;
      bImg.data[i] = Math.max(0, Math.min(255, bmp));
      bImg.data[i + 1] = Math.max(0, Math.min(255, bmp));
      bImg.data[i + 2] = Math.max(0, Math.min(255, bmp));
      bImg.data[i + 3] = 255;
    }
  }
  ax.putImageData(aImg, 0, 0);
  rxCtx.putImageData(rImg, 0, 0);
  bx.putImageData(bImg, 0, 0);
  return {
    map: configureTex(ac, rx, ry, true),
    roughnessMap: configureTex(rc, rx, ry, false),
    bumpMap: configureTex(bc, rx, ry, false),
  };
}
