import React, {useLayoutEffect, useMemo} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {seededRandom} from '../../utils/animation';
import {
  createContactAoTexture,
  createPbrBrushedMetal,
  createPbrFabric,
  createPbrSkin,
  createProceduralEnvMap,
  createWispyCloudTexture,
} from '../../utils/textures';
import {
  createBirchLeafTexture,
  createReactorCladding,
  createSmokePlumeTexture,
  createSovietPanelFacade,
  createVentStackTexture,
} from '../textures';
import {PRIPYAT_CHARACTERS, type PripyatCharacterSpec} from '../config';

export type PripyatMood = 'overcast' | 'spring1986' | 'industrial' | 'nightAccident' | 'tenseDay' | 'evacDay' | 'reclaimed' | 'goldenLegacy';

const MOOD_PRESETS: Record<
  PripyatMood,
  {
    zenith: string;
    mid: string;
    horizon: string;
    fog: string;
    fogNear: number;
    fogFar: number;
    sunColor: string;
    sunIntensity: number;
    sunPos: [number, number, number];
    ambient: number;
    hemiSky: string;
    hemiGround: string;
    hemiIntensity: number;
    rimColor: string;
    rimIntensity: number;
    cloudOpacity: number;
  }
> = {
  overcast: {
    zenith: '#3c4a57',
    mid: '#6e7b85',
    horizon: '#adb5ba',
    fog: '#a5aeb4',
    fogNear: 26,
    fogFar: 135,
    sunColor: '#e9e5dc',
    sunIntensity: 1.75,
    sunPos: [20, 22, 16],
    ambient: 0.42,
    hemiSky: '#a8b6c2',
    hemiGround: '#4a4a42',
    hemiIntensity: 0.9,
    rimColor: '#9fb0bd',
    rimIntensity: 0.45,
    cloudOpacity: 0.72,
  },
  spring1986: {
    zenith: '#345a80',
    mid: '#7697b5',
    horizon: '#d2dae0',
    fog: '#c9d2d8',
    fogNear: 36,
    fogFar: 155,
    sunColor: '#fff0d6',
    sunIntensity: 2.35,
    sunPos: [26, 20, 18],
    ambient: 0.28,
    hemiSky: '#b5cfe6',
    hemiGround: '#605a4d',
    hemiIntensity: 0.88,
    rimColor: '#a2bdd6',
    rimIntensity: 0.5,
    cloudOpacity: 0.52,
  },
  industrial: {
    zenith: '#42505d',
    mid: '#737f88',
    horizon: '#b8bec2',
    fog: '#b2b8bc',
    fogNear: 32,
    fogFar: 165,
    sunColor: '#f2e8d5',
    sunIntensity: 2.0,
    sunPos: [-24, 18, 22],
    ambient: 0.34,
    hemiSky: '#abb8c4',
    hemiGround: '#4f4e47',
    hemiIntensity: 0.85,
    rimColor: '#9fb1c2',
    rimIntensity: 0.5,
    cloudOpacity: 0.65,
  },
  nightAccident: {
    zenith: '#0e1622',
    mid: '#1b2636',
    horizon: '#2d333b',
    fog: '#1e242c',
    fogNear: 24,
    fogFar: 145,
    sunColor: '#7a98bc',
    sunIntensity: 0.72,
    sunPos: [-18, 24, 22],
    ambient: 0.28,
    hemiSky: '#3b4e66',
    hemiGround: '#1a1816',
    hemiIntensity: 0.65,
    rimColor: '#d97a3a',
    rimIntensity: 0.45,
    cloudOpacity: 0.38,
  },
  tenseDay: {
    zenith: '#4a5560',
    mid: '#7e868c',
    horizon: '#bcc0c2',
    fog: '#b4b8ba',
    fogNear: 30,
    fogFar: 140,
    sunColor: '#e8e0cf',
    sunIntensity: 1.85,
    sunPos: [22, 19, 14],
    ambient: 0.38,
    hemiSky: '#adb5bc',
    hemiGround: '#4d4c45',
    hemiIntensity: 0.85,
    rimColor: '#9eaab5',
    rimIntensity: 0.42,
    cloudOpacity: 0.68,
  },
  evacDay: {
    zenith: '#465461',
    mid: '#7b8790',
    horizon: '#c2c7ca',
    fog: '#b9bec1',
    fogNear: 28,
    fogFar: 140,
    sunColor: '#ede4d3',
    sunIntensity: 1.95,
    sunPos: [20, 20, 20],
    ambient: 0.36,
    hemiSky: '#b2bcc4',
    hemiGround: '#525048',
    hemiIntensity: 0.86,
    rimColor: '#a3b1bd',
    rimIntensity: 0.45,
    cloudOpacity: 0.66,
  },
  reclaimed: {
    zenith: '#3e5466',
    mid: '#768c99',
    horizon: '#c0cbc9',
    fog: '#b7c2bf',
    fogNear: 26,
    fogFar: 135,
    sunColor: '#f5ebd6',
    sunIntensity: 2.1,
    sunPos: [-20, 20, 18],
    ambient: 0.34,
    hemiSky: '#a8bcc4',
    hemiGround: '#3d4536',
    hemiIntensity: 0.9,
    rimColor: '#9eb5bd',
    rimIntensity: 0.48,
    cloudOpacity: 0.62,
  },
  goldenLegacy: {
    zenith: '#2c415c',
    mid: '#6e7682',
    horizon: '#d4a682',
    fog: '#be9f87',
    fogNear: 34,
    fogFar: 160,
    sunColor: '#ffcf9e',
    sunIntensity: 2.35,
    sunPos: [8, 10, -38],
    ambient: 0.3,
    hemiSky: '#b89f8c',
    hemiGround: '#3b372f',
    hemiIntensity: 0.78,
    rimColor: '#9cb0c7',
    rimIntensity: 0.45,
    cloudOpacity: 0.56,
  },
};

/** Sets up procedural IBL sky reflections, shader sky dome, clouds, fog, and natural soft shadows. */
export const PripyatAtmosphere: React.FC<{mood: PripyatMood}> = ({mood}) => {
  const {gl, scene} = useThree();
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const p = MOOD_PRESETS[mood];

  const envTex = useMemo(() => createProceduralEnvMap(gl), [gl]);
  useLayoutEffect(() => {
    const prev = scene.environment;
    scene.environment = envTex;
    return () => {
      scene.environment = prev;
      envTex.dispose();
    };
  }, [scene, envTex]);

  const skyMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
          uZenith: {value: new THREE.Color(p.zenith)},
          uMid: {value: new THREE.Color(p.mid)},
          uHorizon: {value: new THREE.Color(p.horizon)},
          uSunCol: {value: new THREE.Color(p.sunColor)},
          uSunDir: {value: new THREE.Vector3(...p.sunPos).normalize()},
        },
        vertexShader: `
          varying vec3 vDir;
          void main() {
            vDir = normalize((modelMatrix * vec4(position, 1.0)).xyz);
            gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform vec3 uZenith;
          uniform vec3 uMid;
          uniform vec3 uHorizon;
          uniform vec3 uSunCol;
          uniform vec3 uSunDir;
          varying vec3 vDir;
          void main() {
            vec3 d = normalize(vDir);
            float h = clamp(d.y, 0.0, 1.0);
            vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.25, h));
            col = mix(col, uZenith, smoothstep(0.22, 0.88, h));
            float sd = max(dot(d, uSunDir), 0.0);
            col += uSunCol * (pow(sd, 14.0) * 0.18 + smoothstep(0.9985, 0.9996, sd) * 0.6);
            gl_FragColor = vec4(col, 1.0);
          }
        `,
      }),
    [p],
  );

  const cloudTex = useMemo(() => createWispyCloudTexture(921), []);
  const clouds = useMemo(() => {
    const rand = seededRandom(409);
    return Array.from({length: 8}, (_, i) => ({
      id: i,
      x: -75 + i * 21 + (rand() - 0.5) * 9,
      y: 22 + rand() * 14,
      z: -60 - rand() * 44,
      w: 36 + rand() * 28,
      h: 11 + rand() * 7,
      speed: 0.12 + rand() * 0.14,
    }));
  }, []);

  return (
    <group>
      <mesh material={skyMat}>
        <sphereGeometry args={[210, 32, 20]} />
      </mesh>
      <fog attach="fog" args={[p.fog, p.fogNear, p.fogFar]} />

      <ambientLight intensity={p.ambient} color="#dfe5eb" />
      <hemisphereLight args={[p.hemiSky, p.hemiGround, p.hemiIntensity]} />
      <directionalLight
        castShadow
        position={p.sunPos}
        intensity={p.sunIntensity}
        color={p.sunColor}
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-32}
        shadow-camera-right={32}
        shadow-camera-top={32}
        shadow-camera-bottom={-32}
        shadow-camera-near={2}
        shadow-camera-far={95}
        shadow-bias={-0.0003}
        shadow-normalBias={0.03}
        shadow-radius={2.5}
      />
      <directionalLight position={[-18, 12, -22]} intensity={p.rimIntensity} color={p.rimColor} />

      {clouds.map((c) => (
        <mesh key={c.id} position={[c.x + t * c.speed, c.y, c.z]}>
          <planeGeometry args={[c.w, c.h]} />
          <meshBasicMaterial map={cloudTex} transparent opacity={p.cloudOpacity} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
};

/** Authentic 9-story Soviet precast concrete panel apartment building (Pripyat Series 1-464A). */
export const SovietApartmentBlock: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  floors?: number;
  width?: number;
  depth?: number;
  state?: 'modern1986' | 'abandoned';
  seed?: number;
}> = ({position, rotationY = 0, floors = 9, width = 22, depth = 8.4, state = 'abandoned', seed = 101}) => {
  const height = floors * 2.85;
  const pbr = useMemo(() => {
    const tex = createSovietPanelFacade(state, seed);
    tex.map.repeat.set(Math.max(2, Math.round(width / 6.5)), Math.max(2, Math.round(floors / 3)));
    tex.normalMap.repeat.copy(tex.map.repeat);
    tex.roughnessMap.repeat.copy(tex.map.repeat);
    return tex;
  }, [state, seed, width, floors]);

  const concreteColor = state === 'modern1986' ? '#b8b6ad' : '#8e8e86';

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Concrete plinth base */}
      <mesh castShadow receiveShadow position={[0, 0.55, 0]}>
        <boxGeometry args={[width + 0.3, 1.1, depth + 0.3]} />
        <meshStandardMaterial color={state === 'modern1986' ? '#7c7b74' : '#5e5e57'} roughness={0.95} />
      </mesh>
      {/* Main panel facade volume */}
      <mesh castShadow receiveShadow position={[0, 1.1 + height / 2, 0]}>
        <boxGeometry args={[width, height, depth]} />
        <meshStandardMaterial
          map={pbr.map}
          normalMap={pbr.normalMap}
          normalScale={new THREE.Vector2(0.55, 0.55)}
          roughnessMap={pbr.roughnessMap}
          roughness={0.88}
        />
      </mesh>
      {/* Recessed repeating balcony slabs along the front face */}
      {[-width * 0.32, 0, width * 0.32].map((bx, col) =>
        Array.from({length: Math.max(1, floors - 1)}, (_, r) => (
          <group key={`${col}-${r}`} position={[bx, 3.3 + r * 2.85, depth / 2 + 0.38]}>
            <mesh castShadow receiveShadow position={[0, -0.45, 0]}>
              <boxGeometry args={[3.2, 0.14, 0.85]} />
              <meshStandardMaterial color={concreteColor} roughness={0.92} />
            </mesh>
            <mesh castShadow position={[0, 0.02, 0.38]}>
              <boxGeometry args={[3.2, 0.92, 0.12]} />
              <meshStandardMaterial
                color={state === 'modern1986' ? '#a3a59d' : '#73766e'}
                roughness={0.92}
              />
            </mesh>
          </group>
        )),
      )}
      {/* Roof parapet lip & elevator penthouse box */}
      <mesh castShadow receiveShadow position={[0, 1.1 + height + 0.32, 0]}>
        <boxGeometry args={[width + 0.36, 0.64, depth + 0.36]} />
        <meshStandardMaterial color={concreteColor} roughness={0.94} />
      </mesh>
      <mesh castShadow position={[-width * 0.2, 1.1 + height + 1.5, 0]}>
        <boxGeometry args={[4.2, 2.2, 4.0]} />
        <meshStandardMaterial color={concreteColor} roughness={0.94} />
      </mesh>
      {/* Old rooftop TV antenna masts */}
      {[-width * 0.35, width * 0.15].map((ax, i) => (
        <mesh key={i} position={[ax, 1.1 + height + 2.4, 0]}>
          <cylinderGeometry args={[0.04, 0.06, 4.2, 6]} />
          <meshStandardMaterial color="#42474c" metalness={0.6} roughness={0.5} />
        </mesh>
      ))}
    </group>
  );
};

/** Classic modernist Pripyat Palace of Culture ("Energetik") facade. */
export const PalaceOfCulture: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  state?: 'modern1986' | 'abandoned';
}> = ({position, rotationY = 0, state = 'abandoned'}) => {
  const wallColor = state === 'modern1986' ? '#c8c6bd' : '#96968c';
  const glassColor = state === 'modern1986' ? '#3d505e' : '#1f2529';
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Wide concrete steps */}
      <mesh receiveShadow position={[0, 0.3, 4.8]}>
        <boxGeometry args={[24, 0.6, 5.2]} />
        <meshStandardMaterial color={wallColor} roughness={0.92} />
      </mesh>
      {/* Main white-concrete volume */}
      <mesh castShadow receiveShadow position={[0, 5.4, 0]}>
        <boxGeometry args={[26, 9.6, 11]} />
        <meshStandardMaterial color={wallColor} roughness={0.9} />
      </mesh>
      {/* Tall modernist front glass curtain wall */}
      <mesh position={[0, 5.0, 5.56]}>
        <boxGeometry args={[20.5, 6.8, 0.12]} />
        <meshPhysicalMaterial
          color={glassColor}
          roughness={state === 'modern1986' ? 0.12 : 0.32}
          metalness={0.25}
          reflectivity={0.9}
        />
      </mesh>
      {/* Repeating vertical precast concrete fins */}
      {[-9, -6, -3, 0, 3, 6, 9].map((x) => (
        <mesh key={x} castShadow position={[x, 5.2, 5.82]}>
          <boxGeometry args={[0.38, 7.6, 0.55]} />
          <meshStandardMaterial color={wallColor} roughness={0.88} />
        </mesh>
      ))}
      {/* Deep overhanging flat entrance canopy supported by vertical fins */}
      <mesh castShadow position={[0, 2.35, 6.95]}>
        <boxGeometry args={[14.4, 0.42, 3.2]} />
        <meshStandardMaterial color={state === 'modern1986' ? '#b8b7ae' : '#7b7c74'} roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.25, 5.62]}>
        <boxGeometry args={[8.5, 2.2, 0.14]} />
        <meshStandardMaterial color="#1f252a" roughness={0.35} />
      </mesh>
      {/* Heavy upper fascia cornice */}
      <mesh castShadow position={[0, 9.6, 0.6]}>
        <boxGeometry args={[27.2, 1.35, 12.2]} />
        <meshStandardMaterial color={wallColor} roughness={0.92} />
      </mesh>
    </group>
  );
};

/** Iconic 26-meter yellow-gondola Pripyat Amusement Park Ferris Wheel. */
export const PripyatFerrisWheel: React.FC<{
  position: [number, number, number];
  rotationY?: number;
}> = ({position, rotationY = 0}) => {
  const radius = 8.4;
  const wheelY = 10.6;
  const cabCount = 16;
  const metalColor = '#5e625e';
  const yellowColor = '#b09138'; // Authentic weathered faded Soviet ochre-yellow

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Concrete base plinth */}
      <mesh receiveShadow position={[0, 0.25, 0]}>
        <boxGeometry args={[10.5, 0.5, 6.8]} />
        <meshStandardMaterial color="#6e7068" roughness={0.95} />
      </mesh>
      {/* Front & back A-frame steel truss legs */}
      {([-1, 1] as const).map((side) => (
        <group key={side} position={[0, 0, side * 1.45]}>
          <mesh castShadow position={[-3.0, 5.4, 0]} rotation={[0, 0, -0.28]}>
            <cylinderGeometry args={[0.16, 0.24, 11.4, 10]} />
            <meshStandardMaterial color={metalColor} metalness={0.55} roughness={0.62} />
          </mesh>
          <mesh castShadow position={[3.0, 5.4, 0]} rotation={[0, 0, 0.28]}>
            <cylinderGeometry args={[0.16, 0.24, 11.4, 10]} />
            <meshStandardMaterial color={metalColor} metalness={0.55} roughness={0.62} />
          </mesh>
        </group>
      ))}
      {/* Main wheel hub & dual rim rings */}
      <group position={[0, wheelY, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.62, 0.62, 3.2, 16]} />
          <meshStandardMaterial color="#424645" metalness={0.65} roughness={0.58} />
        </mesh>
        {([-0.9, 0.9] as const).map((zOff) => (
          <group key={zOff} position={[0, 0, zOff]}>
            <mesh castShadow>
              <torusGeometry args={[radius, 0.14, 10, 48]} />
              <meshStandardMaterial color={metalColor} metalness={0.5} roughness={0.65} />
            </mesh>
            <mesh>
              <torusGeometry args={[radius * 0.66, 0.08, 8, 36]} />
              <meshStandardMaterial color={metalColor} metalness={0.5} roughness={0.65} />
            </mesh>
          </group>
        ))}
        {/* Radial spokes & weathered yellow passenger gondolas */}
        {Array.from({length: cabCount}, (_, i) => {
          const ang = (i / cabCount) * Math.PI * 2;
          const x = Math.cos(ang) * radius;
          const y = Math.sin(ang) * radius;
          return (
            <group key={i}>
              <mesh
                position={[x * 0.5, y * 0.5, 0]}
                rotation={[0, 0, ang - Math.PI / 2]}
              >
                <cylinderGeometry args={[0.045, 0.045, radius, 6]} />
                <meshStandardMaterial color={metalColor} metalness={0.5} roughness={0.68} />
              </mesh>
              {/* Hanging cab stays upright with gravity */}
              <group position={[x, y, 0]}>
                <mesh castShadow position={[0, -0.82, 0]}>
                  <boxGeometry args={[1.15, 0.96, 1.35]} />
                  <meshStandardMaterial color={yellowColor} metalness={0.28} roughness={0.68} />
                </mesh>
                <mesh position={[0, -0.2, 0]}>
                  <cylinderGeometry args={[0.04, 0.04, 0.52, 6]} />
                  <meshStandardMaterial color="#3c403e" metalness={0.6} roughness={0.6} />
                </mesh>
                {/* Dark recessed window ring around gondola */}
                <mesh position={[0, -0.78, 0]}>
                  <boxGeometry args={[1.19, 0.34, 1.39]} />
                  <meshStandardMaterial color="#2a2d2b" roughness={0.8} />
                </mesh>
              </group>
            </group>
          );
        })}
      </group>
    </group>
  );
};

/**
 * Historically modeled Chernobyl Nuclear Power Plant Unit 4 & VT-2 Chimney.
 * Supports `damaged=false` (pre-accident Scene 3) and `damaged=true` (April 26, 1986 Scene 4).
 */
export const ChernobylUnit4: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  damaged?: boolean;
}> = ({position, rotationY = 0, damaged = false}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  const cladding = useMemo(() => createReactorCladding(damaged, 303), [damaged]);
  const stackTex = useMemo(() => createVentStackTexture(), []);
  const smokeTex = useMemo(() => createSmokePlumeTexture(912), []);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Long turbine hall extending to the left/front */}
      <mesh castShadow receiveShadow position={[-10, 6.2, 10.5]}>
        <boxGeometry args={[48, 12.4, 14]} />
        <meshStandardMaterial
          map={cladding.map}
          normalMap={cladding.normalMap}
          roughnessMap={cladding.roughnessMap}
          roughness={0.86}
        />
      </mesh>
      {/* Main Unit 4 reactor building block */}
      <mesh castShadow receiveShadow position={[0, 14.5, -1.5]}>
        <boxGeometry args={[24, 29, 20]} />
        <meshStandardMaterial
          map={cladding.map}
          normalMap={cladding.normalMap}
          roughnessMap={cladding.roughnessMap}
          roughness={0.88}
        />
      </mesh>
      {/* Adjacent Unit 3 block */}
      <mesh castShadow receiveShadow position={[26, 13.5, -1.5]}>
        <boxGeometry args={[24, 27, 20]} />
        <meshStandardMaterial
          map={cladding.map}
          normalMap={cladding.normalMap}
          roughnessMap={cladding.roughnessMap}
          color="#a3a59e"
          roughness={0.88}
        />
      </mesh>
      {/* Iconic red-and-white striped VT-2 concrete ventilation chimney */}
      <mesh castShadow receiveShadow position={[13.5, 36, -3.5]}>
        <cylinderGeometry args={[2.1, 3.8, 42, 20]} />
        <meshStandardMaterial map={stackTex} roughness={0.85} />
      </mesh>
      {/* Steel lattice collar rings on chimney */}
      {[28, 38, 48].map((hy) => (
        <mesh key={hy} position={[13.5, hy, -3.5]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[2.8, 0.14, 6, 20]} />
          <meshStandardMaterial color="#424547" metalness={0.7} roughness={0.5} />
        </mesh>
      ))}
      {/* Industrial dark window bands */}
      {[-18, -8, 2].map((x) => (
        <mesh key={x} position={[x, 7.6, 17.56]}>
          <boxGeometry args={[8.5, 2.2, 0.12]} />
          <meshStandardMaterial color="#252c31" roughness={0.35} />
        </mesh>
      ))}

      {/* Damaged Unit 4 roof breach, rubble, subdued firelight, and smoke plume (Scene 4) */}
      {damaged && (
        <group position={[0, 29.1, -1.5]}>
          {/* Dark collapsed opening cavity clearly visible from aerial perspective */}
          <mesh position={[-1.2, -0.25, 0.5]}>
            <boxGeometry args={[16.5, 1.2, 14.5]} />
            <meshStandardMaterial color="#101012" roughness={0.98} />
          </mesh>
          {/* Faint glowing ember core inside breached reactor hall (restrained, realistic) */}
          <mesh position={[-1.2, 0.32, 0.5]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[11.5, 8.8]} />
            <meshBasicMaterial color="#c95a24" transparent opacity={0.45} />
          </mesh>
          {/* Jagged bent concrete/steel roof slabs */}
          {[
            [-7.2, 0.85, 4.5, 0.38, -0.28],
            [4.8, 1.05, 2.5, -0.42, 0.32],
            [-2.2, 1.25, -4.0, 0.28, 0.22],
          ].map(([rx, ry, rz, rotX, rotZ], idx) => (
            <mesh key={idx} castShadow position={[rx, ry, rz]} rotation={[rotX, 0.2 * idx, rotZ]}>
              <boxGeometry args={[5.8, 0.48, 4.4]} />
              <meshStandardMaterial color="#2a2a29" roughness={0.95} />
            </mesh>
          ))}
          {/* Restrained amber glow emanating from inside breached reactor hall */}
          <pointLight
            position={[-1.2, 3.2, 0.8]}
            color="#e87938"
            intensity={28 + Math.sin(t * 3.8) * 4}
            distance={42}
          />
          {/* Rising layered drifting smoke plumes */}
          {Array.from({length: 7}, (_, i) => {
            const p = ((t * 0.08 + i / 7) % 1);
            const y = 2.5 + p * 30;
            const x = -1.2 + p * 14 + Math.sin(t * 0.6 + i) * 1.4;
            const scale = 10 + p * 24;
            return (
              <mesh key={i} position={[x, y, 0.8 + p * 3]}>
                <planeGeometry args={[scale, scale * 0.85]} />
                <meshBasicMaterial
                  map={smokeTex}
                  transparent
                  opacity={(1 - p * 0.68) * 0.78}
                  depthWrite={false}
                />
              </mesh>
            );
          })}
        </group>
      )}
    </group>
  );
};

/** Historically accurate 1980s yellow-and-cream Soviet evacuation bus (Ikarus-260 / LiAZ silhouette). */
export const SovietEvacBus: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  headlightsOn?: boolean;
}> = ({position, rotationY = 0, headlightsOn = false}) => {
  const aoTex = useMemo(() => createContactAoTexture(), []);
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
        <planeGeometry args={[3.4, 11.4]} />
        <meshBasicMaterial map={aoTex} transparent depthWrite={false} opacity={0.72} />
      </mesh>
      {/* Lower yellow chassis body */}
      <mesh castShadow receiveShadow position={[0, 1.05, 0]}>
        <boxGeometry args={[2.46, 1.15, 10.2]} />
        <meshStandardMaterial color="#b99335" roughness={0.58} metalness={0.18} />
      </mesh>
      {/* Upper cream cabin */}
      <mesh castShadow receiveShadow position={[0, 2.22, 0]}>
        <boxGeometry args={[2.42, 1.25, 10.12]} />
        <meshStandardMaterial color="#d2cfc4" roughness={0.55} metalness={0.12} />
      </mesh>
      {/* Flat roof & ventilation hatches */}
      <mesh castShadow position={[0, 2.9, 0]}>
        <boxGeometry args={[2.38, 0.14, 10.0]} />
        <meshStandardMaterial color="#c4c2b8" roughness={0.62} />
      </mesh>
      {[-2.4, 2.0].map((hz) => (
        <mesh key={hz} position={[0, 3.01, hz]}>
          <boxGeometry args={[0.85, 0.1, 0.85]} />
          <meshStandardMaterial color="#8f8d84" roughness={0.68} />
        </mesh>
      ))}
      {/* Continuous tinted side windows with dark rubber gasket mullions */}
      <mesh position={[0, 2.18, 0]}>
        <boxGeometry args={[2.48, 0.88, 9.5]} />
        <meshPhysicalMaterial color="#1f2830" roughness={0.14} metalness={0.25} reflectivity={0.9} />
      </mesh>
      {[-3.4, -1.7, 0, 1.7, 3.4].map((wz) => (
        <mesh key={wz} position={[0, 2.18, wz]}>
          <boxGeometry args={[2.51, 0.92, 0.12]} />
          <meshStandardMaterial color="#c8c5ba" roughness={0.58} />
        </mesh>
      ))}
      {/* Front wraparound windshield */}
      <mesh position={[0, 2.18, 5.09]}>
        <boxGeometry args={[2.22, 0.88, 0.08]} />
        <meshPhysicalMaterial color="#202a33" roughness={0.12} metalness={0.2} reflectivity={0.95} />
      </mesh>
      {/* Bumpers & headlights */}
      <mesh castShadow position={[0, 0.56, 5.16]}>
        <boxGeometry args={[2.52, 0.24, 0.2]} />
        <meshStandardMaterial color="#2b2d2f" roughness={0.78} />
      </mesh>
      {([-0.82, 0.82] as const).map((lx) => (
        <mesh key={lx} position={[lx, 0.86, 5.13]}>
          <boxGeometry args={[0.3, 0.18, 0.06]} />
          <meshStandardMaterial
            color="#f5ecd4"
            emissive="#ffdca0"
            emissiveIntensity={headlightsOn ? 1.5 : 0.08}
          />
        </mesh>
      ))}
      {/* 4 rubber wheels with steel rims */}
      {[
        [-1.18, 0.52, 3.1],
        [1.18, 0.52, 3.1],
        [-1.18, 0.52, -2.9],
        [1.18, 0.52, -2.9],
      ].map(([wx, wy, wz], idx) => (
        <group key={idx} position={[wx, wy, wz]} rotation={[0, 0, Math.PI / 2]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.52, 0.52, 0.34, 20]} />
            <meshStandardMaterial color="#1d1e1f" roughness={0.92} />
          </mesh>
          <mesh position={[0, wx > 0 ? 0.175 : -0.175, 0]}>
            <cylinderGeometry args={[0.28, 0.28, 0.04, 14]} />
            <meshStandardMaterial color="#8d9194" metalness={0.6} roughness={0.45} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/** Classic boxy 1980s Soviet sedan (VAZ/Lada silhouette). */
export const SovietSedan: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  color?: string;
}> = ({position, rotationY = 0, color = '#6d7570'}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    <mesh castShadow receiveShadow position={[0, 0.62, 0]}>
      <boxGeometry args={[1.66, 0.58, 4.15]} />
      <meshStandardMaterial color={color} roughness={0.48} metalness={0.22} />
    </mesh>
    <mesh castShadow receiveShadow position={[0, 1.15, -0.15]}>
      <boxGeometry args={[1.5, 0.52, 2.05]} />
      <meshStandardMaterial color={color} roughness={0.48} metalness={0.22} />
    </mesh>
    <mesh position={[0, 1.14, -0.15]}>
      <boxGeometry args={[1.54, 0.38, 1.72]} />
      <meshPhysicalMaterial color="#1f272e" roughness={0.14} reflectivity={0.9} />
    </mesh>
    {[
      [-0.78, 0.31, 1.28],
      [0.78, 0.31, 1.28],
      [-0.78, 0.31, -1.28],
      [0.78, 0.31, -1.28],
    ].map(([wx, wy, wz], i) => (
      <mesh key={i} castShadow position={[wx, wy, wz]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.31, 0.31, 0.22, 16]} />
        <meshStandardMaterial color="#1d1f21" roughness={0.9} />
      </mesh>
    ))}
  </group>
);

/** Concrete arched Soviet streetlamp pole. */
export const SovietStreetLamp: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  lit?: boolean;
}> = ({position, rotationY = 0, lit = false}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    <mesh castShadow position={[0, 3.6, 0]}>
      <cylinderGeometry args={[0.075, 0.14, 7.2, 10]} />
      <meshStandardMaterial color="#7d7e78" roughness={0.92} />
    </mesh>
    <mesh castShadow position={[0, 7.2, 0.65]} rotation={[Math.PI / 2.2, 0, 0]}>
      <cylinderGeometry args={[0.04, 0.055, 1.45, 8]} />
      <meshStandardMaterial color="#585a58" metalness={0.6} roughness={0.5} />
    </mesh>
    <mesh position={[0, 7.15, 1.28]}>
      <boxGeometry args={[0.26, 0.12, 0.44]} />
      <meshStandardMaterial
        color={lit ? '#ffcf8a' : '#858886'}
        emissive={lit ? '#ffaa44' : '#000000'}
        emissiveIntensity={lit ? 1.8 : 0}
      />
    </mesh>
  </group>
);

/** Realistic pale-bark silver birch tree reclaiming abandoned concrete streets. */
export const ReclaimedBirchTree: React.FC<{
  position: [number, number, number];
  scale?: number;
  seed?: number;
}> = ({position, scale = 1, seed = 1}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sway = Math.sin((frame / fps) * 0.8 + seed) * 0.018;
  const leafTex = useMemo(() => createBirchLeafTexture(818 + Math.round(seed * 10)), [seed]);

  const clusters = useMemo(() => {
    const rand = seededRandom(Math.round(seed * 500) + 11);
    return Array.from({length: 14}, (_, i) => ({
      x: (rand() - 0.5) * 1.9,
      y: 2.5 + rand() * 3.1,
      z: (rand() - 0.5) * 1.9,
      s: 1.55 + rand() * 1.1,
      ry: rand() * Math.PI,
      rx: (rand() - 0.5) * 0.5,
      id: i,
    }));
  }, [seed]);

  return (
    <group position={position} scale={[scale, scale, scale]} rotation={[0, seed * 2, sway]}>
      <mesh castShadow receiveShadow position={[0, 2.5, 0]}>
        <cylinderGeometry args={[0.045, 0.13, 5.0, 10]} />
        <meshStandardMaterial color="#c4bfb2" roughness={0.9} />
      </mesh>
      {/* Characteristic dark birch bark marks */}
      {[0.7, 1.5, 2.4, 3.3].map((by, i) => (
        <mesh key={i} position={[0.03, by, 0]}>
          <cylinderGeometry args={[0.095, 0.1, 0.12, 8]} />
          <meshStandardMaterial color="#36332e" roughness={0.95} />
        </mesh>
      ))}
      {clusters.map((c) => (
        <mesh key={c.id} position={[c.x, c.y, c.z]} rotation={[c.rx, c.ry, 0]}>
          <planeGeometry args={[c.s, c.s]} />
          <meshStandardMaterial
            map={leafTex}
            alphaTest={0.32}
            side={THREE.DoubleSide}
            roughness={0.9}
          />
        </mesh>
      ))}
    </group>
  );
};

/**
 * Realistic 1980s Soviet resident / worker matching the approved RealisticHuman anatomy
 * and PBR fabric/skin quality, pulling traits strictly from PRIPYAT_CHARACTERS.
 */
export const PripyatPerson: React.FC<{
  id: PripyatCharacterSpec['id'];
  position: [number, number, number];
  rotationY?: number;
  walking?: boolean;
  seedOffset?: number;
}> = ({id, position, rotationY = 0, walking = false, seedOffset = 0}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps + seedOffset;
  const spec = PRIPYAT_CHARACTERS[id];

  const skinPbr = useMemo(() => createPbrSkin(spec.skinColor, 333), [spec.skinColor]);
  const coatPbr = useMemo(() => createPbrFabric(spec.coatColor, 222), [spec.coatColor]);
  const pantsPbr = useMemo(() => createPbrFabric(spec.pantsColor, 225), [spec.pantsColor]);
  const aoTex = useMemo(() => createContactAoTexture(), []);

  const stride = walking ? Math.sin(t * 4.4) * 0.34 : 0;
  const armSwing = walking ? -stride * 0.65 : 0;
  const breath = 1 + Math.sin(t * 1.8) * 0.01;
  const bob = walking ? Math.abs(Math.sin(t * 4.4)) * 0.025 : 0;

  return (
    <group
      position={position}
      rotation={[0, rotationY, 0]}
      scale={[spec.heightScale, spec.heightScale, spec.heightScale]}
    >
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, 0]}>
        <planeGeometry args={[0.72, 0.65]} />
        <meshBasicMaterial map={aoTex} transparent depthWrite={false} opacity={0.68} />
      </mesh>

      <group position={[0, 0.9 + bob, 0]}>
        {/* Legs */}
        {([-1, 1] as const).map((side) => (
          <group
            key={side}
            position={[side * 0.09 * spec.buildScale, -0.02, 0]}
            rotation={[side * stride, 0, 0]}
          >
            <mesh castShadow receiveShadow position={[0, -0.4, 0]}>
              <cylinderGeometry args={[0.072 * spec.buildScale, 0.048 * spec.buildScale, 0.8, 14]} />
              <meshStandardMaterial
                map={pantsPbr.map}
                normalMap={pantsPbr.normalMap}
                roughnessMap={pantsPbr.roughnessMap}
                roughness={0.92}
              />
            </mesh>
            {/* Boots */}
            <mesh castShadow receiveShadow position={[0, -0.83, 0.03]}>
              <boxGeometry args={[0.105 * spec.buildScale, 0.085, 0.22]} />
              <meshStandardMaterial color={spec.bootsColor} roughness={0.72} />
            </mesh>
          </group>
        ))}

        {/* Tailored wool overcoat body */}
        <group scale={[breath, 1, breath]}>
          <mesh castShadow receiveShadow position={[0, 0.16, 0]} scale={[1.05, 1.0, 0.72]}>
            <cylinderGeometry args={[0.178 * spec.buildScale, 0.195 * spec.buildScale, 0.72, 18]} />
            <meshStandardMaterial
              map={coatPbr.map}
              normalMap={coatPbr.normalMap}
              normalScale={new THREE.Vector2(0.42, 0.42)}
              roughnessMap={coatPbr.roughnessMap}
              roughness={0.88}
            />
          </mesh>
          {/* Arms */}
          {([-1, 1] as const).map((side) => (
            <group
              key={side}
              position={[side * 0.195 * spec.buildScale, 0.43, 0]}
              rotation={[side === 1 && spec.hasSuitcase ? 0.05 : side * armSwing, 0, side * 0.08]}
            >
              <mesh castShadow position={[0, 0, 0]}>
                <sphereGeometry args={[0.054, 12, 10]} />
                <meshStandardMaterial map={coatPbr.map} roughness={0.88} />
              </mesh>
              <mesh castShadow position={[0, -0.24, 0]}>
                <cylinderGeometry args={[0.048, 0.034, 0.48, 12]} />
                <meshStandardMaterial map={coatPbr.map} roughness={0.88} />
              </mesh>
              <mesh castShadow position={[0, -0.5, 0]}>
                <sphereGeometry args={[0.036, 10, 8]} />
                <meshStandardMaterial map={skinPbr.map} roughness={0.65} />
              </mesh>
              {/* Vintage Soviet suitcase in right hand */}
              {side === 1 && spec.hasSuitcase && (
                <mesh castShadow receiveShadow position={[0.02, -0.68, 0]}>
                  <boxGeometry args={[0.16, 0.36, 0.48]} />
                  <meshStandardMaterial
                    color={spec.suitcaseColor ?? '#4a3525'}
                    roughness={0.78}
                  />
                </mesh>
              )}
            </group>
          ))}

          {/* Neck + natural proportioned head */}
          <group position={[0, 0.56, 0]} rotation={[0, Math.sin(t * 0.6) * 0.08, 0]}>
            <mesh castShadow position={[0, 0.03, 0]}>
              <cylinderGeometry args={[0.044, 0.052, 0.09, 12]} />
              <meshStandardMaterial map={skinPbr.map} roughness={0.64} />
            </mesh>
            <mesh castShadow receiveShadow position={[0, 0.145, 0.008]} scale={[0.88, 1.15, 0.98]}>
              <sphereGeometry args={[0.102, 22, 18]} />
              <meshStandardMaterial
                map={skinPbr.map}
                normalMap={skinPbr.normalMap}
                roughnessMap={skinPbr.roughnessMap}
                roughness={0.6}
              />
            </mesh>
            {/* Hair / headscarf / Soviet cap */}
            {spec.hairStyle === 'scarf' && (
              <mesh castShadow position={[0, 0.155, -0.005]} scale={[0.98, 1.18, 1.06]}>
                <sphereGeometry args={[0.106, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.72]} />
                <meshStandardMaterial color={spec.scarfColor ?? '#7c624e'} roughness={0.9} />
              </mesh>
            )}
            {spec.hairStyle !== 'scarf' && (
              <mesh castShadow position={[0, 0.18, -0.01]} scale={[0.92, 1.04, 1.02]}>
                <sphereGeometry args={[0.104, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
                <meshStandardMaterial color={spec.hairColor} roughness={0.72} />
              </mesh>
            )}
            {spec.hairStyle === 'bun' && (
              <mesh castShadow position={[0, 0.18, -0.11]}>
                <sphereGeometry args={[0.048, 12, 10]} />
                <meshStandardMaterial color={spec.hairColor} roughness={0.75} />
              </mesh>
            )}
            {spec.hasCap && (
              <group position={[0, 0.22, 0.01]}>
                <mesh castShadow>
                  <cylinderGeometry args={[0.098, 0.096, 0.05, 16]} />
                  <meshStandardMaterial color={spec.capColor ?? '#383d42'} roughness={0.85} />
                </mesh>
                <mesh castShadow position={[0, -0.016, 0.088]} rotation={[0.18, 0, 0]}>
                  <boxGeometry args={[0.14, 0.012, 0.075]} />
                  <meshStandardMaterial color={spec.capColor ?? '#383d42'} roughness={0.85} />
                </mesh>
              </group>
            )}
          </group>
        </group>
      </group>
    </group>
  );
};
