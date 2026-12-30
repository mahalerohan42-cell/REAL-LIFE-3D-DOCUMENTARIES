import React, {useLayoutEffect} from 'react';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import type {CameraKeyframe} from '../../types';
import {sampleCameraKeyframes} from '../../utils/camera';

interface CinematicCameraProps {
  keyframes: CameraKeyframe[];
  handheldIntensity?: number;
}

/**
 * Frame-synced Three.js camera driven directly by Remotion's useCurrentFrame().
 * Guarantees smooth, repeatable cinematic camera moves on every cloud render.
 */
export const CinematicCamera: React.FC<CinematicCameraProps> = ({
  keyframes,
  handheldIntensity = 0.035,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const {camera} = useThree();
  const timeSec = frame / fps;

  useLayoutEffect(() => {
    const state = sampleCameraKeyframes(keyframes, timeSec, handheldIntensity);
    camera.position.set(state.position[0], state.position[1], state.position[2]);
    camera.lookAt(state.lookAt[0], state.lookAt[1], state.lookAt[2]);

    if (camera instanceof THREE.PerspectiveCamera) {
      if (Math.abs(camera.fov - state.fov) > 0.01) {
        camera.fov = state.fov;
        camera.updateProjectionMatrix();
      }
    }
  }, [camera, keyframes, timeSec, handheldIntensity]);

  return null;
};
