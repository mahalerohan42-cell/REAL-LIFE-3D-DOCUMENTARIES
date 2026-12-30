import React from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import testCaptionsRaw from '../../public/captions/test-captions.json';
import type {CameraKeyframe, WordCaption} from '../types';
import {DetailedEnvironment} from '../components/three/DetailedEnvironment';
import {ProceduralCharacter} from '../components/three/ProceduralCharacter';
import {
  RotatingRadarDish,
  SignalBeacon,
  SurveyDrone,
} from '../components/three/AnimatedProps';
import {CinematicCamera} from '../components/three/CinematicCamera';
import {WordTimedCaptions} from '../components/overlay/WordTimedCaptions';
import {LowerThird} from '../components/overlay/LowerThird';
import {AudioTrack} from '../components/overlay/AudioTrack';

const testCaptions = testCaptionsRaw as WordCaption[];

const TEST_CAMERA: CameraKeyframe[] = [
  {time: 0, position: [3.8, 2.2, 6.8], lookAt: [0, 1.15, 0], fov: 44},
  {time: 5, position: [-0.6, 1.9, 5.4], lookAt: [0, 1.2, -0.3], fov: 42},
  {time: 10, position: [-3.6, 2.5, 6.6], lookAt: [0, 1.1, 0], fov: 46},
];

/**
 * Simple working 3D test scene (10 seconds, 1920x1080, 30 FPS).
 * Proves that Three.js, Remotion, procedural characters, animations,
 * camera rigs, SFX, narration, and Whisper captions all work together.
 */
export const TestScene: React.FC = () => {
  const {width, height} = useVideoConfig();

  return (
    <AbsoluteFill style={{backgroundColor: '#111827'}}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        camera={{fov: 44, near: 0.1, far: 200, position: [3.8, 2.2, 6.8]}}
      >
        <CinematicCamera keyframes={TEST_CAMERA} handheldIntensity={0.02} />
        <DetailedEnvironment biome="test-stage" timeOfDay="studio" />

        {/* Consistent characters pulled from CHARACTER_REGISTRY */}
        <ProceduralCharacter
          id="maya"
          position={[-1.1, 0, 0.2]}
          rotationY={0.35}
          pose="wave"
          seedOffset={0.2}
        />
        <ProceduralCharacter
          id="aarav"
          position={[1.35, 0, -0.25]}
          rotationY={-0.55}
          pose="inspect"
          seedOffset={1.1}
        />

        {/* Animated 3D props */}
        <SignalBeacon position={[0.1, 0, 0.55]} />
        <RotatingRadarDish position={[3.6, 0, -3.6]} scale={0.78} />
        <SurveyDrone center={[0, 3.1, -1.2]} radius={2.4} speed={0.85} />
      </ThreeCanvas>

      <LowerThird
        title="REAL-LIFE-3D-DOCUMENTARIES"
        subtitle="Test Scene • 3D Pipeline Check"
        startSec={0.4}
        durationSec={4.2}
      />

      <WordTimedCaptions captions={testCaptions} wordsPerPage={6} />

      <AudioTrack
        narrationFile="audio/narration-test.wav"
        ambientFile="ambient-wind.wav"
        ambientVolume={0.12}
        sfxCues={[
          {file: 'whoosh.wav', atSec: 0, volume: 0.35},
          {file: 'chime.wav', atSec: 2.2, volume: 0.3},
        ]}
      />
    </AbsoluteFill>
  );
};
