# Visual Style Guide — REAL-LIFE-3D-DOCUMENTARIES

This file defines the permanent visual, audio, camera, and editorial standard for **every** documentary produced in this project. Every scene from `0:00` to `2:10` must look like a **high-quality real-world documentary filmed with a professional cinema camera, recreated in photorealistic 3D**.

---

## 1. Technical Format
- **Aspect Ratio:** Landscape `16:9`
- **Resolution:** `1920×1080` (Full HD)
- **Frame Rate:** `30 FPS`
- **Duration:** `2 minutes 10 seconds` (`130 seconds` / `3,900 frames`)
- **Output:** `MP4`, codec `H.264` (`yuv420p` for smooth Android playback)
- **Source of Truth:** [`src/config/video.ts`](src/config/video.ts) and [`remotion.config.ts`](remotion.config.ts)

---

## 2. Overall Look & Realism Standard
- **Target Aesthetic:** Photorealistic 3D documentary animation resembling real-world cinema cinematography (BBC / National Geographic field-documentary quality).
- **Avoid:** Cartoon, Pixar, Roblox, Minecraft, low-poly, blocky, glossy-plastic, or toy-like appearances anywhere in the frame.
- **Continuity:** Keep identical realism level, lens language, colour grading, caption style, and lighting quality across the entire `2:10` film.

---

## 3. Environment & Architecture
- **Natural Irregularity:** Build mountains, valleys, rock faces, snowdrifts, soil, grass, shrubs, trees, and buildings with natural irregular shapes and fine multi-scale detail:
  - Jagged ridged-multifractal alpine peaks with slope-aware snow accumulation (snow holds in basins and gentle ledges, slides off steep granite faces).
  - Fractured angular rocks and scree — never smooth spheres or icosahedrons.
  - Layered conifer branches with needle alpha cards — never solid geometric cones.
  - Alpha-cutout grass tufts and pebbles clustered naturally around rocks, foundations, and paths.
  - Realistic weathered real-world buildings/shelters with proper roofing, frames, vents, and glass windows.
- **Grounding & Contact AO:** Every character, rock, building, post, and instrument must sit flush on the surface with soft contact ambient occlusion shadowing underneath (no floating or clipping).

---

## 4. Characters
- **Proportions & Anatomy:** Realistic adult human proportions (~7.5 heads tall), natural shoulder slope, anatomical limb taper, properly proportioned head, ears, nose, lips, eyelids, and hands.
- **Identity Consistency:** Keep the exact same face, hair, clothing, body proportions, and accessories across every scene via [`src/config/characters.ts`](src/config/characters.ts).
- **Surface Realism:** Use natural skin textures with subtle tonal variation and realistic roughness, realistic layered hair strands, glossy corneal eye reflections, thin wire-rimmed glasses with transparent lenses, and properly fitted technical outdoor clothing with woven fabric textures, seams, zippers, and leather hiking boots.
- **Natural Movement:** Restrained, lifelike weight shifts, breathing, periodic blinking, purposeful hand/arm interaction, grounded walking, and subtle head orientation. Drive all animation deterministically from Remotion frame time (`useCurrentFrame()`).

---

## 5. Lighting & Atmospheric Realism
- **Physically Realistic Daylight:** Natural sunlight elevation and azimuth casting soft `PCFSoft` directional shadows calibrated to prevent aliasing and peter-panning.
- **Image-Based Lighting (IBL):** Generate a sky-and-horizon environment map (`PMREMGenerator`) so metal masts, solar cells, glass domes, lenses, and eyes catch realistic natural reflections.
- **Atmospheric Depth:** Physically inspired Rayleigh sky gradient, subtle solar aureole, wispy FBM clouds, and distance-based aerial-perspective haze.
- **Ambient Occlusion:** Subtle contact AO darkening in crevices, foundations, and directly beneath grounded props and footwear.
- **Dusk / Night Scenes:** Cool sky/moon fill balanced against realistic warm practical lights (shelter windows, headlamps, instrument indicators).

---

## 6. PBR Materials & Imperfections
- **Full PBR Workflow:** Every major surface uses procedural or scanned **albedo (`map`)**, **normal/bump (`normalMap`)**, and **roughness (`roughnessMap`)** textures with realistic `metalness` values.
- **Imperfections:** Include aggregate specks, expansion joints, moisture staining, brushed metal micro-grain, weathered timber streaks, woven fabric grain, and dusty boot/pad transitions. Avoid clean uniform flat colours.

---

## 7. Camera & Documentary Cinematography
- **Lens Language:** Natural cinema lens perspective (~34–40° vertical FOV / ~45–55 mm full-frame equivalent) with subtle depth separation and balanced `16:9` framing clear of captions and lower-third graphics.
- **Movement:** Slow, deliberate, stabilized dollies, gentle push-ins, calm tracking shots, and restrained crane reveals. Avoid spinning, dizzying orbits, whip-pans, or erratic shake.
- **Composition:** Frame foreground anchors, midground subject action, and distant mountain/horizon depth like a real camera crew on location.

---

## 8. Manufactured Scientific & Real-World Objects
- **Authentic Proportions:** Weather stations, Stevenson screens, anemometers, wind vanes, pyranometers, solar panels, guyed masts, junction enclosures, armored cable conduits, aluminum telescoping tripods, and rugged field tablets must look like real manufactured hardware with brackets, bolts, clamps, vents, busbars, and realistic finishes.

---

## 9. Colour Grading & Photographic Tone
- **Tone Mapping:** `ACESFilmicToneMapping` with balanced photographic exposure.
- **Natural Palette:** Grounded, film-like natural colours adjusted subtly to the scene mood and time of day. Avoid oversaturated skies, neon accents, or artificial-looking glows.
- **Subtle Cinema Finish:** Very light optical vignette and ultra-fine organic film grain for documentary texture without muddying image detail.

---

## 10. Narration, Captions & Sound Design
- **Narration:** Clear English voiceover synchronized tightly with visuals, camera pacing, and transitions.
- **Captions:** Crisp, high-contrast English captions on a single readable line (`wordsPerPage={6}` recommended) in the lower safe zone with the active spoken word highlighted cleanly and generous horizontal spacing ([`src/components/overlay/WordTimedCaptions.tsx`](src/components/overlay/WordTimedCaptions.tsx)).
- **Sound:** Continuous location-matched background ambience (mountain wind, ocean surf, room tone) and subtle, realistic SFX kept comfortably beneath narration ([`src/components/overlay/AudioTrack.tsx`](src/components/overlay/AudioTrack.tsx)).

---

## 11. Historical & Factual Accuracy
- **Strict Accuracy:** Depict documented real-world events, locations, instruments, and timelines faithfully.
- **No Fabrication:** Do **not** invent historical facts, fake quotes, fabricated dialogue, or fictional incidents presented as real history.
- **Facts vs. Theories:** Clearly distinguish confirmed measurements and verified facts from hypotheses, forecasts, or competing theories in narration and on-screen cards.
