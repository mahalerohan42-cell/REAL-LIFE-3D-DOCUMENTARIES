import React from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import type {CameraKeyframe} from '../types';
import {DetailedEnvironment} from '../components/three/DetailedEnvironment';
import {ProceduralCharacter} from '../components/three/ProceduralCharacter';
import {SignalBeacon, SurveyDrone} from '../components/three/AnimatedProps';
import {CinematicCamera} from '../components/three/CinematicCamera';
import {LowerThird} from '../components/overlay/LowerThird';
import {AudioTrack} from '../components/overlay/AudioTrack';

const DISCOVERY_CAMERA: CameraKeyframe[] = [
  {time: 0, position: [6.5, 3.2, 8.2], lookAt: [0, 1.3, -1.5], fov: 46},
  {time: 10, position: [2.2, 2.0, 4.4], lookAt: [0.1, 1.25, -0.4], fov: 40},
  {time: 20, position: [-3.6, 2.4, 5.1], lookAt: [0.2, 1.3, -0.8], fov: 43},
  {time: 28, position: [-6.0, 3.8, 7.6], lookAt: [0, 1.4, -2.0], fov: 47},
];

/**
 * Scene 3 (0:50 - 1:18): Twilight Base Camp Alpha — unexpected blue signal discovery.
 */
export const Scene03Discovery: React.FC = () => {
  const {width, height} = useVideoConfig();

  return (
    <AbsoluteFill style={{backgroundColor: '#1b2845'}}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        camera={{fov: 46, near: 0.1, far: 250, position: [6.5, 3.2, 8.2]}}
      >
        <CinematicCamera keyframes={DISCOVERY_CAMERA} handheldIntensity={0.03} />
        <DetailedEnvironment biome="research-camp" timeOfDay="twilight" />

        <SignalBeacon position={[0.15, 0, -0.25]} />
        <SurveyDrone center={[0.5, 3.7, -1.4]} radius={3.6} speed={0.7} />

        <ProceduralCharacter
          id="maya"
          position={[-1.05, 0, 0.15]}
          rotationY={1.15}
          pose="inspect"
          seedOffset={0.4}
        />
        <ProceduralCharacter
          id="aarav"
          position={[1.45, 0, 0.35]}
          rotationY={-1.05}
          pose="point"
          seedOffset={1.3}
        />
      </ThreeCanvas>

      <LowerThird
        title="An Unexpected Signal"
        subtitle="Base Camp Alpha • Dusk"
        startSec={1.0}
        durationSec={6.0}
      />

      <AudioTrack
        ambientFile="ambient-wind.wav"
        ambientVolume={0.14}
        sfxCues={[
          {file: 'chime.wav', atSec: 2.0, volume: 0.38},
          {file: 'dramatic-hit.wav', atSec: 7.5, volume: 0.35},
          {file: 'chime.wav', atSec: 17.0, volume: 0.3},
        ]}
      />
    </AbsoluteFill>
  );
};
