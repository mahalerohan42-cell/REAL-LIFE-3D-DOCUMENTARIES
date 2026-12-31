/**
 * Central configuration & timeline for:
 * HASHIMA ISLAND: THE FORGOTTEN ISLAND
 * Exact spec matching STYLE.md: 130s (3900 frames), 1920x1080, 16:9, 30 FPS, H.264 MP4.
 *
 * Exact 8-scene timestamps:
 *   Scene 1: 0:00-0:14 (14s, 420f)  — The Island in the Sea
 *   Scene 2: 0:14-0:30 (16s, 480f)  — Discovery of Coal
 *   Scene 3: 0:30-0:48 (18s, 540f)  — A City in the Ocean
 *   Scene 4: 0:48-1:05 (17s, 510f)  — The Difficult History
 *   Scene 5: 1:05-1:19 (14s, 420f)  — The Beginning of the End
 *   Scene 6: 1:19-1:34 (15s, 450f)  — The Final Days
 *   Scene 7: 1:34-1:51 (17s, 510f)  — Nature Takes Over
 *   Scene 8: 1:51-2:10 (19s, 570f)  — The Forgotten Island
 */

export const HASHIMA_VIDEO = {
  title: 'Hashima Island: The Forgotten Island',
  width: 1920,
  height: 1080,
  fps: 30,
  totalDurationSec: 130,
  totalFrames: 130 * 30, // 3900 frames
} as const;

export const HASHIMA_NARRATION_OFFSET_SEC = 0.5;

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

const RAW_SCENES = [
  {
    id: 'hashima-01',
    compositionId: 'Hashima-Scene-01-IslandInSea',
    number: 1,
    title: 'Hashima Island (Gunkanjima)',
    subtitle: '15 km Off Nagasaki, Japan • East China Sea',
    durationSec: 17.9, // 0.0-17.9s (537f) — "Hashima Island... nickname Battleship Island." (0.50-17.48s)
    previewSec: 6.5,
  },
  {
    id: 'hashima-02',
    compositionId: 'Hashima-Scene-02-DiscoveryOfCoal',
    number: 2,
    title: 'Discovery of Coal',
    subtitle: '1890 • Mitsubishi Undersea Coal Mine',
    durationSec: 13.0, // 17.9-30.9s (390f) — "In 1890, Mitsubishi... industrial community." (18.28-30.50s)
    previewSec: 5.5,
  },
  {
    id: 'hashima-03',
    compositionId: 'Hashima-Scene-03-CityInOcean',
    number: 3,
    title: 'A City in the Ocean',
    subtitle: 'Over 5,000 Residents • Crowded Island City',
    durationSec: 22.0, // 30.9-52.9s (660f) — "As mining expanded... surrounded by ocean." (31.26-52.36s)
    previewSec: 11.0,
  },
  {
    id: 'hashima-04',
    compositionId: 'Hashima-Scene-04-DifficultHistory',
    number: 4,
    title: 'The Difficult History',
    subtitle: 'World War II • Forced Labour & Harsh Conditions',
    durationSec: 16.2, // 52.9-69.1s (486f) — "But this prosperity... Hashima's history." (53.34-68.74s)
    previewSec: 7.5,
  },
  {
    id: 'hashima-05',
    compositionId: 'Hashima-Scene-05-BeginningOfEnd',
    number: 5,
    title: 'The Beginning of the End',
    subtitle: 'Post-War Shift • From Coal Towards Oil',
    durationSec: 7.7, // 69.1-76.8s (231f) — "After the war... towards oil." (69.46-76.42s)
    previewSec: 3.8,
  },
  {
    id: 'hashima-06',
    compositionId: 'Hashima-Scene-06-FinalDays',
    number: 6,
    title: 'The Final Days',
    subtitle: 'January 15, 1974 • Mine Closure & Departure',
    durationSec: 12.2, // 76.8-89.0s (366f) — "On January 15, 1974... deserted." (77.10-88.46s)
    previewSec: 5.5,
  },
  {
    id: 'hashima-07',
    compositionId: 'Hashima-Scene-07-NatureTakesOver',
    number: 7,
    title: 'Nature Takes Over',
    subtitle: 'Decades of Wind, Rain & Saltwater',
    durationSec: 11.5, // 89.0-100.5s (345f) — "For decades... parts of the island." (89.38-99.88s)
    previewSec: 5.5,
  },
  {
    id: 'hashima-08',
    compositionId: 'Hashima-Scene-08-ForgottenIsland',
    number: 8,
    title: 'The Forgotten Island',
    subtitle: 'UNESCO World Heritage Site • Inscribed 2015',
    durationSec: 29.5, // 100.5-130.0s (885f) — "In 2015... never be forgotten." (100.80-128.78s) + 1.22s hold
    previewSec: 10.0,
  },
] as const;

let cursorSec = 0;
export const HASHIMA_SCENES: HashimaSceneSpec[] = RAW_SCENES.map((s) => {
  const startSec = cursorSec;
  cursorSec += s.durationSec;
  return {
    ...s,
    startSec,
    startFrame: Math.round(startSec * HASHIMA_VIDEO.fps),
    durationFrames: Math.round(s.durationSec * HASHIMA_VIDEO.fps),
    previewFrame: Math.round(s.previewSec * HASHIMA_VIDEO.fps),
  };
});

export interface HashimaCharacterSpec {
  id: 'minerA' | 'minerB' | 'minerC' | 'residentM' | 'residentF' | 'dockWorker';
  heightScale: number;
  buildScale: number;
  skinColor: string;
  hairColor: string;
  hairStyle: 'short' | 'bob' | 'bun';
  jacketColor: string;
  pantsColor: string;
  bootsColor: string;
  helmetColor?: string;
  hasLamp?: boolean;
  hasBag?: boolean;
  bagColor?: string;
}

/**
 * Consistent period-accurate Japanese/East Asian miners, dock workers, and residents.
 * Used across Scenes 2, 3, 4, and 6 for continuity and respectful realism.
 */
export const HASHIMA_CHARACTERS: Record<HashimaCharacterSpec['id'], HashimaCharacterSpec> = {
  minerA: {
    id: 'minerA',
    heightScale: 0.99,
    buildScale: 0.98,
    skinColor: '#cfa68a',
    hairColor: '#1b1817',
    hairStyle: 'short',
    jacketColor: '#c9c6be', // Faded cotton work shirt (matches ref-04)
    pantsColor: '#3a3b38',
    bootsColor: '#1c1917',
    helmetColor: '#d2cfc5',
    hasLamp: true,
  },
  minerB: {
    id: 'minerB',
    heightScale: 0.96,
    buildScale: 0.94,
    skinColor: '#c89f83',
    hairColor: '#1a1715',
    hairStyle: 'short',
    jacketColor: '#484a48', // Charcoal work tunic
    pantsColor: '#2c2d2b',
    bootsColor: '#1a1715',
    helmetColor: '#4a4e4f',
    hasLamp: true,
  },
  minerC: {
    id: 'minerC',
    heightScale: 1.01,
    buildScale: 1.0,
    skinColor: '#d2aa8f',
    hairColor: '#1d1917',
    hairStyle: 'short',
    jacketColor: '#5c5850', // Weathered khaki-grey work jacket
    pantsColor: '#33322f',
    bootsColor: '#1e1a17',
    helmetColor: '#6d695e',
    hasLamp: true,
  },
  residentM: {
    id: 'residentM',
    heightScale: 1.0,
    buildScale: 0.98,
    skinColor: '#d5ae94',
    hairColor: '#1c1816',
    hairStyle: 'short',
    jacketColor: '#3b434b', // 1960s/70s dark navy-slate wool coat
    pantsColor: '#26292e',
    bootsColor: '#1d1a18',
    hasBag: true,
    bagColor: '#4a382c',
  },
  residentF: {
    id: 'residentF',
    heightScale: 0.94,
    buildScale: 0.92,
    skinColor: '#dab59b',
    hairColor: '#1f1916',
    hairStyle: 'bob',
    jacketColor: '#6e584e', // Muted warm brown-taupe coat
    pantsColor: '#32363c',
    bootsColor: '#241e1a',
    hasBag: true,
    bagColor: '#5e4939',
  },
  dockWorker: {
    id: 'dockWorker',
    heightScale: 1.02,
    buildScale: 1.02,
    skinColor: '#cfa588',
    hairColor: '#1c1816',
    hairStyle: 'short',
    jacketColor: '#4c5256', // Utility work jacket
    pantsColor: '#2a2d30',
    bootsColor: '#191715',
    helmetColor: '#78756a',
  },
};
