import React from 'react';
import captionsRaw from '../../../public/hashima/captions/hashima-captions.json';
import type {CameraKeyframe, WordCaption} from '../../types';
import {HASHIMA_SCENES} from '../config';
import {HashimaDistantCoast, HashimaIslandFull, HashimaOcean, HashimaSkyDome} from '../components/HashimaAssets';
import {HashimaSceneFrame} from '../components/HashimaSceneFrame';

const SPEC = HASHIMA_SCENES[0];
const CAPTIONS = captionsRaw as WordCaption[];

// Inspired by ref-01: iconic battleship ("Gunkanjima") side-profile silhouette rising from the sea
const CAMERA: CameraKeyframe[] = [
  {time: 0, position: [-32, 14.5, 128], lookAt: [2, 9.0, 0], fov: 36},
  {time: 8.95, position: [-16, 12.2, 108], lookAt: [2, 9.5, 0], fov: 36},
  {time: 17.9, position: [4, 10.5, 94], lookAt: [1, 10.0, 0], fov: 37},
];

export const Scene01IslandInSea: React.FC<{standalone?: boolean}> = ({standalone = true}) => (
  <HashimaSceneFrame
    title={SPEC.title}
    subtitle={SPEC.subtitle}
    camera={CAMERA}
    sceneStartSec={SPEC.startSec}
    captions={CAPTIONS}
    showCaptions={standalone}
    showLowerThird={standalone}
    bgColor="#35526d"
    exposure={1.12}
    grade="contrast(1.06) saturate(0.92)"
  >
    <fog attach="fog" args={['#adc2d4', 120, 340]} />
    <ambientLight intensity={0.62} color="#c5d6e4" />
    <hemisphereLight args={['#bfd6e8', '#334d62', 0.88]} />
    {/* Crisp backlit coastal daylight plus realistic sky bounce onto the seawall face */}
    <directionalLight
      position={[45, 62, -95]}
      intensity={2.05}
      color="#fff0d8"
      castShadow
      shadow-mapSize={[2048, 2048]}
      shadow-camera-left={-70}
      shadow-camera-right={70}
      shadow-camera-top={50}
      shadow-camera-bottom={-50}
    />
    <directionalLight position={[-48, 34, 95]} intensity={1.15} color="#dce8f2" />

    <HashimaSkyDome mood="bright-coastal" />
    <HashimaOcean color="#1f4863" roughness={0.22} metalness={0.4} foamColor="#c9dce8" />
    <HashimaDistantCoast color="#5b7288" z={-215} />
    <HashimaIslandFull era="abandoned-modern" rotationY={0.08} />
  </HashimaSceneFrame>
);
