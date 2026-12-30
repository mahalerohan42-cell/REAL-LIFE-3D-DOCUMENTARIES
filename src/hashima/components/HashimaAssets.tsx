import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {HASHIMA_CHARACTERS, type HashimaCharacterSpec} from '../config';
import {
  createApartmentFacadeSet,
  createGroundConcreteTexture,
  createMineTunnelTextureSet,
  createOceanTextureSet,
  createRustedSteelTexture,
  createSeawallTextureSet,
} from '../textures';

function seededRand(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

/**
 * Sky dome supporting natural coastal moods matching the 8 Hashima reference photos:
 * - 'bright-coastal' (ref-01 / ref-05 / ref-07)
 * - 'overcast' (ref-03 / ref-06)
 * - 'dramatic-sunset' (ref-08)
 * - 'sepia-industrial' (ref-02)
 */
export const HashimaSkyDome: React.FC<{
  mood: 'bright-coastal' | 'overcast' | 'dramatic-sunset' | 'industrial-haze' | 'dusk-cool';
}> = ({mood}) => {
  const skyTex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 512;
    const ctx = c.getContext('2d')!;
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    if (mood === 'bright-coastal') {
      grad.addColorStop(0.0, '#1e4b82');
      grad.addColorStop(0.32, '#4d82b4');
      grad.addColorStop(0.50, '#b5cfe0');
      grad.addColorStop(0.55, '#cad6dc');
      grad.addColorStop(1.0, '#2a4d68');
    } else if (mood === 'overcast') {
      grad.addColorStop(0.0, '#444d56');
      grad.addColorStop(0.34, '#707980');
      grad.addColorStop(0.50, '#b4babf');
      grad.addColorStop(0.56, '#9ca4a9');
      grad.addColorStop(1.0, '#364048');
    } else if (mood === 'industrial-haze') {
      grad.addColorStop(0.0, '#5a5f64');
      grad.addColorStop(0.34, '#888a88');
      grad.addColorStop(0.50, '#c8c3ba');
      grad.addColorStop(0.56, '#a9a69f');
      grad.addColorStop(1.0, '#3f454a');
    } else if (mood === 'dusk-cool') {
      grad.addColorStop(0.0, '#1c2a3a');
      grad.addColorStop(0.32, '#3d5164');
      grad.addColorStop(0.49, '#8b9398');
      grad.addColorStop(0.54, '#c09c7e');
      grad.addColorStop(1.0, '#1e2c38');
    } else {
      // dramatic-sunset (matches ref-08!)
      grad.addColorStop(0.0, '#23344d');
      grad.addColorStop(0.28, '#536278');
      grad.addColorStop(0.43, '#b89486');
      grad.addColorStop(0.495, '#f0cda8');
      grad.addColorStop(0.535, '#d49a74');
      grad.addColorStop(0.62, '#625660');
      grad.addColorStop(1.0, '#1a2736');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1024, 512);

    // Subtle sunlit cumulus & stratocumulus clouds
    const count = mood === 'dramatic-sunset' ? 42 : 55;
    for (let i = 0; i < count; i++) {
      const cx = seededRand(i * 3.1) * 1024;
      const cy = 65 + seededRand(i * 7.3) * 175;
      const rx = 38 + seededRand(i * 5.7) * 110;
      const ry = 10 + seededRand(i * 11.1) * 26;
      const g2 = ctx.createRadialGradient(cx, cy, 4, cx, cy, rx);
      if (mood === 'dramatic-sunset') {
        g2.addColorStop(0, cy > 185 ? 'rgba(255,222,188,0.42)' : 'rgba(95,88,104,0.36)');
        g2.addColorStop(1, 'rgba(90,82,95,0)');
      } else if (mood === 'bright-coastal') {
        g2.addColorStop(0, 'rgba(248,250,252,0.52)');
        g2.addColorStop(0.55, 'rgba(220,228,236,0.28)');
        g2.addColorStop(1, 'rgba(180,200,220,0)');
      } else {
        g2.addColorStop(0, 'rgba(205,210,214,0.26)');
        g2.addColorStop(1, 'rgba(110,118,125,0)');
      }
      ctx.fillStyle = g2;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle sun disk for sunset & bright coastal
    if (mood === 'dramatic-sunset') {
      const sg = ctx.createRadialGradient(540, 245, 6, 540, 245, 115);
      sg.addColorStop(0, 'rgba(255,248,232,0.95)');
      sg.addColorStop(0.18, 'rgba(255,214,160,0.55)');
      sg.addColorStop(1, 'rgba(240,170,110,0)');
      ctx.fillStyle = sg;
      ctx.fillRect(420, 125, 240, 240);
    }

    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.needsUpdate = true;
    return t;
  }, [mood]);

  return (
    <mesh scale={[480, 480, 480]}>
      <sphereGeometry args={[1, 40, 24]} />
      <meshBasicMaterial map={skyTex} side={THREE.BackSide} depthWrite={false} fog={false} />
    </mesh>
  );
};

/**
 * East China Sea water surface with animated gentle wave drift & natural roughness/bump.
 */
export const HashimaOcean: React.FC<{
  color?: string;
  size?: number;
  y?: number;
  roughness?: number;
  metalness?: number;
  foamColor?: string;
  showShoreFoam?: boolean;
}> = ({
  color = '#1b475f',
  size = 520,
  y = 0,
  roughness = 0.24,
  metalness = 0.35,
  foamColor = '#c5d8e0',
  showShoreFoam = false,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const oceanTex = useMemo(() => createOceanTextureSet(22, 22), []);

  // Deterministic gentle UV drift for living waves
  oceanTex.bumpMap.offset.set(t * 0.012, t * 0.008);
  oceanTex.roughnessMap.offset.set(t * 0.012, t * 0.008);

  return (
    <group position={[0, y, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[size, size, 1, 1]} />
        <meshStandardMaterial
          color={color}
          bumpMap={oceanTex.bumpMap}
          bumpScale={0.42}
          roughnessMap={oceanTex.roughnessMap}
          roughness={roughness}
          metalness={metalness}
        />
      </mesh>
      {showShoreFoam && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]} scale={[1.62, 0.68, 1]}>
          <ringGeometry args={[28, 30.2, 48]} />
          <meshBasicMaterial color={foamColor} transparent opacity={0.10} depthWrite={false} />
        </mesh>
      )}
    </group>
  );
};

/**
 * Distant misty Nagasaki/Takashima peninsula ridge on horizon (matches ref-01 & ref-08).
 */
export const HashimaDistantCoast: React.FC<{color?: string; z?: number}> = ({
  color = '#44586a',
  z = -210,
}) => {
  const ridges = useMemo(
    () => [
      {x: -145, w: 120, h: 16, r: 0.1},
      {x: -60, w: 95, h: 11, r: -0.05},
      {x: 110, w: 135, h: 19, r: -0.08},
      {x: 205, w: 90, h: 12, r: 0.12},
    ],
    []
  );
  return (
    <group position={[0, -2, z]}>
      {ridges.map((rg, idx) => (
        <mesh key={idx} position={[rg.x, rg.h * 0.35, 0]} scale={[rg.w, rg.h, 32]} rotation={[0, rg.r, 0]}>
          <dodecahedronGeometry args={[0.85, 1]} />
          <meshStandardMaterial color={color} roughness={1} metalness={0} />
        </mesh>
      ))}
    </group>
  );
};

/**
 * Small organic shrub/coastal weed cluster (never primitive single spheres or cones).
 */
export const HashimaCoastalVegetation: React.FC<{
  position: [number, number, number];
  scale?: number;
  seed?: number;
  color?: string;
}> = ({position, scale = 1, seed = 1, color = '#4f6537'}) => {
  const blades = useMemo(
    () =>
      Array.from({length: 18}, (_, i) => ({
        x: (seededRand(seed * 13 + i * 3) - 0.5) * 1.9,
        z: (seededRand(seed * 19 + i * 7) - 0.5) * 1.7,
        h: 0.75 + seededRand(seed * 17 + i * 5) * 1.15,
        rx: (seededRand(seed * 23 + i * 11) - 0.5) * 0.48,
        rz: (seededRand(seed * 29 + i * 13) - 0.5) * 0.48,
        ry: seededRand(seed * 31 + i * 17) * Math.PI,
        c: i % 3 === 0 ? color : i % 3 === 1 ? '#617440' : '#3d5229',
      })),
    [seed, color]
  );
  return (
    <group position={position} scale={scale}>
      {blades.map((b, i) => (
        <mesh
          key={i}
          position={[b.x, b.h * 0.46, b.z]}
          rotation={[b.rx, b.ry, b.rz]}
          castShadow
          receiveShadow
        >
          <coneGeometry args={[0.075, b.h, 4]} />
          <meshStandardMaterial color={b.c} roughness={0.94} metalness={0} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
  );
};

/**
 * Iconic full Hashima Island ("Gunkanjima") battleship silhouette & ultra-dense concrete complex.
 * Directly modeled from ref-01 (side profile), ref-05 (high density aerial), and ref-08 (bow sunset aerial).
 */
export const HashimaIslandFull: React.FC<{
  era: 'industrial-1890' | 'peak-1959' | 'declining-1968' | 'abandoned-modern';
  position?: [number, number, number];
  rotationY?: number;
}> = ({era, position = [0, 0, 0], rotationY = 0}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  const isAbandoned = era === 'abandoned-modern';
  const isEarly = era === 'industrial-1890';
  const facadeMode = era === 'peak-1959' ? 'active' : era === 'declining-1968' ? 'declining' : 'abandoned';

  // World-unit UVs on extrudeGeometry need small repeat (~0.06x0.12) to avoid horizontal striping
  const seawallTex = useMemo(() => createSeawallTextureSet(0.06, 0.11, true), []);
  const aptTexA = useMemo(() => createApartmentFacadeSet(8, 7, facadeMode, 11), [facadeMode]);
  const aptTexB = useMemo(() => createApartmentFacadeSet(6, 5, facadeMode, 37), [facadeMode]);
  const rustTex = useMemo(() => createRustedSteelTexture(2, 2), []);
  const groundTex = useMemo(() => createGroundConcreteTexture(8, 8, isAbandoned), [isAbandoned]);

  // Iconic elongated battleship polygon footprint (bow pointed toward +X, stern at -X)
  const islandShape = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-46, -6);
    s.lineTo(-42, -16);
    s.lineTo(-18, -20);
    s.lineTo(14, -20);
    s.lineTo(36, -16);
    s.lineTo(48, -6);
    s.lineTo(49, 4);
    s.lineTo(36, 15);
    s.lineTo(12, 19);
    s.lineTo(-18, 19);
    s.lineTo(-40, 14);
    s.lineTo(-47, 5);
    s.closePath();
    return s;
  }, []);

  const blocks = useMemo(() => {
    if (isEarly) {
      return [
        // 1890s early low stone/timber barracks & mine buildings
        {x: -16, z: -4, w: 12, h: 5.5, d: 8, rot: 0.03, tex: 'B'},
        {x: -2, z: -6, w: 10, h: 4.5, d: 7, rot: -0.02, tex: 'B'},
        {x: 10, z: -3, w: 11, h: 6.0, d: 8, rot: 0, tex: 'B'},
        {x: -8, z: 7, w: 12, h: 5.0, d: 7, rot: 0.05, tex: 'B'},
        {x: 8, z: 8, w: 9, h: 4.8, d: 6, rot: -0.04, tex: 'B'},
      ];
    }
    // Authentic dense multi-story layout inspired by ref-05 & ref-08
    return [
      // Outer seawall-front slab blocks (Building 65 & row blocks)
      {x: -25, z: -11, w: 16, h: 14.5, d: 7.5, rot: 0.02, tex: 'A'},
      {x: -8, z: -12, w: 14, h: 13.0, d: 6.8, rot: 0, tex: 'A'},
      {x: 8, z: -12, w: 13, h: 15.0, d: 7.0, rot: -0.01, tex: 'A'},
      {x: 23, z: -10, w: 12, h: 11.5, d: 6.5, rot: -0.06, tex: 'B'},
      // Central tall spine (Building 30 = iconic 9-story reinforced concrete landmark)
      {x: -14, z: -1, w: 13, h: 18.5, d: 9.5, rot: 0.01, tex: 'A'},
      {x: 0, z: 0, w: 12, h: 21.0, d: 8.5, rot: 0, tex: 'A'},
      {x: 13, z: 0, w: 12, h: 16.5, d: 8.2, rot: -0.02, tex: 'A'},
      {x: -27, z: 1, w: 10, h: 12.0, d: 7.0, rot: 0.05, tex: 'B'},
      // South-side parallel apartment slabs & school/hospital
      {x: -20, z: 10, w: 14, h: 11.5, d: 6.2, rot: 0.03, tex: 'B'},
      {x: -4, z: 11, w: 15, h: 13.5, d: 6.5, rot: 0, tex: 'A'},
      {x: 14, z: 10, w: 14, h: 10.5, d: 6.5, rot: -0.03, tex: 'B'},
      // Rear/stern lower industrial wings (leaving flat athletic yard at -X tip like ref-08!)
      {x: -36, z: -5, w: 8, h: 7.5, d: 6.5, rot: 0.08, tex: 'B'},
      {x: 28, z: 2, w: 9, h: 9.2, d: 7.0, rot: -0.08, tex: 'B'},
      {x: 36, z: -4, w: 8, h: 7.0, d: 6.2, rot: -0.1, tex: 'B'},
      // Tight infill blocks creating iconic crowded silhouette
      {x: -6, z: -5, w: 7, h: 11.0, d: 5.0, rot: 0.04, tex: 'B'},
      {x: 6, z: 6, w: 7, h: 12.5, d: 5.2, rot: -0.02, tex: 'B'},
      {x: 19, z: 5, w: 7, h: 10.0, d: 5.0, rot: -0.05, tex: 'B'},
    ];
  }, [isEarly]);

  const seawallTopY = isEarly ? 4.2 : 6.2;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Main concrete seawall foundation rising from below sea level */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.6, 0]} castShadow receiveShadow>
        <extrudeGeometry
          args={[
            islandShape,
            {depth: seawallTopY + 1.6, bevelEnabled: true, bevelThickness: 0.5, bevelSize: 0.45, bevelSegments: 2},
          ]}
        />
        <meshStandardMaterial
          map={seawallTex.map}
          roughnessMap={seawallTex.roughnessMap}
          bumpMap={seawallTex.bumpMap}
          bumpScale={0.28}
          roughness={0.86}
          metalness={0.04}
        />
      </mesh>

      {/* Top concrete plateau surface (flat schoolyard & streets) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, seawallTopY + 0.52, 0]} receiveShadow>
        <shapeGeometry args={[islandShape]} />
        <meshStandardMaterial
          map={groundTex.map}
          roughnessMap={groundTex.roughnessMap}
          bumpMap={groundTex.bumpMap}
          bumpScale={0.18}
          roughness={0.94}
        />
      </mesh>

      {/* Riprap / breakwater concrete boulders around base (matches ref-08 bow) */}
      {Array.from({length: 26}, (_, i) => {
        const ang = (i / 26) * Math.PI * 2;
        const rx = Math.cos(ang) * 46;
        const rz = Math.sin(ang) * 19.5;
        return (
          <mesh
            key={i}
            position={[rx, 0.3 + seededRand(i * 4.1) * 0.9, rz]}
            rotation={[seededRand(i) * 2, seededRand(i * 2) * 2, 0]}
            scale={[1.8 + seededRand(i * 3) * 1.4, 0.9 + seededRand(i * 5) * 0.8, 1.5]}
            castShadow
            receiveShadow
          >
            <dodecahedronGeometry args={[1, 0]} />
            <meshStandardMaterial color="#585a58" roughness={0.92} />
          </mesh>
        );
      })}

      {/* Central rocky spine + iconic hilltop lighthouse/shrine (matches ref-08!) */}
      <mesh position={[1, seawallTopY + 2.8, -1]} scale={[20, 4.5, 10]} receiveShadow>
        <dodecahedronGeometry args={[1, 1]} />
        <meshStandardMaterial color="#4f544a" roughness={0.96} />
      </mesh>
      {!isEarly && (
        <group position={[0, seawallTopY + 21.0, 0]}>
          {/* Rooftop water tank & lighthouse turret silhouette */}
          <mesh position={[0, 1.8, 0]} castShadow>
            <boxGeometry args={[4.4, 3.6, 4.0]} />
            <meshStandardMaterial color="#8d8b84" roughness={0.9} />
          </mesh>
          <mesh position={[0, 4.4, 0]} castShadow>
            <cylinderGeometry args={[0.9, 1.2, 2.2, 12]} />
            <meshStandardMaterial color="#b4b2aa" roughness={0.85} />
          </mesh>
          <mesh position={[0, 5.7, 0]}>
            <cylinderGeometry args={[0.14, 0.14, 2.8, 6]} />
            <meshStandardMaterial color="#3c3a37" roughness={0.7} metalness={0.6} />
          </mesh>
        </group>
      )}

      {/* Concrete apartment blocks & period buildings */}
      {blocks.map((b, i) => {
        const tex = b.tex === 'A' ? aptTexA : aptTexB;
        return (
          <group key={i} position={[b.x, seawallTopY + b.h / 2 + 0.5, b.z]} rotation={[0, b.rot, 0]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[b.w, b.h, b.d]} />
              <meshStandardMaterial
                map={tex.map}
                roughnessMap={tex.roughnessMap}
                bumpMap={tex.bumpMap}
                bumpScale={0.22}
                roughness={0.88}
                metalness={0.05}
              />
            </mesh>
            {/* Rooftop parapet rim */}
            <mesh position={[0, b.h / 2 + 0.35, 0]} castShadow receiveShadow>
              <boxGeometry args={[b.w + 0.25, 0.7, b.d + 0.25]} />
              <meshStandardMaterial color={isAbandoned ? '#5f5e57' : '#7a7872'} roughness={0.92} />
            </mesh>
            {/* Stairwell bulkhead */}
            <mesh position={[b.w * 0.25, b.h / 2 + 1.35, 0]} castShadow>
              <boxGeometry args={[b.w * 0.22, 1.5, b.d * 0.4]} />
              <meshStandardMaterial color={isAbandoned ? '#595851' : '#706e68'} roughness={0.92} />
            </mesh>
            {/* Rooftop greenery & coastal moss in abandoned era (matches ref-05!) */}
            {isAbandoned && i % 2 === 0 && (
              <HashimaCoastalVegetation position={[-b.w * 0.12, b.h / 2 + 0.55, 0]} scale={1.15} seed={i + 7} color="#485e36" />
            )}
          </group>
        );
      })}

      {/* Coal mine headframe shaft tower & industrial smokestack (prominent in 1890s–1960s) */}
      <group position={[24, seawallTopY + 0.5, -6]}>
        {/* Shaft headframe steel legs */}
        <mesh position={[-1.8, 7.5, -1.5]} rotation={[0.08, 0, -0.09]} castShadow>
          <boxGeometry args={[0.55, 16, 0.55]} />
          <meshStandardMaterial map={rustTex.map} roughness={0.78} metalness={0.55} />
        </mesh>
        <mesh position={[1.8, 7.5, -1.5]} rotation={[0.08, 0, 0.09]} castShadow>
          <boxGeometry args={[0.55, 16, 0.55]} />
          <meshStandardMaterial map={rustTex.map} roughness={0.78} metalness={0.55} />
        </mesh>
        <mesh position={[-1.8, 7.5, 1.5]} rotation={[-0.08, 0, -0.09]} castShadow>
          <boxGeometry args={[0.55, 16, 0.55]} />
          <meshStandardMaterial map={rustTex.map} roughness={0.78} metalness={0.55} />
        </mesh>
        <mesh position={[1.8, 7.5, 1.5]} rotation={[-0.08, 0, 0.09]} castShadow>
          <boxGeometry args={[0.55, 16, 0.55]} />
          <meshStandardMaterial map={rustTex.map} roughness={0.78} metalness={0.55} />
        </mesh>
        {/* Top cross-beam & winding sheave */}
        <mesh position={[0, 15.2, 0]} castShadow>
          <boxGeometry args={[3.8, 0.7, 3.2]} />
          <meshStandardMaterial map={rustTex.map} roughness={0.75} metalness={0.6} />
        </mesh>
        <mesh position={[0, 16.5, 0]} rotation={[Math.PI / 2, 0, t * (era === 'peak-1959' || era === 'industrial-1890' ? 0.6 : 0)]} castShadow>
          <torusGeometry args={[1.6, 0.2, 8, 20]} />
          <meshStandardMaterial map={rustTex.map} roughness={0.7} metalness={0.65} />
        </mesh>
        {/* Industrial brick/concrete chimney */}
        <mesh position={[9.5, 11.5, 4.0]} castShadow>
          <cylinderGeometry args={[0.9, 1.7, 23, 14]} />
          <meshStandardMaterial color={isAbandoned ? '#5d5952' : '#4a4844'} roughness={0.92} />
        </mesh>
        {/* Subtle rising smoke only when mine is active */}
        {(era === 'industrial-1890' || era === 'peak-1959' || era === 'declining-1968') && (
          <group position={[9.5, 23.5, 4.0]}>
            {[0, 1, 2, 3, 4].map((p) => {
              const drift = ((t * 0.45 + p * 0.8) % 4.0);
              return (
                <mesh
                  key={p}
                  position={[drift * 2.4, drift * 1.4, -drift * 0.8]}
                  scale={1.4 + drift * 1.1}
                >
                  <sphereGeometry args={[0.9, 10, 8]} />
                  <meshStandardMaterial
                    color={era === 'declining-1968' ? '#8c8d8f' : '#707172'}
                    transparent
                    opacity={Math.max(0, 0.34 - drift * 0.08)}
                    depthWrite={false}
                  />
                </mesh>
              );
            })}
          </group>
        )}
      </group>

      {/* Overgrown courtyard vegetation in modern abandoned mode */}
      {isAbandoned && (
        <>
          <HashimaCoastalVegetation position={[-33, seawallTopY + 0.55, 4]} scale={1.45} seed={101} />
          <HashimaCoastalVegetation position={[-28, seawallTopY + 0.55, 8]} scale={1.2} seed={102} />
          <HashimaCoastalVegetation position={[-12, seawallTopY + 0.55, 15]} scale={1.35} seed={103} />
          <HashimaCoastalVegetation position={[4, seawallTopY + 0.55, 15]} scale={1.4} seed={104} />
          <HashimaCoastalVegetation position={[18, seawallTopY + 0.55, 14]} scale={1.25} seed={105} />
          <HashimaCoastalVegetation position={[-4, seawallTopY + 13.8, -12]} scale={1.0} seed={106} />
          <HashimaCoastalVegetation position={[13, seawallTopY + 17.0, 0]} scale={1.15} seed={107} />
        </>
      )}
    </group>
  );
};

/**
 * Period-accurate Nagasaki-Hashima ferry / steam coal tug (matches ref-02!).
 */
export const HashimaFerry: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  scale?: number;
  steam?: boolean;
}> = ({position, rotationY = 0, scale = 1, steam = true}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const bob = Math.sin(t * 1.4 + position[0] * 0.1) * 0.14;
  const roll = Math.sin(t * 1.1 + position[2] * 0.1) * 0.022;

  return (
    <group position={[position[0], position[1] + bob, position[2]]} rotation={[roll, rotationY, 0]} scale={scale}>
      {/* Main dark painted steel hull */}
      <mesh position={[0, 1.0, 0]} castShadow receiveShadow>
        <boxGeometry args={[14.8, 2.0, 4.4]} />
        <meshStandardMaterial color="#272e34" roughness={0.58} metalness={0.42} />
      </mesh>
      {/* Tapered bow wedge */}
      <mesh position={[8.35, 1.08, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <boxGeometry args={[3.1, 2.15, 3.1]} />
        <meshStandardMaterial color="#272e34" roughness={0.58} metalness={0.42} />
      </mesh>
      {/* Oxide red lower waterline anti-fouling band */}
      <mesh position={[0.45, 0.12, 0]}>
        <boxGeometry args={[15.3, 0.44, 4.46]} />
        <meshStandardMaterial color="#6e3630" roughness={0.78} />
      </mesh>
      {/* Gunwale white sheer rub-rail */}
      <mesh position={[0.2, 1.98, 0]}>
        <boxGeometry args={[15.0, 0.14, 4.52]} />
        <meshStandardMaterial color="#c8c5bc" roughness={0.75} />
      </mesh>
      {/* Main timber/steel deck surface */}
      <mesh position={[0, 2.06, 0]} receiveShadow>
        <boxGeometry args={[14.6, 0.12, 4.28]} />
        <meshStandardMaterial color="#585651" roughness={0.9} />
      </mesh>
      {/* Deck guardrails along port & starboard */}
      {[-2.1, 2.1].map((z, side) => (
        <group key={side}>
          <mesh position={[-0.2, 2.72, z]}>
            <boxGeometry args={[13.6, 0.06, 0.06]} />
            <meshStandardMaterial color="#d2cfc7" roughness={0.7} />
          </mesh>
          <mesh position={[-0.2, 2.40, z]}>
            <boxGeometry args={[13.6, 0.04, 0.04]} />
            <meshStandardMaterial color="#c4c1b8" roughness={0.7} />
          </mesh>
          {[-6.5, -4.5, -2.5, -0.5, 1.5, 3.5, 5.5].map((rx, ri) => (
            <mesh key={ri} position={[rx, 2.42, z]}>
              <cylinderGeometry args={[0.035, 0.035, 0.68, 6]} />
              <meshStandardMaterial color="#b4b1a8" roughness={0.72} />
            </mesh>
          ))}
        </group>
      ))}
      {/* Passenger deckhouse cabin */}
      <mesh position={[-0.8, 3.08, 0]} castShadow receiveShadow>
        <boxGeometry args={[9.8, 1.95, 3.4]} />
        <meshStandardMaterial color="#dcd9d1" roughness={0.74} />
      </mesh>
      {/* Cabin overhang eaves roof */}
      <mesh position={[-0.8, 4.08, 0]} castShadow>
        <boxGeometry args={[10.3, 0.14, 3.72]} />
        <meshStandardMaterial color="#707273" roughness={0.82} />
      </mesh>
      {/* Individual recessed passenger windows along both sides */}
      {[-4.6, -3.5, -2.4, -1.3, -0.2, 0.9, 2.0, 3.1].map((wx, wi) => (
        <group key={wi}>
          <mesh position={[wx, 3.22, 1.72]}>
            <boxGeometry args={[0.74, 0.62, 0.06]} />
            <meshStandardMaterial color="#1f2c36" roughness={0.18} metalness={0.55} />
          </mesh>
          <mesh position={[wx, 3.22, -1.72]}>
            <boxGeometry args={[0.74, 0.62, 0.06]} />
            <meshStandardMaterial color="#1f2c36" roughness={0.18} metalness={0.55} />
          </mesh>
        </group>
      ))}
      {/* Upper wheelhouse bridge + distinct wrap-around glass */}
      <mesh position={[1.4, 4.78, 0]} castShadow>
        <boxGeometry args={[3.3, 1.32, 2.85]} />
        <meshStandardMaterial color="#d4d1c9" roughness={0.76} />
      </mesh>
      <mesh position={[1.4, 5.46, 0]}>
        <boxGeometry args={[3.58, 0.12, 3.05]} />
        <meshStandardMaterial color="#6a6d70" roughness={0.8} />
      </mesh>
      <mesh position={[3.07, 4.92, 0]}>
        <boxGeometry args={[0.06, 0.56, 2.35]} />
        <meshStandardMaterial color="#1e2a33" roughness={0.16} metalness={0.58} />
      </mesh>
      {[-1.44, 1.44].map((bz, bi) => (
        <mesh key={bi} position={[1.8, 4.92, bz]}>
          <boxGeometry args={[1.9, 0.56, 0.06]} />
          <meshStandardMaterial color="#1e2a33" roughness={0.16} metalness={0.58} />
        </mesh>
      ))}
      {/* Orange marine life rings */}
      {[-3.8, 2.8].map((lx, li) => (
        <mesh key={li} position={[lx, 2.95, 1.78]}>
          <torusGeometry args={[0.26, 0.075, 8, 16]} />
          <meshStandardMaterial color="#b44a2f" roughness={0.68} />
        </mesh>
      ))}
      {/* Raked smokestack funnel */}
      <mesh position={[-1.6, 5.28, 0]} rotation={[0, 0, 0.08]} castShadow>
        <cylinderGeometry args={[0.52, 0.64, 2.8, 14]} />
        <meshStandardMaterial color="#2a2d30" roughness={0.64} metalness={0.48} />
      </mesh>
      <mesh position={[-1.65, 5.88, 0]} rotation={[0, 0, 0.08]}>
        <cylinderGeometry args={[0.55, 0.57, 0.62, 14]} />
        <meshStandardMaterial color="#8f5d32" roughness={0.72} />
      </mesh>
      {/* Subtle funnel smoke */}
      {steam &&
        [0, 1, 2].map((p) => {
          const d = (t * 0.55 + p * 0.7) % 2.1;
          return (
            <mesh key={p} position={[-1.8 - d * 1.8, 6.9 + d * 1.1, d * 0.25]} scale={0.7 + d * 0.65}>
              <sphereGeometry args={[0.6, 8, 6]} />
              <meshStandardMaterial color="#9aa0a4" transparent opacity={Math.max(0, 0.28 - d * 0.13)} depthWrite={false} />
            </mesh>
          );
        })}
      {/* Bow & bridge signal mast */}
      <mesh position={[2.2, 6.8, 0]} castShadow>
        <cylinderGeometry args={[0.055, 0.095, 3.0, 6]} />
        <meshStandardMaterial color="#404448" roughness={0.65} metalness={0.55} />
      </mesh>
      <mesh position={[2.2, 7.6, 0]}>
        <boxGeometry args={[0.06, 0.06, 1.4]} />
        <meshStandardMaterial color="#404448" roughness={0.65} metalness={0.55} />
      </mesh>
      {/* Forward cargo mast */}
      <mesh position={[5.6, 4.4, 0]} castShadow>
        <cylinderGeometry args={[0.065, 0.11, 4.8, 6]} />
        <meshStandardMaterial color="#3c4043" roughness={0.7} metalness={0.5} />
      </mesh>
    </group>
  );
};

/**
 * Anatomically proportioned period East Asian miner, worker, or resident character.
 * Uses subtle breathing, arm sway, blinking, grounded boots, contact AO shadow,
 * and optional helmet headlamp (casts subtle illumination inside dark mine tunnel).
 */
export const HashimaPerson: React.FC<{
  id: HashimaCharacterSpec['id'];
  position: [number, number, number];
  rotationY?: number;
  walking?: boolean;
  seedOffset?: number;
}> = ({id, position, rotationY = 0, walking = false, seedOffset = 0}) => {
  const spec = HASHIMA_CHARACTERS[id];
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps + seedOffset;

  const walkPhase = walking ? t * 4.2 : 0;
  const legSwing = walking ? Math.sin(walkPhase) * 0.36 : 0;
  const armSwing = walking ? Math.sin(walkPhase + Math.PI) * 0.24 : Math.sin(t * 1.1) * 0.03;
  const bob = walking ? Math.abs(Math.sin(walkPhase)) * 0.035 : Math.sin(t * 1.8) * 0.009;
  const breath = 1 + Math.sin(t * 1.9) * 0.015;

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={[spec.buildScale, spec.heightScale, spec.buildScale]}>
      {/* Soft contact ambient occlusion disc beneath boots */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <circleGeometry args={[0.32, 16]} />
        <meshBasicMaterial color="#0b0d0e" transparent opacity={0.34} depthWrite={false} />
      </mesh>

      <group position={[0, bob, 0]}>
        {/* Left leg */}
        <group position={[-0.1, 0.86, 0]} rotation={[legSwing, 0, 0]}>
          <mesh position={[0, -0.38, 0]} castShadow>
            <capsuleGeometry args={[0.078, 0.62, 6, 12]} />
            <meshStandardMaterial color={spec.pantsColor} roughness={0.9} />
          </mesh>
          <mesh position={[0, -0.78, 0.05]} castShadow>
            <boxGeometry args={[0.11, 0.11, 0.22]} />
            <meshStandardMaterial color={spec.bootsColor} roughness={0.78} />
          </mesh>
        </group>

        {/* Right leg */}
        <group position={[0.1, 0.86, 0]} rotation={[-legSwing, 0, 0]}>
          <mesh position={[0, -0.38, 0]} castShadow>
            <capsuleGeometry args={[0.078, 0.62, 6, 12]} />
            <meshStandardMaterial color={spec.pantsColor} roughness={0.9} />
          </mesh>
          <mesh position={[0, -0.78, 0.05]} castShadow>
            <boxGeometry args={[0.11, 0.11, 0.22]} />
            <meshStandardMaterial color={spec.bootsColor} roughness={0.78} />
          </mesh>
        </group>

        {/* Pelvis / coat lower hem */}
        <mesh position={[0, 0.90, 0]} castShadow>
          <cylinderGeometry args={[0.17, 0.19, 0.24, 14]} />
          <meshStandardMaterial color={spec.jacketColor} roughness={0.9} />
        </mesh>

        {/* Torso with subtle breathing */}
        <mesh position={[0, 1.21, 0]} scale={[1.08, breath, 0.72]} castShadow>
          <capsuleGeometry args={[0.165, 0.34, 8, 16]} />
          <meshStandardMaterial color={spec.jacketColor} roughness={0.88} />
        </mesh>

        {/* Left arm */}
        <group position={[-0.22, 1.38, 0]} rotation={[armSwing, 0, 0.06]}>
          <mesh position={[0, -0.26, 0]} castShadow>
            <capsuleGeometry args={[0.056, 0.42, 6, 10]} />
            <meshStandardMaterial color={spec.jacketColor} roughness={0.88} />
          </mesh>
          <mesh position={[0, -0.51, 0]}>
            <sphereGeometry args={[0.045, 10, 8]} />
            <meshStandardMaterial color={spec.skinColor} roughness={0.68} />
          </mesh>
        </group>

        {/* Right arm + optional vintage bag/suitcase */}
        <group position={[0.22, 1.38, 0]} rotation={[-armSwing * 0.5, 0, -0.06]}>
          <mesh position={[0, -0.26, 0]} castShadow>
            <capsuleGeometry args={[0.056, 0.42, 6, 10]} />
            <meshStandardMaterial color={spec.jacketColor} roughness={0.88} />
          </mesh>
          <mesh position={[0, -0.51, 0]}>
            <sphereGeometry args={[0.045, 10, 8]} />
            <meshStandardMaterial color={spec.skinColor} roughness={0.68} />
          </mesh>
          {spec.hasBag && (
            <mesh position={[0.06, -0.68, 0.02]} castShadow>
              <boxGeometry args={[0.15, 0.34, 0.44]} />
              <meshStandardMaterial color={spec.bagColor ?? '#4a382c'} roughness={0.84} />
            </mesh>
          )}
        </group>

        {/* Neck */}
        <mesh position={[0, 1.48, 0]} castShadow>
          <cylinderGeometry args={[0.052, 0.062, 0.11, 10]} />
          <meshStandardMaterial color={spec.skinColor} roughness={0.65} />
        </mesh>

        {/* Sculpted head */}
        <group position={[0, 1.62, 0.01]}>
          <mesh scale={[0.88, 1.12, 0.98]} castShadow>
            <sphereGeometry args={[0.105, 18, 14]} />
            <meshStandardMaterial color={spec.skinColor} roughness={0.62} />
          </mesh>
          {/* Subtle nose */}
          <mesh position={[0, -0.01, 0.098]}>
            <boxGeometry args={[0.022, 0.036, 0.028]} />
            <meshStandardMaterial color={spec.skinColor} roughness={0.64} />
          </mesh>
          {/* Hair cap */}
          <mesh position={[0, 0.032, -0.015]} scale={[0.92, 0.85, 1.0]}>
            <sphereGeometry args={[0.106, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
            <meshStandardMaterial color={spec.hairColor} roughness={0.82} />
          </mesh>
          {/* Optional miner safety helmet & headlamp */}
          {spec.helmetColor && (
            <group position={[0, 0.042, 0]}>
              <mesh scale={[1.0, 0.85, 1.08]} castShadow>
                <sphereGeometry args={[0.118, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.56]} />
                <meshStandardMaterial color={spec.helmetColor} roughness={0.48} metalness={0.22} />
              </mesh>
              <mesh position={[0, 0.005, 0.04]} scale={[1.08, 0.18, 1.18]}>
                <cylinderGeometry args={[0.115, 0.122, 0.04, 16]} />
                <meshStandardMaterial color={spec.helmetColor} roughness={0.5} />
              </mesh>
              {spec.hasLamp && (
                <group position={[0, 0.042, 0.125]}>
                  <mesh>
                    <cylinderGeometry args={[0.024, 0.026, 0.035, 10]} />
                    <meshStandardMaterial color="#f5e6c2" emissive="#ffd99a" emissiveIntensity={1.6} />
                  </mesh>
                </group>
              )}
            </group>
          )}
        </group>
      </group>
    </group>
  );
};

/**
 * Re-export texture builders for hero close-up scenes (Scenes 2, 4, 7).
 */
export {createApartmentFacadeSet, createGroundConcreteTexture, createMineTunnelTextureSet, createRustedSteelTexture, createSeawallTextureSet};
