# REAL-LIFE-3D-DOCUMENTARIES

A beginner-friendly, **100% free & open-source** cloud-based 3D documentary production studio built with **Node.js, React, Remotion, Three.js, and Whisper**.

Designed specifically so you can edit, preview every scene, and render full 1080p MP4 videos **directly from an Android phone** without owning a laptop or desktop computer.

---

## Video Specifications

| Setting | Value |
| :--- | :--- |
| **Duration** | 2 minutes 10 seconds (130s = 3,900 frames) |
| **Aspect Ratio** | 16:9 |
| **Resolution** | 1920 × 1080 (Full HD) |
| **Frame Rate** | 30 FPS |
| **Format & Codec** | MP4 / H.264 (`yuv420p` for smooth Android playback) |
| **Cost** | \$0 (no paid APIs, no paid assets) |

---

## Features Built In

1. **Procedural 3D Characters** (`src/components/three/ProceduralCharacter.tsx`) — Articulated humans with hair styles, glasses, jackets, scarves, backpacks, boots, blinking eyes, and animated poses (`idle`, `walk`, `wave`, `point`, `inspect`, `talk`).
2. **Consistent Character Designs** (`src/config/characters.ts`) — One central `CHARACTER_REGISTRY` keeps **Dr. Maya Rao**, **Aarav Sen**, and **Capt. Elena Park** identical across every single scene.
3. **Detailed 3D Environments** (`src/components/three/DetailedEnvironment.tsx`) — Alpine Valley, Research Outpost Camp, Coastal Telemetry Station, Dawn Summit Panorama, and a clean 3D Test Stage with lighting rigs, shadows, fog, trees, mountains, ocean, clouds, birds, and stars.
4. **Animated Props & Objects** (`src/components/three/AnimatedProps.tsx`) — Rotating radar dish, pulsing signal beacon, hovering survey drone, drifting clouds, flying birds, floating particles, and glowing research tents.
5. **Cinematic Camera Movements** (`src/components/three/CinematicCamera.tsx` & `src/utils/camera.ts`) — Smooth dolly, crane, orbit, and tracking moves with subtle documentary handheld motion.
6. **Free Narration Audio** (`scripts/generate-narration.sh`) — Uses offline open-source `espeak-ng` + `ffmpeg` (and you can easily drop in your own Android phone voice recording!).
7. **Real Whisper Word-Timed Captions** (`scripts/transcribe-whisper.py` & `src/components/overlay/WordTimedCaptions.tsx`) — Open-source `faster-whisper` timestamps every word automatically and highlights the active spoken word on screen.
8. **Free Procedural Sound Effects** (`scripts/generate-sfx.mjs`) — Generates looping wind, ocean waves, footsteps, dramatic bass hits, chimes, and transition whooshes in pure Node.js.
9. **Scene-by-Scene Previews** (`src/Root.tsx` & `scripts/render-previews.mjs`) — Every scene is registered as its own composition AND can be exported as a PNG snapshot into `out/previews/`.
10. **Cloud Rendering** (`.github/workflows/render-documentary.yml`) — Tap a button in GitHub on your Android phone to render the test scene, previews, draft, or final 2m10s MP4 in the cloud and download it straight to your phone.

---

## Project Map (Plain English)

```text
REAL-LIFE-3D-DOCUMENTARIES/
├── src/
│   ├── config/
│   │   ├── video.ts             # Video size (1920x1080), 30 FPS & 5-scene timeline
│   │   └── characters.ts        # Edit character outfits, hair & colors in one place
│   ├── components/
│   │   ├── three/               # 3D characters, environments, props & camera rig
│   │   └── overlay/             # Word-timed captions, title cards, lower thirds & audio mixer
│   ├── scenes/
│   │   ├── TestScene.tsx        # Fast 10-second 3D test scene
│   │   ├── Scene01Intro.tsx     # 0:00 - 0:22  Above the Cloud Line
│   │   ├── Scene02Expedition.tsx# 0:22 - 0:50  The Long Ascent
│   │   ├── Scene03Discovery.tsx # 0:50 - 1:18  An Unexpected Signal
│   │   ├── Scene04Analysis.tsx  # 1:18 - 1:46  Decoding the Pattern
│   │   ├── Scene05Conclusion.tsx# 1:46 - 2:10  A New Horizon
│   │   └── FullDocumentary.tsx  # Combines all 5 scenes = exact 2:10 film
│   ├── Root.tsx                 # Registers full film, test scene & scene previews
│   └── index.ts                 # Remotion entry point
├── scripts/
│   ├── generate-sfx.mjs         # Creates free WAV sound effects
│   ├── generate-narration.sh    # Creates free offline narration audio
│   ├── narration-script.txt     # Editable 2m10s narration script
│   ├── transcribe-whisper.py    # Extracts word-timed captions with Whisper
│   └── render-previews.mjs      # Exports one PNG preview per scene
├── public/
│   ├── audio/                   # Narration & SFX WAV files
│   └── captions/                # Whisper-generated JSON caption files
└── docs/
    └── BEGINNER_GUIDE.md        # Step-by-step phone-only tutorial
```

---

## Quick Commands (Cloud Terminal)

```bash
# 1. Check code for mistakes
npm run typecheck

# 2. Generate free sound effects, narration & Whisper captions
npm run audio:all

# 3. Export a preview PNG of every scene
npm run preview:scenes

# 4. Render the fast 10-second 3D test scene MP4
npm run render:test

# 5. Render one specific scene (1 to 5)
npm run render:scene1

# 6. Render a fast half-resolution draft of the full 2m10s video
npm run render:draft

# 7. Render the final 1920x1080 30 FPS H.264 MP4 documentary
npm run render:full
```

---

## Using This From an Android Phone

Read [docs/BEGINNER_GUIDE.md](docs/BEGINNER_GUIDE.md) for a step-by-step walkthrough covering:
- How to run renders in the cloud with **GitHub Actions** (zero laptop needed!)
- How to download MP4 videos and preview images to your phone
- How to change the story script, character colors, and camera angles
- How to record your own voice on your phone and let Whisper caption it automatically
