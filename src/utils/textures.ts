import * as THREE from 'three';
import {seededRandom} from './animation';
import {fbm2D, ridgedFbm2D} from './noise';

export interface FullPbrSet {
  map: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

/** Converts a grayscale Float32 height field into a tangent-space normal map. */
function buildNormalMapFromHeight(
  heights: Float32Array,
  size: number,
  strength: number,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  const d = img.data;

  const sample = (x: number, y: number) => {
    const wx = ((x % size) + size) % size;
    const wy = ((y % size) + size) % size;
    return heights[wy * size + wx];
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (sample(x + 1, y) - sample(x - 1, y)) * strength;
      const dy = (sample(x, y + 1) - sample(x, y - 1)) * strength;
      const dz = 1.0;
      const invLen = 1 / Math.sqrt(dx * dx + dy * dy + dz * dz);
      const idx = (y * size + x) * 4;
      d[idx] = Math.round(((-dx * invLen) * 0.5 + 0.5) * 255);
      d[idx + 1] = Math.round(((-dy * invLen) * 0.5 + 0.5) * 255);
      d[idx + 2] = Math.round(((dz * invLen) * 0.5 + 0.5) * 255);
      d[idx + 3] = 255;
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
 * Full PBR alpine soil / crushed granite scree / muted highland turf.
 */
export function createPbrAlpineGround(seed = 701): FullPbrSet {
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
      // Seamless-friendly coordinates via domain blend
      const u = x / size;
      const v = y / size;
      const macro = fbm2D(u * 8, v * 8, 4, seed);
      const micro = fbm2D(u * 34, v * 34, 3, seed + 19);
      const grit = ridgedFbm2D(u * 68, v * 68, 2, seed + 53);

      const h = macro * 0.52 + micro * 0.3 + grit * 0.18;
      heights[y * size + x] = h;

      // Natural muted photographic palette: rocky soil, dry alpine olive grass, damp slate
      let r = 82;
      let g = 80;
      let b = 68;
      if (macro < 0.43) {
        // Shaded mineral scree / damp earth
        r = 76 + micro * 38;
        g = 73 + micro * 34;
        b = 64 + micro * 28;
      } else if (macro > 0.58) {
        // Muted alpine fescue / moss patches
        r = 66 + micro * 32;
        g = 74 + micro * 34;
        b = 50 + micro * 20;
      } else {
        // Dry highland gravel mix
        r = 96 + grit * 42;
        g = 92 + grit * 38;
        b = 80 + grit * 32;
      }

      // Fine mineral flecks
      const fleck = (grit - 0.5) * 28;
      const idx = (y * size + x) * 4;
      aImg.data[idx] = Math.max(0, Math.min(255, Math.round(r + fleck)));
      aImg.data[idx + 1] = Math.max(0, Math.min(255, Math.round(g + fleck * 0.95)));
      aImg.data[idx + 2] = Math.max(0, Math.min(255, Math.round(b + fleck * 0.85)));
      aImg.data[idx + 3] = 255;

      // Roughness: stone specks slightly smoother than soil
      const rough = Math.round((0.95 - grit * 0.18 + (macro < 0.4 ? -0.05 : 0.02)) * 255);
      rImg.data[idx] = rough;
      rImg.data[idx + 1] = rough;
      rImg.data[idx + 2] = rough;
      rImg.data[idx + 3] = 255;
    }
  }

  actx.putImageData(aImg, 0, 0);
  rctx.putImageData(rImg, 0, 0);

  const map = new THREE.CanvasTexture(aCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(28, 28);
  map.anisotropy = 4;
  map.colorSpace = THREE.SRGBColorSpace;

  const normalMap = buildNormalMapFromHeight(heights, size, 4.2);
  normalMap.repeat.set(28, 28);

  const roughnessMap = new THREE.CanvasTexture(rCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(28, 28);
  roughnessMap.anisotropy = 4;

  return {map, normalMap, roughnessMap};
}

/**
 * Full PBR weathered poured concrete with trowel streaks, edge moisture,
 * expansion joints, and fine mineral aggregate.
 */
export function createPbrConcrete(seed = 808): FullPbrSet {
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
      const stain = fbm2D(u * 5, v * 5, 4, seed);
      const grain = fbm2D(u * 42, v * 42, 3, seed + 13);
      const pit = fbm2D(u * 84, v * 84, 2, seed + 77);

      // Subtle edge dirt/moisture frame
      const edgeDist = Math.min(u, 1 - u, v, 1 - v);
      const edgeDark = edgeDist < 0.08 ? 0.78 + (edgeDist / 0.08) * 0.22 : 1;

      // Clean architectural expansion joints (cross + border)
      const inJoint =
        Math.abs(u - 0.5) < 0.004 ||
        Math.abs(v - 0.5) < 0.004;

      const h = inJoint ? 0.08 : stain * 0.35 + grain * 0.45 + pit * 0.2;
      heights[y * size + x] = h;

      const base = (128 + (stain - 0.5) * 44 + (grain - 0.5) * 30 + (pit - 0.5) * 18) * edgeDark;
      const finalV = inJoint ? 68 : base;
      const idx = (y * size + x) * 4;
      aImg.data[idx] = Math.max(0, Math.min(255, Math.round(finalV + 2)));
      aImg.data[idx + 1] = Math.max(0, Math.min(255, Math.round(finalV + 1)));
      aImg.data[idx + 2] = Math.max(0, Math.min(255, Math.round(finalV - 2)));
      aImg.data[idx + 3] = 255;

      const rough = Math.round((0.88 - stain * 0.14 + (inJoint ? 0.08 : 0)) * 255);
      rImg.data[idx] = rough;
      rImg.data[idx + 1] = rough;
      rImg.data[idx + 2] = rough;
      rImg.data[idx + 3] = 255;
    }
  }

  actx.putImageData(aImg, 0, 0);
  rctx.putImageData(rImg, 0, 0);

  const map = new THREE.CanvasTexture(aCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  const normalMap = buildNormalMapFromHeight(heights, size, 4.5);
  const roughnessMap = new THREE.CanvasTexture(rCanvas);
  roughnessMap.anisotropy = 4;

  return {map, normalMap, roughnessMap};
}

/**
 * Full PBR weathered mountain timber with fibrous wood grain & silvering.
 */
export function createPbrTimber(seed = 909): FullPbrSet {
  const size = 256;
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
      const warp = fbm2D(u * 6, v * 2.5, 3, seed) * 0.25;
      const rings = 0.5 + 0.5 * Math.sin((v * 24 + warp * 12) * Math.PI);
      const fiber = fbm2D(u * 48, v * 6, 3, seed + 11);
      const h = rings * 0.45 + fiber * 0.55;
      heights[y * size + x] = h;

      const idx = (y * size + x) * 4;
      aImg.data[idx] = Math.round(78 + h * 54);
      aImg.data[idx + 1] = Math.round(66 + h * 46);
      aImg.data[idx + 2] = Math.round(54 + h * 36);
      aImg.data[idx + 3] = 255;

      const rough = Math.round((0.86 + (1 - h) * 0.1) * 255);
      rImg.data[idx] = rough;
      rImg.data[idx + 1] = rough;
      rImg.data[idx + 2] = rough;
      rImg.data[idx + 3] = 255;
    }
  }

  actx.putImageData(aImg, 0, 0);
  rctx.putImageData(rImg, 0, 0);

  const map = new THREE.CanvasTexture(aCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  const normalMap = buildNormalMapFromHeight(heights, size, 4.0);
  const roughnessMap = new THREE.CanvasTexture(rCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;

  return {map, normalMap, roughnessMap};
}

/**
 * Full PBR brushed galvanized steel / anodized aluminum for masts & hardware.
 */
export function createPbrBrushedMetal(seed = 404, baseHex = '#adb5bc'): FullPbrSet {
  const size = 256;
  const c = new THREE.Color(baseHex);
  const br = c.r * 255;
  const bg = c.g * 255;
  const bb = c.b * 255;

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
      const streak = fbm2D(u * 4, v * 54, 2, seed);
      const blotch = fbm2D(u * 10, v * 10, 3, seed + 9);
      const h = streak * 0.6 + blotch * 0.4;
      heights[y * size + x] = h;

      const mult = 0.86 + h * 0.24;
      const idx = (y * size + x) * 4;
      aImg.data[idx] = Math.min(255, Math.round(br * mult));
      aImg.data[idx + 1] = Math.min(255, Math.round(bg * mult));
      aImg.data[idx + 2] = Math.min(255, Math.round(bb * mult));
      aImg.data[idx + 3] = 255;

      const rough = Math.round((0.28 + blotch * 0.28) * 255);
      rImg.data[idx] = rough;
      rImg.data[idx + 1] = rough;
      rImg.data[idx + 2] = rough;
      rImg.data[idx + 3] = 255;
    }
  }

  actx.putImageData(aImg, 0, 0);
  rctx.putImageData(rImg, 0, 0);

  const map = new THREE.CanvasTexture(aCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  const normalMap = buildNormalMapFromHeight(heights, size, 2.2);
  const roughnessMap = new THREE.CanvasTexture(rCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;

  return {map, normalMap, roughnessMap};
}

/**
 * Woven ripstop nylon / technical shell PBR texture for outdoor jackets & pants.
 */
export function createPbrFabric(baseHex: string, seed = 212): FullPbrSet {
  const size = 256;
  const c = new THREE.Color(baseHex);
  const br = c.r * 255;
  const bg = c.g * 255;
  const bb = c.b * 255;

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
      // Micro ripstop grid + subtle fold crease variation
      const grid = (x % 16 === 0 || y % 16 === 0) ? 0.8 : 0.45;
      const weave = ((x + y) % 2 === 0 ? 0.08 : -0.08);
      const fold = fbm2D((x / size) * 5, (y / size) * 5, 3, seed);
      const h = grid * 0.3 + weave + fold * 0.65;
      heights[y * size + x] = h;

      const mult = 0.84 + fold * 0.28 + weave * 0.25;
      const idx = (y * size + x) * 4;
      aImg.data[idx] = Math.max(0, Math.min(255, Math.round(br * mult)));
      aImg.data[idx + 1] = Math.max(0, Math.min(255, Math.round(bg * mult)));
      aImg.data[idx + 2] = Math.max(0, Math.min(255, Math.round(bb * mult)));
      aImg.data[idx + 3] = 255;

      const rough = Math.round((0.72 + (1 - fold) * 0.16) * 255);
      rImg.data[idx] = rough;
      rImg.data[idx + 1] = rough;
      rImg.data[idx + 2] = rough;
      rImg.data[idx + 3] = 255;
    }
  }

  actx.putImageData(aImg, 0, 0);
  rctx.putImageData(rImg, 0, 0);

  const map = new THREE.CanvasTexture(aCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 2);
  map.colorSpace = THREE.SRGBColorSpace;
  const normalMap = buildNormalMapFromHeight(heights, size, 3.4);
  normalMap.repeat.set(2, 2);
  const roughnessMap = new THREE.CanvasTexture(rCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(2, 2);

  return {map, normalMap, roughnessMap};
}

/**
 * Natural human skin PBR texture with subtle tonal variation & micro-pores
 * so faces and hands catch daylight softly instead of looking like plastic.
 */
export function createPbrSkin(baseHex: string, seed = 313): FullPbrSet {
  const size = 256;
  const c = new THREE.Color(baseHex);
  const br = c.r * 255;
  const bg = c.g * 255;
  const bb = c.b * 255;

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
      const sub = fbm2D(u * 6, v * 6, 3, seed);
      const pore = fbm2D(u * 70, v * 70, 2, seed + 29);
      heights[y * size + x] = pore;

      // Very delicate warm/cool blood-flow variation
      const warmth = (sub - 0.5) * 18;
      const idx = (y * size + x) * 4;
      aImg.data[idx] = Math.max(0, Math.min(255, Math.round(br + warmth * 1.1)));
      aImg.data[idx + 1] = Math.max(0, Math.min(255, Math.round(bg + warmth * 0.45)));
      aImg.data[idx + 2] = Math.max(0, Math.min(255, Math.round(bb + warmth * 0.25)));
      aImg.data[idx + 3] = 255;

      const rough = Math.round((0.5 + pore * 0.22) * 255);
      rImg.data[idx] = rough;
      rImg.data[idx + 1] = rough;
      rImg.data[idx + 2] = rough;
      rImg.data[idx + 3] = 255;
    }
  }

  actx.putImageData(aImg, 0, 0);
  rctx.putImageData(rImg, 0, 0);

  const map = new THREE.CanvasTexture(aCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  const normalMap = buildNormalMapFromHeight(heights, size, 1.4);
  const roughnessMap = new THREE.CanvasTexture(rCanvas);

  return {map, normalMap, roughnessMap};
}

/**
 * Crisp manufactured monocrystalline photovoltaic solar panel cell grid
 * with chamfered silicon wafers, silver busbars, and fine fingers.
 */
export function createSolarPanelTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 384;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // White backsheet visible in gaps between silicon cells
  ctx.fillStyle = '#dde3e8';
  ctx.fillRect(0, 0, w, h);

  const cols = 6;
  const rows = 4;
  const pad = 6;
  const cw = (w - pad * (cols + 1)) / cols;
  const ch = (h - pad * (rows + 1)) / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = pad + c * (cw + pad);
      const y = pad + r * (ch + pad);
      // Slight per-cell silicon tone sheen
      const grad = ctx.createLinearGradient(x, y, x + cw, y + ch);
      const tint = (r * 3 + c * 5) % 9;
      grad.addColorStop(0, `rgb(${16 + tint}, ${34 + tint}, ${68 + tint * 2})`);
      grad.addColorStop(1, `rgb(${10 + tint}, ${22 + tint}, ${48 + tint * 2})`);
      ctx.fillStyle = grad;
      ctx.fillRect(x, y, cw, ch);

      // Fine horizontal collector fingers
      ctx.strokeStyle = 'rgba(180, 196, 214, 0.25)';
      ctx.lineWidth = 1;
      for (let fy = y + 8; fy < y + ch; fy += 9) {
        ctx.beginPath();
        ctx.moveTo(x, fy);
        ctx.lineTo(x + cw, fy);
        ctx.stroke();
      }

      // 3 crisp silver vertical busbars per cell
      ctx.fillStyle = 'rgba(205, 216, 228, 0.72)';
      ctx.fillRect(x + cw * 0.22, y, 2, ch);
      ctx.fillRect(x + cw * 0.5, y, 2.2, ch);
      ctx.fillRect(x + cw * 0.78, y, 2, ch);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Alpha-cutout clump of curved alpine grass blades (olive bases, dry golden tips).
 */
export function createGrassTuftTexture(seed = 515): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, size, size);

  const rand = seededRandom(seed);
  for (let i = 0; i < 42; i++) {
    const startX = size * (0.2 + rand() * 0.6);
    const height = size * (0.35 + rand() * 0.58);
    const lean = (rand() - 0.5) * size * 0.42;
    const width = 3 + rand() * 4.5;

    const grad = ctx.createLinearGradient(startX, size, startX + lean, size - height);
    const greenShift = Math.round((rand() - 0.5) * 18);
    grad.addColorStop(0, `rgba(${42 + greenShift}, ${46 + greenShift}, 30, 1)`);
    grad.addColorStop(0.55, `rgba(${78 + greenShift}, ${84 + greenShift}, 50, 1)`);
    grad.addColorStop(1, `rgba(${132 + greenShift}, ${122 + greenShift}, 76, 0.92)`);

    ctx.strokeStyle = grad;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(startX, size);
    ctx.quadraticCurveTo(
      startX + lean * 0.35,
      size - height * 0.6,
      startX + lean,
      size - height,
    );
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Alpha-cutout conifer pine bough texture with individual radiating needles
 * (used on layered drooping branch cards instead of toy cone geometry).
 */
export function createPineBoughTexture(seed = 616): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, size, size);

  const rand = seededRandom(seed);
  // Central woody stem
  ctx.strokeStyle = '#3d3024';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(size / 2, size);
  ctx.lineTo(size / 2, size * 0.14);
  ctx.stroke();

  // Sub-twigs & layered pine needles
  for (let i = 0; i < 180; i++) {
    const t = i / 180;
    const y = size * (0.94 - t * 0.8);
    const side = i % 2 === 0 ? -1 : 1;
    const maxLen = size * 0.44 * (1 - t * 0.72);
    const len = maxLen * (0.45 + rand() * 0.65);
    const angle = side * (0.55 + rand() * 0.55);
    const x2 = size / 2 + Math.sin(angle) * len;
    const y2 = y - Math.cos(angle) * len * 0.45;

    const shade = Math.round(rand() * 24);
    ctx.strokeStyle = `rgb(${28 + shade}, ${48 + shade}, ${31 + Math.round(shade * 0.7)})`;
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(size / 2, y);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Soft wispy FBM cumulus/cirrus cloud card alpha texture.
 */
export function createWispyCloudTexture(seed = 919): THREE.CanvasTexture {
  const w = 512;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(w, h);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const nx = (x / w - 0.5) * 2;
      const ny = (y / h - 0.5) * 2;
      const radial = Math.max(0, 1 - (nx * nx * 1.1 + ny * ny * 1.85));
      const n = fbm2D((x / w) * 5.2, (y / h) * 3.4, 5, seed);
      const density = Math.max(0, Math.min(1, (n - 0.34) * 2.1 * Math.pow(radial, 0.9)));

      // Soft lit top, subtle slate-blue underside
      const topLight = Math.max(0, Math.min(1, 0.72 - ny * 0.35 + n * 0.25));
      const idx = (y * w + x) * 4;
      img.data[idx] = Math.round(196 + topLight * 56);
      img.data[idx + 1] = Math.round(204 + topLight * 50);
      img.data[idx + 2] = Math.round(215 + topLight * 40);
      img.data[idx + 3] = Math.round(density * 215);
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Soft radial contact ambient occlusion decal placed under grounded objects.
 */
export function createContactAoTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 4, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(12, 16, 18, 0.55)');
  grad.addColorStop(0.55, 'rgba(12, 16, 18, 0.22)');
  grad.addColorStop(1, 'rgba(12, 16, 18, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

/**
 * High-resolution realistic meteorological field-logger tablet display.
 */
export function createFieldTabletTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0d1520';
  ctx.fillRect(0, 0, 512, 320);

  ctx.fillStyle = '#182433';
  ctx.fillRect(0, 0, 512, 46);
  ctx.fillStyle = '#dbe5f0';
  ctx.font = '600 16px system-ui, sans-serif';
  ctx.fillText('SURFACE STATION  •  CONFIRMED HOURLY LOG', 18, 29);

  // Axis grid
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.18)';
  ctx.lineWidth = 1;
  for (let y = 78; y <= 252; y += 35) {
    ctx.beginPath();
    ctx.moveTo(46, y);
    ctx.lineTo(486, y);
    ctx.stroke();
  }
  for (let x = 46; x <= 486; x += 55) {
    ctx.beginPath();
    ctx.moveTo(x, 78);
    ctx.lineTo(x, 252);
    ctx.stroke();
  }

  // Temperature curve
  ctx.strokeStyle = '#60a5fa';
  ctx.lineWidth = 3;
  ctx.beginPath();
  [210, 198, 194, 178, 162, 148, 142, 134, 138, 146, 152, 140].forEach((py, i) => {
    const px = 46 + (i / 11) * 440;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  });
  ctx.stroke();

  // Pressure curve
  ctx.strokeStyle = '#e5b34c';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  [184, 180, 178, 174, 171, 176, 180, 185, 188, 185, 182, 179].forEach((py, i) => {
    const px = 46 + (i / 11) * 440;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  });
  ctx.stroke();

  // Axis labels & footer
  ctx.fillStyle = '#94a3b8';
  ctx.font = '500 12px system-ui, sans-serif';
  ctx.fillText('+5°C', 10, 84);
  ctx.fillText(' 0°C', 10, 154);
  ctx.fillText('-5°C', 10, 224);

  ctx.fillStyle = '#93c5fd';
  ctx.font = '600 14px system-ui, sans-serif';
  ctx.fillText('● AIR TEMP', 46, 290);
  ctx.fillStyle = '#fcd34d';
  ctx.fillText('● PRESSURE (hPa)', 165, 290);
  ctx.fillStyle = '#94a3b8';
  ctx.fillText('LOGGING ACTIVE', 356, 290);

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates a realistic sky-and-horizon PMREM environment map for natural
 * reflections on solar glass, galvanized metal, lenses, and eyes.
 */
export function createProceduralEnvMap(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  const skyGeo = new THREE.SphereGeometry(20, 24, 16);
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec3 vDir;
      void main() {
        float y = vDir.y;
        vec3 col = y > 0.0
          ? mix(vec3(0.76, 0.82, 0.88), vec3(0.24, 0.42, 0.65), pow(y, 0.55))
          : mix(vec3(0.45, 0.44, 0.39), vec3(0.2, 0.21, 0.18), pow(-y, 0.4));
        float sun = pow(max(dot(vDir, normalize(vec3(0.65, 0.45, -0.55))), 0.0), 48.0);
        col += vec3(1.0, 0.92, 0.78) * sun * 2.5;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  envScene.add(new THREE.Mesh(skyGeo, skyMat));

  const target = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  return target.texture;
}
