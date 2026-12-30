import React, {useMemo} from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import type {Vec3} from '../../types';
import {seededRandom} from '../../utils/animation';

/**
 * Rotating observatory radar dish with blinking status light.
 */
export const RotatingRadarDish: React.FC<{position: Vec3; scale?: number}> = ({
  position,
  scale = 1,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const pulse = 0.5 + 0.5 * Math.sin(t * 5);

  return (
    <group position={position} scale={[scale, scale, scale]}>
      {/* Base tower */}
      <mesh castShadow receiveShadow position={[0, 1.1, 0]}>
        <cylinderGeometry args={[0.42, 0.65, 2.2, 12]} />
        <meshStandardMaterial color="#cbd2d9" roughness={0.5} metalness={0.3} />
      </mesh>
      {/* Rotating head */}
      <group position={[0, 2.4, 0]} rotation={[0, t * 0.45, 0]}>
        <mesh castShadow position={[0, 0, 0]}>
          <boxGeometry args={[0.7, 0.55, 0.7]} />
          <meshStandardMaterial color="#616e7c" roughness={0.45} metalness={0.5} />
        </mesh>
        {/* Parabolic dish */}
        <group position={[0, 0.45, 0.3]} rotation={[-0.55, 0, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[1.6, 0.35, 0.45, 24, 1, true]} />
            <meshStandardMaterial
              color="#eef2f6"
              roughness={0.35}
              metalness={0.2}
              side={2}
            />
          </mesh>
          {/* Feed horn */}
          <mesh position={[0, 0.9, 0]}>
            <cylinderGeometry args={[0.04, 0.08, 1.2, 8]} />
            <meshStandardMaterial color="#3e4c59" metalness={0.6} roughness={0.4} />
          </mesh>
          <mesh position={[0, 1.5, 0]}>
            <sphereGeometry args={[0.12, 12, 12]} />
            <meshStandardMaterial
              color="#ff6b35"
              emissive="#ff6b35"
              emissiveIntensity={0.6 + pulse * 1.4}
            />
          </mesh>
        </group>
      </group>
    </group>
  );
};

/**
 * Glowing research signal beacon with expanding animated pulse rings.
 */
export const SignalBeacon: React.FC<{position: Vec3}> = ({position}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const ring1 = (t * 0.65) % 1;
  const ring2 = (t * 0.65 + 0.5) % 1;

  return (
    <group position={position}>
      {/* Tripod legs converging cleanly under the core unit */}
      {[0, 2.094, 4.188].map((angle, i) => (
        <mesh
          key={i}
          castShadow
          position={[Math.sin(angle) * 0.24, 0.5, Math.cos(angle) * 0.24]}
          rotation={[Math.cos(angle) * -0.32, 0, Math.sin(angle) * 0.32]}
        >
          <cylinderGeometry args={[0.032, 0.04, 1.12, 8]} />
          <meshStandardMaterial color="#38414a" metalness={0.7} roughness={0.35} />
        </mesh>
      ))}
      {/* Core unit */}
      <mesh castShadow position={[0, 1.05, 0]}>
        <cylinderGeometry args={[0.24, 0.3, 0.36, 12]} />
        <meshStandardMaterial color="#e5a93c" roughness={0.4} metalness={0.3} />
      </mesh>
      {/* Connector neck between base and emitter orb */}
      <mesh castShadow position={[0, 1.29, 0]}>
        <cylinderGeometry args={[0.07, 0.11, 0.18, 10]} />
        <meshStandardMaterial color="#38414a" metalness={0.75} roughness={0.3} />
      </mesh>
      {/* Glowing emitter orb */}
      <mesh position={[0, 1.48, 0]}>
        <sphereGeometry args={[0.18, 16, 16]} />
        <meshStandardMaterial
          color="#64f4ff"
          emissive="#19d3f3"
          emissiveIntensity={1.6 + Math.sin(t * 4) * 0.5}
        />
      </mesh>
      {/* Expanding signal rings */}
      {[ring1, ring2].map((p, idx) => (
        <mesh
          key={idx}
          position={[0, 1.48, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[0.4 + p * 3.8, 0.4 + p * 3.8, 1]}
        >
          <torusGeometry args={[0.5, 0.015, 6, 32]} />
          <meshBasicMaterial
            color="#64f4ff"
            transparent
            opacity={(1 - p) * 0.65}
          />
        </mesh>
      ))}
      <pointLight
        position={[0, 1.5, 0]}
        color="#40e8ff"
        intensity={4 + Math.sin(t * 4) * 1.2}
        distance={12}
      />
    </group>
  );
};

/**
 * Animated hovering survey drone with spinning rotors.
 */
export const SurveyDrone: React.FC<{
  center: Vec3;
  radius?: number;
  speed?: number;
}> = ({center, radius = 3.2, speed = 0.55}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  const x = center[0] + Math.cos(t * speed) * radius;
  const y = center[1] + Math.sin(t * 2.1) * 0.25;
  const z = center[2] + Math.sin(t * speed) * radius * 0.6;
  const yaw = -t * speed;

  const armOffsets: Vec3[] = [
    [0.32, 0.05, 0.32],
    [-0.32, 0.05, 0.32],
    [0.32, 0.05, -0.32],
    [-0.32, 0.05, -0.32],
  ];

  return (
    <group position={[x, y, z]} rotation={[0.06, yaw, Math.sin(t * speed) * 0.1]}>
      <mesh castShadow>
        <boxGeometry args={[0.38, 0.14, 0.42]} />
        <meshStandardMaterial color="#f2f4f7" roughness={0.35} metalness={0.2} />
      </mesh>
      <mesh position={[0, -0.09, 0.16]}>
        <sphereGeometry args={[0.06, 10, 10]} />
        <meshStandardMaterial color="#1f2933" roughness={0.2} metalness={0.8} />
      </mesh>
      <mesh position={[0, 0.02, -0.22]}>
        <sphereGeometry args={[0.03, 8, 8]} />
        <meshStandardMaterial
          color="#ff4d4d"
          emissive="#ff4d4d"
          emissiveIntensity={1.5 + Math.sin(t * 8)}
        />
      </mesh>
      {armOffsets.map((offset, idx) => (
        <group key={idx} position={offset}>
          <mesh rotation={[0, Math.PI / 4, 0]}>
            <cylinderGeometry args={[0.02, 0.02, 0.08, 6]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
          <mesh position={[0, 0.05, 0]} rotation={[0, t * 28 + idx, 0]}>
            <boxGeometry args={[0.42, 0.01, 0.04]} />
            <meshBasicMaterial color="#94a3b8" transparent opacity={0.75} />
          </mesh>
        </group>
      ))}
    </group>
  );
};

/**
 * Gently drifting stylized cloud bank.
 */
export const DriftingClouds: React.FC<{
  seed?: number;
  count?: number;
  color?: string;
  altitude?: number;
}> = ({seed = 101, count = 10, color = '#ffffff', altitude = 15}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  const clouds = useMemo(() => {
    const rand = seededRandom(seed);
    return Array.from({length: count}, (_, i) => ({
      id: i,
      x: (rand() - 0.5) * 90,
      y: altitude + rand() * 8,
      z: -15 - rand() * 45,
      scale: 0.9 + rand() * 1.6,
      speed: 0.25 + rand() * 0.45,
    }));
  }, [seed, count, altitude]);

  return (
    <group>
      {clouds.map((c) => {
        const driftedX = ((c.x + t * c.speed + 50) % 100) - 50;
        return (
          <group
            key={c.id}
            position={[driftedX, c.y, c.z]}
            scale={[c.scale, c.scale * 0.6, c.scale]}
          >
            <mesh position={[0, 0, 0]}>
              <sphereGeometry args={[2.2, 10, 8]} />
              <meshStandardMaterial color={color} roughness={1} />
            </mesh>
            <mesh position={[1.8, -0.2, 0.2]}>
              <sphereGeometry args={[1.6, 10, 8]} />
              <meshStandardMaterial color={color} roughness={1} />
            </mesh>
            <mesh position={[-1.7, -0.25, -0.15]}>
              <sphereGeometry args={[1.5, 10, 8]} />
              <meshStandardMaterial color={color} roughness={1} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

/**
 * Flock of simple animated birds soaring across the horizon.
 */
export const FlyingBirds: React.FC<{seed?: number; count?: number}> = ({
  seed = 77,
  count = 6,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  const birds = useMemo(() => {
    const rand = seededRandom(seed);
    return Array.from({length: count}, (_, i) => ({
      id: i,
      offsetX: (rand() - 0.5) * 18,
      y: 7 + rand() * 6,
      z: -16 - rand() * 20,
      phase: rand() * Math.PI * 2,
      speed: 1.4 + rand() * 0.8,
    }));
  }, [seed, count]);

  return (
    <group>
      {birds.map((b) => {
        const flap = Math.sin(t * 7 + b.phase) * 0.45;
        const x = ((b.offsetX + t * b.speed + 35) % 70) - 35;
        const y = b.y + Math.sin(t * 1.2 + b.phase) * 0.5;
        return (
          <group key={b.id} position={[x, y, b.z]}>
            <mesh rotation={[0, 0, flap]} position={[-0.22, 0, 0]}>
              <boxGeometry args={[0.42, 0.03, 0.14]} />
              <meshBasicMaterial color="#1f2933" />
            </mesh>
            <mesh rotation={[0, 0, -flap]} position={[0.22, 0, 0]}>
              <boxGeometry args={[0.42, 0.03, 0.14]} />
              <meshBasicMaterial color="#1f2933" />
            </mesh>
          </group>
        );
      })}
    </group>
  );
};

/**
 * Floating atmospheric dust / ember particles for cinematic depth.
 */
export const AtmosphericParticles: React.FC<{
  seed?: number;
  count?: number;
  color?: string;
  spread?: number;
  height?: number;
}> = ({seed = 33, count = 48, color = '#ffe5a3', spread = 18, height = 6}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  const particles = useMemo(() => {
    const rand = seededRandom(seed);
    return Array.from({length: count}, (_, i) => ({
      id: i,
      x: (rand() - 0.5) * spread,
      y: rand() * height,
      z: (rand() - 0.5) * spread,
      size: 0.025 + rand() * 0.04,
      speed: 0.2 + rand() * 0.5,
      phase: rand() * Math.PI * 2,
    }));
  }, [seed, count, spread, height]);

  return (
    <group>
      {particles.map((p) => {
        const y = ((p.y + t * p.speed) % height) + 0.3;
        const x = p.x + Math.sin(t * 0.9 + p.phase) * 0.4;
        return (
          <mesh key={p.id} position={[x, y, p.z]}>
            <sphereGeometry args={[p.size, 6, 6]} />
            <meshBasicMaterial color={color} transparent opacity={0.7} />
          </mesh>
        );
      })}
    </group>
  );
};

/**
 * Detailed expedition tent & glowing lantern for camp scenes.
 */
export const ResearchTent: React.FC<{position: Vec3; rotationY?: number}> = ({
  position,
  rotationY = 0,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const flicker = 2.4 + Math.sin((frame / fps) * 9.5) * 0.25;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Dome tent body */}
      <mesh castShadow receiveShadow position={[0, 0.02, 0]} scale={[1.35, 0.95, 1.05]}>
        <sphereGeometry args={[1.35, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#e07a3f" roughness={0.8} />
      </mesh>
      {/* Door opening dark inset */}
      <mesh position={[0, 0.52, 1.38]}>
        <boxGeometry args={[0.92, 1.0, 0.08]} />
        <meshStandardMaterial color="#2b211c" roughness={0.95} />
      </mesh>
      {/* Warm lantern inside */}
      <mesh position={[0, 0.45, 0.9]}>
        <sphereGeometry args={[0.1, 10, 10]} />
        <meshBasicMaterial color="#ffd380" />
      </mesh>
      <pointLight
        position={[0, 0.8, 1.2]}
        color="#ffaa55"
        intensity={flicker}
        distance={8}
      />
    </group>
  );
};

/**
 * Solar panel stand used in research camp and coastal observatory scenes.
 */
export const SolarPanel: React.FC<{position: Vec3; rotationY?: number}> = ({
  position,
  rotationY = 0,
}) => (
  <group position={position} rotation={[0, rotationY, 0]}>
    <mesh castShadow receiveShadow position={[0, 0.6, 0]}>
      <cylinderGeometry args={[0.05, 0.07, 1.2, 8]} />
      <meshStandardMaterial color="#64748b" metalness={0.6} roughness={0.4} />
    </mesh>
    <mesh castShadow receiveShadow position={[0, 1.25, 0]} rotation={[-0.45, 0, 0]}>
      <boxGeometry args={[1.6, 0.06, 1.05]} />
      <meshStandardMaterial color="#1d3b6b" metalness={0.75} roughness={0.2} />
    </mesh>
    <mesh position={[0, 1.29, 0]} rotation={[-0.45, 0, 0]}>
      <boxGeometry args={[1.52, 0.02, 0.96]} />
      <meshStandardMaterial color="#244f8f" metalness={0.85} roughness={0.15} />
    </mesh>
  </group>
);
