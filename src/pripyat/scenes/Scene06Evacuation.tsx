import React, {useMemo} from 'react';
import {Audio, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {lerp} from '../../utils/animation';
import {createPbrAlpineGround} from '../../utils/textures';
import {createAsphaltTextures} from '../textures';
import {PRIPYAT_SCENES} from '../config';
import {
  PripyatAtmosphere,
  PripyatPerson,
  SovietApartmentBlock,
  SovietEvacBus,
  SovietStreetLamp,
} from '../components/SovietAssets';
import {PripyatSceneFrame} from '../components/PripyatSceneFrame';
import type {CameraKeyframe} from '../../types';

const SPEC = PRIPYAT_SCENES[5];

const CAMERA: CameraKeyframe[] = [
  {time: 0, position: [12, 3.2, 23], lookAt: [-2, 2.2, -6], fov: 38},
  {time: 9.25, position: [8.5, 2.8, 17], lookAt: [-2, 2.0, -4], fov: 36},
  {time: 18.5, position: [5.5, 2.5, 13], lookAt: [-2.5, 1.9, -2], fov: 35},
];

export const Scene06Evacuation: React.FC<{standalone?: boolean}> = ({standalone = true}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const progress = frame / Math.max(1, durationInFrames - 1);

  const ground = useMemo(() => createPbrAlpineGround(451), []);
  const road = useMemo(() => createAsphaltTextures(false, 452), []);

  return (
    <PripyatSceneFrame
      audio={standalone ? <Audio src={staticFile('pripyat/audio/sfx/bus-idle.wav')} volume={0.18} loop /> : undefined}
      title={SPEC.title}
      subtitle={SPEC.subtitle}
      camera={CAMERA}
      sceneStartSec={SPEC.startSec}
      showCaptions={standalone}
      bgColor="#7b8790"
      exposure={0.98}
    >
      <PripyatAtmosphere mood="evacDay" />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial map={ground.map} normalMap={ground.normalMap} color="#6c6d63" roughness={0.96} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]} receiveShadow>
        <planeGeometry args={[14, 120]} />
        <meshStandardMaterial map={road.map} normalMap={road.normalMap} roughness={0.9} />
      </mesh>

      <SovietApartmentBlock position={[-19, 0, -4]} rotationY={Math.PI / 2} state="modern1986" seed={31} />
      <SovietApartmentBlock position={[19, 0, -10]} rotationY={-Math.PI / 2} state="modern1986" seed={37} />

      {/* Column of authentic yellow-and-cream Soviet evacuation buses (April 27, 1986) */}
      <SovietEvacBus position={[-3.2, 0, 7.2]} rotationY={0} headlightsOn />
      <SovietEvacBus position={[-3.2, 0, -6.8]} rotationY={0} headlightsOn />
      <SovietEvacBus position={[-3.2, 0, -21.2]} rotationY={0} headlightsOn />

      <SovietStreetLamp position={[-7.6, 0, 12]} rotationY={Math.PI / 2} />
      <SovietStreetLamp position={[7.6, 0, 2]} rotationY={-Math.PI / 2} />

      {/* Consistent residents carrying suitcases walking toward the waiting buses */}
      <PripyatPerson
        id="residentA"
        position={[lerp(1.4, -1.2, progress), 0, lerp(7.8, 5.8, progress)]}
        rotationY={-Math.PI / 2}
        walking
        seedOffset={0.3}
      />
      <PripyatPerson
        id="residentB"
        position={[lerp(2.6, 0.0, progress), 0, lerp(6.8, 4.9, progress)]}
        rotationY={-Math.PI / 2}
        walking
        seedOffset={1.2}
      />
      <PripyatPerson
        id="residentC"
        position={[lerp(3.2, 0.8, progress), 0, lerp(2.2, 1.4, progress)]}
        rotationY={-Math.PI / 2}
        walking
        seedOffset={2.1}
      />

      {/* Additional background residents walking naturally toward buses 2 and 3 */}
      <PripyatPerson
        id="residentB"
        position={[lerp(3.8, 0.3, progress), 0, lerp(-5.4, -6.2, progress)]}
        rotationY={-Math.PI / 2 - 0.12}
        walking
        seedOffset={3.4}
      />
      <PripyatPerson
        id="residentA"
        position={[lerp(4.9, 1.4, progress), 0, lerp(-7.0, -7.7, progress)]}
        rotationY={-Math.PI / 2 - 0.08}
        walking
        seedOffset={4.7}
      />
      <PripyatPerson
        id="residentC"
        position={[lerp(3.2, -0.2, progress), 0, lerp(-18.8, -19.8, progress)]}
        rotationY={-Math.PI / 2 - 0.1}
        walking
        seedOffset={5.6}
      />
    </PripyatSceneFrame>
  );
};
