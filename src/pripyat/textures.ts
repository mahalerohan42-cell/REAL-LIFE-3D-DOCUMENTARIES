import * as THREE from 'three';
import {seededRandom} from '../utils/animation';
import {fbm2D, ridgedFbm2D} from '../utils/noise';

export interface PbrMaterialMaps {
  map: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

function heightToNormal(heights: Float32Array, size: number, strength: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  const d = img.data;
  const sample = (x: number, y: number) => heights[(((y % size) + size) % size) * size + (((x % size) + size) % size)];

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (sample(x + 1, y) - sample(x - 1, y)) * strength;
      const dy = (sample(x, y + 1) - sample(x, y - 1)) * strength;
      const inv = 1 / Math.sqrt(dx * dx + dy * dy + 1);
      const i = (y * size + x) * 4;
      d[i] = Math.round(((-dx * inv) * 0.5 + 0.5) * 255);
      d[i + 1] = Math.round(((-dy * inv) * 0.5 + 0.5) * 255);
      d[i + 2] = Math.round(((1 * inv) * 0.5 + 0.5) * 255);
      d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Full PBR Soviet precast concrete panel facade (Pripyat apartment blocks).
 * Supports `state`: 'modern1986' (clean inhabited windows + warm lights) or
 * 'abandoned' (streaked stains, peeling edges, dark broken/empty panes).
 */
export function createSovietPanelFacade(
  state: 'modern1986' | 'abandoned' = 'abandoned',
  seed = 101,
): PbrMaterialMaps {
  const size = 512;
  const aCanvas = document.createElement('canvas');
  aCanvas.width = size;
  aCanvas.height = size;
  const actx = aCanvas.getContext('2d')!;

  const rCanvas = document.createElement('canvas');
  rCanvas.width = size;
  rCanvas.height = size;
  const rctx = rCanvas.getContext('2d')!;

  const heights = new Float32Array(size * size);
  const rand = seededRandom(seed);

  // Base concrete tone (weathered grey-beige Soviet panel)
  const baseTone = state === 'modern1986' ? '#b8b6ad' : '#96968e';
  actx.fillStyle = baseTone;
  actx.fillRect(0, 0, size, size);
  rctx.fillStyle = '#dcdcdc';
  rctx.fillRect(0, 0, size, size);

  // Concrete aging, rain streaks, and seam grid
  const cols = 4;
  const rows = 4;
  const cw = size / cols;
  const ch = size / rows;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      const stain = fbm2D(u * 8, v * 3.5, 4, seed);
      const grit = fbm2D(u * 40, v * 40, 2, seed + 17);
      heights[y * size + x] = stain * 0.4 + grit * 0.6;
    }
  }

  // Soft vertical rain grime streaks for abandoned look
  for (let i = 0; i < (state === 'abandoned' ? 95 : 28); i++) {
    const sx = rand() * size;
    const sw = 3 + rand() * 14;
    const sy = rand() * size * 0.35;
    const sh = 60 + rand() * 240;
    const alpha = state === 'abandoned' ? 0.14 + rand() * 0.16 : 0.04 + rand() * 0.05;
    const grad = actx.createLinearGradient(sx, sy, sx, sy + sh);
    grad.addColorStop(0, `rgba(48, 52, 46, ${alpha})`);
    grad.addColorStop(1, 'rgba(48, 52, 46, 0)');
    actx.fillStyle = grad;
    actx.fillRect(sx, sy, sw, sh);
  }

  // Panel seams + recessed Soviet apartment windows & curtains
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const px = c * cw;
      const py = r * ch;

      // Dark concrete joint seam
      actx.strokeStyle = state === 'abandoned' ? 'rgba(40,42,38,0.65)' : 'rgba(68,68,62,0.45)';
      actx.lineWidth = 3;
      actx.strokeRect(px + 1, py + 1, cw - 2, ch - 2);

      // Window frame
      const wx = px + cw * 0.18;
      const wy = py + ch * 0.2;
      const ww = cw * 0.64;
      const wh = ch * 0.56;

      // Recessed sill shadow
      actx.fillStyle = 'rgba(28, 30, 32, 0.45)';
      actx.fillRect(wx - 4, wy - 4, ww + 8, wh + 8);

      // Window glass
      const litRoll = rand();
      if (state === 'modern1986') {
        if (litRoll > 0.72) {
          actx.fillStyle = '#e5cfa0'; // Soft interior curtain glow
        } else if (litRoll > 0.3) {
          actx.fillStyle = '#3a4a57';
        } else {
          actx.fillStyle = '#53626e';
        }
        rctx.fillStyle = '#282828';
      } else {
        // Abandoned: dark hollow glass, cracked or dusty
        actx.fillStyle = litRoll > 0.8 ? '#181b1e' : litRoll > 0.35 ? '#262d32' : '#353e44';
        rctx.fillStyle = '#484848';
      }
      actx.fillRect(wx, wy, ww, wh);
      rctx.fillRect(wx, wy, ww, wh);

      // White/peeling wooden window frames & cross mullions
      actx.strokeStyle = state === 'modern1986' ? '#d8d8d2' : '#6c6e68';
      actx.lineWidth = 4;
      actx.strokeRect(wx, wy, ww, wh);
      actx.lineWidth = 3;
      actx.beginPath();
      actx.moveTo(wx + ww * 0.5, wy);
      actx.lineTo(wx + ww * 0.5, wy + wh);
      actx.moveTo(wx, wy + wh * 0.36);
      actx.lineTo(wx + ww, wy + wh * 0.36);
      actx.stroke();

      // Carve subtle window recess into normal map heightfield
      for (let yy = Math.floor(wy); yy < Math.floor(wy + wh) && yy < size; yy++) {
        for (let xx = Math.floor(wx); xx < Math.floor(wx + ww) && xx < size; xx++) {
          heights[yy * size + xx] = 0.08;
        }
      }

      // Moss streak under sill in abandoned state
      if (state === 'abandoned' && rand() > 0.4) {
        actx.fillStyle = 'rgba(54, 68, 42, 0.34)';
        actx.fillRect(wx + 6, wy + wh + 3, ww - 12, 10 + rand() * 16);
      }
    }
  }

  const map = new THREE.CanvasTexture(aCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 4;
  map.colorSpace = THREE.SRGBColorSpace;

  const normalMap = heightToNormal(heights, size, 5.2);
  const roughnessMap = new THREE.CanvasTexture(rCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;

  return {map, normalMap, roughnessMap};
}

/**
 * Full PBR asphalt road with optional faded Soviet lane markings and moss cracks.
 */
export function createAsphaltTextures(abandoned: boolean, seed = 202): PbrMaterialMaps {
  const size = 512;
  const aCanvas = document.createElement('canvas');
  aCanvas.width = size;
  aCanvas.height = size;
  const actx = aCanvas.getContext('2d')!;
  const aImg = actx.createImageData(size, size);

  const rCanvas = document.createElement('canvas');
  rCanvas.width = size;
  rCanvas.height = size;
  const rctx = rCanvas.getContext('2d')!;
  const rImg = rctx.createImageData(size, size);

  const heights = new Float32Array(size * size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      const agg = fbm2D(u * 48, v * 48, 3, seed);
      const patch = fbm2D(u * 6, v * 6, 4, seed + 19);
      const crack = ridgedFbm2D(u * 9, v * 9, 3, seed + 41);

      const isCrack = abandoned && crack > 0.87;
      heights[y * size + x] = isCrack ? 0.05 : agg * 0.65 + patch * 0.35;

      let vCol = (abandoned ? 68 : 56) + (agg - 0.5) * 32 + (patch - 0.5) * 24;
      let r = vCol;
      let g = vCol + 1;
      let b = vCol + 3;

      if (isCrack) {
        // Dark fissure with faint moss
        r = 42;
        g = 52;
        b = 34;
      }

      const idx = (y * size + x) * 4;
      aImg.data[idx] = Math.max(0, Math.min(255, Math.round(r)));
      aImg.data[idx + 1] = Math.max(0, Math.min(255, Math.round(g)));
      aImg.data[idx + 2] = Math.max(0, Math.min(255, Math.round(b)));
      aImg.data[idx + 3] = 255;

      const rough = Math.round((0.88 - patch * 0.16) * 255);
      rImg.data[idx] = rough;
      rImg.data[idx + 1] = rough;
      rImg.data[idx + 2] = rough;
      rImg.data[idx + 3] = 255;
    }
  }

  actx.putImageData(aImg, 0, 0);
  rctx.putImageData(rImg, 0, 0);

  // Subtle dashed white road centerline
  actx.fillStyle = abandoned ? 'rgba(182, 180, 168, 0.38)' : 'rgba(220, 220, 212, 0.72)';
  actx.fillRect(size * 0.488, 28, size * 0.024, 150);
  actx.fillRect(size * 0.488, 280, size * 0.024, 150);

  const map = new THREE.CanvasTexture(aCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(1, 5);
  map.anisotropy = 4;
  map.colorSpace = THREE.SRGBColorSpace;

  const normalMap = heightToNormal(heights, size, 4.8);
  normalMap.repeat.set(1, 5);

  const roughnessMap = new THREE.CanvasTexture(rCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(1, 5);

  return {map, normalMap, roughnessMap};
}

/**
 * Full PBR Chernobyl Unit 4 corrugated industrial cladding texture.
 */
export function createReactorCladding(damaged = false, seed = 303): PbrMaterialMaps {
  const size = 512;
  const aCanvas = document.createElement('canvas');
  aCanvas.width = size;
  aCanvas.height = size;
  const actx = aCanvas.getContext('2d')!;

  const rCanvas = document.createElement('canvas');
  rCanvas.width = size;
  rCanvas.height = size;
  const rctx = rCanvas.getContext('2d')!;

  const heights = new Float32Array(size * size);

  actx.fillStyle = damaged ? '#8d8c86' : '#adafa8';
  actx.fillRect(0, 0, size, size);
  rctx.fillStyle = '#cfcfcf';
  rctx.fillRect(0, 0, size, size);

  // Vertical industrial ribbed metal/concrete cladding
  for (let x = 0; x < size; x++) {
    const rib = 0.5 + 0.5 * Math.sin((x / size) * 48 * Math.PI * 2);
    for (let y = 0; y < size; y++) {
      const wear = fbm2D((x / size) * 8, (y / size) * 8, 3, seed);
      heights[y * size + x] = rib * 0.65 + wear * 0.35;
    }
    if (rib < 0.3) {
      actx.fillStyle = 'rgba(42, 44, 46, 0.2)';
      actx.fillRect(x, 0, 1, size);
    }
  }

  // Horizontal panel seams
  actx.fillStyle = 'rgba(40, 42, 40, 0.45)';
  for (let y = 64; y < size; y += 64) {
    actx.fillRect(0, y, size, 3);
  }

  // Upper soot & scorch plume staining on damaged Unit 4
  if (damaged) {
    const grad = actx.createLinearGradient(0, 0, 0, size * 0.55);
    grad.addColorStop(0, 'rgba(20, 20, 22, 0.88)');
    grad.addColorStop(0.55, 'rgba(32, 30, 28, 0.45)');
    grad.addColorStop(1, 'rgba(32, 30, 28, 0)');
    actx.fillStyle = grad;
    actx.fillRect(0, 0, size, size * 0.55);
  }

  const map = new THREE.CanvasTexture(aCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 4;
  map.colorSpace = THREE.SRGBColorSpace;

  const normalMap = heightToNormal(heights, size, 3.8);
  const roughnessMap = new THREE.CanvasTexture(rCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;

  return {map, normalMap, roughnessMap};
}

/**
 * Red-and-white striped concrete ventilation chimney (VT-2) texture.
 */
export function createVentStackTexture(): THREE.CanvasTexture {
  const w = 128;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#c8c6be';
  ctx.fillRect(0, 0, w, h);

  // Classic red aviation warning stripes near top half
  const stripes = [
    [32, 48],
    [120, 48],
    [208, 44],
  ];
  for (const [sy, sh] of stripes) {
    ctx.fillStyle = '#9a392e';
    ctx.fillRect(0, sy, w, sh);
  }

  // Subtle vertical grime streaks
  const rand = seededRandom(777);
  for (let i = 0; i < 40; i++) {
    ctx.fillStyle = `rgba(38, 38, 36, ${0.06 + rand() * 0.1})`;
    ctx.fillRect(rand() * w, 0, 2 + rand() * 6, h);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Alpha-cutout deciduous birch/poplar leaf cluster texture for reclaimed Pripyat trees.
 */
export function createBirchLeafTexture(seed = 818): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, size, size);

  const rand = seededRandom(seed);
  // Subtle branching dark twigs
  ctx.strokeStyle = 'rgba(54, 50, 42, 0.72)';
  ctx.lineWidth = 2.5;
  for (let b = 0; b < 7; b++) {
    ctx.beginPath();
    ctx.moveTo(size * 0.5, size * 0.9);
    ctx.lineTo(size * (0.2 + rand() * 0.6), size * (0.14 + rand() * 0.35));
    ctx.stroke();
  }
  // Fine delicate birch leaf cluster (natural scale at close-up)
  for (let i = 0; i < 340; i++) {
    const cx = size * 0.5 + (rand() - 0.5) * size * 0.78;
    const cy = size * 0.5 + (rand() - 0.5) * size * 0.78;
    const rx = 4 + rand() * 7;
    const ry = 6 + rand() * 9;
    const ang = rand() * Math.PI;
    const tone = Math.round(rand() * 44);
    ctx.fillStyle = `rgba(${46 + tone}, ${64 + tone}, ${32 + Math.round(tone * 0.65)}, 0.94)`;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, ang, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Soft volumetric-look smoke plume card texture for Reactor 4 accident scene.
 */
export function createSmokePlumeTexture(seed = 912): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const nx = (x / size - 0.5) * 2;
      const ny = (y / size - 0.5) * 2;
      const radial = Math.max(0, 1 - Math.hypot(nx, ny));
      const n = fbm2D((x / size) * 4.5, (y / size) * 4.5, 5, seed);
      const a = Math.max(0, Math.min(1, (n - 0.25) * 2.0 * Math.pow(radial, 1.3)));
      const shade = 44 + Math.round(n * 75);
      const i = (y * size + x) * 4;
      img.data[i] = shade;
      img.data[i + 1] = shade + 1;
      img.data[i + 2] = shade + 4;
      img.data[i + 3] = Math.round(a * 205);
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
