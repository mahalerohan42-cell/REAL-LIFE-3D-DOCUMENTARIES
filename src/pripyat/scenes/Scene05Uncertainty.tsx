import React, {useMemo} from 'react';
import {Audio, staticFile} from 'remotion';
import {createPbrAlpineGround} from '../../utils/textures';
import {createAsphaltTextures, createSmokePlumeTexture} from '../textures';
import {PRIPYAT_SCENES} from '../config';
import {
  PalaceOfCulture,
  PripyatAtmosphere,
  PripyatPerson,
  SovietApartmentBlock,
  SovietSedan,
  SovietStreetLamp,
} from '../components/SovietAssets';
import {PripyatSceneFrame} from '../components/PripyatSceneFrame';
import type {CameraKeyframe} from '../../types';

const SPEC = PRIPYAT_SCENES[4];

const CAMERA: CameraKeyframe[] = [
  {time: 0, position: [11, 2.8, 19], lookAt: [-1, 3.8, -16], fov: 38},
  {time: 4.0, position: [6.5, 2.6, 16], lookAt: [-1, 4.2, -18], fov: 37},
  {time: 8.0, position: [3.2, 2.5, 14], lookAt: [-1, 4.6, -20], fov: 36},
];

export const Scene05Uncertainty: React.FC<{standalone?: boolean}> = ({standalone = true}) => {
  const ground = useMemo(() => createPbrAlpineGround(441), []);
  const road = useMemo(() => createAsphaltTextures(false, 442), []);
  const smokeTex = useMemo(() => createSmokePlumeTexture(915), []);

  return (
    <PripyatSceneFrame
      audio={standalone ? <Audio src={staticFile('pripyat/audio/sfx/wind-overcast.wav')} volume={0.18} loop /> : undefined}
      title={SPEC.title}
      subtitle={SPEC.subtitle}
      camera={CAMERA}
      sceneStartSec={SPEC.startSec}
      showCaptions={standalone}
      bgColor="#7e868c"
      exposure={0.96}
    >
      <PripyatAtmosphere mood="tenseDay" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial map={ground.map} normalMap={ground.normalMap} color="#6b6d62" roughness={0.96} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]} receiveShadow>
        <planeGeometry args={[14, 120]} />
        <meshStandardMaterial map={road.map} normalMap={road.normalMap} roughness={0.9} />
      </mesh>

      <PalaceOfCulture position={[0, 0, -24]} state="modern1986" />
      <SovietApartmentBlock position={[-19, 0, -6]} rotationY={Math.PI / 2} state="modern1986" seed={31} />
      <SovietApartmentBlock position={[19, 0, -8]} rotationY={-Math.PI / 2} state="modern1986" seed={37} />

      {/* Distant faint haze plume rising over the far horizon behind the city */}
      <mesh position={[18, 22, -62]}>
        <planeGeometry args={[42, 26]} />
        <meshBasicMaterial map={smokeTex} transparent opacity={0.34} depthWrite={false} />
      </mesh>

      <SovietSedan position={[-4.2, 0, 2]} rotationY={0.04} color="#757870" />
      <SovietStreetLamp position={[-7.5, 0, 12]} rotationY={Math.PI / 2} />
      <SovietStreetLamp position={[7.5, 0, 4]} rotationY={-Math.PI / 2} />

      {/* Same consistent residents pausing nervously and looking toward the distant horizon */}
      <PripyatPerson id="residentA" position={[-2.2, 0, 5.5]} rotationY={2.6} seedOffset={0.2} />
      <PripyatPerson id="residentB" position={[-1.2, 0, 5.8]} rotationY={2.75} seedOffset={1.1} />
      <PripyatPerson id="residentC" position={[1.4, 0, 4.2]} rotationY={2.9} seedOffset={2.0} />
    </PripyatSceneFrame>
  );
};
