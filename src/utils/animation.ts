import type {CharacterPose} from '../types';

/**
 * Deterministic pseudo-random generator (Mulberry32).
 * Unlike Math.random(), this ALWAYS gives the same sequence for the same seed,
 * preventing trees, rocks, stars, or clouds from flickering across rendered frames.
 */
export function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function easeInOutCubic(t: number): number {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

export function easeOutCubic(t: number): number {
  const x = clamp(t, 0, 1);
  return 1 - Math.pow(1 - x, 3);
}

export interface CharacterJointAngles {
  bobY: number;
  torsoLeanX: number;
  torsoTwistY: number;
  headYawY: number;
  headPitchX: number;
  leftArmX: number;
  leftArmZ: number;
  leftForearmX: number;
  rightArmX: number;
  rightArmZ: number;
  rightForearmX: number;
  leftLegX: number;
  leftKneeX: number;
  rightLegX: number;
  rightKneeX: number;
  eyeBlinkScaleY: number;
}

/**
 * Computes deterministic joint rotations for a character at time `t` seconds.
 * Driven purely by time (never wall-clock delta) so cloud rendering stays exact.
 */
export function computeCharacterPose(
  pose: CharacterPose,
  timeSec: number,
  seedOffset = 0,
): CharacterJointAngles {
  const t = timeSec + seedOffset;
  const breath = Math.sin(t * 2.1);

  // Subtle deterministic blink every ~3.8 seconds
  const blinkCycle = (t + seedOffset * 1.7) % 3.8;
  const eyeBlinkScaleY =
    blinkCycle > 3.62 && blinkCycle < 3.74
      ? Math.max(0.12, Math.abs(blinkCycle - 3.68) / 0.06)
      : 1;

  switch (pose) {
    case 'walk': {
      const freq = 5.4;
      const stride = Math.sin(t * freq);
      const strideCos = Math.cos(t * freq);
      return {
        bobY: Math.abs(stride) * 0.055,
        torsoLeanX: 0.08,
        torsoTwistY: -stride * 0.11,
        headYawY: Math.sin(t * 0.8) * 0.12,
        headPitchX: -0.04 + Math.abs(strideCos) * 0.025,
        leftArmX: -stride * 0.52,
        leftArmZ: 0.08,
        leftForearmX: -0.25 - Math.max(0, stride) * 0.25,
        rightArmX: stride * 0.52,
        rightArmZ: -0.08,
        rightForearmX: -0.25 - Math.max(0, -stride) * 0.25,
        leftLegX: stride * 0.55,
        leftKneeX: Math.max(0, -strideCos) * 0.65,
        rightLegX: -stride * 0.55,
        rightKneeX: Math.max(0, strideCos) * 0.65,
        eyeBlinkScaleY,
      };
    }

    case 'wave': {
      return {
        bobY: breath * 0.012,
        torsoLeanX: 0.02,
        torsoTwistY: 0.08,
        headYawY: 0.08 + Math.sin(t * 1.3) * 0.08,
        headPitchX: -0.05,
        leftArmX: 0.06,
        leftArmZ: 0.12,
        leftForearmX: -0.18,
        rightArmX: -2.45,
        rightArmZ: -0.42 + Math.sin(t * 6.5) * 0.26,
        rightForearmX: -0.45 + Math.sin(t * 6.5) * 0.25,
        leftLegX: -0.03,
        leftKneeX: 0.04,
        rightLegX: 0.03,
        rightKneeX: 0.04,
        eyeBlinkScaleY,
      };
    }

    case 'point': {
      return {
        bobY: breath * 0.01,
        torsoLeanX: 0.06,
        torsoTwistY: -0.18,
        headYawY: -0.18 + Math.sin(t * 0.9) * 0.06,
        headPitchX: -0.12,
        leftArmX: -0.08,
        leftArmZ: 0.14,
        leftForearmX: -0.25,
        rightArmX: -1.42 + Math.sin(t * 1.5) * 0.04,
        rightArmZ: -0.22,
        rightForearmX: -0.08,
        leftLegX: -0.08,
        leftKneeX: 0.06,
        rightLegX: 0.08,
        rightKneeX: 0.03,
        eyeBlinkScaleY,
      };
    }

    case 'inspect': {
      return {
        bobY: breath * 0.01,
        torsoLeanX: 0.18,
        torsoTwistY: Math.sin(t * 0.7) * 0.12,
        headYawY: Math.sin(t * 1.1) * 0.18,
        headPitchX: 0.24 + Math.sin(t * 1.4) * 0.04,
        leftArmX: -0.82,
        leftArmZ: 0.18,
        leftForearmX: -0.95,
        rightArmX: -0.95 + Math.sin(t * 2.2) * 0.08,
        rightArmZ: -0.18,
        rightForearmX: -0.85 + Math.cos(t * 2.2) * 0.08,
        leftLegX: -0.06,
        leftKneeX: 0.1,
        rightLegX: 0.06,
        rightKneeX: 0.08,
        eyeBlinkScaleY,
      };
    }

    case 'talk': {
      return {
        bobY: breath * 0.014,
        torsoLeanX: 0.03,
        torsoTwistY: Math.sin(t * 1.2) * 0.09,
        headYawY: Math.sin(t * 1.4) * 0.14,
        headPitchX: Math.sin(t * 2.6) * 0.07,
        leftArmX: -0.45 + Math.sin(t * 2.4) * 0.18,
        leftArmZ: 0.22,
        leftForearmX: -0.85 + Math.cos(t * 2.8) * 0.2,
        rightArmX: -0.52 + Math.cos(t * 2.1) * 0.22,
        rightArmZ: -0.24,
        rightForearmX: -0.88 + Math.sin(t * 2.5) * 0.24,
        leftLegX: -0.02,
        leftKneeX: 0.03,
        rightLegX: 0.02,
        rightKneeX: 0.03,
        eyeBlinkScaleY,
      };
    }

    case 'idle':
    default: {
      return {
        bobY: breath * 0.012,
        torsoLeanX: breath * 0.015,
        torsoTwistY: Math.sin(t * 0.5) * 0.04,
        headYawY: Math.sin(t * 0.65) * 0.1,
        headPitchX: Math.sin(t * 0.9) * 0.03,
        leftArmX: 0.04 + breath * 0.02,
        leftArmZ: 0.1 + breath * 0.015,
        leftForearmX: -0.15,
        rightArmX: -0.04 - breath * 0.02,
        rightArmZ: -0.1 - breath * 0.015,
        rightForearmX: -0.15,
        leftLegX: 0,
        leftKneeX: 0.02,
        rightLegX: 0,
        rightKneeX: 0.02,
        eyeBlinkScaleY,
      };
    }
  }
}

/**
 * Computes consistent alpine valley ground height at (x, z).
 * Both the terrain mesh and every tree/rock/character use this function
 * so nothing floats in the air or sinks below the ground.
 */
export function getAlpineTerrainHeight(x: number, z: number): number {
  const trailFlatten = Math.exp(-(x * x) / 16); // Gentle flat trail near x=0
  const hills =
    Math.sin(x * 0.08) * Math.cos(z * 0.07) * 1.1 +
    Math.sin(x * 0.03 + 1.2) * Math.sin(z * 0.04) * 1.2;
  const sideRidges = Math.pow(Math.max(0, Math.abs(x) - 7), 1.25) * 0.14;
  const backWall = z < -24 ? Math.pow(Math.abs(z + 24), 1.1) * 0.05 : 0;
  return hills * (1 - trailFlatten * 0.9) + sideRidges + backWall;
}
