import React, {useMemo} from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {getCharacter} from '../../config/characters';
import type {CharacterId, CharacterPose, Vec3} from '../../types';
import {computeCharacterPose} from '../../utils/animation';

interface ProceduralCharacterProps {
  id: CharacterId;
  position: Vec3;
  rotationY?: number;
  pose?: CharacterPose;
  /** Offset animation cycle so multiple characters never move identically. */
  seedOffset?: number;
}

/**
 * Procedural articulated 3D documentary character.
 * Pulls visual traits strictly from CHARACTER_REGISTRY so the character
 * looks identical in every scene across the entire documentary.
 */
export const ProceduralCharacter: React.FC<ProceduralCharacterProps> = ({
  id,
  position,
  rotationY = 0,
  pose = 'idle',
  seedOffset = 0,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const profile = useMemo(() => getCharacter(id), [id]);

  const timeSec = frame / fps;
  const j = computeCharacterPose(pose, timeSec, seedOffset);
  const s = profile.heightScale;
  const b = profile.buildScale;

  return (
    <group
      position={[position[0], position[1], position[2]]}
      rotation={[0, rotationY, 0]}
      scale={[s, s, s]}
    >
      {/* Root pelvis/hip pivot */}
      <group position={[0, 0.92 + j.bobY, 0]}>
        {/* Hips / Waistband */}
        <mesh castShadow receiveShadow position={[0, 0, 0]}>
          <boxGeometry args={[0.32 * b, 0.14, 0.2]} />
          <meshStandardMaterial color={profile.pantsColor} roughness={0.85} />
        </mesh>

        {/* Left Leg */}
        <group position={[-0.095 * b, -0.06, 0]} rotation={[j.leftLegX, 0, 0]}>
          <mesh castShadow receiveShadow position={[0, -0.2, 0]}>
            <capsuleGeometry args={[0.074 * b, 0.32, 6, 12]} />
            <meshStandardMaterial color={profile.pantsColor} roughness={0.85} />
          </mesh>
          {/* Knee + Lower Leg */}
          <group position={[0, -0.41, 0]} rotation={[j.leftKneeX, 0, 0]}>
            <mesh castShadow position={[0, 0, 0]}>
              <sphereGeometry args={[0.066 * b, 10, 10]} />
              <meshStandardMaterial color={profile.pantsColor} roughness={0.85} />
            </mesh>
            <mesh castShadow receiveShadow position={[0, -0.2, 0]}>
              <capsuleGeometry args={[0.062 * b, 0.3, 6, 12]} />
              <meshStandardMaterial color={profile.pantsColor} roughness={0.85} />
            </mesh>
            {/* Boot */}
            <mesh castShadow receiveShadow position={[0, -0.39, 0.045]}>
              <boxGeometry args={[0.12 * b, 0.1, 0.22]} />
              <meshStandardMaterial color={profile.bootsColor} roughness={0.7} />
            </mesh>
            <mesh castShadow position={[0, -0.42, 0.045]}>
              <boxGeometry args={[0.126 * b, 0.035, 0.23]} />
              <meshStandardMaterial color="#181818" roughness={0.95} />
            </mesh>
          </group>
        </group>

        {/* Right Leg */}
        <group position={[0.095 * b, -0.06, 0]} rotation={[j.rightLegX, 0, 0]}>
          <mesh castShadow receiveShadow position={[0, -0.2, 0]}>
            <capsuleGeometry args={[0.074 * b, 0.32, 6, 12]} />
            <meshStandardMaterial color={profile.pantsColor} roughness={0.85} />
          </mesh>
          <group position={[0, -0.41, 0]} rotation={[j.rightKneeX, 0, 0]}>
            <mesh castShadow position={[0, 0, 0]}>
              <sphereGeometry args={[0.066 * b, 10, 10]} />
              <meshStandardMaterial color={profile.pantsColor} roughness={0.85} />
            </mesh>
            <mesh castShadow receiveShadow position={[0, -0.2, 0]}>
              <capsuleGeometry args={[0.062 * b, 0.3, 6, 12]} />
              <meshStandardMaterial color={profile.pantsColor} roughness={0.85} />
            </mesh>
            <mesh castShadow receiveShadow position={[0, -0.39, 0.045]}>
              <boxGeometry args={[0.12 * b, 0.1, 0.22]} />
              <meshStandardMaterial color={profile.bootsColor} roughness={0.7} />
            </mesh>
            <mesh castShadow position={[0, -0.42, 0.045]}>
              <boxGeometry args={[0.126 * b, 0.035, 0.23]} />
              <meshStandardMaterial color="#181818" roughness={0.95} />
            </mesh>
          </group>
        </group>

        {/* Upper Body Group */}
        <group rotation={[j.torsoLeanX, j.torsoTwistY, 0]}>
          {/* Torso / Expedition Jacket */}
          <mesh castShadow receiveShadow position={[0, 0.28, 0]}>
            <boxGeometry args={[0.38 * b, 0.48, 0.22]} />
            <meshStandardMaterial color={profile.jacketColor} roughness={0.68} />
          </mesh>
          {/* Inner Shirt Front Strip */}
          <mesh castShadow position={[0, 0.3, 0.105]}>
            <boxGeometry args={[0.1 * b, 0.44, 0.025]} />
            <meshStandardMaterial color={profile.shirtColor} roughness={0.8} />
          </mesh>
          {/* Jacket Accent Chest Stripe */}
          <mesh castShadow position={[0, 0.39, 0.114]}>
            <boxGeometry args={[0.39 * b, 0.04, 0.015]} />
            <meshStandardMaterial color={profile.jacketAccentColor} roughness={0.5} />
          </mesh>
          {/* Collar */}
          <mesh castShadow position={[0, 0.53, 0]}>
            <cylinderGeometry args={[0.11, 0.14 * b, 0.08, 12]} />
            <meshStandardMaterial color={profile.jacketAccentColor} roughness={0.65} />
          </mesh>

          {/* Optional ID Badge */}
          {profile.hasBadge && (
            <mesh position={[0.11 * b, 0.34, 0.125]}>
              <boxGeometry args={[0.06, 0.08, 0.01]} />
              <meshStandardMaterial color="#f5f7fa" roughness={0.35} />
            </mesh>
          )}

          {/* Optional Scarf */}
          {profile.hasScarf && (
            <group position={[0, 0.52, 0]}>
              <mesh castShadow rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.11, 0.036, 8, 16]} />
                <meshStandardMaterial color={profile.scarfColor ?? '#d99126'} roughness={0.9} />
              </mesh>
              <mesh castShadow position={[0.06, -0.13, 0.12]} rotation={[0.1, 0, -0.15]}>
                <boxGeometry args={[0.075, 0.22, 0.028]} />
                <meshStandardMaterial color={profile.scarfColor ?? '#d99126'} roughness={0.9} />
              </mesh>
            </group>
          )}

          {/* Optional Field Backpack */}
          {profile.hasBackpack && (
            <group position={[0, 0.28, -0.18]}>
              <mesh castShadow receiveShadow>
                <boxGeometry args={[0.3 * b, 0.42, 0.17]} />
                <meshStandardMaterial
                  color={profile.backpackColor ?? '#36413e'}
                  roughness={0.85}
                />
              </mesh>
              <mesh castShadow position={[0, 0.13, -0.09]}>
                <boxGeometry args={[0.24 * b, 0.14, 0.05]} />
                <meshStandardMaterial color={profile.jacketAccentColor} roughness={0.7} />
              </mesh>
              {/* Shoulder straps */}
              <mesh castShadow position={[-0.1 * b, 0.06, 0.19]}>
                <boxGeometry args={[0.045, 0.42, 0.03]} />
                <meshStandardMaterial color="#232323" roughness={0.9} />
              </mesh>
              <mesh castShadow position={[0.1 * b, 0.06, 0.19]}>
                <boxGeometry args={[0.045, 0.42, 0.03]} />
                <meshStandardMaterial color="#232323" roughness={0.9} />
              </mesh>
            </group>
          )}

          {/* Left Arm */}
          <group
            position={[-0.24 * b, 0.46, 0]}
            rotation={[j.leftArmX, 0, j.leftArmZ]}
          >
            <mesh castShadow position={[0, 0, 0]}>
              <sphereGeometry args={[0.062 * b, 10, 10]} />
              <meshStandardMaterial color={profile.jacketColor} roughness={0.7} />
            </mesh>
            <mesh castShadow receiveShadow position={[0, -0.14, 0]}>
              <capsuleGeometry args={[0.055 * b, 0.22, 6, 10]} />
              <meshStandardMaterial color={profile.jacketColor} roughness={0.7} />
            </mesh>
            <group position={[0, -0.28, 0]} rotation={[j.leftForearmX, 0, 0]}>
              <mesh castShadow position={[0, 0, 0]}>
                <sphereGeometry args={[0.05 * b, 10, 10]} />
                <meshStandardMaterial color={profile.jacketColor} roughness={0.7} />
              </mesh>
              <mesh castShadow receiveShadow position={[0, -0.13, 0]}>
                <capsuleGeometry args={[0.046 * b, 0.19, 6, 10]} />
                <meshStandardMaterial color={profile.jacketColor} roughness={0.7} />
              </mesh>
              {/* Hand */}
              <mesh castShadow position={[0, -0.26, 0]}>
                <sphereGeometry args={[0.046, 10, 10]} />
                <meshStandardMaterial color={profile.skinColor} roughness={0.75} />
              </mesh>
            </group>
          </group>

          {/* Right Arm */}
          <group
            position={[0.24 * b, 0.46, 0]}
            rotation={[j.rightArmX, 0, j.rightArmZ]}
          >
            <mesh castShadow position={[0, 0, 0]}>
              <sphereGeometry args={[0.062 * b, 10, 10]} />
              <meshStandardMaterial color={profile.jacketColor} roughness={0.7} />
            </mesh>
            <mesh castShadow receiveShadow position={[0, -0.14, 0]}>
              <capsuleGeometry args={[0.055 * b, 0.22, 6, 10]} />
              <meshStandardMaterial color={profile.jacketColor} roughness={0.7} />
            </mesh>
            <group position={[0, -0.28, 0]} rotation={[j.rightForearmX, 0, 0]}>
              <mesh castShadow position={[0, 0, 0]}>
                <sphereGeometry args={[0.05 * b, 10, 10]} />
                <meshStandardMaterial color={profile.jacketColor} roughness={0.7} />
              </mesh>
              <mesh castShadow receiveShadow position={[0, -0.13, 0]}>
                <capsuleGeometry args={[0.046 * b, 0.19, 6, 10]} />
                <meshStandardMaterial color={profile.jacketColor} roughness={0.7} />
              </mesh>
              <mesh castShadow position={[0, -0.26, 0]}>
                <sphereGeometry args={[0.046, 10, 10]} />
                <meshStandardMaterial color={profile.skinColor} roughness={0.75} />
              </mesh>
            </group>
          </group>

          {/* Neck + Head */}
          <group
            position={[0, 0.58, 0]}
            rotation={[j.headPitchX, j.headYawY, 0]}
          >
            {/* Neck */}
            <mesh castShadow position={[0, 0.02, 0]}>
              <cylinderGeometry args={[0.055, 0.065, 0.09, 10]} />
              <meshStandardMaterial color={profile.skinColor} roughness={0.75} />
            </mesh>

            {/* Head */}
            <mesh castShadow receiveShadow position={[0, 0.18, 0]}>
              <sphereGeometry args={[0.145, 20, 18]} />
              <meshStandardMaterial color={profile.skinColor} roughness={0.68} />
            </mesh>

            {/* Nose */}
            <mesh position={[0, 0.16, 0.14]}>
              <sphereGeometry args={[0.022, 8, 8]} />
              <meshStandardMaterial color={profile.skinColor} roughness={0.7} />
            </mesh>

            {/* Ears */}
            <mesh position={[-0.142, 0.18, 0]}>
              <sphereGeometry args={[0.028, 8, 8]} />
              <meshStandardMaterial color={profile.skinColor} roughness={0.75} />
            </mesh>
            <mesh position={[0.142, 0.18, 0]}>
              <sphereGeometry args={[0.028, 8, 8]} />
              <meshStandardMaterial color={profile.skinColor} roughness={0.75} />
            </mesh>

            {/* Eyes with deterministic blink */}
            <mesh
              position={[-0.052, 0.2, 0.128]}
              scale={[1, j.eyeBlinkScaleY, 0.5]}
            >
              <sphereGeometry args={[0.017, 10, 10]} />
              <meshStandardMaterial color={profile.eyeColor} roughness={0.2} />
            </mesh>
            <mesh
              position={[0.052, 0.2, 0.128]}
              scale={[1, j.eyeBlinkScaleY, 0.5]}
            >
              <sphereGeometry args={[0.017, 10, 10]} />
              <meshStandardMaterial color={profile.eyeColor} roughness={0.2} />
            </mesh>

            {/* Eyebrows */}
            <mesh position={[-0.052, 0.236, 0.125]} rotation={[0, 0, 0.08]}>
              <boxGeometry args={[0.044, 0.012, 0.012]} />
              <meshStandardMaterial color={profile.hairColor} roughness={0.9} />
            </mesh>
            <mesh position={[0.052, 0.236, 0.125]} rotation={[0, 0, -0.08]}>
              <boxGeometry args={[0.044, 0.012, 0.012]} />
              <meshStandardMaterial color={profile.hairColor} roughness={0.9} />
            </mesh>

            {/* Subtle Mouth */}
            <mesh position={[0, 0.12, 0.13]}>
              <boxGeometry args={[0.05, 0.01, 0.01]} />
              <meshStandardMaterial color="#8c4e42" roughness={0.8} />
            </mesh>

            {/* Optional Glasses */}
            {profile.hasGlasses && (
              <group position={[0, 0.2, 0.138]}>
                <mesh position={[-0.052, 0, 0]}>
                  <torusGeometry args={[0.032, 0.0045, 6, 16]} />
                  <meshStandardMaterial color="#1f2429" metalness={0.6} roughness={0.3} />
                </mesh>
                <mesh position={[0.052, 0, 0]}>
                  <torusGeometry args={[0.032, 0.0045, 6, 16]} />
                  <meshStandardMaterial color="#1f2429" metalness={0.6} roughness={0.3} />
                </mesh>
                <mesh position={[0, 0, 0]}>
                  <boxGeometry args={[0.038, 0.006, 0.006]} />
                  <meshStandardMaterial color="#1f2429" metalness={0.6} roughness={0.3} />
                </mesh>
              </group>
            )}

            {/* Hair Cap + Style */}
            <mesh castShadow position={[0, 0.225, -0.015]}>
              <sphereGeometry args={[0.15, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
              <meshStandardMaterial color={profile.hairColor} roughness={0.88} />
            </mesh>
            {profile.hairStyle === 'bun' && (
              <mesh castShadow position={[0, 0.29, -0.14]}>
                <sphereGeometry args={[0.068, 12, 12]} />
                <meshStandardMaterial color={profile.hairColor} roughness={0.88} />
              </mesh>
            )}
            {profile.hairStyle === 'ponytail' && (
              <mesh castShadow position={[0, 0.17, -0.17]} rotation={[0.45, 0, 0]}>
                <capsuleGeometry args={[0.042, 0.16, 6, 10]} />
                <meshStandardMaterial color={profile.hairColor} roughness={0.88} />
              </mesh>
            )}
            {profile.hairStyle === 'short' && (
              <mesh castShadow position={[0, 0.26, -0.04]} rotation={[-0.2, 0, 0]}>
                <boxGeometry args={[0.24, 0.08, 0.22]} />
                <meshStandardMaterial color={profile.hairColor} roughness={0.88} />
              </mesh>
            )}
          </group>
        </group>
      </group>
    </group>
  );
};
