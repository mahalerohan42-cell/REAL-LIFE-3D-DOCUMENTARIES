import React, {useMemo} from 'react';
import {Audio, staticFile} from 'remotion';
import {createPbrAlpineGround} from '../../utils/textures';
import {createAsphaltTextures} from '../textures';
import {PRIPYAT_SCENES} from '../config';
import {
  ChernobylUnit4,
  PripyatAtmosphere,
  PripyatPerson,
  SovietStreetLamp,
} from '../components/SovietAssets';
import {PripyatSceneFrame} from '../components/PripyatSceneFrame';
import type {CameraKeyframe} from '../../types';

const SPEC = PRIPYAT_SCENES[2];

const CAMERA: CameraKeyframe[] = [
  {time: 0, position: [-36, 12.5, 62], lookAt: [8, 19.5, -14], fov: 44},
  {time: 3.75, position: [-28, 11.8, 56], lookAt: [6, 20.0, -14], fov: 43},
  {time: 7.5, position: [-20, 11.2, 50], lookAt: [4, 20.5, -14], fov: 42},
];

export const Scene03PowerPlant: React.FC<{standalone?: boolean}> = ({standalone = true}) => {
  const ground = useMemo(() => createPbrAlpineGround(421), []);
  const road = useMemo(() => createAsphaltTextures(false, 422), []);

  return (
    <PripyatSceneFrame
      audio={standalone ? <Audio src={staticFile('pripyat/audio/sfx/plant-hum.wav')} volume={0.18} loop /> : undefined}
      title={SPEC.title}
      subtitle={SPEC.subtitle}
      camera={CAMERA}
      sceneStartSec={SPEC.startSec}
      showCaptions={standalone}
      bgColor="#737f88"
      exposure={1.0}
    >
      <PripyatAtmosphere mood="industrial" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[240, 240]} />
        <meshStandardMaterial
          map={ground.map}
          normalMap={ground.normalMap}
          color="#6c6d63"
          roughness={0.95}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-10, 0.03, 18]} receiveShadow>
        <planeGeometry args={[12, 90]} />
        <meshStandardMaterial
          map={road.map}
          normalMap={road.normalMap}
          roughness={0.9}
        />
      </mesh>

      {/* Pre-accident intact Chernobyl Unit 4 & iconic red-and-white VT-2 chimney */}
      <ChernobylUnit4 position={[0, 0, -16]} damaged={false} />
      <SovietStreetLamp position={[-17, 0, 14]} rotationY={Math.PI / 2} />
      <SovietStreetLamp position={[-3, 0, 6]} rotationY={-Math.PI / 2} />
      <PripyatPerson id="worker" position={[-8, 0, 10]} rotationY={0.45} />
    </PripyatSceneFrame>
  );
};
