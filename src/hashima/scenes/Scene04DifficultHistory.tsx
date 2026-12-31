import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import captionsRaw from '../../../public/hashima/captions/hashima-captions.json';
import type {CameraKeyframe, WordCaption} from '../../types';
import {HASHIMA_SCENES} from '../config';
import {
  HashimaPerson,
  createMineTunnelTextureSet,
  createRustedSteelTexture,
} from '../components/HashimaAssets';
import {HashimaSceneFrame} from '../components/HashimaSceneFrame';

const SPEC = HASHIMA_SCENES[3];
const CAPTIONS = captionsRaw as WordCaption[];

// Inspired by ref-04: deep undersea arched steel-ribbed coal mine tunnel & man-riding rail car
const CAMERA: CameraKeyframe[] = [
  {time: 0, position: [-0.85, 1.85, 12.8], lookAt: [0.35, 1.55, -8.0], fov: 42},
  {time: 8.1, position: [-0.55, 1.78, 10.2], lookAt: [0.45, 1.50, -9.0], fov: 41},
  {time: 16.2, position: [-0.25, 1.72, 7.8], lookAt: [0.5, 1.48, -10.0], fov: 40},
];

export const Scene04DifficultHistory: React.FC<{standalone?: boolean}> = ({standalone = true}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const tunnelTex = useMemo(() => createMineTunnelTextureSet(2, 6), []);
  const rustTex = useMemo(() => createRustedSteelTexture(2, 2), []);

  // Gentle industrial rail shudder
  const flicker = 0.92 + Math.sin(t * 7.3) * 0.04;

  return (
    <HashimaSceneFrame
      title={SPEC.title}
      subtitle={SPEC.subtitle}
      camera={CAMERA}
      sceneStartSec={SPEC.startSec}
      captions={CAPTIONS}
      showCaptions={standalone}
      showLowerThird={standalone}
      bgColor="#191614"
      exposure={1.24}
      grade="contrast(1.12) saturate(0.68)"
    >
      <fog attach="fog" args={['#1d1a16', 8, 36]} />
      <ambientLight intensity={0.44} color="#a99986" />
      <hemisphereLight args={['#c8b295', '#2a241f', 0.45]} />

      {/* Arched steel-ribbed undersea tunnel vault (open ends, DoubleSide material) */}
      <mesh position={[0, 0.2, -2]} rotation={[Math.PI / 2, 0, 0]} receiveShadow>
        <cylinderGeometry args={[3.45, 3.45, 38, 32, 1, true, 0, Math.PI]} />
        <meshStandardMaterial
          map={tunnelTex.map}
          roughnessMap={tunnelTex.roughnessMap}
          bumpMap={tunnelTex.bumpMap}
          bumpScale={0.4}
          side={THREE.DoubleSide}
          roughness={0.84}
          metalness={0.22}
          color="#b2a494"
        />
      </mesh>
      {/* Back/side lower walls below springline */}
      <mesh position={[0, 0.2, -2]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[3.45, 3.45, 38, 32, 1, true, Math.PI, Math.PI]} />
        <meshStandardMaterial color="#302b26" side={THREE.DoubleSide} roughness={0.94} />
      </mesh>

      {/* Damp uneven dark mine floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -2]} receiveShadow>
        <planeGeometry args={[7.2, 38]} />
        <meshStandardMaterial color="#2a2723" roughness={0.58} metalness={0.2} />
      </mesh>

      {/* Steel arch I-beam ribs spaced along tunnel (exact visual signature of ref-04!) */}
      {Array.from({length: 14}, (_, i) => {
        const z = 12 - i * 2.2;
        return (
          <mesh key={i} position={[0, 0.2, z]} rotation={[0, 0, 0]} castShadow receiveShadow>
            <torusGeometry args={[3.32, 0.088, 8, 28, Math.PI]} />
            <meshStandardMaterial map={rustTex.map} color="#8c8073" roughness={0.68} metalness={0.55} />
          </mesh>
        );
      })}

      {/* Overhead caged warm practical mine lamps casting rich amber depth */}
      {[9.5, 4.0, -1.5, -7.0, -12.5].map((z, i) => (
        <group key={i} position={[0, 3.12, z]}>
          <mesh position={[0, 0.14, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 0.24, 8]} />
            <meshStandardMaterial color="#343230" roughness={0.7} metalness={0.7} />
          </mesh>
          <mesh>
            <sphereGeometry args={[0.09, 10, 8]} />
            <meshStandardMaterial color="#ffe4b5" emissive="#ffbe6e" emissiveIntensity={2.0 * flicker} />
          </mesh>
          <pointLight
            color="#ffd196"
            intensity={i < 3 ? 11.5 * flicker : 7.0}
            distance={14}
            decay={1.6}
          />
        </group>
      ))}

      {/* Narrow-gauge steel rail tracks & wooden sleepers */}
      {[-0.25, 1.35].map((x, idx) => (
        <mesh key={idx} position={[x, 0.08, -2]}>
          <boxGeometry args={[0.08, 0.12, 36]} />
          <meshStandardMaterial color="#6e7072" roughness={0.44} metalness={0.82} />
        </mesh>
      ))}
      {Array.from({length: 26}, (_, i) => (
        <mesh key={i} position={[0.55, 0.02, 12 - i * 1.1]}>
          <boxGeometry args={[2.1, 0.06, 0.18]} />
          <meshStandardMaterial color="#3a2f26" roughness={0.96} />
        </mesh>
      ))}

      {/* Concrete walkway curb along left wall (matches ref-04!) */}
      <mesh position={[-2.15, 0.42, -2]} receiveShadow>
        <boxGeometry args={[1.45, 0.84, 36]} />
        <meshStandardMaterial color="#48443e" roughness={0.92} />
      </mesh>

      {/* Iconic steel man-riding mine rail car (matches ref-04 right side!) */}
      {[3.8, 0.1, -3.6].map((cz, idx) => (
        <group key={idx} position={[0.58, 0.14, cz]}>
          {/* Solid dark riveted steel chassis & floor deck */}
          <mesh position={[0, 0.35, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.85, 0.42, 3.2]} />
            <meshStandardMaterial color="#464542" roughness={0.72} metalness={0.58} />
          </mesh>
          {/* Steel side bench lips */}
          {[-0.86, 0.86].map((bx, bi) => (
            <mesh key={bi} position={[bx, 0.72, 0]} castShadow>
              <boxGeometry args={[0.1, 0.36, 3.2]} />
              <meshStandardMaterial color="#504b44" roughness={0.75} metalness={0.52} />
            </mesh>
          ))}
          {/* Steel wheels */}
          {[-0.82, 0.82].map((wx, wi) =>
            [-1.05, 1.05].map((wz, wj) => (
              <mesh key={`${wi}-${wj}`} position={[wx, 0.18, wz]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.24, 0.24, 0.12, 14]} />
                <meshStandardMaterial color="#3b3d40" roughness={0.5} metalness={0.8} />
              </mesh>
            ))
          )}
          {/* Canopy roof raised cleanly above miners */}
          <mesh position={[0, 2.28, 0]} castShadow>
            <boxGeometry args={[1.92, 0.09, 3.28]} />
            <meshStandardMaterial color="#554d44" roughness={0.78} metalness={0.48} />
          </mesh>
          {/* 4 support stanchions anchored to chassis */}
          {[-0.86, 0.86].map((sx, si) =>
            [-1.45, 1.45].map((sz, sj) => (
              <mesh key={`${si}-${sj}`} position={[sx, 1.42, sz]}>
                <boxGeometry args={[0.075, 1.75, 0.075]} />
                <meshStandardMaterial color="#4e4942" roughness={0.72} metalness={0.6} />
              </mesh>
            ))
          )}
          {/* Front headlight properly mounted onto front right stanchion */}
          {idx === 0 && (
            <group position={[0.86, 1.56, 1.56]}>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.095, 0.11, 0.14, 14]} />
                <meshStandardMaterial color="#ffe9c2" emissive="#ffd28a" emissiveIntensity={2.0} />
              </mesh>
              <pointLight color="#ffd89c" intensity={7} distance={10} decay={1.6} />
            </group>
          )}
        </group>
      ))}

      {/* Respectful, somber depiction of miners — feet grounded cleanly, clear of canopy roof */}
      <HashimaPerson id="minerA" position={[0.58, 0.68, 4.3]} rotationY={0.18} seedOffset={0.5} />
      <HashimaPerson id="minerB" position={[-1.85, 0.84, 5.2]} rotationY={1.1} seedOffset={1.9} />
      <HashimaPerson id="minerC" position={[-1.12, 0.0, 2.2]} rotationY={0.25} walking seedOffset={3.2} />
    </HashimaSceneFrame>
  );
};
