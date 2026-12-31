import React, {useMemo} from 'react';
import captionsRaw from '../../../public/hashima/captions/hashima-captions.json';
import type {CameraKeyframe, WordCaption} from '../../types';
import {HASHIMA_SCENES} from '../config';
import {
  HashimaCoastalVegetation,
  HashimaSkyDome,
  createApartmentFacadeSet,
  createGroundConcreteTexture,
} from '../components/HashimaAssets';
import {HashimaSceneFrame} from '../components/HashimaSceneFrame';

const SPEC = HASHIMA_SCENES[6];
const CAPTIONS = captionsRaw as WordCaption[];

// Inspired by ref-07: dramatic upward courtyard view inside abandoned Building 65 with overgrown weeds
const CAMERA: CameraKeyframe[] = [
  {time: 0, position: [0.4, 2.85, 13.8], lookAt: [-0.2, 12.2, -10.5], fov: 62},
  {time: 5.75, position: [0.1, 3.05, 11.4], lookAt: [0.0, 13.0, -11.5], fov: 60},
  {time: 11.5, position: [-0.3, 3.25, 9.5], lookAt: [0.2, 13.8, -12.0], fov: 58},
];

export const Scene07NatureTakesOver: React.FC<{standalone?: boolean}> = ({standalone = true}) => {
  const aptTexA = useMemo(() => createApartmentFacadeSet(8, 7, 'abandoned', 19), []);
  const aptTexB = useMemo(() => createApartmentFacadeSet(7, 7, 'abandoned', 73), []);
  const groundTex = useMemo(() => createGroundConcreteTexture(6, 6, true), []);

  // Dense overgrown wild grass clusters across the courtyard floor, kept clear of the camera lens
  const weeds = useMemo(
    () =>
      Array.from({length: 54}, (_, i) => {
        const a = Math.sin(i * 19.3) * 9.8;
        const b = Math.cos(i * 11.7) * 8.2;
        const z = b - 1.2; // keep weeds ahead in courtyard (-9.4..+7.0), never blocking lens at z=9.5..13.8
        return {
          x: a,
          z,
          s: 0.58 + (i % 4) * 0.14,
          c: i % 3 === 0 ? '#556c38' : i % 3 === 1 ? '#687a42' : '#40542b',
        };
      }),
    []
  );

  return (
    <HashimaSceneFrame
      title={SPEC.title}
      subtitle={SPEC.subtitle}
      camera={CAMERA}
      sceneStartSec={SPEC.startSec}
      captions={CAPTIONS}
      showCaptions={standalone}
      showLowerThird={standalone}
      bgColor="#2a68a8"
      exposure={1.06}
      grade="contrast(1.09) saturate(0.92)"
    >
      <fog attach="fog" args={['#9db4c8', 35, 160]} />
      <ambientLight intensity={0.46} color="#b8cad8" />
      <hemisphereLight args={['#76b0e6', '#3b4232', 0.85]} />
      {/* High crisp coastal sunlight slashing across the upper balconies & weeds */}
      <directionalLight
        position={[24, 52, 22]}
        intensity={2.35}
        color="#fff1d8"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-24}
        shadow-camera-right={24}
        shadow-camera-top={26}
        shadow-camera-bottom={-14}
      />

      <HashimaSkyDome mood="bright-coastal" />

      {/* Overgrown courtyard floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[36, 36]} />
        <meshStandardMaterial
          map={groundTex.map}
          roughnessMap={groundTex.roughnessMap}
          bumpMap={groundTex.bumpMap}
          bumpScale={0.28}
          roughness={0.96}
        />
      </mesh>

      {/* Building 65 U-shaped abandoned apartment courtyard (back, left, right wings) */}
      <group>
        {/* Back wing */}
        <mesh position={[0, 11.2, -13.5]} castShadow receiveShadow>
          <boxGeometry args={[28, 22.4, 5.5]} />
          <meshStandardMaterial
            map={aptTexA.map}
            roughnessMap={aptTexA.roughnessMap}
            bumpMap={aptTexA.bumpMap}
            bumpScale={0.32}
            roughness={0.92}
          />
        </mesh>
        {/* Left wing */}
        <mesh position={[-12.8, 11.2, 0.5]} castShadow receiveShadow>
          <boxGeometry args={[5.5, 22.4, 28]} />
          <meshStandardMaterial
            map={aptTexB.map}
            roughnessMap={aptTexB.roughnessMap}
            bumpMap={aptTexB.bumpMap}
            bumpScale={0.32}
            roughness={0.92}
          />
        </mesh>
        {/* Right wing */}
        <mesh position={[12.8, 11.2, 0.5]} castShadow receiveShadow>
          <boxGeometry args={[5.5, 22.4, 28]} />
          <meshStandardMaterial
            map={aptTexB.map}
            roughnessMap={aptTexB.roughnessMap}
            bumpMap={aptTexB.bumpMap}
            bumpScale={0.32}
            roughness={0.92}
          />
        </mesh>

        {/* Rooftop parapet vents & chimneys silhouetted against blue sky */}
        {[-8, -2, 4, 8].map((x, idx) => (
          <mesh key={idx} position={[x, 23.1, -11.5]} castShadow>
            <boxGeometry args={[1.6, 1.5, 1.4]} />
            <meshStandardMaterial color="#68665f" roughness={0.94} />
          </mesh>
        ))}

        {/* Projecting weathered balcony slab ledges along back wing for 3D depth */}
        {[3.2, 6.4, 9.6, 12.8, 16.0, 19.2].map((y, idx) => (
          <mesh key={idx} position={[0, y, -10.55]} castShadow receiveShadow>
            <boxGeometry args={[20.8, 0.28, 0.72]} />
            <meshStandardMaterial color="#6c6961" roughness={0.94} />
          </mesh>
        ))}
        {[3.2, 6.4, 9.6, 12.8, 16.0, 19.2].map((y, idx) => (
          <group key={idx}>
            <mesh position={[-9.85, y, 1.0]} castShadow receiveShadow>
              <boxGeometry args={[0.72, 0.28, 22.8]} />
              <meshStandardMaterial color="#68655e" roughness={0.94} />
            </mesh>
            <mesh position={[9.85, y, 1.0]} castShadow receiveShadow>
              <boxGeometry args={[0.72, 0.28, 22.8]} />
              <meshStandardMaterial color="#68655e" roughness={0.94} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Fallen concrete rubble blocks */}
      {[
        [-5.2, 0.35, -3.5],
        [4.8, 0.28, -5.2],
        [1.5, 0.25, 2.8],
        [-3.2, 0.22, 5.2],
      ].map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]} rotation={[0.2 * i, 0.7 * i, 0.1]} castShadow receiveShadow>
          <dodecahedronGeometry args={[0.55 + (i % 2) * 0.22, 0]} />
          <meshStandardMaterial color="#6b6962" roughness={0.96} />
        </mesh>
      ))}

      {/* Dense wild coastal weeds & shrubs reclaiming courtyard floor */}
      {weeds.map((w, i) => (
        <HashimaCoastalVegetation
          key={i}
          position={[w.x, 0.0, w.z]}
          scale={w.s}
          seed={i + 41}
          color={w.c}
        />
      ))}
    </HashimaSceneFrame>
  );
};
