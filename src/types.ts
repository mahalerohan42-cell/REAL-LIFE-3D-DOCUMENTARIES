/**
 * Shared types for REAL-LIFE-3D-DOCUMENTARIES.
 * Every scene, character, camera move, and caption uses these shapes
 * so everything fits together reliably.
 */

export interface WordCaption {
  /** Word text (usually with a leading space after the first word). */
  text: string;
  /** Start time in milliseconds from the beginning of the audio. */
  startMs: number;
  /** End time in milliseconds from the beginning of the audio. */
  endMs: number;
  /** Representative timestamp in milliseconds (used by Remotion captions). */
  timestampMs: number;
  /** Whisper confidence score between 0 and 1. */
  confidence: number | null;
}

export type CharacterId = 'maya' | 'aarav' | 'elena';

export type CharacterPose =
  | 'idle'
  | 'walk'
  | 'wave'
  | 'point'
  | 'inspect'
  | 'talk';

export type HairStyle = 'bun' | 'short' | 'ponytail';

export interface CharacterProfile {
  id: CharacterId;
  name: string;
  role: string;
  /** Height scale multiplier (1.0 ≈ 1.72 meters in 3D world units). */
  heightScale: number;
  /** Build width scale multiplier. */
  buildScale: number;
  skinColor: string;
  hairColor: string;
  hairStyle: HairStyle;
  eyeColor: string;
  jacketColor: string;
  jacketAccentColor: string;
  shirtColor: string;
  pantsColor: string;
  bootsColor: string;
  hasGlasses?: boolean;
  hasBackpack?: boolean;
  backpackColor?: string;
  hasScarf?: boolean;
  scarfColor?: string;
  hasBadge?: boolean;
}

export type EnvironmentBiome =
  | 'test-stage'
  | 'alpine-valley'
  | 'research-camp'
  | 'coastal-station'
  | 'dawn-panorama';

export type TimeOfDay = 'day' | 'golden-hour' | 'twilight' | 'dawn' | 'studio';

export type Vec3 = [number, number, number];

export interface CameraKeyframe {
  /** Time in seconds relative to the start of the scene. */
  time: number;
  position: Vec3;
  lookAt: Vec3;
  fov?: number;
}

export interface SceneMetadata {
  id: string;
  compositionId: string;
  title: string;
  location: string;
  startSec: number;
  durationSec: number;
  startFrame: number;
  durationFrames: number;
  previewFrame: number;
}
