import React, {useMemo} from 'react';
import {Audio, staticFile} from 'remotion';
import {createPbrAlpineGround} from '../../utils/textures';
import {PRIPYAT_SCENES} from '../config';
import {ChernobylUnit4, PripyatAtmosphere} from '../components/SovietAssets';
import {PripyatSceneFrame} from '../components/PripyatSceneFrame';
import type {CameraKeyframe} from '../../types';

const SPEC = PRIPYAT_SCENES[3];

const CAMERA: CameraKeyframe[] = [
  {time: 0, position: [-26, 36, 46], lookAt: [1, 25, -14], fov: 42},
  {time: 3.25, position: [-19, 34, 41], lookAt: [0, 26, -14], fov: 40},
  {time: 6.5, position: [-12, 33, 37], lookAt: [0, 26.5, -14], fov: 39},
];

export const Scene04Accident: React.FC<{standalone?: boolean}> = ({standalone = true}) => {
  const ground = useMemo(() => createPbrAlpineGround(431), []);

  return (
    <PripyatSceneFrame
      audio={standalone ? <Audio src={staticFile('pripyat/audio/sfx/reactor-rumble.wav')} volume={0.32} /> : undefined}
      title={SPEC.title}
      subtitle={SPEC.subtitle}
      camera={CAMERA}
      sceneStartSec={SPEC.startSec}
      showCaptions={standalone}
      bgColor="#1b2636"
      exposure={1.06}
      grade="contrast(1.08) saturate(0.84)"
    >
      <PripyatAtmosphere mood="nightAccident" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[240, 240]} />
        <meshStandardMaterial
          map={ground.map}
          normalMap={ground.normalMap}
          color="#3a3c3b"
          roughness={0.96}
        />
      </mesh>

      {/* Breached Reactor Unit 4 with collapsed roof, restrained amber glow, and rising smoke */}
      <ChernobylUnit4 position={[0, 0, -16]} damaged />
    </PripyatSceneFrame>
  );
};
