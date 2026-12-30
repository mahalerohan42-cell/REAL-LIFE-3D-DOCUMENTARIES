import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import captionsRaw from '../../../public/pripyat/captions/pripyat-captions.json';
import type {CameraKeyframe, WordCaption} from '../../types';
import {CinematicCamera} from '../../components/three/CinematicCamera';
import {LowerThird} from '../../components/overlay/LowerThird';
import {WordTimedCaptions} from '../../components/overlay/WordTimedCaptions';

const pripyatCaptions = captionsRaw as WordCaption[];
export const PRIPYAT_NARRATION_OFFSET_SEC = 2.0;

interface PripyatSceneFrameProps {
  title: string;
  subtitle: string;
  camera: CameraKeyframe[];
  /** Scene start second inside the full 130s documentary (aligns captions during preview). */
  sceneStartSec: number;
  /** Hide lower-third or captions when rendered inside FullDocumentary wrapper. */
  showCaptions?: boolean;
  showLowerThird?: boolean;
  bgColor?: string;
  exposure?: number;
  grade?: string;
  /** Remotion <Audio> node — rendered outside ThreeCanvas! */
  audio?: React.ReactNode;
  children: React.ReactNode;
}

/**
 * Shared cinema-grade frame wrapper ensuring uniform lens grading, soft shadows,
 * subtle vignette, and exact Whisper caption alignment across all 8 Pripyat scenes.
 */
export const PripyatSceneFrame: React.FC<PripyatSceneFrameProps> = ({
  title,
  subtitle,
  camera,
  sceneStartSec,
  showCaptions = true,
  showLowerThird = true,
  bgColor = '#2a333c',
  exposure = 1.0,
  grade = 'contrast(1.05) saturate(0.86)',
  audio,
  children,
}) => {
  const {width, height} = useVideoConfig();

  return (
    <AbsoluteFill style={{backgroundColor: bgColor}}>
      <AbsoluteFill style={{filter: grade}}>
        <ThreeCanvas
          width={width}
          height={height}
          shadows="percentage"
          gl={{
            antialias: true,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: exposure,
          }}
          camera={{
            fov: camera[0]?.fov ?? 38,
            near: 0.1,
            far: 400,
            position: camera[0]?.position ?? [0, 3, 18],
          }}
        >
          <CinematicCamera keyframes={camera} handheldIntensity={0.012} />
          {children}
        </ThreeCanvas>
      </AbsoluteFill>

      {/* Subtle cinema lens vignette */}
      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          background:
            'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 56%, rgba(8,10,14,0.34) 100%)',
        }}
      />

      {showLowerThird && (
        <LowerThird
          title={title}
          subtitle={subtitle}
          startSec={0.6}
          durationSec={5.2}
        />
      )}

      {showCaptions && (
        <WordTimedCaptions
          captions={pripyatCaptions}
          offsetMs={(sceneStartSec - PRIPYAT_NARRATION_OFFSET_SEC) * 1000}
          wordsPerPage={6}
        />
      )}

      {audio}
    </AbsoluteFill>
  );
};
