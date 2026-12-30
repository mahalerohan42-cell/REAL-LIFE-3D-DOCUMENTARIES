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
} from '../components/SovietAssets';
import {PripyatSceneFrame} from '../components/PripyatSceneFrame';
import {TitleCard} from '../../components/overlay/TitleCard';
import type {CameraKeyframe} from '../../types';

const SPEC = PRIPYAT_SCENES[7];

const CAMERA: CameraKeyframe[] = [
  {time: 0, position: [14, 5.2, 28], lookAt: [2, 8.8, -18], fov: 39},
  {time: 19.5, position: [10, 7.6, 36], lookAt: [0, 9.5, -20], fov: 40},
  {time: 39.0, position: [4, 11.4, 48], lookAt: [-2, 10.5, -22], fov: 42},
];

export const Scene08Legacy: React.FC<{standalone?: boolean}> = ({standalone = true}) => {
  const ground = useMemo(() => createPbrAlpineGround(471), []);
  const road = useMemo(() => createAsphaltTextures(true, 472), []);

  return (
    <PripyatSceneFrame
      audio={standalone ? <Audio src={staticFile('pripyat/audio/sfx/wind-overcast.wav')} volume={0.16} loop /> : undefined}
      title={SPEC.title}
      subtitle={SPEC.subtitle}
      camera={CAMERA}
      sceneStartSec={SPEC.startSec}
      showCaptions={standalone}
      bgColor="#6e7682"
      exposure={1.0}
      grade="contrast(1.06) saturate(0.88)"
    >
      <PripyatAtmosphere mood="goldenLegacy" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[220, 220]} />
        <meshStandardMaterial map={ground.map} normalMap={ground.normalMap} color="#636652" roughness={0.96} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]} receiveShadow>
        <planeGeometry args={[12, 120]} />
        <meshStandardMaterial map={road.map} normalMap={road.normalMap} roughness={0.95} />
      </mesh>

      <PripyatFerrisWheel position={[2.5, 0, -18]} rotationY={-0.32} />
      <SovietApartmentBlock position={[-22, 0, -24]} rotationY={Math.PI / 2.2} state="abandoned" seed={51} />
      <SovietApartmentBlock position={[26, 0, -26]} rotationY={-Math.PI / 2.4} state="abandoned" seed={57} />

      <ReclaimedBirchTree position={[-8.5, 0, -4]} scale={1.2} seed={2.1} />
      <ReclaimedBirchTree position={[9.2, 0, -6]} scale={1.15} seed={3.4} />
      <ReclaimedBirchTree position={[-6.0, 0, -14]} scale={1.35} seed={4.7} />
      <ReclaimedBirchTree position={[10.5, 0, -18]} scale={1.25} seed={5.9} />
    </PripyatSceneFrame>
  );
};

/** Optional closing card used at the tail of PripyatFullDocumentary. */
export const PripyatClosingTitle: React.FC = () => (
  <TitleCard
    kicker="Historical Documentary"
    title="Pripyat"
    subtitle="The City That Time Forgot • 1970 – Present"
    startSec={21.5}
    durationSec={14.5}
  />
);
