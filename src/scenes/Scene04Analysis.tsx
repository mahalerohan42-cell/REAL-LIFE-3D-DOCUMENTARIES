import React from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import type {CameraKeyframe} from '../types';
import {DetailedEnvironment} from '../components/three/DetailedEnvironment';
import {ProceduralCharacter} from '../components/three/ProceduralCharacter';
import {CinematicCamera} from '../components/three/CinematicCamera';
import {LowerThird} from '../components/overlay/LowerThird';
import {AudioTrack} from '../components/overlay/AudioTrack';

const ANALYSIS_CAMERA: CameraKeyframe[] = [
  {time: 0, position: [7.8, 3.0, 6.2], lookAt: [0, 1.4, -1.2], fov: 46},
  {time: 12, position: [3.2, 2.2, 3.8], lookAt: [0.3, 1.35, -1.0], fov: 41},
  {time: 22, position: [-2.4, 2.3, 4.4], lookAt: [0.4, 1.3, -1.2], fov: 42},
  {time: 28, position: [-4.8, 3.4, 6.6], lookAt: [0.2, 1.4, -1.8], fov: 47},
];

/**
 * Scene 4 (1:18 - 1:46): Golden-hour coastal telemetry station data analysis.
 * Capt. Elena Park joins Dr. Maya and Aarav — all visually consistent!
 */
export const Scene04Analysis: React.FC = () => {
  const {width, height} = useVideoConfig();

  return (
    <AbsoluteFill style={{backgroundColor: '#d98a5f'}}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        camera={{fov: 46, near: 0.1, far: 250, position: [7.8, 3.0, 6.2]}}
      >
        <CinematicCamera keyframes={ANALYSIS_CAMERA} handheldIntensity={0.025} />
        <DetailedEnvironment biome="coastal-station" timeOfDay="golden-hour" />

        {/* All three consistent characters gathered around the telemetry console */}
        <ProceduralCharacter
          id="maya"
          position={[-1.25, 0.2, -0.45]}
          rotationY={0.75}
          pose="talk"
          seedOffset={0.3}
        />
        <ProceduralCharacter
          id="elena"
          position={[-0.15, 0.2, -2.55]}
          rotationY={0.28}
          pose="inspect"
          seedOffset={2.1}
        />
        <ProceduralCharacter
          id="aarav"
          position={[1.75, 0.2, -0.5]}
          rotationY={-0.78}
          pose="point"
          seedOffset={1.2}
        />
      </ThreeCanvas>

      <LowerThird
        title="Decoding the Pattern"
        subtitle="Coastal Telemetry Station • Golden Hour"
        startSec={1.0}
        durationSec={6.0}
      />

      <AudioTrack
        ambientFile="ambient-ocean.wav"
        ambientVolume={0.22}
        sfxCues={[
          {file: 'whoosh.wav', atSec: 0.1, volume: 0.28},
          {file: 'chime.wav', atSec: 12.5, volume: 0.3},
        ]}
      />
    </AbsoluteFill>
  );
};
