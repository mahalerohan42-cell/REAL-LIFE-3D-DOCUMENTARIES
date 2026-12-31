import React from 'react';
import captionsRaw from '../../../public/hashima/captions/hashima-captions.json';
import type {CameraKeyframe, WordCaption} from '../../types';
import {HASHIMA_SCENES} from '../config';
import {HashimaDistantCoast, HashimaIslandFull, HashimaOcean, HashimaSkyDome} from '../components/HashimaAssets';
import {HashimaSceneFrame} from '../components/HashimaSceneFrame';

const SPEC = HASHIMA_SCENES[4];
const CAPTIONS = captionsRaw as WordCaption[];

// Inspired by ref-03: overcast fading industrial silhouette in the late 1960s
const CAMERA: CameraKeyframe[] = [
  {time: 0, position: [44, 15.5, 86], lookAt: [2, 9.5, -2], fov: 38},
  {time: 3.85, position: [52, 17.5, 98], lookAt: [1, 9.5, -2], fov: 39},
  {time: 7.7, position: [60, 19.5, 112], lookAt: [0, 9.2, -1], fov: 40},
];

export const Scene05BeginningOfEnd: React.FC<{standalone?: boolean}> = ({standalone = true}) => (
  <HashimaSceneFrame
    title={SPEC.title}
    subtitle={SPEC.subtitle}
    camera={CAMERA}
    sceneStartSec={SPEC.startSec}
    captions={CAPTIONS}
    showCaptions={standalone}
    showLowerThird={standalone}
    bgColor="#62696f"
    exposure={0.94}
    grade="contrast(1.08) saturate(0.55)"
  >
    <fog attach="fog" args={['#9ea4a8', 75, 250]} />
    <ambientLight intensity={0.46} color="#c0c4c7" />
    <hemisphereLight args={['#b8bec2', '#353c42', 0.65]} />
    <directionalLight
      position={[-38, 48, 60]}
      intensity={1.55}
      color="#e3e4e2"
      castShadow
      shadow-mapSize={[2048, 2048]}
      shadow-camera-left={-65}
      shadow-camera-right={65}
      shadow-camera-top={50}
      shadow-camera-bottom={-50}
    />

    <HashimaSkyDome mood="overcast" />
    <HashimaOcean color="#2c3f4d" roughness={0.28} metalness={0.34} foamColor="#b8c2c8" />
    <HashimaDistantCoast color="#6d757a" z={-210} />
    <HashimaIslandFull era="declining-1968" />
  </HashimaSceneFrame>
);
