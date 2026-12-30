import React from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import type {CameraKeyframe} from '../types';
import {DetailedEnvironment} from '../components/three/DetailedEnvironment';
import {RotatingRadarDish, SurveyDrone} from '../components/three/AnimatedProps';
import {ProceduralCharacter} from '../components/three/ProceduralCharacter';
import {CinematicCamera} from '../components/three/CinematicCamera';
import {TitleCard} from '../components/overlay/TitleCard';
import {LowerThird} from '../components/overlay/LowerThird';
import {AudioTrack} from '../components/overlay/AudioTrack';
import {getAlpineTerrainHeight} from '../utils/animation';

const SCENE_CAMERA: CameraKeyframe[] = [
  {time: 0, position: [12, 5.2, 16], lookAt: [0, 2.8, -24], fov: 50},
  {time: 11, position: [4.2, 3.8, 9.5], lookAt: [0, 2.4, -18], fov: 46},
  {time: 22, position: [-2.6, 2.4, 5.8], lookAt: [0, 1.9, -12], fov: 43},
];

/**
 * Scene 1 (0:00 - 0:22): Establishing alpine observatory and opening title card.
 */
export const Scene01Intro: React.FC = () => {
  const {width, height} = useVideoConfig();
  const mayaY = getAlpineTerrainHeight(-0.9, -2.5);
  const dishY = getAlpineTerrainHeight(4.5, -9.5);

  return (
    <AbsoluteFill style={{backgroundColor: '#1b2845'}}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        camera={{fov: 50, near: 0.1, far: 250, position: [14, 9.5, 18]}}
      >
        <CinematicCamera keyframes={SCENE_CAMERA} handheldIntensity={0.025} />
        <DetailedEnvironment biome="alpine-valley" timeOfDay="day" />
        <RotatingRadarDish position={[4.5, dishY, -9.5]} scale={1.15} />
        <SurveyDrone center={[0, 5.5, -6]} radius={4.5} speed={0.45} />
        <ProceduralCharacter
          id="maya"
          position={[-0.9, mayaY, -2.5]}
          rotationY={0.25}
          pose="idle"
        />
      </ThreeCanvas>

      <TitleCard
        kicker="Real Life 3D Documentaries"
        title="Above the Cloud Line"
        subtitle="The Signal at 4,120 Meters"
        startSec={1.0}
        durationSec={6.0}
      />

      <LowerThird
        title="Highland Ridge Observatory"
        subtitle="Altitude 4,120 m • Northern Range"
        startSec={8.2}
        durationSec={6.0}
      />

      <AudioTrack
        ambientFile="ambient-wind.wav"
        ambientVolume={0.18}
        sfxCues={[
          {file: 'dramatic-hit.wav', atSec: 0.3, volume: 0.42},
          {file: 'whoosh.wav', atSec: 18.5, volume: 0.28},
        ]}
      />
    </AbsoluteFill>
  );
};
