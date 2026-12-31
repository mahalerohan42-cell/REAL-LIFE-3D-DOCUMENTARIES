import React, {useMemo} from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import captionsRaw from '../../../public/hashima/captions/hashima-captions.json';
import type {CameraKeyframe, WordCaption} from '../../types';
import {HASHIMA_SCENES} from '../config';
import {
  HashimaDistantCoast,
  HashimaFerry,
  HashimaOcean,
  HashimaPerson,
  HashimaSkyDome,
  createApartmentFacadeSet,
  createGroundConcreteTexture,
  createRustedSteelTexture,
  createSeawallTextureSet,
} from '../components/HashimaAssets';
import {HashimaSceneFrame} from '../components/HashimaSceneFrame';

const SPEC = HASHIMA_SCENES[5];
const CAPTIONS = captionsRaw as WordCaption[];

// Inspired by ref-06: somber departure along the towering slanted concrete seawall toward the ferry
const CAMERA: CameraKeyframe[] = [
  {time: 0, position: [-22, 8.8, 30], lookAt: [4.5, 5.2, -2], fov: 40},
  {time: 6.1, position: [-16, 8.2, 25], lookAt: [5.0, 5.0, -2], fov: 39},
  {time: 12.2, position: [-10, 7.6, 22], lookAt: [5.5, 4.9, -3], fov: 38},
];

export const Scene06FinalDays: React.FC<{standalone?: boolean}> = ({standalone = true}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const walkX = Math.min(4.0, t * 0.28);

  const wallTex = useMemo(() => createSeawallTextureSet(5, 1, true), []);
  const aptTex = useMemo(() => createApartmentFacadeSet(7, 5, 'declining', 61), []);
  const groundTex = useMemo(() => createGroundConcreteTexture(5, 2, false), []);
  const rustTex = useMemo(() => createRustedSteelTexture(1, 1), []);

  return (
    <HashimaSceneFrame
      title={SPEC.title}
      subtitle={SPEC.subtitle}
      camera={CAMERA}
      sceneStartSec={SPEC.startSec}
      captions={CAPTIONS}
      showCaptions={standalone}
      showLowerThird={standalone}
      bgColor="#565558"
      exposure={1.0}
      grade="contrast(1.07) saturate(0.56) sepia(0.10)"
    >
      <fog attach="fog" args={['#9c9692', 45, 200]} />
      <ambientLight intensity={0.5} color="#c4bbb4" />
      <hemisphereLight args={['#bfb6b0', '#38383c', 0.68]} />
      <directionalLight
        position={[-42, 48, 36]}
        intensity={1.65}
        color="#ebd9cc"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-35}
        shadow-camera-right={35}
        shadow-camera-top={28}
        shadow-camera-bottom={-15}
      />

      <HashimaSkyDome mood="dusk-cool" />
      <HashimaOcean color="#2c353d" roughness={0.26} metalness={0.36} showShoreFoam={false} />
      <HashimaDistantCoast color="#635f60" z={-195} />

      {/* Slanted reinforced-concrete seawall pier (matches ref-06!) */}
      <group position={[0, 0, -4]}>
        <mesh position={[0, 1.9, 0]} castShadow receiveShadow>
          <boxGeometry args={[62, 5.6, 14]} />
          <meshStandardMaterial
            map={wallTex.map}
            roughnessMap={wallTex.roughnessMap}
            bumpMap={wallTex.bumpMap}
            bumpScale={0.3}
            roughness={0.9}
          />
        </mesh>
        {/* Top concrete departure walkway */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 4.72, 0]} receiveShadow>
          <planeGeometry args={[62, 14]} />
          <meshStandardMaterial map={groundTex.map} roughnessMap={groundTex.roughnessMap} roughness={0.94} />
        </mesh>

        {/* Sea-facing weathered concrete apartment blocks behind the pier */}
        <mesh position={[-4, 11.2, -5.2]} castShadow receiveShadow>
          <boxGeometry args={[28, 13.0, 7.2]} />
          <meshStandardMaterial
            map={aptTex.map}
            roughnessMap={aptTex.roughnessMap}
            bumpMap={aptTex.bumpMap}
            bumpScale={0.26}
            roughness={0.9}
          />
        </mesh>
        <mesh position={[18, 10.2, -6.2]} castShadow receiveShadow>
          <boxGeometry args={[20, 11.0, 7.0]} />
          <meshStandardMaterial
            map={aptTex.map}
            roughnessMap={aptTex.roughnessMap}
            bumpMap={aptTex.bumpMap}
            bumpScale={0.26}
            roughness={0.9}
          />
        </mesh>
        {/* Rusted roof truss frame silhouetted against grey sky (matches ref-06!) */}
        <mesh position={[-8, 18.7, -5.2]} rotation={[0, 0, 0.08]} castShadow>
          <boxGeometry args={[8.5, 2.2, 5.2]} />
          <meshStandardMaterial map={rustTex.map} wireframe roughness={0.8} metalness={0.6} />
        </mesh>

        {/* Concrete coping curb & boarding gangway ramp down toward ferry */}
        <mesh position={[12.5, 3.6, 8.8]} rotation={[0.42, 0, 0]} castShadow>
          <boxGeometry args={[2.2, 0.16, 6.2]} />
          <meshStandardMaterial map={rustTex.map} roughness={0.8} metalness={0.5} />
        </mesh>

        {/* Departing residents carrying suitcases along pier toward ferry */}
        <HashimaPerson id="residentM" position={[-6.5 + walkX, 4.74, 3.2]} rotationY={1.55} walking seedOffset={0.3} />
        <HashimaPerson id="residentF" position={[-4.6 + walkX, 4.74, 3.9]} rotationY={1.5} walking seedOffset={1.2} />
        <HashimaPerson id="minerA" position={[-9.2 + walkX, 4.74, 2.6]} rotationY={1.6} walking seedOffset={2.1} />
        <HashimaPerson id="minerB" position={[-11.8 + walkX, 4.74, 3.6]} rotationY={1.52} walking seedOffset={3.0} />
        <HashimaPerson id="dockWorker" position={[9.2, 4.74, 4.8]} rotationY={-1.8} seedOffset={4.0} />
      </group>

      {/* Waiting passenger ferry alongside the concrete seawall */}
      <HashimaFerry position={[11.5, 0.1, 10.6]} rotationY={-0.06} scale={0.96} steam />
    </HashimaSceneFrame>
  );
};
