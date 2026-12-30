import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import type {EnvironmentBiome, TimeOfDay} from '../../types';
import {getAlpineTerrainHeight, seededRandom} from '../../utils/animation';
import {
  AtmosphericParticles,
  DriftingClouds,
  FlyingBirds,
  ResearchTent,
  RotatingRadarDish,
  SolarPanel,
} from './AnimatedProps';

interface DetailedEnvironmentProps {
  biome: EnvironmentBiome;
  timeOfDay: TimeOfDay;
}

const SKY_PALETTES: Record<
  TimeOfDay,
  {
    bg: string;
    fog: string;
    sunColor: string;
    sunIntensity: number;
    sunPos: [number, number, number];
    ambient: number;
    hemiSky: string;
    hemiGround: string;
    cloudColor: string;
    discColor: string;
    stars: boolean;
  }
> = {
  studio: {
    bg: '#1c2536',
    fog: '#1c2536',
    sunColor: '#fff2dc',
    sunIntensity: 2.3,
    sunPos: [10, 16, 12],
    ambient: 0.75,
    hemiSky: '#a8c6f0',
    hemiGround: '#3d4652',
    cloudColor: '#dce6f2',
    discColor: '#ffe7b3',
    stars: false,
  },
  day: {
    bg: '#8cbce6',
    fog: '#a8cceb',
    sunColor: '#fff7e6',
    sunIntensity: 2.6,
    sunPos: [20, 26, 18],
    ambient: 0.7,
    hemiSky: '#b7daf7',
    hemiGround: '#4a5a40',
    cloudColor: '#f5f8fc',
    discColor: '#fff2cc',
    stars: false,
  },
  'golden-hour': {
    bg: '#d98a5f',
    fog: '#cf845d',
    sunColor: '#ffbc7d',
    sunIntensity: 2.7,
    sunPos: [-22, 10, -28],
    ambient: 0.55,
    hemiSky: '#f2b179',
    hemiGround: '#3d302b',
    cloudColor: '#ffd4a3',
    discColor: '#ffd699',
    stars: false,
  },
  twilight: {
    bg: '#1b2845',
    fog: '#233152',
    sunColor: '#8cb8f5',
    sunIntensity: 1.5,
    sunPos: [-16, 18, -22],
    ambient: 0.45,
    hemiSky: '#4a6ca3',
    hemiGround: '#1a1f29',
    cloudColor: '#4c5f82',
    discColor: '#e4eeff',
    stars: true,
  },
  dawn: {
    bg: '#e6a585',
    fog: '#d89f90',
    sunColor: '#ffd2a6',
    sunIntensity: 2.4,
    sunPos: [18, 9, -32],
    ambient: 0.62,
    hemiSky: '#f5c2a8',
    hemiGround: '#3e3d47',
    cloudColor: '#ffe0cc',
    discColor: '#ffe5bd',
    stars: false,
  },
};

const PineTree: React.FC<{
  position: [number, number, number];
  scale: number;
  swayOffset: number;
  color: string;
}> = ({position, scale, swayOffset, color}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sway = Math.sin((frame / fps) * 1.1 + swayOffset) * 0.025;

  return (
    <group position={position} scale={[scale, scale, scale]} rotation={[0, 0, sway]}>
      <mesh castShadow receiveShadow position={[0, 0.7, 0]}>
        <cylinderGeometry args={[0.12, 0.2, 1.4, 7]} />
        <meshStandardMaterial color="#4f3828" roughness={0.95} />
      </mesh>
      <mesh castShadow receiveShadow position={[0, 1.85, 0]}>
        <coneGeometry args={[1.15, 2.0, 8]} />
        <meshStandardMaterial color={color} roughness={0.9} />
      </mesh>
      <mesh castShadow receiveShadow position={[0, 2.85, 0]}>
        <coneGeometry args={[0.88, 1.7, 8]} />
        <meshStandardMaterial color={color} roughness={0.9} />
      </mesh>
      <mesh castShadow receiveShadow position={[0, 3.65, 0]}>
        <coneGeometry args={[0.55, 1.35, 8]} />
        <meshStandardMaterial color="#e8f0f2" roughness={0.85} />
      </mesh>
    </group>
  );
};

const StarField: React.FC<{seed?: number}> = ({seed = 505}) => {
  const stars = useMemo(() => {
    const rand = seededRandom(seed);
    return Array.from({length: 110}, (_, i) => ({
      id: i,
      x: (rand() - 0.5) * 120,
      y: 16 + rand() * 38,
      z: -35 - rand() * 45,
      size: 0.09 + rand() * 0.14,
    }));
  }, [seed]);

  return (
    <group>
      {stars.map((s) => (
        <mesh key={s.id} position={[s.x, s.y, s.z]}>
          <sphereGeometry args={[s.size, 6, 6]} />
          <meshBasicMaterial color="#edf4ff" />
        </mesh>
      ))}
    </group>
  );
};

const AlpineTerrainMesh: React.FC = () => {
  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(80, 80, 48, 48);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      pos.setY(i, getAlpineTerrainHeight(x, z));
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  return (
    <mesh geometry={geometry} receiveShadow>
      <meshStandardMaterial color="#4f6d4f" roughness={0.95} />
    </mesh>
  );
};

const MountainRange: React.FC<{
  seed?: number;
  baseColor?: string;
  snowCap?: boolean;
}> = ({seed = 19, baseColor = '#4d5d73', snowCap = true}) => {
  const peaks = useMemo(() => {
    const rand = seededRandom(seed);
    return Array.from({length: 12}, (_, i) => ({
      id: i,
      x: -55 + i * 10 + (rand() - 0.5) * 4,
      z: -42 - rand() * 16,
      radius: 8 + rand() * 6,
      height: 16 + rand() * 16,
    }));
  }, [seed]);

  return (
    <group>
      {peaks.map((p) => (
        <group key={p.id} position={[p.x, -1, p.z]}>
          <mesh receiveShadow>
            <coneGeometry args={[p.radius, p.height, 7]} />
            <meshStandardMaterial color={baseColor} roughness={0.95} />
          </mesh>
          {snowCap && (
            <mesh position={[0, p.height * 0.34, 0]}>
              <coneGeometry args={[p.radius * 0.35, p.height * 0.34, 7]} />
              <meshStandardMaterial color="#f0f4f8" roughness={0.8} />
            </mesh>
          )}
        </group>
      ))}
    </group>
  );
};

/**
 * Modular detailed 3D environments shared across scenes.
 * Includes sky, sun/moon, lighting rig, fog, procedural terrain, trees, rocks,
 * observatory structures, water, clouds, birds, and atmospheric particles.
 */
export const DetailedEnvironment: React.FC<DetailedEnvironmentProps> = ({
  biome,
  timeOfDay,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const pal = SKY_PALETTES[timeOfDay];

  const forest = useMemo(() => {
    const rand = seededRandom(42);
    return Array.from({length: 28}, (_, i) => {
      const side = i % 2 === 0 ? -1 : 1;
      const x = side * (4.2 + rand() * 18);
      const z = 8 - rand() * 34;
      const y = getAlpineTerrainHeight(x, z);
      return {
        id: i,
        position: [x, y, z] as [number, number, number],
        scale: 0.75 + rand() * 0.65,
        color: i % 3 === 0 ? '#2b4f3a' : '#356144',
      };
    });
  }, []);

  const rocks = useMemo(() => {
    const rand = seededRandom(88);
    return Array.from({length: 14}, (_, i) => {
      const x = (rand() - 0.5) * 26;
      const z = 6 - rand() * 24;
      const safeX = Math.abs(x) < 2.8 ? (x >= 0 ? 3.2 : -3.2) : x;
      const y = getAlpineTerrainHeight(safeX, z);
      return {
        id: i,
        position: [safeX, y + 0.15, z] as [number, number, number],
        scale: [0.5 + rand() * 0.8, 0.35 + rand() * 0.45, 0.5 + rand() * 0.8] as [
          number,
          number,
          number,
        ],
      };
    });
  }, []);

  return (
    <group>
      {/* Sky background & depth fog */}
      <color attach="background" args={[pal.bg]} />
      <fog attach="fog" args={[pal.fog, 16, 78]} />

      {/* Three-point documentary lighting rig */}
      <ambientLight intensity={pal.ambient} />
      <hemisphereLight args={[pal.hemiSky, pal.hemiGround, 0.85]} />
      <directionalLight
        castShadow
        position={pal.sunPos}
        intensity={pal.sunIntensity}
        color={pal.sunColor}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-22}
        shadow-camera-right={22}
        shadow-camera-top={22}
        shadow-camera-bottom={-22}
      />
      {/* Cool rim light to separate characters clearly from the background */}
      <directionalLight position={[-12, 8, -14]} intensity={0.65} color="#8ab4f8" />

      {/* Sun or Moon disc */}
      <mesh position={[pal.sunPos[0] * 1.15, pal.sunPos[1] * 0.9, -56]}>
        <sphereGeometry args={[3.4, 18, 18]} />
        <meshBasicMaterial color={pal.discColor} />
      </mesh>

      {pal.stars && <StarField />}

      {/* BIOME: Simple Working 3D Test Stage */}
      {biome === 'test-stage' && (
        <group>
          <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
            <circleGeometry args={[28, 48]} />
            <meshStandardMaterial color="#2a3548" roughness={0.85} />
          </mesh>
          {/* Decorative glowing stage ring */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
            <ringGeometry args={[3.8, 3.92, 48]} />
            <meshBasicMaterial color="#48cae4" />
          </mesh>
          {/* Subtle grid floor markers */}
          <gridHelper args={[24, 24, '#475569', '#334155']} position={[0, 0.01, 0]} />
          <MountainRange baseColor="#2b3852" snowCap={false} />
          <PineTree position={[-7.2, 0, -8.5]} scale={1.05} swayOffset={0.4} color="#2d5a47" />
          <PineTree position={[6.2, 0, -6.2]} scale={1.25} swayOffset={1.2} color="#284f3f" />
          <SolarPanel position={[-3.2, 0, -3.5]} rotationY={0.4} />
          <AtmosphericParticles count={36} color="#90e0ef" spread={14} height={5} />
        </group>
      )}

      {/* BIOME: Alpine Valley (Establishing Intro & Expedition Hike) */}
      {biome === 'alpine-valley' && (
        <group>
          <AlpineTerrainMesh />
          {/* Dirt hiking trail hugs the gentle valley floor */}
          <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.14, -6]}>
            <planeGeometry args={[2.9, 44]} />
            <meshStandardMaterial color="#8d735b" roughness={0.96} />
          </mesh>
          <MountainRange seed={21} baseColor="#54667a" snowCap />
          <DriftingClouds color={pal.cloudColor} count={9} altitude={14} />
          <FlyingBirds count={6} />
          {forest.map((tree) => (
            <PineTree
              key={tree.id}
              position={tree.position}
              scale={tree.scale}
              swayOffset={tree.id * 0.7}
              color={tree.color}
            />
          ))}
          {rocks.map((rock) => (
            <mesh
              key={rock.id}
              castShadow
              receiveShadow
              position={rock.position}
              scale={rock.scale}
            >
              <dodecahedronGeometry args={[0.9, 0]} />
              <meshStandardMaterial color="#6e7780" roughness={0.95} />
            </mesh>
          ))}
          <AtmosphericParticles count={32} color="#fff5d6" spread={20} height={6} />
        </group>
      )}

      {/* BIOME: Research Outpost Camp (Dusk Discovery) */}
      {biome === 'research-camp' && (
        <group>
          <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
            <planeGeometry args={[90, 90]} />
            <meshStandardMaterial color="#3c464f" roughness={0.95} />
          </mesh>
          <MountainRange seed={31} baseColor="#2b384e" snowCap />
          <DriftingClouds color={pal.cloudColor} count={7} altitude={15} />
          <ResearchTent position={[-3.4, 0, -2.5]} rotationY={0.55} />
          <ResearchTent position={[4.2, 0, -3.8]} rotationY={-0.65} />
          <SolarPanel position={[-5.2, 0, 0.8]} rotationY={0.8} />
          <SolarPanel position={[-3.0, 0, -5.6]} rotationY={0.15} />
          <RotatingRadarDish position={[5.8, 0, -6.5]} scale={1.15} />
          {/* Wooden supply crates */}
          <mesh castShadow receiveShadow position={[-1.9, 0.35, -3.4]}>
            <boxGeometry args={[0.85, 0.7, 0.65]} />
            <meshStandardMaterial color="#8c6239" roughness={0.88} />
          </mesh>
          <mesh castShadow receiveShadow position={[2.2, 0.25, -2.1]}>
            <boxGeometry args={[0.6, 0.5, 0.6]} />
            <meshStandardMaterial color="#4a5568" roughness={0.65} metalness={0.3} />
          </mesh>
          {forest.slice(0, 14).map((tree) => (
            <PineTree
              key={tree.id}
              position={[tree.position[0] * 1.15, 0, tree.position[2] - 4]}
              scale={tree.scale * 1.05}
              swayOffset={tree.id}
              color="#223b32"
            />
          ))}
          <AtmosphericParticles count={42} color="#80edff" spread={16} height={5} />
        </group>
      )}

      {/* BIOME: Coastal Telemetry Station (Golden Hour Analysis) */}
      {biome === 'coastal-station' && (
        <group>
          {/* Animated ocean plane */}
          <mesh
            receiveShadow
            rotation={[-Math.PI / 2, 0, 0]}
            position={[0, -0.8 + Math.sin(t * 1.4) * 0.08, -22]}
          >
            <planeGeometry args={[120, 70]} />
            <meshStandardMaterial
              color="#1f5f7a"
              roughness={0.22}
              metalness={0.35}
            />
          </mesh>
          {/* Wooden pier deck */}
          <mesh receiveShadow castShadow position={[0, 0, 1]}>
            <boxGeometry args={[16, 0.4, 12]} />
            <meshStandardMaterial color="#7c5d42" roughness={0.88} />
          </mesh>
          {/* Deck safety railing */}
          <mesh castShadow position={[0, 0.95, -4.8]}>
            <boxGeometry args={[16, 0.1, 0.1]} />
            <meshStandardMaterial color="#d4d9df" roughness={0.5} />
          </mesh>
          {[-7, -3.5, 0, 3.5, 7].map((x) => (
            <mesh key={x} castShadow position={[x, 0.5, -4.8]}>
              <boxGeometry args={[0.12, 0.95, 0.12]} />
              <meshStandardMaterial color="#b0b8c2" roughness={0.5} />
            </mesh>
          ))}
          {/* Telemetry cabin */}
          <mesh castShadow receiveShadow position={[-5.2, 1.8, -1.2]}>
            <boxGeometry args={[4.4, 3.2, 4.2]} />
            <meshStandardMaterial color="#e6e9ed" roughness={0.65} />
          </mesh>
          <mesh position={[-2.98, 2.0, -0.4]}>
            <boxGeometry args={[0.08, 1.1, 1.8]} />
            <meshStandardMaterial
              color="#ffe49e"
              emissive="#ffbb55"
              emissiveIntensity={0.65}
            />
          </mesh>
          {/* Telemetry holographic screen table */}
          <group position={[0.4, 0.2, -1.2]}>
            <mesh castShadow position={[0, 0.42, 0]}>
              <boxGeometry args={[1.55, 0.68, 0.8]} />
              <meshStandardMaterial color="#2f3b47" roughness={0.45} metalness={0.5} />
            </mesh>
            <mesh position={[0, 0.92, 0]} rotation={[-0.38, 0, 0]}>
              <boxGeometry args={[1.35, 0.56, 0.05]} />
              <meshStandardMaterial
                color="#4be8ff"
                emissive="#12b8d4"
                emissiveIntensity={0.95 + Math.sin(t * 3) * 0.2}
              />
            </mesh>
          </group>
          <RotatingRadarDish position={[5.4, 0.2, -3.2]} scale={1.1} />
          <SolarPanel position={[-5.2, 3.4, -1.2]} rotationY={0.25} />
          <DriftingClouds color={pal.cloudColor} count={8} altitude={15} />
          <FlyingBirds count={5} />
          <AtmosphericParticles count={30} color="#ffd8a8" spread={18} height={5} />
        </group>
      )}

      {/* BIOME: Dawn Summit Panorama (Finale) */}
      {biome === 'dawn-panorama' && (
        <group>
          <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
            <circleGeometry args={[18, 48]} />
            <meshStandardMaterial color="#58636d" roughness={0.92} />
          </mesh>
          <MountainRange seed={64} baseColor="#61657a" snowCap />
          <DriftingClouds color={pal.cloudColor} count={11} altitude={12} />
          <FlyingBirds count={8} />
          <RotatingRadarDish position={[-6.5, 0, -5.8]} scale={1.0} />
          <SolarPanel position={[6.2, 0, -4.5]} rotationY={-0.6} />
          <PineTree position={[-8.4, 0, -2.2]} scale={1.15} swayOffset={0.2} color="#345646" />
          <PineTree position={[8.6, 0, -2.8]} scale={1.2} swayOffset={1.3} color="#345646" />
          <AtmosphericParticles count={45} color="#ffe0b5" spread={20} height={6} />
        </group>
      )}
    </group>
  );
};
