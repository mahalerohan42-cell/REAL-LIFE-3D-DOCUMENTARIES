import React, {useMemo} from 'react';
import {Audio, staticFile} from 'remotion';
import {seededRandom} from '../../utils/animation';
import {createGrassTuftTexture, createPbrAlpineGround} from '../../utils/textures';
import {createAsphaltTextures} from '../textures';
import {PRIPYAT_SCENES} from '../config';
import {
  PripyatAtmosphere,
  PripyatFerrisWheel,
  ReclaimedBirchTree,
  SovietApartmentBlock,
  SovietStreetLamp,
} from '../components/SovietAssets';
import {PripyatSceneFrame} from '../components/PripyatSceneFrame';
import * as THREE from 'three';
import type {CameraKeyframe} from '../../types';

const SPEC = PRIPYAT_SCENES[6];

const CAMERA: CameraKeyframe[] = [
  {time: 0, position: [6.8, 2.8, 24], lookAt: [-1, 5.5, -16], fov: 39},
  {time: 9.0, position: [2.2, 3.2, 17], lookAt: [-0.5, 5.8, -18], fov: 37},
  {time: 18.0, position: [-2.8, 3.6, 12], lookAt: [1.5, 6.2, -22], fov: 36},
];

export const Scene07Reclaimed: React.FC<{standalone?: boolean}> = ({standalone = true}) => {
  const ground = useMemo(() => createPbrAlpineGround(461), []);
  const road = useMemo(() => createAsphaltTextures(true, 462), []);
  const grassTex = useMemo(() => createGrassTuftTexture(519), []);

  const weeds = useMemo(() => {
    const rand = seededRandom(741);
    return Array.from({length: 90}, (_, i) => ({
      id: i,
      x: (rand() - 0.5) * 26,
      z: -32 + rand() * 52,
      s: 0.65 + rand() * 0.75,
      ry: rand() * Math.PI,
    }));
  }, []);

  return (
    <PripyatSceneFrame
      audio={standalone ? <Audio src={staticFile('pripyat/audio/sfx/wind-overcast.wav')} volume={0.18} loop /> : undefined}
      title={SPEC.title}
      subtitle={SPEC.subtitle}
      camera={CAMERA}
      sceneStartSec={SPEC.startSec}
      showCaptions={standalone}
      bgColor="#768c99"
      exposure={1.0}
    >
      <PripyatAtmosphere mood="reclaimed" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial
          map={ground.map}
          normalMap={ground.normalMap}
          color="#5f6c4f"
          roughness={0.96}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]} receiveShadow>
        <planeGeometry args={[12, 120]} />
        <meshStandardMaterial map={road.map} normalMap={road.normalMap} roughness={0.95} />
      </mesh>

      <SovietApartmentBlock position={[-18, 0, -14]} rotationY={Math.PI / 2} state="abandoned" seed={41} />
      <SovietApartmentBlock position={[18, 0, -22]} rotationY={-Math.PI / 2} state="abandoned" seed={47} />
      <PripyatFerrisWheel position={[4.5, 0, -32]} rotationY={-0.25} />

      <SovietStreetLamp position={[-6.8, 0, 10]} rotationY={Math.PI / 2} />
      <SovietStreetLamp position={[6.8, 0, -6]} rotationY={-Math.PI / 2} />

      {/* Birch trees growing directly through cracked asphalt streets & courtyards */}
      <ReclaimedBirchTree position={[-4.6, 0, 7]} scale={1.1} seed={1.4} />
      <ReclaimedBirchTree position={[4.8, 0, 5]} scale={1.18} seed={2.8} />
      <ReclaimedBirchTree position={[-6.2, 0, -4]} scale={1.32} seed={3.9} />
      <ReclaimedBirchTree position={[6.4, 0, -8]} scale={1.08} seed={5.1} />
      <ReclaimedBirchTree position={[-3.0, 0, -14]} scale={1.15} seed={6.3} />
      <ReclaimedBirchTree position={[7.4, 0, -16]} scale={1.28} seed={7.2} />
      <ReclaimedBirchTree position={[-8.2, 0, -22]} scale={1.38} seed={8.5} />

      {/* Wild grass reclaiming asphalt cracks */}
      {weeds.map((w) => (
        <group key={w.id} position={[w.x, 0.24, w.z]} rotation={[0, w.ry, 0]} scale={[w.s, w.s, w.s]}>
          <mesh>
            <planeGeometry args={[0.9, 0.65]} />
            <meshStandardMaterial map={grassTex} alphaTest={0.35} side={THREE.DoubleSide} roughness={0.94} />
          </mesh>
        </group>
      ))}
    </PripyatSceneFrame>
  );
};
