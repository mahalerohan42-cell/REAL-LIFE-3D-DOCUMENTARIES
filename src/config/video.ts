import type {SceneMetadata} from '../types';

/**
 * Central video settings — matches the exact production spec:
 * - Duration: 2 minutes 10 seconds (130 seconds = 3900 frames)
 * - Aspect ratio: 16:9
 * - Resolution: 1920x1080
 * - Frame rate: 30 FPS
 * - Format: MP4 (H.264)
 */
export const VIDEO_CONFIG = {
  width: 1920,
  height: 1080,
  fps: 30,
  totalDurationSec: 130,
  totalFrames: 130 * 30, // 3900 frames
} as const;

export const TEST_SCENE_CONFIG = {
  compositionId: 'Test-Scene',
  durationSec: 10,
  durationFrames: 10 * VIDEO_CONFIG.fps, // 300 frames
  previewFrame: 90, // 3 seconds in
} as const;

/**
 * Timeline for the full 2m10s documentary.
 * Notice: 22 + 28 + 28 + 28 + 24 = 130 seconds (3900 frames).
 */
const RAW_SCENES = [
  {
    id: 'scene-01',
    compositionId: 'Scene-01-Intro',
    title: 'Above the Cloud Line',
    location: 'Highland Ridge Observatory • 4,120 m',
    durationSec: 22,
    previewSec: 8,
  },
  {
    id: 'scene-02',
    compositionId: 'Scene-02-Expedition',
    title: 'The Long Ascent',
    location: 'Glacier Valley Trail • 06:40 AM',
    durationSec: 28,
    previewSec: 12,
  },
  {
    id: 'scene-03',
    compositionId: 'Scene-03-Discovery',
    title: 'An Unexpected Signal',
    location: 'Base Camp Alpha • Dusk',
    durationSec: 28,
    previewSec: 14,
  },
  {
    id: 'scene-04',
    compositionId: 'Scene-04-Analysis',
    title: 'Decoding the Pattern',
    location: 'Coastal Telemetry Station • Golden Hour',
    durationSec: 28,
    previewSec: 12,
  },
  {
    id: 'scene-05',
    compositionId: 'Scene-05-Conclusion',
    title: 'A New Horizon',
    location: 'Eastern Summit Overlook • First Light',
    durationSec: 24,
    previewSec: 10,
  },
] as const;

let runningStartSec = 0;

export const DOCUMENTARY_SCENES: SceneMetadata[] = RAW_SCENES.map((scene) => {
  const startSec = runningStartSec;
  runningStartSec += scene.durationSec;

  return {
    id: scene.id,
    compositionId: scene.compositionId,
    title: scene.title,
    location: scene.location,
    startSec,
    durationSec: scene.durationSec,
    startFrame: startSec * VIDEO_CONFIG.fps,
    durationFrames: scene.durationSec * VIDEO_CONFIG.fps,
    previewFrame: scene.previewSec * VIDEO_CONFIG.fps,
  };
});

export const TOTAL_DOCUMENTARY_FRAMES = DOCUMENTARY_SCENES.reduce(
  (sum, s) => sum + s.durationFrames,
  0,
);
