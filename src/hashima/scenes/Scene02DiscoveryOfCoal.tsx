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
  createRustedSteelTexture,
  createSeawallTextureSet,
} from '../components/HashimaAssets';
import {HashimaSceneFrame} from '../components/HashimaSceneFrame';

const SPEC = HASHIMA_SCENES[1];
const CAPTIONS = captionsRaw as WordCaption[];

// Inspired by ref-02: 1890s–early industrial coal-loading dock, cranes, steam chimney & harbor boats
const CAMERA: CameraKeyframe[] = [
  {time: 0, position: [-26, 6.2, 34], lookAt: [2, 5.2, -4], fov: 38},
  {time: 6.5, position: [-18, 5.4, 27], lookAt: [3, 5.5, -5], fov: 37},
  {time: 13.0, position: [-10, 4.8, 22], lookAt: [4, 5.6, -5], fov: 36},
];

export const Scene02DiscoveryOfCoal: React.FC<{standalone?: boolean}> = ({standalone = true}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const wallTex = useMemo(() => createSeawallTextureSet(4, 1, true), []);
  const rustTex = useMemo(() => createRustedSteelTexture(2, 2), []);

  return (
    <HashimaSceneFrame
      title={SPEC.title}
      subtitle={SPEC.subtitle}
      camera={CAMERA}
      sceneStartSec={SPEC.startSec}
      captions={CAPTIONS}
      showCaptions={standalone}
      showLowerThird={standalone}
      bgColor="#6d7174"
      exposure={0.96}
      grade="contrast(1.08) saturate(0.45) sepia(0.14)"
    >
      <fog attach="fog" args={['#b2b0a9', 55, 220]} />
      <ambientLight intensity={0.48} color="#c9c6be" />
      <hemisphereLight args={['#c8c5bd', '#3a3e40', 0.62]} />
      <directionalLight
        position={[-48, 55, 42]}
        intensity={1.75}
        color="#f5ead4"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-45}
        shadow-camera-right={45}
        shadow-camera-top={35}
        shadow-camera-bottom={-25}
      />

      <HashimaSkyDome mood="industrial-haze" />
      <HashimaOcean color="#333e44" roughness={0.28} metalness={0.34} showShoreFoam={false} />
      <HashimaDistantCoast color="#6a6d6e" z={-190} />

      {/* Masonry quay seawall & industrial dock platform (matches ref-02) */}
      <group position={[0, 0, -8]}>
        <mesh position={[0, 2.2, 0]} castShadow receiveShadow>
          <boxGeometry args={[76, 6.2, 18]} />
          <meshStandardMaterial
            map={wallTex.map}
            roughnessMap={wallTex.roughnessMap}
            bumpMap={wallTex.bumpMap}
            bumpScale={0.28}
            roughness={0.9}
          />
        </mesh>

        {/* Coal warehouse sheds & early masonry buildings behind dock */}
        <mesh position={[-18, 7.6, -2]} castShadow receiveShadow>
          <boxGeometry args={[16, 4.8, 10]} />
          <meshStandardMaterial color="#686660" roughness={0.9} />
        </mesh>
        <mesh position={[-18, 10.6, -2]} rotation={[0, 0, 0]} castShadow>
          <boxGeometry args={[17, 1.4, 11]} />
          <meshStandardMaterial map={rustTex.map} roughness={0.86} />
        </mesh>
        <mesh position={[0, 8.6, -3.5]} castShadow receiveShadow>
          <boxGeometry args={[14, 6.8, 9]} />
          <meshStandardMaterial color="#75726b" roughness={0.88} />
        </mesh>
        <mesh position={[16, 10.2, -5.5]} castShadow receiveShadow>
          <boxGeometry args={[15, 9.8, 10]} />
          <meshStandardMaterial color="#87847c" roughness={0.88} />
        </mesh>

        {/* Grounded cantilevered lattice coal-loading crane on concrete pier columns (matches ref-02) */}
        <group position={[-7.5, 5.3, 6.2]}>
          {/* Solid concrete foundation plinth */}
          <mesh position={[0, 0.35, 0]} castShadow receiveShadow>
            <boxGeometry args={[5.2, 0.7, 4.4]} />
            <meshStandardMaterial color="#585752" roughness={0.92} />
          </mesh>
          {/* Steel support gantry legs */}
          {[-1.7, 1.7].map((lx, li) =>
            [-1.3, 1.3].map((lz, lj) => (
              <mesh key={`${li}-${lj}`} position={[lx, 2.0, lz]} castShadow>
                <boxGeometry args={[0.42, 3.0, 0.42]} />
                <meshStandardMaterial map={rustTex.map} roughness={0.74} metalness={0.58} />
              </mesh>
            ))
          )}
          {/* Grounded operator crane house */}
          <mesh position={[0, 4.1, -0.2]} castShadow>
            <boxGeometry args={[4.2, 2.4, 3.4]} />
            <meshStandardMaterial map={rustTex.map} roughness={0.76} metalness={0.48} />
          </mesh>
          {/* Operator window strip */}
          <mesh position={[0.5, 4.35, 1.52]}>
            <boxGeometry args={[2.1, 0.72, 0.08]} />
            <meshStandardMaterial color="#232c32" roughness={0.22} metalness={0.5} />
          </mesh>
          {/* Properly anchored angled lattice steel boom starting right at crane house */}
          <group position={[1.4, 4.6, 0.8]} rotation={[0, -0.18, 0.62]}>
            <mesh position={[6.2, 0, -0.45]} castShadow>
              <boxGeometry args={[12.8, 0.24, 0.24]} />
              <meshStandardMaterial map={rustTex.map} roughness={0.72} metalness={0.62} />
            </mesh>
            <mesh position={[6.2, 0, 0.45]} castShadow>
              <boxGeometry args={[12.8, 0.24, 0.24]} />
              <meshStandardMaterial map={rustTex.map} roughness={0.72} metalness={0.62} />
            </mesh>
            {[1.5, 3.5, 5.5, 7.5, 9.5, 11.5].map((bx, bi) => (
              <mesh key={bi} position={[bx, 0, 0]}>
                <boxGeometry args={[0.16, 0.16, 1.0]} />
                <meshStandardMaterial map={rustTex.map} roughness={0.74} metalness={0.6} />
              </mesh>
            ))}
          </group>
          {/* Vertical steel hoist cable hanging down from boom tip */}
          <mesh position={[11.2, 6.2, 2.6]}>
            <cylinderGeometry args={[0.045, 0.045, 9.2, 6]} />
            <meshStandardMaterial color="#2a2b2c" roughness={0.6} metalness={0.8} />
          </mesh>
          {/* Tie-back guy cable from boom apex to crane roof */}
          <mesh position={[6.0, 9.0, 1.5]} rotation={[0.14, -0.18, -0.34]}>
            <cylinderGeometry args={[0.035, 0.035, 9.8, 6]} />
            <meshStandardMaterial color="#303234" roughness={0.6} metalness={0.78} />
          </mesh>
        </group>

        {/* Grounded coal-loading conveyor arm extending out over the harbor */}
        <group position={[18, 5.3, 6.4]}>
          <mesh position={[0, 2.9, 0]} castShadow>
            <boxGeometry args={[2.8, 5.8, 2.8]} />
            <meshStandardMaterial map={rustTex.map} roughness={0.78} metalness={0.52} />
          </mesh>
          <mesh position={[6.2, 5.6, 0.8]} rotation={[0, 0, 0.12]} castShadow>
            <boxGeometry args={[14.5, 1.05, 1.9]} />
            <meshStandardMaterial map={rustTex.map} roughness={0.75} metalness={0.58} />
          </mesh>
        </group>

        {/* Mine shaft headframe tower & tall industrial smokestack */}
        <group position={[6, 5.2, -3.5]}>
          <mesh position={[-1.4, 6.8, -1.2]} rotation={[0.07, 0, -0.08]} castShadow>
            <boxGeometry args={[0.5, 14.5, 0.5]} />
            <meshStandardMaterial map={rustTex.map} roughness={0.76} metalness={0.6} />
          </mesh>
          <mesh position={[1.4, 6.8, -1.2]} rotation={[0.07, 0, 0.08]} castShadow>
            <boxGeometry args={[0.5, 14.5, 0.5]} />
            <meshStandardMaterial map={rustTex.map} roughness={0.76} metalness={0.6} />
          </mesh>
          <mesh position={[0, 14.2, -0.6]} rotation={[Math.PI / 2, 0, t * 0.55]}>
            <torusGeometry args={[1.35, 0.18, 8, 18]} />
            <meshStandardMaterial map={rustTex.map} roughness={0.7} metalness={0.65} />
          </mesh>
          {/* Chimney with coal smoke plume */}
          <mesh position={[10, 10.5, -3.5]} castShadow>
            <cylinderGeometry args={[0.72, 1.35, 20.5, 12]} />
            <meshStandardMaterial color="#4d4b47" roughness={0.92} />
          </mesh>
          {[0, 1, 2, 3, 4].map((p) => {
            const d = (t * 0.45 + p * 0.85) % 4.2;
            return (
              <mesh key={p} position={[10 + d * 2.5, 21.2 + d * 1.1, -3.5 - d * 0.5]} scale={1.1 + d * 0.95}>
                <sphereGeometry args={[0.85, 8, 6]} />
                <meshStandardMaterial color="#6e7071" transparent opacity={Math.max(0, 0.36 - d * 0.08)} depthWrite={false} />
              </mesh>
            );
          })}
        </group>

        {/* Coal piles along quay */}
        <mesh position={[-2.5, 6.0, 6.2]} scale={[4.8, 1.7, 3.2]} castShadow>
          <dodecahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color="#1f2022" roughness={0.95} />
        </mesh>

        {/* Period dock workers standing on quay */}
        <HashimaPerson id="dockWorker" position={[-4.5, 5.32, 7.6]} rotationY={0.4} seedOffset={1.2} />
        <HashimaPerson id="minerA" position={[-2.8, 5.32, 7.9]} rotationY={-0.6} walking seedOffset={2.6} />
      </group>

      {/* Steam coal ship & harbor tender boats (matches ref-02) */}
      <HashimaFerry position={[8.5, 0.1, 10.5]} rotationY={-0.15} scale={0.92} steam />
      <HashimaFerry position={[-13.5, 0.1, 7.2]} rotationY={0.22} scale={0.55} steam={false} />
    </HashimaSceneFrame>
  );
};
