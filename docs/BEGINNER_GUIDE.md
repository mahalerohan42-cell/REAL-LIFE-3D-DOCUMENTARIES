# Beginner's Phone-Only Guide

Welcome! You do **not** need a laptop, expensive software, or coding experience to create 3D documentaries with this project. Everything runs in the cloud using free, open-source tools.

---

## Step 1: How Cloud Rendering Works

Think of GitHub like a free online workshop:
- Your project files live in your GitHub repository: `REAL-LIFE-3D-DOCUMENTARIES`.
- Whenever you want to make a video or preview image, GitHub borrows a fast cloud computer for you, runs the render, and gives you a **Download** link you can tap right on your Android phone.

---

## Step 2: Render From Your Android Phone (No Terminal Needed)

1. Open your repository on GitHub in Chrome (or the GitHub Android app).
2. Tap the **Actions** tab.
3. Select **Render 3D Documentary**.
4. Tap **Run workflow**.
5. Choose what to render:
   - `test-scene` — Fast 10-second 3D check (recommended first!)
   - `scene-previews` — One crisp PNG image for each of the 5 scenes + test scene
   - `draft-full` — Quick lower-resolution draft of the full 2m10s documentary
   - `full-documentary` — Final 1920×1080, 30 FPS, H.264 MP4 movie
6. When the green checkmark appears, open the run, scroll to **Artifacts**, and tap to download the `.zip` containing your MP4 or PNG files.

---

## Step 3: Change the Narration Script

1. Open `scripts/narration-script.txt` on GitHub and tap the **pencil (Edit)** icon.
2. Change the story text and save (**Commit changes**).
3. When you run the workflow in **Actions**, switch **Regenerate audio & Whisper captions first?** to **true**.
4. The cloud computer will automatically generate fresh voice narration AND re-time every single word caption using Whisper!

---

## Step 4: Use Your Own Voice Recorded on Android

Want a natural human voice instead of robotic `espeak-ng`?
1. Record your narration using your Android phone's **Voice Recorder** app.
2. Convert or save it as `narration.wav` (or replace `public/audio/narration.wav` in GitHub).
3. Run Whisper to sync word-by-word captions:
   ```bash
   python3 scripts/transcribe-whisper.py public/audio/narration.wav public/captions/documentary-captions.json tiny.en
   ```
4. Re-render `full-documentary` — every word lights up on screen in exact sync with your voice!

---

## Step 5: Keep Characters Consistent (and Restyle Them Easily)

Open `src/config/characters.ts`. You will see three characters:
- `maya` — Dr. Maya Rao (terracotta jacket, bun hair, glasses, backpack)
- `aarav` — Aarav Sen (slate-teal parka, short hair, scarf, backpack)
- `elena` — Capt. Elena Park (ochre coastal coat, ponytail, glasses)

Change a single color code (like `jacketColor: '#c94f2d'`) and **every single scene** updates automatically!

---

## Step 6: Adjust Camera Angles or Poses

Every scene file inside `src/scenes/` has a simple list of camera keyframes:
```ts
const TEST_CAMERA = [
  {time: 0, position: [3.8, 2.2, 6.8], lookAt: [0, 1.15, 0], fov: 44},
  {time: 5, position: [-0.6, 1.9, 5.4], lookAt: [0, 1.2, -0.3], fov: 42},
  {time: 10, position: [-3.6, 2.5, 6.6], lookAt: [0, 1.1, 0], fov: 46},
];
```
- `time` = seconds into the scene
- `position: [left/right, up/down, closer/farther]`
- `lookAt` = the spot the camera points toward
- `pose` on `<ProceduralCharacter />` can be `'idle'`, `'walk'`, `'wave'`, `'point'`, `'inspect'`, or `'talk'`.

---

## Troubleshooting Tips

- **Video looks black in headless cloud rendering?** Keep `Config.setChromiumOpenGlRenderer('swangle')` in `remotion.config.ts`. Cloud servers usually don't have a hardware graphics card, so `swangle` provides reliable software 3D rendering.
- **Render feels slow on the full 2m10s video?** Always preview first with `scene-previews` (takes seconds) and `render:test` (10 seconds), then run `render:draft`, and only run `render:full` once you love every shot!
- **Captions look slightly early or late?** In `src/scenes/FullDocumentary.tsx`, adjust `NARRATION_START_SEC` (currently `2.0` seconds).
