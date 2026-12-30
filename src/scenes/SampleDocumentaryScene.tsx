import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import sampleCaptionsRaw from '../../public/captions/sample-captions.json';
import type {CameraKeyframe, WordCaption} from '../types';
import {RealisticObservatoryEnvironment} from '../components/three/RealisticEnvironment';
import {RealisticHuman} from '../components/three/RealisticHuman';
import {CinematicCamera} from '../components/three/CinematicCamera';
import {LowerThird} from '../components/overlay/LowerThird';
import {WordTimedCaptions} from '../components/overlay/WordTimedCaptions';
import {AudioTrack} from '../components/overlay/AudioTrack';

const sampleCaptions = sampleCaptionsRaw as WordCaption[];

export const SAMPLE_SCENE_CONFIG = {
  compositionId: 'Sample-Documentary-Scene',
  durationSec: 13,
  durationFrames: 13 * 30, // 390 frames @ 30 FPS
} as const;

/**
 * Natural cinema-lens documentary dolly (~50mm equivalent perspective, calm slow push-in).
 * Frames the concrete monitoring station, research cabin, Dr. Maya, and jagged peaks cleanly.
 */
const SAMPLE_CAMERA: CameraKeyframe[] = [
  {time: 0, position: [3.9, 1.94, 7.6], lookAt: [0.45, 1.56, -1.8], fov: 38},
  {time: 6.5, position: [2.45, 1.84, 6.6], lookAt: [0.22, 1.56, -1.4], fov: 37},
  {time: 13, position: [1.35, 1.78, 5.95], lookAt: [0.08, 1.58, -1.2], fov: 37},
];

/**
 * Photorealistic 3D sample documentary scene built strictly to STYLE.md:
 * - Landscape 16:9, 1920x1080, 30 FPS
 * - Anatomically proportioned human character (Dr. Maya Rao from CHARACTER_REGISTRY)
 * - Ridged-multifractal jagged alpine peaks, alpha-cutout grass & pine boughs, research cabin
 * - Full PBR albedo/normal/roughness maps + procedural PMREM IBL sky reflections
 * - Soft PCF shadows, contact AO, natural daylight, and restrained cinema colour grading
 * - Synchronized English narration & single-line highlighted Whisper captions
 */
export const SampleDocumentaryScene: React.FC = () => {
  const {width, height} = useVideoConfig();

  return (
    <AbsoluteFill style={{backgroundColor: '#526b82'}}>
      <AbsoluteFill
        style={{
          filter: 'contrast(1.04) saturate(0.92) brightness(0.99)',
        }}
      >
        <ThreeCanvas
          width={width}
          height={height}
          shadows="percentage"
          gl={{
            antialias: true,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.02,
          }}
          camera={{fov: 37, near: 0.1, far: 360, position: [3.65, 1.88, 7.2]}}
        >
          <CinematicCamera keyframes={SAMPLE_CAMERA} handheldIntensity={0.01} />
          <RealisticObservatoryEnvironment />

          {/* Anatomically proportioned, consistent Dr. Maya Rao */}
          <RealisticHuman
            id="maya"
            position={[-0.36, 0.11, -0.28]}
            rotationY={1.06}
            pose="inspect"
            seedOffset={0.35}
          />
        </ThreeCanvas>
      </AbsoluteFill>

      {/* Subtle photographic cinema vignette */}
      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          background:
            'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 56%, rgba(10,14,18,0.28) 100%)',
        }}
      />

      <LowerThird
        title="High-Altitude Weather Monitoring"
        subtitle="Confirmed Record Method • Surface Station"
        startSec={0.6}
        durationSec={6.0}
      />

      {/* Single-line clean highlighted captions */}
      <WordTimedCaptions captions={sampleCaptions} wordsPerPage={6} />

      <AudioTrack
        narrationFile="audio/narration-sample.wav"
        narrationVolume={1.0}
        ambientFile="ambient-wind.wav"
        ambientVolume={0.09}
      />
    </AbsoluteFill>
  );
};
