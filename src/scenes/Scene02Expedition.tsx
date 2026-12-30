import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import type {CameraKeyframe} from '../types';
import {DetailedEnvironment} from '../components/three/DetailedEnvironment';
import {ProceduralCharacter} from '../components/three/ProceduralCharacter';
import {CinematicCamera} from '../components/three/CinematicCamera';
import {LowerThird} from '../components/overlay/LowerThird';
import {AudioTrack} from '../components/overlay/AudioTrack';
import {getAlpineTerrainHeight, lerp} from '../utils/animation';

/**
 * Scene 2 (0:22 - 0:50): Dr. Maya Rao and Aarav Sen hike up the alpine valley.
 * Keeps character positions grounded accurately via getAlpineTerrainHeight().
 */
export const Scene02Expedition: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height, durationInFrames} = useVideoConfig();
  const progress = frame / Math.max(1, durationInFrames - 1);

  const zMaya = lerp(4.5, -10.5, progress);
  const zAarav = lerp(5.9, -9.1, progress);
  const yMaya = getAlpineTerrainHeight(-0.65, zMaya);
  const yAarav = getAlpineTerrainHeight(0.75, zAarav);

  const cameraKeyframes: CameraKeyframe[] = [
    {
      time: 0,
      position: [4.2, yMaya + 1.9, zMaya + 5.2],
      lookAt: [0, yMaya + 1.5, zMaya - 2.5],
      fov: 46,
    },
    {
      time: 14,
      position: [-3.8, yMaya + 1.8, zMaya + 4.8],
      lookAt: [0, yMaya + 1.5, zMaya - 2.5],
      fov: 45,
    },
    {
      time: 28,
      position: [3.2, yMaya + 2.1, zMaya + 5.4],
      lookAt: [0, yMaya + 1.5, zMaya - 3.0],
      fov: 48,
    },
  ];

  return (
    <AbsoluteFill style={{backgroundColor: '#54667a'}}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        camera={{fov: 45, near: 0.1, far: 250, position: [4.2, 2.5, 9.3]}}
      >
        <CinematicCamera keyframes={cameraKeyframes} handheldIntensity={0.04} />
        <DetailedEnvironment biome="alpine-valley" timeOfDay="dawn" />
        <ProceduralCharacter
          id="maya"
          position={[-0.65, yMaya, zMaya]}
          rotationY={Math.PI}
          pose="walk"
          seedOffset={0}
        />
        <ProceduralCharacter
          id="aarav"
          position={[0.75, yAarav, zAarav]}
          rotationY={Math.PI}
          pose="walk"
          seedOffset={1.6}
        />
      </ThreeCanvas>

      <LowerThird
        title="The Long Ascent"
        subtitle="Glacier Valley Trail • 06:40 AM"
        startSec={1.0}
        durationSec={6.0}
      />

      <AudioTrack
        ambientFile="ambient-wind.wav"
        ambientVolume={0.16}
        sfxCues={[
          {file: 'footsteps.wav', atSec: 1.5, volume: 0.25},
          {file: 'footsteps.wav', atSec: 8.5, volume: 0.25},
          {file: 'footsteps.wav', atSec: 15.5, volume: 0.25},
          {file: 'footsteps.wav', atSec: 21.5, volume: 0.25},
        ]}
      />
    </AbsoluteFill>
  );
};
