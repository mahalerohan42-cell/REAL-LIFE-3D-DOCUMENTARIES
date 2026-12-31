import React from 'react';
import captionsRaw from '../../../public/hashima/captions/hashima-captions.json';
import type {CameraKeyframe, WordCaption} from '../../types';
import {TitleCard} from '../../components/overlay/TitleCard';
import {HASHIMA_SCENES} from '../config';
import {HashimaDistantCoast, HashimaIslandFull, HashimaOcean, HashimaSkyDome} from '../components/HashimaAssets';
import {HashimaSceneFrame} from '../components/HashimaSceneFrame';

const SPEC = HASHIMA_SCENES[7];
const CAPTIONS = captionsRaw as WordCaption[];

// Inspired by ref-08: dramatic sunset aerial looking down the length of the battleship island
const CAMERA: CameraKeyframe[] = [
  {time: 0, position: [-106, 26, 24], lookAt: [4, 7.5, 0], fov: 39},
  {time: 14.75, position: [-118, 29, 16], lookAt: [2, 8.0, 0], fov: 40},
  {time: 29.5, position: [-132, 33, 8], lookAt: [0, 8.5, 0], fov: 41},
];

export const Scene08ForgottenIsland: React.FC<{standalone?: boolean}> = ({standalone = true}) => (
  <HashimaSceneFrame
    title={SPEC.title}
    subtitle={SPEC.subtitle}
    camera={CAMERA}
    sceneStartSec={SPEC.startSec}
    captions={CAPTIONS}
    showCaptions={standalone}
    showLowerThird={standalone}
    bgColor="#3a3f50"
    exposure={1.06}
    grade="contrast(1.07) saturate(0.96)"
  >
    <fog attach="fog" args={['#b89588', 110, 340]} />
    <ambientLight intensity={0.44} color="#c9b4b0" />
    <hemisphereLight args={['#e5bfa8', '#253142', 0.72]} />
    {/* Low golden sunset key raking across seawalls & reflecting off calm East China Sea */}
    <directionalLight
      position={[120, 26, -32]}
      intensity={2.45}
      color="#ffd2a4"
      castShadow
      shadow-mapSize={[2048, 2048]}
      shadow-camera-left={-70}
      shadow-camera-right={70}
      shadow-camera-top={50}
      shadow-camera-bottom={-50}
    />
    <directionalLight position={[-90, 28, 55]} intensity={0.65} color="#7c96b8" />

    <HashimaSkyDome mood="dramatic-sunset" />
    <HashimaOcean color="#334358" roughness={0.18} metalness={0.52} foamColor="#dfb8a2" />
    <HashimaDistantCoast color="#4a4a5a" z={-215} />
    <HashimaIslandFull era="abandoned-modern" />
  </HashimaSceneFrame>
);

export const HashimaClosingTitle: React.FC = () => (
  <TitleCard
    kicker="UNESCO WORLD HERITAGE SITE • JULY 2015"
    title="Hashima Island"
    subtitle="The Forgotten Island • Nagasaki, Japan"
    startSec={21.0}
    durationSec={8.0}
  />
);
