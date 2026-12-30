import React, {useMemo} from 'react';
import {Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {lerp} from '../../utils/animation';
import {createPbrAlpineGround} from '../../utils/textures';
import {createAsphaltTextures} from '../textures';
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

const SPEC = PRIPYAT_SCENES[1];

const CAMERA: CameraKeyframe[] = [
  {time: 0, position: [14, 3.6, 26], lookAt: [0, 4.2, -16], fov: 39},
  {time: 9.75, position: [6.5, 2.8, 19], lookAt: [-1, 3.8, -14], fov: 37},
  {time: 19.5, position: [-2.5, 2.6, 15], lookAt: [-1, 3.4, -12], fov: 36},
];

export const Scene02ModernCity: React.FC<{standalone?: boolean}> = ({standalone = true}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const progress = frame / Math.max(1, durationInFrames - 1);

  const ground = useMemo(() => createPbrAlpineGround(411), []);
  const road = useMemo(() => createAsphaltTextures(false, 412), []);

  // Consistent residents walking calmly together in the sunlit foreground before April 1986
  const walkA = lerp(-3.2, 7.8, progress);
  const walkB = lerp(-2.0, 9.0, progress);

  return (
    <PripyatSceneFrame
      audio={standalone ? <Audio src={staticFile('pripyat/audio/sfx/city-ambience.wav')} volume={0.18} loop /> : undefined}
      title={SPEC.title}
      subtitle={SPEC.subtitle}
      camera={CAMERA}
      sceneStartSec={SPEC.startSec}
      showCaptions={standalone}
      bgColor="#7697b5"
      exposure={1.04}
      grade="contrast(1.04) saturate(0.92)"
    >
      <PripyatAtmosphere mood="spring1986" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial
          map={ground.map}
          normalMap={ground.normalMap}
          color="#6d7a5b"
          roughness={0.95}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]} receiveShadow>
        <planeGeometry args={[14, 120]} />
        <meshStandardMaterial
          map={road.map}
          normalMap={road.normalMap}
          roughnessMap={road.roughnessMap}
          roughness={0.88}
        />
      </mesh>

      {/* Clean lived-in 1980s Pripyat Central Square */}
      <PalaceOfCulture position={[0, 0, -24]} state="modern1986" />
      <SovietApartmentBlock position={[-19, 0, -6]} rotationY={Math.PI / 2} state="modern1986" seed={31} />
      <SovietApartmentBlock position={[19, 0, -8]} rotationY={-Math.PI / 2} state="modern1986" seed={37} />

      <SovietSedan position={[-4.2, 0, 4]} rotationY={0.04} color="#8c887d" />
      <SovietSedan position={[4.4, 0, -6]} rotationY={Math.PI - 0.03} color="#5e6d70" />

      <SovietStreetLamp position={[-7.5, 0, 12]} rotationY={Math.PI / 2} />
      <SovietStreetLamp position={[7.5, 0, 4]} rotationY={-Math.PI / 2} />
      <SovietStreetLamp position={[-7.5, 0, -4]} rotationY={Math.PI / 2} />

      {/* Consistent residents walking together in the sunlit foreground (return in Scenes 5 & 6) */}
      <PripyatPerson id="residentA" position={[6.5, 0, walkA]} rotationY={0} walking seedOffset={0.2} />
      <PripyatPerson id="residentB" position={[5.6, 0, walkB]} rotationY={0} walking seedOffset={1.1} />
      <PripyatPerson id="residentC" position={[8.3, 0, lerp(-1, 10, progress)]} rotationY={0} walking seedOffset={2.0} />
    </PripyatSceneFrame>
  );
};
