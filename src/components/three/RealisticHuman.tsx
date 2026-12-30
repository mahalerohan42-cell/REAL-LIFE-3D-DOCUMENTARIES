import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {getCharacter} from '../../config/characters';
import type {CharacterId, CharacterPose, Vec3} from '../../types';
import {computeCharacterPose} from '../../utils/animation';
import {
  createContactAoTexture,
  createPbrFabric,
  createPbrSkin,
} from '../../utils/textures';

interface RealisticHumanProps {
  id: CharacterId;
  position: Vec3;
  rotationY?: number;
  pose?: CharacterPose;
  seedOffset?: number;
}

/**
 * Builds an anatomically tapered sculpted human head (jaw, cheekbones, brow,
 * chin, eye-socket hollows, and subtle cranium silhouette) — zero bobblehead/box look.
 */
function buildSculptedHeadGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.104, 36, 28);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    // Slight natural vertical elongation & narrower cranium width
    y *= 1.18;
    x *= 0.88;
    z *= 1.02;

    // Taper lower jaw & project chin softly forward
    if (y < 0) {
      const jawT = Math.min(1, Math.abs(y) / 0.12);
      x *= 1 - jawT * 0.34;
      if (z > 0) {
        z += Math.pow(jawT, 1.8) * 0.012;
      } else {
        z *= 1 - jawT * 0.25;
      }
      y -= Math.pow(jawT, 2.2) * 0.008;
    }

    // Gentle cranium fullness at back upper head
    if (y > 0.02 && z < 0) {
      z -= (y / 0.12) * 0.014;
    }

    // Subtle cheekbones
    if (y > -0.028 && y < 0.018 && z > 0.04) {
      const cheek = Math.exp(-Math.pow((y + 0.004) / 0.02, 2)) * Math.exp(-Math.pow((Math.abs(x) - 0.052) / 0.022, 2));
      z += cheek * 0.008;
    }

    // Subtle brow ridge & eye-socket recess
    if (z > 0.055) {
      const brow = Math.exp(-Math.pow((y - 0.032) / 0.016, 2)) * Math.exp(-Math.pow(x / 0.055, 2));
      z += brow * 0.007;

      const leftEye = Math.exp(-Math.pow((x + 0.032) / 0.017, 2) - Math.pow((y - 0.012) / 0.013, 2));
      const rightEye = Math.exp(-Math.pow((x - 0.032) / 0.017, 2) - Math.pow((y - 0.012) / 0.013, 2));
      z -= (leftEye + rightEye) * 0.009;
    }

    // Subtle sculpted nose bridge & tip
    if (z > 0.06 && y > -0.025 && y < 0.032) {
      const noseWidth = Math.exp(-Math.pow(x / 0.014, 2));
      const noseProfile = Math.exp(-Math.pow((y + 0.004) / 0.022, 2));
      z += noseWidth * noseProfile * 0.025;
      if (y < -0.008 && y > -0.022) {
        z += noseWidth * 0.007;
      }
    }

    pos.setXYZ(i, x, y, z);
  }

  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a fitted, organically contoured torso shell for a technical outdoor jacket.
 */
function buildJacketTorsoGeometry(build: number): THREE.BufferGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.01, -0.04),
    new THREE.Vector2(0.145 * build, -0.03),
    new THREE.Vector2(0.155 * build, 0.06),
    new THREE.Vector2(0.142 * build, 0.16), // Natural waist taper
    new THREE.Vector2(0.168 * build, 0.3),  // Ribcage / chest
    new THREE.Vector2(0.188 * build, 0.42), // Shoulders
    new THREE.Vector2(0.152 * build, 0.49), // Natural sloping shoulder line
    new THREE.Vector2(0.072 * build, 0.51), // Collar neckline
    new THREE.Vector2(0.01, 0.51),
  ];
  const geo = new THREE.LatheGeometry(pts, 28);
  // Slightly flatten front-to-back for authentic human torso cross-section
  geo.scale(1.06, 1.0, 0.68);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Realistic, anatomically proportioned 3D human documentary character.
 * Strictly reads identity traits from CHARACTER_REGISTRY so the same character
 * looks consistent across every scene.
 */
export const RealisticHuman: React.FC<RealisticHumanProps> = ({
  id,
  position,
  rotationY = 0,
  pose = 'inspect',
  seedOffset = 0,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const profile = useMemo(() => getCharacter(id), [id]);

  const timeSec = frame / fps;
  const j = computeCharacterPose(pose, timeSec, seedOffset);

  const skinPbr = useMemo(() => createPbrSkin(profile.skinColor, 313), [profile.skinColor]);
  const jacketPbr = useMemo(() => createPbrFabric(profile.jacketColor, 212), [profile.jacketColor]);
  const pantsPbr = useMemo(() => createPbrFabric(profile.pantsColor, 219), [profile.pantsColor]);
  const packPbr = useMemo(
    () => createPbrFabric(profile.backpackColor ?? '#3a423e', 240),
    [profile.backpackColor],
  );
  const aoTex = useMemo(() => createContactAoTexture(), []);

  const headGeo = useMemo(() => buildSculptedHeadGeometry(), []);
  const torsoGeo = useMemo(() => buildJacketTorsoGeometry(profile.buildScale), [profile.buildScale]);

  const s = profile.heightScale;
  const b = profile.buildScale;

  // Slightly muted natural outdoor color tone for photorealistic daylight
  const breathScale = 1 + Math.sin(timeSec * 1.9 + seedOffset) * 0.012;

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={[s, s, s]}>
      {/* Soft contact ambient occlusion beneath boots */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0.03]}>
        <planeGeometry args={[0.78, 0.65]} />
        <meshBasicMaterial map={aoTex} transparent depthWrite={false} opacity={0.72} />
      </mesh>

      {/* Pelvis root at realistic adult hip height (~0.92 m) */}
      <group position={[0, 0.91 + j.bobY * 0.6, 0]}>
        {/* Sculpted hips */}
        <mesh castShadow receiveShadow scale={[1.05, 0.72, 0.74]}>
          <sphereGeometry args={[0.155 * b, 24, 16]} />
          <meshStandardMaterial
            map={pantsPbr.map}
            normalMap={pantsPbr.normalMap}
            normalScale={new THREE.Vector2(0.35, 0.35)}
            roughnessMap={pantsPbr.roughnessMap}
            roughness={0.92}
          />
        </mesh>

        {/* Left & Right Legs (anatomical taper + leather hiking boots) */}
        {([-1, 1] as const).map((side) => {
          const legRotX = side === -1 ? j.leftLegX * 0.55 : j.rightLegX * 0.55;
          const kneeRotX = side === -1 ? j.leftKneeX * 0.55 : j.rightKneeX * 0.55;
          return (
            <group
              key={side}
              position={[side * 0.088 * b, -0.04, 0]}
              rotation={[legRotX, side * -0.03, side * 0.012]}
            >
              {/* Thigh */}
              <mesh castShadow receiveShadow position={[0, -0.22, 0]}>
                <cylinderGeometry args={[0.078 * b, 0.058 * b, 0.44, 18]} />
                <meshStandardMaterial
                  map={pantsPbr.map}
                  normalMap={pantsPbr.normalMap}
                  normalScale={new THREE.Vector2(0.35, 0.35)}
                  roughnessMap={pantsPbr.roughnessMap}
                  roughness={0.92}
                />
              </mesh>
              {/* Knee & shin */}
              <group position={[0, -0.43, 0]} rotation={[kneeRotX, 0, 0]}>
                <mesh castShadow position={[0, 0, 0.006]}>
                  <sphereGeometry args={[0.058 * b, 16, 12]} />
                  <meshStandardMaterial
                    map={pantsPbr.map}
                    roughness={0.92}
                  />
                </mesh>
                <mesh castShadow receiveShadow position={[0, -0.19, 0]}>
                  <cylinderGeometry args={[0.056 * b, 0.044 * b, 0.38, 18]} />
                  <meshStandardMaterial
                    map={pantsPbr.map}
                    normalMap={pantsPbr.normalMap}
                    normalScale={new THREE.Vector2(0.35, 0.35)}
                    roughnessMap={pantsPbr.roughnessMap}
                    roughness={0.92}
                  />
                </mesh>
                {/* Detailed leather lace-up hiking boot */}
                <group position={[0, -0.41, 0.025]}>
                  {/* Ankle collar */}
                  <mesh castShadow receiveShadow position={[0, 0.045, -0.018]}>
                    <cylinderGeometry args={[0.046 * b, 0.05 * b, 0.085, 14]} />
                    <meshStandardMaterial color={profile.bootsColor} roughness={0.68} />
                  </mesh>
                  {/* Boot body */}
                  <mesh castShadow receiveShadow position={[0, -0.002, 0.022]} scale={[0.92, 0.65, 1.38]}>
                    <sphereGeometry args={[0.058 * b, 16, 12]} />
                    <meshStandardMaterial color={profile.bootsColor} roughness={0.64} />
                  </mesh>
                  {/* Dark lugged rubber sole */}
                  <mesh castShadow receiveShadow position={[0, -0.032, 0.025]}>
                    <boxGeometry args={[0.098 * b, 0.026, 0.215]} />
                    <meshStandardMaterial color="#1b1c1d" roughness={0.92} />
                  </mesh>
                </group>
              </group>
            </group>
          );
        })}

        {/* Upper Body (realistic torso taper + gentle breathing) */}
        <group
          rotation={[j.torsoLeanX * 0.68, j.torsoTwistY * 0.6, 0]}
          scale={[breathScale, 1, breathScale]}
        >
          {/* Contoured waterproof technical jacket */}
          <mesh geometry={torsoGeo} castShadow receiveShadow position={[0, 0.01, 0]}>
            <meshStandardMaterial
              map={jacketPbr.map}
              normalMap={jacketPbr.normalMap}
              normalScale={new THREE.Vector2(0.45, 0.45)}
              roughnessMap={jacketPbr.roughnessMap}
              roughness={0.78}
              metalness={0.04}
            />
          </mesh>

          {/* Subtle dark waterproof center zipper */}
          <mesh position={[0, 0.26, 0.118]} rotation={[0.03, 0, 0]}>
            <boxGeometry args={[0.014, 0.44, 0.012]} />
            <meshStandardMaterial color="#272a2e" roughness={0.55} metalness={0.25} />
          </mesh>
          {/* Small storm flap / chin guard collar */}
          <mesh castShadow receiveShadow position={[0, 0.515, -0.005]}>
            <cylinderGeometry args={[0.068, 0.088, 0.085, 20]} />
            <meshStandardMaterial
              map={jacketPbr.map}
              roughness={0.78}
            />
          </mesh>
          {/* Inner dark base-layer neckline */}
          <mesh position={[0, 0.54, 0]}>
            <cylinderGeometry args={[0.06, 0.065, 0.04, 16]} />
            <meshStandardMaterial color="#2a2d32" roughness={0.85} />
          </mesh>
          {/* Zippered chest pocket */}
          <mesh position={[-0.072 * b, 0.34, 0.112]} rotation={[0, -0.25, 0]}>
            <boxGeometry args={[0.065, 0.01, 0.008]} />
            <meshStandardMaterial color="#2a2c30" roughness={0.5} metalness={0.3} />
          </mesh>
          {/* Small realistic field ID badge */}
          {profile.hasBadge && (
            <group position={[0.082 * b, 0.31, 0.114]} rotation={[0.05, 0.28, 0]}>
              <mesh>
                <boxGeometry args={[0.048, 0.062, 0.006]} />
                <meshStandardMaterial color="#e5e7eb" roughness={0.45} />
              </mesh>
              <mesh position={[0, 0.018, 0.004]}>
                <boxGeometry args={[0.036, 0.012, 0.002]} />
                <meshStandardMaterial color="#2c4f73" roughness={0.5} />
              </mesh>
            </group>
          )}

          {/* Contoured Technical Hiking Backpack */}
          {profile.hasBackpack && (
            <group position={[0, 0.28, -0.155]}>
              <mesh castShadow receiveShadow scale={[0.96, 1.05, 0.62]}>
                <capsuleGeometry args={[0.132 * b, 0.21, 10, 18]} />
                <meshStandardMaterial
                  map={packPbr.map}
                  normalMap={packPbr.normalMap}
                  normalScale={new THREE.Vector2(0.5, 0.5)}
                  roughnessMap={packPbr.roughnessMap}
                  roughness={0.9}
                />
              </mesh>
              {/* Top lid pocket */}
              <mesh castShadow receiveShadow position={[0, 0.19, -0.01]} scale={[1.0, 0.52, 0.72]}>
                <sphereGeometry args={[0.125 * b, 16, 12]} />
                <meshStandardMaterial map={packPbr.map} roughness={0.9} />
              </mesh>
              {/* Side compression webbing straps */}
              <mesh position={[0, 0.04, -0.095]}>
                <boxGeometry args={[0.25 * b, 0.022, 0.014]} />
                <meshStandardMaterial color="#222528" roughness={0.9} />
              </mesh>
              {/* Shoulder harness straps curving cleanly over shoulders */}
              {([-1, 1] as const).map((side) => (
                <group key={side}>
                  <mesh castShadow position={[side * 0.112 * b, 0.215, 0.14]} rotation={[0.45, 0, side * -0.06]}>
                    <boxGeometry args={[0.032, 0.015, 0.2]} />
                    <meshStandardMaterial color="#1f2226" roughness={0.88} />
                  </mesh>
                  <mesh castShadow position={[side * 0.118 * b, 0.04, 0.246]} rotation={[-0.06, side * 0.2, 0]}>
                    <boxGeometry args={[0.032, 0.3, 0.012]} />
                    <meshStandardMaterial color="#1f2226" roughness={0.88} />
                  </mesh>
                </group>
              ))}
              {/* Subtle sternum strap buckle */}
              <mesh position={[0, 0.09, 0.285]}>
                <boxGeometry args={[0.16 * b, 0.014, 0.01]} />
                <meshStandardMaterial color="#222528" roughness={0.7} />
              </mesh>
            </group>
          )}

          {/* Left & Right Arms (realistic taper + subtle wrists/hands) */}
          {([-1, 1] as const).map((side) => {
            const armX = side === -1 ? j.leftArmX * 0.72 : j.rightArmX * 0.72;
            const armZ = side === -1 ? j.leftArmZ * 0.7 : j.rightArmZ * 0.7;
            const foreX = side === -1 ? j.leftForearmX * 0.72 : j.rightForearmX * 0.72;
            return (
              <group
                key={side}
                position={[side * 0.195 * b, 0.435, 0]}
                rotation={[armX, 0, armZ]}
              >
                {/* Rounded shoulder sleeve */}
                <mesh castShadow>
                  <sphereGeometry args={[0.056 * b, 16, 12]} />
                  <meshStandardMaterial map={jacketPbr.map} roughness={0.78} />
                </mesh>
                {/* Upper sleeve */}
                <mesh castShadow receiveShadow position={[0, -0.14, 0]}>
                  <cylinderGeometry args={[0.052 * b, 0.044 * b, 0.27, 16]} />
                  <meshStandardMaterial
                    map={jacketPbr.map}
                    normalMap={jacketPbr.normalMap}
                    normalScale={new THREE.Vector2(0.4, 0.4)}
                    roughnessMap={jacketPbr.roughnessMap}
                    roughness={0.78}
                  />
                </mesh>
                {/* Elbow + forearm */}
                <group position={[0, -0.27, 0]} rotation={[foreX, 0, 0]}>
                  <mesh castShadow>
                    <sphereGeometry args={[0.044 * b, 14, 12]} />
                    <meshStandardMaterial map={jacketPbr.map} roughness={0.78} />
                  </mesh>
                  <mesh castShadow receiveShadow position={[0, -0.125, 0]}>
                    <cylinderGeometry args={[0.042 * b, 0.032 * b, 0.25, 16]} />
                    <meshStandardMaterial
                      map={jacketPbr.map}
                      normalMap={jacketPbr.normalMap}
                      normalScale={new THREE.Vector2(0.4, 0.4)}
                      roughness={0.78}
                    />
                  </mesh>
                  {/* Jacket cuff */}
                  <mesh position={[0, -0.245, 0]}>
                    <cylinderGeometry args={[0.034 * b, 0.033 * b, 0.025, 14]} />
                    <meshStandardMaterial color="#272a2e" roughness={0.85} />
                  </mesh>
                  {/* Natural sculpted hand with thumb silhouette */}
                  <group position={[0, -0.285, 0.008]} rotation={[0.15, side * -0.2, 0]}>
                    <mesh castShadow scale={[0.72, 1.0, 0.45]}>
                      <sphereGeometry args={[0.04, 12, 10]} />
                      <meshStandardMaterial
                        map={skinPbr.map}
                        normalMap={skinPbr.normalMap}
                        roughnessMap={skinPbr.roughnessMap}
                        roughness={0.62}
                      />
                    </mesh>
                    {/* Fingers cluster */}
                    <mesh castShadow position={[0, -0.04, 0.006]} scale={[0.68, 0.9, 0.36]}>
                      <sphereGeometry args={[0.032, 10, 8]} />
                      <meshStandardMaterial map={skinPbr.map} roughness={0.62} />
                    </mesh>
                    {/* Thumb */}
                    <mesh castShadow position={[-side * 0.024, -0.015, 0.014]} rotation={[0, 0, side * 0.48]}>
                      <capsuleGeometry args={[0.009, 0.024, 6, 8]} />
                      <meshStandardMaterial map={skinPbr.map} roughness={0.62} />
                    </mesh>
                  </group>
                </group>
              </group>
            );
          })}

          {/* Neck + Anatomically Sculpted Head */}
          <group position={[0, 0.54, 0]} rotation={[j.headPitchX * 0.8, j.headYawY * 0.65, 0]}>
            {/* Neck */}
            <mesh castShadow position={[0, 0.035, 0]}>
              <cylinderGeometry args={[0.044, 0.052, 0.1, 16]} />
              <meshStandardMaterial
                map={skinPbr.map}
                normalMap={skinPbr.normalMap}
                roughnessMap={skinPbr.roughnessMap}
                roughness={0.62}
              />
            </mesh>

            {/* Head */}
            <group position={[0, 0.155, 0.01]}>
              <mesh geometry={headGeo} castShadow receiveShadow>
                <meshStandardMaterial
                  map={skinPbr.map}
                  normalMap={skinPbr.normalMap}
                  normalScale={new THREE.Vector2(0.18, 0.18)}
                  roughnessMap={skinPbr.roughnessMap}
                  roughness={0.58}
                  metalness={0.0}
                />
              </mesh>

              {/* Sculpted ears */}
              {([-1, 1] as const).map((side) => (
                <mesh
                  key={side}
                  castShadow
                  position={[side * 0.09, 0.005, -0.008]}
                  scale={[0.38, 1.0, 0.68]}
                >
                  <sphereGeometry args={[0.024, 12, 10]} />
                  <meshStandardMaterial map={skinPbr.map} roughness={0.64} />
                </mesh>
              ))}

              {/* Realistic eyes (sclera + iris + glossy corneal reflection + blink eyelid) */}
              {([-1, 1] as const).map((side) => (
                <group key={side} position={[side * 0.031, 0.014, 0.092]}>
                  {/* Sclera */}
                  <mesh scale={[1.0, j.eyeBlinkScaleY * 0.72, 0.45]}>
                    <sphereGeometry args={[0.0125, 14, 12]} />
                    <meshPhysicalMaterial
                      color="#f0eee9"
                      roughness={0.12}
                      clearcoat={1.0}
                      clearcoatRoughness={0.06}
                    />
                  </mesh>
                  {/* Iris & pupil */}
                  <mesh position={[0, 0, 0.0046]} scale={[1.0, j.eyeBlinkScaleY, 0.35]}>
                    <sphereGeometry args={[0.0068, 12, 10]} />
                    <meshPhysicalMaterial
                      color={profile.eyeColor}
                      roughness={0.08}
                      clearcoat={1.0}
                    />
                  </mesh>
                  {/* Soft upper eyelid crease */}
                  <mesh position={[0, 0.011, 0.003]} scale={[1.35, 0.35, 0.4]}>
                    <sphereGeometry args={[0.01, 10, 6]} />
                    <meshStandardMaterial color="#8f5f47" roughness={0.75} />
                  </mesh>
                </group>
              ))}

              {/* Natural arched eyebrows */}
              {([-1, 1] as const).map((side) => (
                <mesh
                  key={side}
                  position={[side * 0.032, 0.036, 0.093]}
                  rotation={[0, side * -0.18, side * -0.1]}
                >
                  <boxGeometry args={[0.032, 0.0065, 0.008]} />
                  <meshStandardMaterial color={profile.hairColor} roughness={0.85} />
                </mesh>
              ))}

              {/* Sculpted natural lips */}
              <mesh position={[0, -0.048, 0.092]} scale={[1.45, 0.48, 0.55]}>
                <sphereGeometry args={[0.014, 12, 8]} />
                <meshStandardMaterial color="#9c5c50" roughness={0.45} />
              </mesh>

              {/* Thin wire-rimmed glasses with transparent sky-reflecting lenses */}
              {profile.hasGlasses && (
                <group position={[0, 0.014, 0.108]}>
                  {([-1, 1] as const).map((side) => (
                    <group key={side} position={[side * 0.032, 0, 0]}>
                      <mesh>
                        <torusGeometry args={[0.022, 0.0022, 8, 24]} />
                        <meshStandardMaterial color="#2a2d32" metalness={0.85} roughness={0.25} />
                      </mesh>
                      {/* Transparent reflective lens */}
                      <mesh>
                        <circleGeometry args={[0.021, 20]} />
                        <meshPhysicalMaterial
                          color="#d9e7f2"
                          transparent
                          opacity={0.18}
                          roughness={0.04}
                          metalness={0.1}
                          reflectivity={0.9}
                        />
                      </mesh>
                      {/* Temple arm extending cleanly over ear */}
                      <mesh
                        position={[side * 0.024, 0.002, -0.056]}
                        rotation={[0.05, side * -0.26, 0]}
                      >
                        <boxGeometry args={[0.0025, 0.003, 0.11]} />
                        <meshStandardMaterial color="#2a2d32" metalness={0.85} roughness={0.25} />
                      </mesh>
                    </group>
                  ))}
                  {/* Nose bridge */}
                  <mesh position={[0, 0.003, 0.002]}>
                    <boxGeometry args={[0.024, 0.0028, 0.0028]} />
                    <meshStandardMaterial color="#2a2d32" metalness={0.85} roughness={0.25} />
                  </mesh>
                </group>
              )}

              {/* Layered natural hair shell + low tied bun + soft side locks */}
              <group>
                <mesh castShadow position={[0, 0.034, -0.012]} scale={[0.93, 1.05, 1.04]}>
                  <sphereGeometry args={[0.106, 28, 20, 0, Math.PI * 2, 0, Math.PI * 0.6]} />
                  <meshStandardMaterial
                    color={profile.hairColor}
                    roughness={0.62}
                    metalness={0.12}
                  />
                </mesh>
                {/* Swept side framing hair contours */}
                {([-1, 1] as const).map((side) => (
                  <mesh
                    key={side}
                    castShadow
                    position={[side * 0.072, 0.03, 0.025]}
                    rotation={[0.3, side * 0.35, side * -0.2]}
                    scale={[0.45, 0.85, 0.9]}
                  >
                    <sphereGeometry args={[0.052, 16, 12]} />
                    <meshStandardMaterial color={profile.hairColor} roughness={0.6} metalness={0.1} />
                  </mesh>
                ))}
                {/* Tied bun with hair elastic */}
                {profile.hairStyle === 'bun' && (
                  <group position={[0, 0.032, -0.118]}>
                    <mesh rotation={[0.4, 0, 0]}>
                      <torusGeometry args={[0.03, 0.006, 8, 16]} />
                      <meshStandardMaterial color="#2e2a29" roughness={0.85} />
                    </mesh>
                    <mesh castShadow position={[0, 0.004, -0.026]} scale={[1.05, 0.92, 0.9]}>
                      <sphereGeometry args={[0.052, 18, 14]} />
                      <meshStandardMaterial color={profile.hairColor} roughness={0.64} metalness={0.12} />
                    </mesh>
                  </group>
                )}
              </group>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
};
