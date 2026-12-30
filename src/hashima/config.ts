/**
 * Central configuration & timeline for:
 * HASHIMA ISLAND: THE FORGOTTEN ISLAND
 * Spec matches STYLE.md: 130s (3900 frames), 1920x1080, 16:9, 30 FPS, H.264 MP4.
 *
 * Scenes, timings, and character specs will be populated once the narration
 * script and historical references are approved.
 */

export const HASHIMA_VIDEO = {
  title: 'Hashima Island: The Forgotten Island',
  width: 1920,
  height: 1080,
  fps: 30,
  totalDurationSec: 130,
  totalFrames: 130 * 30, // 3900 frames
} as const;

export interface HashimaSceneSpec {
  id: string;
  compositionId: string;
  number: number;
  title: string;
  subtitle: string;
  startSec: number;
  durationSec: number;
  startFrame: number;
  durationFrames: number;
  previewSec: number;
  previewFrame: number;
}

/**
 * Planned scene list (empty until script and storyboard are approved).
 * No historical quotes, dialogue, or events are fabricated here.
 */
export const HASHIMA_SCENES: HashimaSceneSpec[] = [];

export interface HashimaCharacterSpec {
  id: string;
  heightScale: number;
  buildScale: number;
  skinColor: string;
  hairColor: string;
  clothingColor: string;
}

export const HASHIMA_CHARACTERS: Record<string, HashimaCharacterSpec> = {};
