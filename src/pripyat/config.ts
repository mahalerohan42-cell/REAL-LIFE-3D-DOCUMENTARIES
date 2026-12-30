/**
 * Central configuration & timeline for:
 * PRIPYAT — THE CITY THAT TIME FORGOT
 * Exact spec: 130s (3900 frames), 1920x1080, 16:9, 30 FPS, H.264 MP4.
 *
 * Note: Scene timings below are calibrated to the exact verbatim narration script
 * and may be fine-tuned directly against Whisper word timestamps in pripyat-captions.json.
 */

export const PRIPYAT_VIDEO = {
  width: 1920,
  height: 1080,
  fps: 30,
  totalDurationSec: 130,
  totalFrames: 130 * 30, // 3900 frames
} as const;

export interface PripyatSceneSpec {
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

const RAW_SCENES = [
  {
    id: 'pripyat-01',
    compositionId: 'Pripyat-Scene-01-Intro',
    number: 1,
    title: 'Pripyat, Ukraine',
    subtitle: 'Exclusion Zone • Abandoned City',
    durationSec: 13.0, // 0.0-13.0s (390f) — lead-in 0-2s + "Imagine waking up... Ukraine." (ends 12.56s)
    previewSec: 5.5,
  },
  {
    id: 'pripyat-02',
    compositionId: 'Pripyat-Scene-02-ModernCity',
    number: 2,
    title: 'A Modern Soviet City',
    subtitle: 'Built in 1970 • Nearly 49,000 Residents',
    durationSec: 19.5, // 13.0-32.5s (585f) — "Built in 1970... home." (13.34-32.12s)
    previewSec: 8.5,
  },
  {
    id: 'pripyat-03',
    compositionId: 'Pripyat-Scene-03-PowerPlant',
    number: 3,
    title: 'Chernobyl Nuclear Power Plant',
    subtitle: 'April 26, 1986 • Northern Ukraine',
    durationSec: 7.5, // 32.5-40.0s (225f) — "But on April 26, 1986... plant." (32.72-39.64s)
    previewSec: 4.0,
  },
  {
    id: 'pripyat-04',
    compositionId: 'Pripyat-Scene-04-Accident',
    number: 4,
    title: 'Reactor Number Four',
    subtitle: 'April 26, 1986 • Accident',
    durationSec: 6.5, // 40.0-46.5s (195f) — "Reactor number four... environment." (40.28-46.04s)
    previewSec: 3.5,
  },
  {
    id: 'pripyat-05',
    compositionId: 'Pripyat-Scene-05-Uncertainty',
    number: 5,
    title: 'Growing Uncertainty',
    subtitle: 'Pripyat • April 26, 1986',
    durationSec: 8.0, // 46.5-54.5s (240f) — "At first, daily life... evacuation." (46.68-54.14s)
    previewSec: 4.0,
  },
  {
    id: 'pripyat-06',
    compositionId: 'Pripyat-Scene-06-Evacuation',
    number: 6,
    title: 'The Evacuation',
    subtitle: 'April 27, 1986 • Temporary Departure',
    durationSec: 18.5, // 54.5-73.0s (555f) — "On April 27... return never happened." (54.94-72.46s)
    previewSec: 8.5,
  },
  {
    id: 'pripyat-07',
    compositionId: 'Pripyat-Scene-07-Reclaimed',
    number: 7,
    title: 'Nature Reclaims the City',
    subtitle: 'Decades After Abandonment',
    durationSec: 18.0, // 73.0-91.0s (540f) — "Pripyat remained abandoned... deteriorated." (73.30-90.64s)
    previewSec: 7.5,
  },
  {
    id: 'pripyat-08',
    compositionId: 'Pripyat-Scene-08-Legacy',
    number: 8,
    title: 'The City That Time Forgot',
    subtitle: 'Historical Legacy • Pripyat, Ukraine',
    durationSec: 39.0, // 91.0-130.0s (1170f) — "Today, Pripyat... generations." (91.52-110.02s) + 20s closing hold
    previewSec: 10.0,
  },
] as const;

let cursorSec = 0;
export const PRIPYAT_SCENES: PripyatSceneSpec[] = RAW_SCENES.map((s) => {
  const startSec = cursorSec;
  cursorSec += s.durationSec;
  return {
    ...s,
    startSec,
    startFrame: Math.round(startSec * PRIPYAT_VIDEO.fps),
    durationFrames: Math.round(s.durationSec * PRIPYAT_VIDEO.fps),
    previewFrame: Math.round(s.previewSec * PRIPYAT_VIDEO.fps),
  };
});

export interface PripyatCharacterSpec {
  id: 'residentA' | 'residentB' | 'residentC' | 'worker';
  heightScale: number;
  buildScale: number;
  skinColor: string;
  hairColor: string;
  hairStyle: 'bun' | 'short' | 'scarf';
  coatColor: string;
  pantsColor: string;
  bootsColor: string;
  scarfColor?: string;
  hasSuitcase?: boolean;
  suitcaseColor?: string;
  hasCap?: boolean;
  capColor?: string;
}

/**
 * Persistent 1980s Soviet resident & worker character registry.
 * Ensures identical faces, proportions, coats, and accessories across Scenes 2, 5, and 6.
 */
export const PRIPYAT_CHARACTERS: Record<PripyatCharacterSpec['id'], PripyatCharacterSpec> = {
  residentA: {
    id: 'residentA',
    heightScale: 0.99,
    buildScale: 0.95,
    skinColor: '#d9b7a0',
    hairColor: '#3a2b22',
    hairStyle: 'scarf',
    coatColor: '#5c5346', // Muted wool olive-brown coat
    pantsColor: '#2c3035',
    bootsColor: '#2b211a',
    scarfColor: '#7c624e',
    hasSuitcase: true,
    suitcaseColor: '#4e3628',
  },
  residentB: {
    id: 'residentB',
    heightScale: 1.05,
    buildScale: 1.03,
    skinColor: '#d3ae95',
    hairColor: '#2b221d',
    hairStyle: 'short',
    coatColor: '#3c454e', // Muted Soviet charcoal-slate wool overcoat
    pantsColor: '#25282c',
    bootsColor: '#1f1b18',
    hasCap: true,
    capColor: '#383d42',
    hasSuitcase: true,
    suitcaseColor: '#362e26',
  },
  residentC: {
    id: 'residentC',
    heightScale: 0.97,
    buildScale: 0.94,
    skinColor: '#dfc0aa',
    hairColor: '#4a382b',
    hairStyle: 'bun',
    coatColor: '#6d4c45', // Muted dusty burgundy wool jacket
    pantsColor: '#2e3239',
    bootsColor: '#291f1a',
    hasSuitcase: false,
  },
  worker: {
    id: 'worker',
    heightScale: 1.04,
    buildScale: 1.02,
    skinColor: '#d6b29a',
    hairColor: '#2d241f',
    hairStyle: 'short',
    coatColor: '#c4c7c4', // Classic off-white/grey Soviet plant work jacket
    pantsColor: '#3e4245',
    bootsColor: '#222120',
    hasCap: true,
    capColor: '#d4d6d2',
  },
};
