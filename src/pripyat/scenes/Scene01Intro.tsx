import React, {useMemo} from 'react';
import {Audio, staticFile} from 'remotion';
import {createPbrAlpineGround} from '../../utils/textures';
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
import type {CameraKeyframe} from '../../types';

const SPEC = PRIPYAT_SCENES[0];

const CAMERA: CameraKeyframe[] = [
  {time: 0, position: [10, 4.2, 34], lookAt: [-1, 7.5, -18], fov: 39},
  {time: 6.5, position: [5.5, 3.6, 26], lookAt: [-1.5, 7.2, -16], fov: 37},
  {time: 13, position: [1.8, 3.0, 20], lookAt: [-2.0, 6.8, -14], fov: 36},
];

export const Scene01Intro: React.FC<{standalone?: boolean}> = ({standalone = true}) => {
  const ground = useMemo(() => createPbrAlpineGround(401), []);
  const road = useMemo(() => createAsphaltTextures(true, 402), []);

  return (
    <PripyatSceneFrame
      audio={standalone ? <Audio src={staticFile('pripyat/audio/sfx/wind-overcast.wav')} volume={0.18} loop /> : undefined}
      title={SPEC.title}
      subtitle={SPEC.subtitle}
      camera={CAMERA}
      sceneStartSec={SPEC.startSec}
      showCaptions={standalone}
      bgColor="#6e7b85"
      exposure={0.98}
    >
      <PripyatAtmosphere mood="overcast" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial
          map={ground.map}
          normalMap={ground.normalMap}
          roughnessMap={ground.roughnessMap}
          color="#7c7d72"
          roughness={0.96}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]} receiveShadow>
        <planeGeometry args={[12, 120]} />
        <meshStandardMaterial
          map={road.map}
          normalMap={road.normalMap}
          roughnessMap={road.roughnessMap}
          roughness={0.94}
        />
      </mesh>

      {/* Abandoned Pripyat skyline & iconic stationary Ferris wheel */}
      <SovietApartmentBlock position={[-17, 0, -14]} rotationY={Math.PI / 2} state="abandoned" seed={11} />
      <SovietApartmentBlock position={[18, 0, -24]} rotationY={-Math.PI / 2} state="abandoned" seed={17} />
      <SovietApartmentBlock position={[-12, 0, -48]} rotationY={0.1} width={28} state="abandoned" seed={23} />
      <PripyatFerrisWheel position={[8.5, 0, -28]} rotationY={-0.38} />

      <SovietStreetLamp position={[-6.8, 0, 12]} rotationY={Math.PI / 2} />
      <SovietStreetLamp position={[6.8, 0, 2]} rotationY={-Math.PI / 2} />
      <SovietStreetLamp position={[-6.8, 0, -10]} rotationY={Math.PI / 2} />

      <ReclaimedBirchTree position={[-5.2, 0, 6]} scale={0.95} seed={1.2} />
      <ReclaimedBirchTree position={[5.8, 0, -4]} scale={1.15} seed={2.4} />
      <ReclaimedBirchTree position={[3.2, 0, -18]} scale={1.0} seed={3.1} />
    </PripyatSceneFrame>
  );
};
