import React from 'react';
import captionsRaw from '../../../public/hashima/captions/hashima-captions.json';
import type {CameraKeyframe, WordCaption} from '../../types';
import {HASHIMA_SCENES} from '../config';
import {
  HashimaDistantCoast,
  HashimaFerry,
  HashimaIslandFull,
  HashimaOcean,
  HashimaPerson,
  HashimaSkyDome,
} from '../components/HashimaAssets';
import {HashimaSceneFrame} from '../components/HashimaSceneFrame';

const SPEC = HASHIMA_SCENES[2];
const CAPTIONS = captionsRaw as WordCaption[];

// Inspired by ref-03 & ref-05: dense thriving city in the ocean at its 1959 peak (5,259 residents)
const CAMERA: CameraKeyframe[] = [
  {time: 0, position: [12, 36, 92], lookAt: [-6, 9.5, 2], fov: 39},
  {time: 11.0, position: [-2, 31, 78], lookAt: [-5, 10.0, 1], fov: 38},
  {time: 22.0, position: [-18, 26, 68], lookAt: [-2, 10.2, 0], fov: 37},
];

export const Scene03CityInOcean: React.FC<{standalone?: boolean}> = ({standalone = true}) => (
  <HashimaSceneFrame
    title={SPEC.title}
    subtitle={SPEC.subtitle}
    camera={CAMERA}
    sceneStartSec={SPEC.startSec}
    captions={CAPTIONS}
    showCaptions={standalone}
    showLowerThird={standalone}
    bgColor="#3d6c92"
    exposure={1.03}
    grade="contrast(1.04) saturate(0.95)"
  >
    <fog attach="fog" args={['#b2c8d8', 110, 320]} />
    <ambientLight intensity={0.48} color="#d6e2ec" />
    <hemisphereLight args={['#c2ddf2', '#3a4b58', 0.78]} />
    <directionalLight
      position={[55, 78, 52]}
      intensity={2.25}
      color="#fff2dc"
      castShadow
      shadow-mapSize={[2048, 2048]}
      shadow-camera-left={-65}
      shadow-camera-right={65}
      shadow-camera-top={50}
      shadow-camera-bottom={-50}
    />

    <HashimaSkyDome mood="bright-coastal" />
    <HashimaOcean color="#1b5878" roughness={0.22} metalness={0.32} foamColor="#d8ebf2" />
    <HashimaDistantCoast color="#6d869c" z={-215} />
    <HashimaIslandFull era="peak-1959" />

    {/* Active Nagasaki passenger ferry arriving at pier */}
    <HashimaFerry position={[-42, 0.1, 24]} rotationY={0.42} scale={0.78} steam />

    {/* Small community figures along the sunlit front courtyard plateau */}
    <HashimaPerson id="residentM" position={[-36, 6.72, 1.5]} rotationY={1.1} walking seedOffset={0.4} />
    <HashimaPerson id="residentF" position={[-34.2, 6.72, 2.2]} rotationY={1.3} seedOffset={1.1} />
    <HashimaPerson id="minerA" position={[-32.5, 6.72, -1.8]} rotationY={-0.7} walking seedOffset={2.2} />
    <HashimaPerson id="dockWorker" position={[-38.5, 6.72, 3.8]} rotationY={0.3} seedOffset={3.1} />
  </HashimaSceneFrame>
);
