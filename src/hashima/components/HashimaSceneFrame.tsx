import React from 'react';
import * as THREE from 'three';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import type {CameraKeyframe, WordCaption} from '../../types';
import {CinematicCamera} from '../../components/three/CinematicCamera';
import {LowerThird} from '../../components/overlay/LowerThird';
import {WordTimedCaptions} from '../../components/overlay/WordTimedCaptions';
import {HASHIMA_NARRATION_OFFSET_SEC} from '../config';

interface HashimaSceneFrameProps {
  title: string;
  subtitle: string;
  camera: CameraKeyframe[];
  /** Scene start second inside the full 130s documentary (aligns captions during standalone preview). */
  sceneStartSec: number;
  captions?: WordCaption[];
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
 * Shared cinema-grade frame wrapper matching STYLE.md across all 8 Hashima scenes:
 * ACESFilmic tone mapping, soft PCF shadows, restrained vignette, lower-third & synced captions.
 */
export const HashimaSceneFrame: React.FC<HashimaSceneFrameProps> = ({
  title,
  subtitle,
  camera,
  sceneStartSec,
  captions = [],
  showCaptions = true,
  showLowerThird = true,
  bgColor = '#1c2630',
  exposure = 1.0,
  grade = 'contrast(1.06) saturate(0.88)',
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
            far: 600,
            position: camera[0]?.position ?? [0, 12, 60],
          }}
        >
          <CinematicCamera keyframes={camera} handheldIntensity={0.01} />
          {children}
        </ThreeCanvas>
      </AbsoluteFill>

      {/* Subtle cinema lens vignette */}
      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          background:
            'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 58%, rgba(6,9,13,0.36) 100%)',
        }}
      />

      {showLowerThird && (
        <LowerThird
          title={title}
          subtitle={subtitle}
          startSec={0.6}
          durationSec={5.0}
        />
      )}

      {showCaptions && captions.length > 0 && (
        <WordTimedCaptions
          captions={captions}
          offsetMs={(sceneStartSec - HASHIMA_NARRATION_OFFSET_SEC) * 1000}
          wordsPerPage={6}
        />
      )}

      {audio}
    </AbsoluteFill>
  );
};
