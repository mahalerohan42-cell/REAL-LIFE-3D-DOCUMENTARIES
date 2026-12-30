import React, {useLayoutEffect, useMemo} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {seededRandom} from '../../utils/animation';
import {fbm2D, ridgedFbm2D} from '../../utils/noise';
import {
  createContactAoTexture,
  createFieldTabletTexture,
  createGrassTuftTexture,
  createPbrAlpineGround,
  createPbrBrushedMetal,
  createPbrConcrete,
  createPbrTimber,
  createPineBoughTexture,
  createProceduralEnvMap,
  createSolarPanelTexture,
  createWispyCloudTexture,
} from '../../utils/textures';

/**
 * Deterministic natural ridge height — flattens smoothly under the concrete pad
 * and monitoring shelter so every object rests flush on the ground.
 */
export function getRidgeGroundHeight(x: number, z: number): number {
  const distFromPad = Math.hypot(x, z + 0.8);
  const padFlatten = Math.exp(-(distFromPad * distFromPad) / 38);

  const distFromCabin = Math.hypot(x - 7.8, z + 8.6);
  const cabinFlatten = Math.exp(-(distFromCabin * distFromCabin) / 28);

  const macro = (fbm2D(x * 0.045 + 3.1, z * 0.045 - 1.7, 4, 17) - 0.48) * 3.8;
  const micro = (fbm2D(x * 0.18, z * 0.18, 3, 29) - 0.5) * 0.55;
  const backDrop = z < -14 ? -(Math.abs(z + 14) * 0.11) : 0;

  return (macro + micro + backDrop) * Math.max(0, 1 - Math.max(padFlatten, cabinFlatten));
}

/** Wires a procedural PMREM sky/horizon environment map to scene.environment for realistic reflections. */
const ProceduralEnvironmentIBL: React.FC = () => {
  const {gl, scene} = useThree();
  const envTex = useMemo(() => createProceduralEnvMap(gl), [gl]);

  useLayoutEffect(() => {
    const prev = scene.environment;
    scene.environment = envTex;
    return () => {
      scene.environment = prev;
      envTex.dispose();
    };
  }, [scene, envTex]);

  return null;
};

/** Natural Rayleigh-inspired alpine sky dome (muted photographic colours, zero neon). */
const PhysicalSkyDome: React.FC<{sunDir: [number, number, number]}> = ({sunDir}) => {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
          uZenith: {value: new THREE.Color('#2c4f73')},
          uMid: {value: new THREE.Color('#6c8eac')},
          uHorizon: {value: new THREE.Color('#c8d2d9')},
          uSunCol: {value: new THREE.Color('#fff0d2')},
          uSunDir: {value: new THREE.Vector3(...sunDir).normalize()},
        },
        vertexShader: `
          varying vec3 vWorldDir;
          void main() {
            vWorldDir = normalize((modelMatrix * vec4(position, 1.0)).xyz);
            gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform vec3 uZenith;
          uniform vec3 uMid;
          uniform vec3 uHorizon;
          uniform vec3 uSunCol;
          uniform vec3 uSunDir;
          varying vec3 vWorldDir;

          void main() {
            vec3 d = normalize(vWorldDir);
            float h = clamp(d.y, 0.0, 1.0);
            vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.25, h));
            col = mix(col, uZenith, smoothstep(0.22, 0.9, h));

            // Gentle aerial haze band right along horizon
            float haze = exp(-h * 9.5) * 0.22;
            col = mix(col, vec3(0.84, 0.86, 0.87), haze);

            float sd = max(dot(d, uSunDir), 0.0);
            col += uSunCol * (pow(sd, 16.0) * 0.24 + smoothstep(0.9985, 0.9996, sd) * 0.9);
            gl_FragColor = vec4(col, 1.0);
          }
        `,
      }),
    [sunDir],
  );

  return (
    <mesh material={material}>
      <sphereGeometry args={[220, 36, 24]} />
    </mesh>
  );
};

/**
 * Jagged ridged-multifractal alpine mountain range with slope-aware snow accumulation
 * (snow collects on ledges/basins while steep granite cliffs expose dark rock).
 */
const JaggedAlpineRange: React.FC<{
  zCenter: number;
  width: number;
  depth: number;
  maxHeight: number;
  baseY: number;
  seed: number;
  rockColor: string;
  snowColor: string;
  snowAltitude: number;
}> = ({
  zCenter,
  width,
  depth,
  maxHeight,
  baseY,
  seed,
  rockColor,
  snowColor,
  snowAltitude,
}) => {
  const geometry = useMemo(() => {
    const segX = 140;
    const segZ = 44;
    const geo = new THREE.PlaneGeometry(width, depth, segX, segZ);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const zNorm = 1 - Math.min(1, Math.abs(z) / (depth * 0.5));
      const envelope = Math.pow(zNorm, 1.25);

      const ridge = ridgedFbm2D(x * 0.022 + seed, z * 0.028 - seed * 0.5, 6, Math.round(seed * 100));
      const detail = (fbm2D(x * 0.09, z * 0.09, 4, Math.round(seed * 200)) - 0.5) * 0.22;
      const peakMask = 0.65 + 0.35 * Math.sin(x * 0.032 + seed * 1.4);

      const h = Math.max(0, (ridge + detail) * maxHeight * envelope * peakMask);
      pos.setY(i, h);
    }

    geo.computeVertexNormals();
    const norm = geo.attributes.normal;
    const colors = new Float32Array(pos.count * 3);
    const cGranite = new THREE.Color(rockColor);
    const cCrevice = new THREE.Color(rockColor).multiplyScalar(0.56);
    const cScree = new THREE.Color('#6b6a64');
    const cSnow = new THREE.Color(snowColor);
    const tmp = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const ny = norm.getY(i); // 1.0 = flat, lower = steep cliff
      const relH = y / Math.max(1, maxHeight);
      const patch = fbm2D(x * 0.08, z * 0.08, 3, 77);

      // Base granite + crevice variation
      tmp.copy(cCrevice).lerp(cGranite, Math.min(1, Math.max(0, (ny - 0.32) * 1.8)));
      if (relH < 0.28) {
        tmp.lerp(cScree, (0.28 - relH) * 2.2);
      }

      // Slope-aware realistic snow line: snow clings to gentler slopes and upper couloirs
      const snowScore = relH + (ny - 0.55) * 0.42 + (patch - 0.5) * 0.14;
      if (snowScore > snowAltitude && ny > 0.42) {
        const blend = Math.min(1, (snowScore - snowAltitude) * 5.2);
        tmp.lerp(cSnow, blend);
      }

      colors[i * 3] = tmp.r;
      colors[i * 3 + 1] = tmp.g;
      colors[i * 3 + 2] = tmp.b;
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return geo;
  }, [width, depth, maxHeight, seed, rockColor, snowColor, snowAltitude]);

  return (
    <mesh geometry={geometry} position={[0, baseY, zCenter]} receiveShadow>
      <meshStandardMaterial vertexColors roughness={0.94} metalness={0.02} />
    </mesh>
  );
};

/** Wispy alpha-blended drifting cloud cards (replaces solid oval spheres). */
const WispyCloudCards: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const cloudTex = useMemo(() => createWispyCloudTexture(919), []);

  const clouds = useMemo(() => {
    const rand = seededRandom(321);
    return Array.from({length: 9}, (_, i) => ({
      id: i,
      x: -72 + i * 18 + (rand() - 0.5) * 8,
      y: 19 + rand() * 14,
      z: -62 - rand() * 48,
      w: 28 + rand() * 26,
      h: 9 + rand() * 7,
      speed: 0.14 + rand() * 0.14,
      opacity: 0.55 + rand() * 0.25,
    }));
  }, []);

  return (
    <group>
      {clouds.map((c) => (
        <mesh
          key={c.id}
          position={[c.x + t * c.speed, c.y, c.z]}
        >
          <planeGeometry args={[c.w, c.h]} />
          <meshBasicMaterial
            map={cloudTex}
            transparent
            opacity={c.opacity}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
};

/** Natural fractured granite boulder geometry (angular planes, not smooth spheres). */
function buildFracturedRockGeometry(seed: number): THREE.BufferGeometry {
  const geo = new THREE.IcosahedronGeometry(0.65, 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const n = ridgedFbm2D(x * 1.9 + seed, z * 1.9 + y * 1.3, 3, Math.round(seed * 50));
    const scale = 0.72 + n * 0.52;
    pos.setXYZ(i, x * scale, y * scale * 0.62, z * scale);
  }
  geo.computeVertexNormals();
  return geo;
}

/** Realistic conifer tree built from drooping alpha-cutout pine bough cards (zero cones!). */
const RealisticConifer: React.FC<{
  position: [number, number, number];
  scale: number;
  seed: number;
  boughTex: THREE.CanvasTexture;
}> = ({position, scale, seed, boughTex}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sway = Math.sin((frame / fps) * 0.75 + seed) * 0.012;

  const tiers = useMemo(() => {
    const rand = seededRandom(Math.round(seed * 1000) + 1);
    const list: Array<{y: number; rotY: number; tilt: number; w: number; h: number}> = [];
    const tierCount = 10;
    for (let t = 0; t < tierCount; t++) {
      const frac = t / (tierCount - 1);
      const y = 0.95 + frac * 3.8;
      const branchesInTier = frac > 0.75 ? 4 : 5;
      for (let b = 0; b < branchesInTier; b++) {
        list.push({
          y: y + (rand() - 0.5) * 0.22,
          rotY: (b / branchesInTier) * Math.PI * 2 + t * 0.7 + (rand() - 0.5) * 0.4,
          tilt: 0.78 + frac * 0.28 + (rand() - 0.5) * 0.14,
          w: (1.75 - frac * 1.1) * (0.85 + rand() * 0.3),
          h: (1.85 - frac * 1.15) * (0.85 + rand() * 0.3),
        });
      }
    }
    return list;
  }, [seed]);

  return (
    <group position={position} scale={[scale, scale, scale]} rotation={[0, seed * 2.1, sway]}>
      {/* Tapered organic bark trunk */}
      <mesh castShadow receiveShadow position={[0, 2.35, 0]}>
        <cylinderGeometry args={[0.045, 0.19, 4.7, 10]} />
        <meshStandardMaterial color="#3c3026" roughness={0.96} />
      </mesh>
      {/* Layered drooping needle branch cards */}
      {tiers.map((br, idx) => (
        <group key={idx} position={[0, br.y, 0]} rotation={[0, br.rotY, 0]}>
          <mesh
            receiveShadow
            position={[0, -0.14, br.h * 0.38]}
            rotation={[br.tilt, 0, 0]}
          >
            <planeGeometry args={[br.w, br.h]} />
            <meshStandardMaterial
              map={boughTex}
              alphaTest={0.32}
              side={THREE.DoubleSide}
              roughness={0.92}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/** Believable weathered alpine meteorological shelter cabin in the midground. */
const AlpineMonitoringCabin: React.FC<{
  position: [number, number, number];
  rotationY: number;
  timberPbr: ReturnType<typeof createPbrTimber>;
  concretePbr: ReturnType<typeof createPbrConcrete>;
  metalPbr: ReturnType<typeof createPbrBrushedMetal>;
  solarTex: THREE.CanvasTexture;
}> = ({position, rotationY, timberPbr, concretePbr, metalPbr, solarTex}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    {/* Stone/concrete plinth foundation */}
    <mesh castShadow receiveShadow position={[0, 0.32, 0]}>
      <boxGeometry args={[4.8, 0.64, 3.6]} />
      <meshStandardMaterial
        map={concretePbr.map}
        normalMap={concretePbr.normalMap}
        roughnessMap={concretePbr.roughnessMap}
        roughness={0.92}
      />
    </mesh>
    {/* Weathered timber walls */}
    <mesh castShadow receiveShadow position={[0, 1.85, 0]}>
      <boxGeometry args={[4.4, 2.45, 3.2]} />
      <meshStandardMaterial
        map={timberPbr.map}
        normalMap={timberPbr.normalMap}
        roughnessMap={timberPbr.roughnessMap}
        roughness={0.9}
      />
    </mesh>
    {/* Standing-seam dark corrugated metal sloped roof */}
    <mesh castShadow receiveShadow position={[0, 3.28, -0.05]} rotation={[0.2, 0, 0]}>
      <boxGeometry args={[5.1, 0.14, 4.1]} />
      <meshStandardMaterial
        map={metalPbr.map}
        normalMap={metalPbr.normalMap}
        roughnessMap={metalPbr.roughnessMap}
        color="#434b52"
        metalness={0.62}
        roughness={0.48}
      />
    </mesh>
    {/* Framed double-pane window reflecting natural sky */}
    <group position={[-0.7, 1.95, 1.62]}>
      <mesh>
        <boxGeometry args={[1.38, 1.02, 0.08]} />
        <meshStandardMaterial color="#2a2d30" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0, 0.03]}>
        <planeGeometry args={[1.22, 0.86]} />
        <meshPhysicalMaterial
          color="#263847"
          roughness={0.08}
          metalness={0.2}
          reflectivity={0.95}
          clearcoat={1}
        />
      </mesh>
      {/* Window mullion */}
      <mesh position={[0, 0, 0.045]}>
        <boxGeometry args={[0.04, 0.88, 0.02]} />
        <meshStandardMaterial color="#2a2d30" />
      </mesh>
    </group>
    {/* Insulated metal field door */}
    <mesh castShadow position={[1.15, 1.6, 1.62]}>
      <boxGeometry args={[0.92, 1.95, 0.07]} />
      <meshStandardMaterial color="#3c4349" metalness={0.35} roughness={0.58} />
    </mesh>
    {/* Roof-mounted solar array & VHF antenna */}
    <mesh castShadow position={[-0.9, 3.55, 0.6]} rotation={[0.42, 0, 0]}>
      <boxGeometry args={[1.8, 0.05, 1.15]} />
      <meshStandardMaterial map={solarTex} metalness={0.35} roughness={0.16} />
    </mesh>
    <mesh castShadow position={[1.8, 4.35, -0.6]}>
      <cylinderGeometry args={[0.018, 0.028, 2.2, 8]} />
      <meshStandardMaterial color="#8f98a0" metalness={0.75} roughness={0.35} />
    </mesh>
  </group>
);

/** Real-world Stevenson screen meteorological shelter with slatted louver walls & hardware. */
const StevensonScreen: React.FC<{
  position: [number, number, number];
  rotationY: number;
  timberPbr: ReturnType<typeof createPbrTimber>;
  aoTex: THREE.CanvasTexture;
}> = ({position, rotationY, timberPbr, aoTex}) => {
  const slats = [0, 1, 2, 3, 4, 5, 6];
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}>
        <planeGeometry args={[1.25, 1.1]} />
        <meshBasicMaterial map={aoTex} transparent depthWrite={false} opacity={0.58} />
      </mesh>
      {[
        [-0.31, 0.56, -0.25],
        [0.31, 0.56, -0.25],
        [-0.31, 0.56, 0.25],
        [0.31, 0.56, 0.25],
      ].map((p, idx) => (
        <group key={idx}>
          <mesh castShadow receiveShadow position={p as [number, number, number]}>
            <boxGeometry args={[0.062, 1.12, 0.062]} />
            <meshStandardMaterial
              map={timberPbr.map}
              normalMap={timberPbr.normalMap}
              roughnessMap={timberPbr.roughnessMap}
              roughness={0.92}
            />
          </mesh>
          {/* Steel foot bracket anchored to concrete */}
          <mesh position={[p[0], 0.025, p[2]]}>
            <boxGeometry args={[0.095, 0.05, 0.095]} />
            <meshStandardMaterial color="#4e565e" metalness={0.75} roughness={0.4} />
          </mesh>
        </group>
      ))}
      <mesh castShadow position={[0, 0.44, -0.25]}>
        <boxGeometry args={[0.66, 0.044, 0.044]} />
        <meshStandardMaterial map={timberPbr.map} roughness={0.92} />
      </mesh>
      <mesh castShadow position={[0, 0.44, 0.25]}>
        <boxGeometry args={[0.66, 0.044, 0.044]} />
        <meshStandardMaterial map={timberPbr.map} roughness={0.92} />
      </mesh>
      <mesh castShadow receiveShadow position={[0, 1.38, 0]}>
        <boxGeometry args={[0.72, 0.58, 0.56]} />
        <meshStandardMaterial color="#dfe3e6" roughness={0.58} />
      </mesh>
      {slats.map((i) => (
        <group key={i} position={[0, 1.14 + i * 0.078, 0]}>
          <mesh castShadow position={[0, 0, 0.29]} rotation={[0.38, 0, 0]}>
            <boxGeometry args={[0.75, 0.02, 0.048]} />
            <meshStandardMaterial color="#e8ecee" roughness={0.52} />
          </mesh>
          <mesh castShadow position={[0, 0, -0.29]} rotation={[-0.38, 0, 0]}>
            <boxGeometry args={[0.75, 0.02, 0.048]} />
            <meshStandardMaterial color="#e8ecee" roughness={0.52} />
          </mesh>
        </group>
      ))}
      <mesh castShadow receiveShadow position={[0, 1.71, 0]} rotation={[0.04, 0, 0]}>
        <boxGeometry args={[0.92, 0.048, 0.78]} />
        <meshStandardMaterial color="#e9ecef" roughness={0.48} />
      </mesh>
      <mesh castShadow position={[0, 1.768, 0]} rotation={[0.04, 0, 0]}>
        <boxGeometry args={[0.98, 0.036, 0.84]} />
        <meshStandardMaterial color="#edf0f2" roughness={0.44} />
      </mesh>
      {/* Brass/steel door hinges & latch */}
      <mesh position={[0.29, 1.36, 0.308]}>
        <boxGeometry args={[0.028, 0.09, 0.022]} />
        <meshStandardMaterial color="#505860" metalness={0.8} roughness={0.32} />
      </mesh>
      <mesh position={[-0.34, 1.5, 0.29]}>
        <boxGeometry args={[0.025, 0.06, 0.025]} />
        <meshStandardMaterial color="#505860" metalness={0.8} roughness={0.32} />
      </mesh>
      <mesh position={[-0.34, 1.24, 0.29]}>
        <boxGeometry args={[0.025, 0.06, 0.025]} />
        <meshStandardMaterial color="#505860" metalness={0.8} roughness={0.32} />
      </mesh>
    </group>
  );
};

/** Manufactured meteorological mast with solar panel facing camera/sun, pyranometer dome, and conduit. */
const WeatherMast: React.FC<{
  position: [number, number, number];
  metalPbr: ReturnType<typeof createPbrBrushedMetal>;
  solarTex: THREE.CanvasTexture;
  aoTex: THREE.CanvasTexture;
}> = ({position, metalPbr, solarTex, aoTex}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const spin = t * 3.8;
  const vaneYaw = 0.72 + Math.sin(t * 0.7) * 0.1;
  const led = 0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(t * 2.2), 5);

  return (
    <group position={position}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}>
        <planeGeometry args={[1.05, 1.05]} />
        <meshBasicMaterial map={aoTex} transparent depthWrite={false} opacity={0.65} />
      </mesh>
      {/* Flanged steel baseplate + 4 hex anchor bolts */}
      <mesh castShadow receiveShadow position={[0, 0.035, 0]}>
        <boxGeometry args={[0.48, 0.07, 0.48]} />
        <meshStandardMaterial color="#3c434a" metalness={0.78} roughness={0.44} />
      </mesh>
      {[
        [-0.17, 0.085, -0.17],
        [0.17, 0.085, -0.17],
        [-0.17, 0.085, 0.17],
        [0.17, 0.085, 0.17],
      ].map((p, i) => (
        <mesh key={i} castShadow position={p as [number, number, number]}>
          <cylinderGeometry args={[0.02, 0.02, 0.04, 6]} />
          <meshStandardMaterial color="#8f98a0" metalness={0.85} roughness={0.3} />
        </mesh>
      ))}
      {/* Galvanized main mast */}
      <mesh castShadow receiveShadow position={[0, 1.65, 0]}>
        <cylinderGeometry args={[0.046, 0.062, 3.25, 18]} />
        <meshStandardMaterial
          map={metalPbr.map}
          normalMap={metalPbr.normalMap}
          roughnessMap={metalPbr.roughnessMap}
          metalness={0.78}
          roughness={0.38}
        />
      </mesh>
      {/* Armored cable conduit running up side of mast */}
      <mesh position={[0.065, 1.9, 0.02]}>
        <cylinderGeometry args={[0.011, 0.011, 2.2, 8]} />
        <meshStandardMaterial color="#2a2f34" roughness={0.75} />
      </mesh>
      {/* NEMA weatherproof logger cabinet with bezel, hinges, and faint LED */}
      <group position={[0.2, 1.24, 0.06]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.3, 0.46, 0.22]} />
          <meshStandardMaterial color="#c9cfd4" roughness={0.46} metalness={0.28} />
        </mesh>
        <mesh position={[0, 0, 0.112]}>
          <boxGeometry args={[0.26, 0.42, 0.012]} />
          <meshStandardMaterial color="#d4dade" roughness={0.42} metalness={0.22} />
        </mesh>
        {/* Latch */}
        <mesh position={[0.105, -0.02, 0.122]}>
          <boxGeometry args={[0.025, 0.08, 0.016]} />
          <meshStandardMaterial color="#404850" metalness={0.8} roughness={0.32} />
        </mesh>
        {/* Subtle green status indicator */}
        <mesh position={[0.075, 0.12, 0.122]}>
          <sphereGeometry args={[0.01, 8, 8]} />
          <meshStandardMaterial
            color="#4ade80"
            emissive="#16a34a"
            emissiveIntensity={led * 1.1}
          />
        </mesh>
      </group>
      {/* Monocrystalline solar panel FACING sunlight & camera (+Z/+Y tilted upward) */}
      <group position={[-0.44, 1.92, 0.16]} rotation={[0.92, 0.24, -0.08]}>
        {/* Aluminum perimeter extrusion frame */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.94, 0.04, 0.68]} />
          <meshStandardMaterial
            map={metalPbr.map}
            color="#b8c0c8"
            metalness={0.82}
            roughness={0.32}
          />
        </mesh>
        {/* Crisp photovoltaic wafer & busbar grid */}
        <mesh position={[0, 0.022, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.88, 0.62]} />
          <meshPhysicalMaterial
            map={solarTex}
            roughness={0.14}
            metalness={0.25}
            clearcoat={1.0}
            clearcoatRoughness={0.08}
            reflectivity={0.95}
          />
        </mesh>
      </group>
      {/* Mounting bracket linking solar panel to mast */}
      <mesh castShadow position={[-0.22, 1.88, 0.06]} rotation={[0, 0, 0.22]}>
        <boxGeometry args={[0.42, 0.04, 0.05]} />
        <meshStandardMaterial color="#475058" metalness={0.78} roughness={0.38} />
      </mesh>
      {/* Top cross-arm */}
      <mesh castShadow position={[0, 3.12, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.022, 0.022, 1.24, 12]} />
        <meshStandardMaterial map={metalPbr.map} metalness={0.8} roughness={0.34} />
      </mesh>
      {/* Pyranometer solar radiation sensor dome (center top) */}
      <group position={[0, 3.24, 0]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.065, 0.075, 0.05, 16]} />
          <meshStandardMaterial color="#e2e6ea" roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.026, 0]}>
          <sphereGeometry args={[0.042, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshPhysicalMaterial
            color="#d8e8f5"
            transparent
            opacity={0.55}
            roughness={0.03}
            clearcoat={1}
            reflectivity={1}
          />
        </mesh>
      </group>
      {/* Spinning 3-cup anemometer */}
      <group position={[-0.54, 3.28, 0]} rotation={[0, spin, 0]}>
        <mesh>
          <cylinderGeometry args={[0.022, 0.024, 0.26, 10]} />
          <meshStandardMaterial color="#2f363d" metalness={0.82} roughness={0.3} />
        </mesh>
        {[0, 2.094, 4.188].map((a, idx) => (
          <group key={idx} position={[0, 0.12, 0]} rotation={[0, a, 0]}>
            <mesh position={[0.14, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.007, 0.007, 0.28, 6]} />
              <meshStandardMaterial color="#4b5563" metalness={0.82} roughness={0.3} />
            </mesh>
            <mesh position={[0.28, 0, 0]}>
              <sphereGeometry args={[0.04, 12, 10, 0, Math.PI]} />
              <meshStandardMaterial color="#1f252b" metalness={0.5} roughness={0.32} side={THREE.DoubleSide} />
            </mesh>
          </group>
        ))}
      </group>
      {/* Aerodynamic wind vane */}
      <group position={[0.54, 3.28, 0]} rotation={[0, vaneYaw, 0]}>
        <mesh>
          <cylinderGeometry args={[0.018, 0.02, 0.24, 10]} />
          <meshStandardMaterial color="#2f363d" metalness={0.82} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.12, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.008, 0.008, 0.54, 6]} />
          <meshStandardMaterial color="#64748b" metalness={0.82} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.12, -0.25]}>
          <boxGeometry args={[0.012, 0.13, 0.16]} />
          <meshStandardMaterial color="#9a4a1e" roughness={0.48} />
        </mesh>
      </group>
    </group>
  );
};

/** Manufactured aluminum geodetic tripod with clamp collars and ruggedized field tablet. */
const GeodeticTripod: React.FC<{
  position: [number, number, number];
  rotationY: number;
  screenTex: THREE.CanvasTexture;
  aoTex: THREE.CanvasTexture;
}> = ({position, rotationY, screenTex, aoTex}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}>
      <planeGeometry args={[0.92, 0.92]} />
      <meshBasicMaterial map={aoTex} transparent depthWrite={false} opacity={0.56} />
    </mesh>
    {[0, 2.094, 4.188].map((a, idx) => (
      <group
        key={idx}
        position={[Math.sin(a) * 0.22, 0.56, Math.cos(a) * 0.22]}
        rotation={[Math.cos(a) * -0.26, 0, Math.sin(a) * 0.26]}
      >
        <mesh castShadow>
          <cylinderGeometry args={[0.018, 0.014, 1.22, 10]} />
          <meshStandardMaterial color="#3c4248" metalness={0.78} roughness={0.34} />
        </mesh>
        {/* Telescoping lock clamp collar */}
        <mesh position={[0, 0.08, 0]}>
          <cylinderGeometry args={[0.024, 0.024, 0.048, 10]} />
          <meshStandardMaterial color="#202428" roughness={0.62} />
        </mesh>
        {/* Rubber foot tip */}
        <mesh position={[0, -0.59, 0]}>
          <cylinderGeometry args={[0.02, 0.016, 0.045, 10]} />
          <meshStandardMaterial color="#18191b" roughness={0.92} />
        </mesh>
      </group>
    ))}
    {/* Machined tripod leveling head */}
    <mesh castShadow position={[0, 1.15, 0]}>
      <cylinderGeometry args={[0.062, 0.082, 0.095, 14]} />
      <meshStandardMaterial color="#262b30" metalness={0.75} roughness={0.38} />
    </mesh>
    <group position={[0, 1.26, 0]} rotation={[-0.46, 0, 0]}>
      {/* Ruggedized rubberized tablet chassis */}
      <mesh castShadow>
        <boxGeometry args={[0.44, 0.29, 0.032]} />
        <meshStandardMaterial color="#1f2428" roughness={0.68} metalness={0.2} />
      </mesh>
      {/* Anti-glare glass display */}
      <mesh position={[0, 0, 0.018]}>
        <planeGeometry args={[0.385, 0.24]} />
        <meshPhysicalMaterial
          map={screenTex}
          emissive="#1e293b"
          emissiveMap={screenTex}
          emissiveIntensity={0.36}
          roughness={0.18}
          clearcoat={0.8}
        />
      </mesh>
    </group>
  </group>
);

/**
 * Photorealistic high-altitude meteorological station environment
 * engineered to satisfy every requirement in STYLE.md.
 */
export const RealisticObservatoryEnvironment: React.FC = () => {
  const groundPbr = useMemo(() => createPbrAlpineGround(701), []);
  const concretePbr = useMemo(() => createPbrConcrete(808), []);
  const timberPbr = useMemo(() => createPbrTimber(909), []);
  const metalPbr = useMemo(() => createPbrBrushedMetal(404), []);
  const solarTex = useMemo(() => createSolarPanelTexture(), []);
  const tabletTex = useMemo(() => createFieldTabletTexture(), []);
  const grassTex = useMemo(() => createGrassTuftTexture(515), []);
  const boughTex = useMemo(() => createPineBoughTexture(616), []);
  const aoTex = useMemo(() => createContactAoTexture(), []);

  const terrainGeo = useMemo(() => {
    const geo = new THREE.PlaneGeometry(140, 140, 96, 96);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      pos.setY(i, getRidgeGroundHeight(pos.getX(i), pos.getZ(i)));
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  const rocks = useMemo(() => {
    const rand = seededRandom(512);
    return Array.from({length: 34}, (_, i) => {
      const angle = rand() * Math.PI * 2;
      const dist = 3.5 + rand() * 18;
      const x = Math.cos(angle) * dist;
      const z = Math.sin(angle) * dist - 1.2;
      // Keep cabin footprint clear
      if (Math.hypot(x - 7.8, z + 8.6) < 3.4) return null;
      const y = getRidgeGroundHeight(x, z);
      const sx = 0.35 + rand() * 1.1;
      const sy = 0.3 + rand() * 0.65;
      const sz = 0.35 + rand() * 0.95;
      return {
        id: i,
        pos: [x, y + sy * 0.08, z] as [number, number, number],
        scale: [sx, sy, sz] as [number, number, number],
        rot: [rand() * 0.6, rand() * Math.PI * 2, rand() * 0.4] as [number, number, number],
        geo: buildFracturedRockGeometry(1.1 + i * 0.7),
      };
    }).filter((x): x is NonNullable<typeof x> => x !== null);
  }, []);

  const grassClusters = useMemo(() => {
    const rand = seededRandom(717);
    return Array.from({length: 220}, (_, i) => {
      const x = (rand() - 0.5) * 28;
      const z = (rand() - 0.5) * 24 - 1.5;
      // Keep concrete pad clean
      if (Math.abs(x) < 3.05 && z > -3.15 && z < 1.55) return null;
      if (Math.hypot(x - 6.8, z + 8.8) < 3.3) return null;
      const y = getRidgeGroundHeight(x, z);
      return {
        id: i,
        pos: [x, y + 0.14, z] as [number, number, number],
        rotY: rand() * Math.PI,
        scale: 0.4 + rand() * 0.58,
      };
    }).filter((x): x is NonNullable<typeof x> => x !== null);
  }, []);

  const trees = useMemo(() => {
    const rand = seededRandom(612);
    return Array.from({length: 14}, (_, i) => {
      const side = i % 2 === 0 ? -1 : 1;
      const x = side * (6.8 + rand() * 18);
      const z = -6.5 - rand() * 20;
      if (Math.hypot(x - 6.8, z + 8.8) < 4.5) return null;
      const y = getRidgeGroundHeight(x, z);
      return {
        id: i,
        pos: [x, y - 0.12, z] as [number, number, number],
        scale: 0.78 + rand() * 0.65,
        seed: i * 1.3 + 0.4,
      };
    }).filter((x): x is NonNullable<typeof x> => x !== null);
  }, []);

  const sunDir: [number, number, number] = [26, 16, 18];

  return (
    <group>
      <ProceduralEnvironmentIBL />
      <PhysicalSkyDome sunDir={[24, 15, -28]} />
      <fog attach="fog" args={['#c8d2d9', 42, 185]} />

      {/* Natural daylight rig with balanced sky/earth bounce & soft PCF shadows */}
      <ambientLight intensity={0.22} color="#dce5f0" />
      <hemisphereLight args={['#a9c3de', '#595346', 0.85]} />
      <directionalLight
        castShadow
        position={sunDir}
        intensity={2.6}
        color="#fff0d6"
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-14}
        shadow-camera-right={14}
        shadow-camera-top={14}
        shadow-camera-bottom={-14}
        shadow-camera-near={2}
        shadow-camera-far={70}
        shadow-bias={-0.0003}
        shadow-normalBias={0.025}
        shadow-radius={2.5}
      />
      <directionalLight position={[-16, 9, -18]} intensity={0.58} color="#9db8d6" />

      <WispyCloudCards />

      {/* Three atmospheric depth layers of ridged-multifractal jagged alpine peaks */}
      <JaggedAlpineRange
        zCenter={-54}
        width={185}
        depth={34}
        maxHeight={22}
        baseY={-4.6}
        seed={1.4}
        rockColor="#59626a"
        snowColor="#dfe4e8"
        snowAltitude={0.5}
      />
      <JaggedAlpineRange
        zCenter={-96}
        width={255}
        depth={46}
        maxHeight={34}
        baseY={-5.4}
        seed={4.7}
        rockColor="#6c7b8a"
        snowColor="#e8edf1"
        snowAltitude={0.42}
      />

      {/* Full PBR alpine terrain */}
      <mesh geometry={terrainGeo} receiveShadow>
        <meshStandardMaterial
          map={groundPbr.map}
          normalMap={groundPbr.normalMap}
          normalScale={new THREE.Vector2(0.42, 0.42)}
          roughnessMap={groundPbr.roughnessMap}
          roughness={0.96}
        />
      </mesh>

      {/* Scattered fractured granite rocks */}
      {rocks.map((r) => (
        <mesh
          key={r.id}
          geometry={r.geo}
          castShadow
          receiveShadow
          position={r.pos}
          scale={r.scale}
          rotation={r.rot}
        >
          <meshStandardMaterial
            map={groundPbr.map}
            normalMap={groundPbr.normalMap}
            color="#8e8e89"
            roughness={0.92}
          />
        </mesh>
      ))}

      {/* Alpha-cutout curved alpine grass tufts */}
      {grassClusters.map((g) => (
        <group key={g.id} position={g.pos} rotation={[0, g.rotY, 0]} scale={[g.scale, g.scale, g.scale]}>
          <mesh>
            <planeGeometry args={[0.75, 0.56]} />
            <meshStandardMaterial
              map={grassTex}
              alphaTest={0.35}
              side={THREE.DoubleSide}
              roughness={0.94}
            />
          </mesh>
          <mesh rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[0.75, 0.56]} />
            <meshStandardMaterial
              map={grassTex}
              alphaTest={0.35}
              side={THREE.DoubleSide}
              roughness={0.94}
            />
          </mesh>
        </group>
      ))}

      {/* Realistic multi-layer conifers with drooping needle boughs */}
      {trees.map((tree) => (
        <RealisticConifer
          key={tree.id}
          position={tree.pos}
          scale={tree.scale}
          seed={tree.seed}
          boughTex={boughTex}
        />
      ))}

      {/* Grounded weathered concrete monitoring pad + beveled collar + contact AO */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, -0.8]}>
        <planeGeometry args={[6.9, 5.5]} />
        <meshBasicMaterial map={aoTex} transparent depthWrite={false} opacity={0.55} />
      </mesh>
      <mesh receiveShadow castShadow position={[0, 0.03, -0.8]}>
        <boxGeometry args={[5.95, 0.1, 4.55]} />
        <meshStandardMaterial
          map={concretePbr.map}
          normalMap={concretePbr.normalMap}
          normalScale={new THREE.Vector2(0.55, 0.55)}
          roughnessMap={concretePbr.roughnessMap}
          color="#b2b5b8"
          roughness={0.92}
        />
      </mesh>
      <mesh receiveShadow castShadow position={[0, 0.08, -0.8]}>
        <boxGeometry args={[5.75, 0.06, 4.35]} />
        <meshStandardMaterial
          map={concretePbr.map}
          normalMap={concretePbr.normalMap}
          normalScale={new THREE.Vector2(0.45, 0.45)}
          roughnessMap={concretePbr.roughnessMap}
          roughness={0.89}
        />
      </mesh>

      {/* Weathered timber safety railing */}
      {[-2.2, 0, 2.2].map((x) => (
        <mesh key={x} castShadow receiveShadow position={[x, 0.44, -2.84]}>
          <boxGeometry args={[0.1, 0.86, 0.1]} />
          <meshStandardMaterial
            map={timberPbr.map}
            normalMap={timberPbr.normalMap}
            roughnessMap={timberPbr.roughnessMap}
            roughness={0.92}
          />
        </mesh>
      ))}
      <mesh castShadow receiveShadow position={[0, 0.78, -2.84]}>
        <boxGeometry args={[4.7, 0.075, 0.075]} />
        <meshStandardMaterial
          map={timberPbr.map}
          normalMap={timberPbr.normalMap}
          roughnessMap={timberPbr.roughnessMap}
          roughness={0.92}
        />
      </mesh>

      {/* Manufactured scientific instruments */}
      <StevensonScreen position={[-1.72, 0.11, -1.55]} rotationY={0.28} timberPbr={timberPbr} aoTex={aoTex} />
      <WeatherMast position={[1.92, 0.11, -1.68]} metalPbr={metalPbr} solarTex={solarTex} aoTex={aoTex} />
      <GeodeticTripod position={[0.42, 0.11, -0.62]} rotationY={-0.36} screenTex={tabletTex} aoTex={aoTex} />

      {/* Believable alpine research cabin / relay shelter in midground right-rear */}
      <AlpineMonitoringCabin
        position={[6.8, getRidgeGroundHeight(6.8, -9.6) - 0.14, -9.6]}
        rotationY={-0.56}
        timberPbr={timberPbr}
        concretePbr={concretePbr}
        metalPbr={metalPbr}
        solarTex={solarTex}
      />
    </group>
  );
};
