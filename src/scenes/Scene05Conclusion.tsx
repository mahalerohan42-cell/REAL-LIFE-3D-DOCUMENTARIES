import React from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import type {CameraKeyframe} from '../types';
import {DetailedEnvironment} from '../components/three/DetailedEnvironment';
import {ProceduralCharacter} from '../components/three/ProceduralCharacter';
import {SurveyDrone} from '../components/three/AnimatedProps';
import {CinematicCamera} from '../components/three/CinematicCamera';
import {TitleCard} from '../components/overlay/TitleCard';
import {LowerThird} from '../components/overlay/LowerThird';
import {AudioTrack} from '../components/overlay/AudioTrack';

const FINALE_CAMERA: CameraKeyframe[] = [
  {time: 0, position: [0.4, 2.0, 5.2], lookAt: [0, 1.35, -1.5], fov: 44},
  {time: 12, position: [-1.8, 3.6, 8.8], lookAt: [0, 1.8, -8], fov: 48},
  {time: 24, position: [0, 7.2, 16.5], lookAt: [0, 2.5, -18], fov: 52},
];

/**
 * Scene 5 (1:46 - 2:10): Dawn summit panorama finale and closing credits.
 */
export const Scene05Conclusion: React.FC = () => {
  const {width, height} = useVideoConfig();

  return (
    <AbsoluteFill style={{backgroundColor: '#e6a585'}}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        camera={{fov: 44, near: 0.1, far: 260, position: [0.4, 2.0, 5.2]}}
      >
        <CinematicCamera keyframes={FINALE_CAMERA} handheldIntensity={0.02} />
        <DetailedEnvironment biome="dawn-panorama" timeOfDay="dawn" />

        <SurveyDrone center={[0, 4.8, -4.5]} radius={5.2} speed={0.4} />

        <ProceduralCharacter
          id="maya"
          position={[-1.3, 0, 0]}
          rotationY={0.18}
          pose="idle"
          seedOffset={0.1}
        />
        <ProceduralCharacter
          id="aarav"
          position={[0, 0, -0.35]}
          rotationY={0}
          pose="wave"
          seedOffset={1.0}
        />
        <ProceduralCharacter
          id="elena"
          position={[1.3, 0, 0]}
          rotationY={-0.18}
          pose="idle"
          seedOffset={2.2}
        />
      </ThreeCanvas>

      <LowerThird
        title="A New Horizon"
        subtitle="Eastern Summit Overlook • First Light"
        startSec={1.0}
        durationSec={5.0}
      />

      <TitleCard
        kicker="Produced With Open-Source Tools"
        title="REAL-LIFE-3D-DOCUMENTARIES"
        subtitle="Node.js • React • Remotion • Three.js • Whisper"
        startSec={15.5}
        durationSec={7.5}
      />

      <AudioTrack
        ambientFile="ambient-wind.wav"
        ambientVolume={0.14}
        sfxCues={[
          {file: 'chime.wav', atSec: 15.0, volume: 0.35},
          {file: 'dramatic-hit.wav', atSec: 15.6, volume: 0.32},
        ]}
      />
    </AbsoluteFill>
  );
};
