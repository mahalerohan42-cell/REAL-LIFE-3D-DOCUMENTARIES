import type {CameraKeyframe, Vec3} from '../types';
import {easeInOutCubic, lerp} from './animation';

export interface CameraState {
  position: Vec3;
  lookAt: Vec3;
  fov: number;
}

/**
 * Interpolates smoothly between cinematic camera keyframes
 * and optionally adds subtle documentary handheld breathing motion.
 */
export function sampleCameraKeyframes(
  keyframes: CameraKeyframe[],
  timeSec: number,
  handheldIntensity = 0.04,
): CameraState {
  if (keyframes.length === 0) {
    return {position: [0, 2, 8], lookAt: [0, 1, 0], fov: 45};
  }

  let basePos: Vec3 = keyframes[0].position;
  let baseLook: Vec3 = keyframes[0].lookAt;
  let baseFov = keyframes[0].fov ?? 45;

  if (timeSec <= keyframes[0].time) {
    basePos = keyframes[0].position;
    baseLook = keyframes[0].lookAt;
    baseFov = keyframes[0].fov ?? 45;
  } else if (timeSec >= keyframes[keyframes.length - 1].time) {
    const last = keyframes[keyframes.length - 1];
    basePos = last.position;
    baseLook = last.lookAt;
    baseFov = last.fov ?? 45;
  } else {
    for (let i = 0; i < keyframes.length - 1; i++) {
      const a = keyframes[i];
      const b = keyframes[i + 1];
      if (timeSec >= a.time && timeSec <= b.time) {
        const span = Math.max(0.0001, b.time - a.time);
        const u = easeInOutCubic((timeSec - a.time) / span);
        basePos = [
          lerp(a.position[0], b.position[0], u),
          lerp(a.position[1], b.position[1], u),
          lerp(a.position[2], b.position[2], u),
        ];
        baseLook = [
          lerp(a.lookAt[0], b.lookAt[0], u),
          lerp(a.lookAt[1], b.lookAt[1], u),
          lerp(a.lookAt[2], b.lookAt[2], u),
        ];
        baseFov = lerp(a.fov ?? 45, b.fov ?? 45, u);
        break;
      }
    }
  }

  // Subtle organic camera operator sway
  const swayX =
    (Math.sin(timeSec * 0.72) * 0.6 + Math.sin(timeSec * 1.43) * 0.4) *
    handheldIntensity;
  const swayY =
    (Math.cos(timeSec * 0.58) * 0.7 + Math.sin(timeSec * 1.21) * 0.3) *
    handheldIntensity *
    0.7;

  return {
    position: [basePos[0] + swayX, basePos[1] + swayY, basePos[2]],
    lookAt: baseLook,
    fov: baseFov,
  };
}

/**
 * Helper to generate a smooth cinematic orbit around a target point.
 */
export function orbitCamera(
  target: Vec3,
  radius: number,
  height: number,
  angleRad: number,
  fov = 45,
): CameraState {
  return {
    position: [
      target[0] + Math.sin(angleRad) * radius,
      target[1] + height,
      target[2] + Math.cos(angleRad) * radius,
    ],
    lookAt: target,
    fov,
  };
}
