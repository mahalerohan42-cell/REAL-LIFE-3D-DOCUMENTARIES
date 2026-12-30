import React from 'react';
import {Composition, Folder} from 'remotion';
import {
  DOCUMENTARY_SCENES,
  TEST_SCENE_CONFIG,
  TOTAL_DOCUMENTARY_FRAMES,
  VIDEO_CONFIG,
} from './config/video';
import {TestScene} from './scenes/TestScene';
import {
  SAMPLE_SCENE_CONFIG,
  SampleDocumentaryScene,
} from './scenes/SampleDocumentaryScene';
import {FullDocumentary} from './scenes/FullDocumentary';
import {Scene01Intro} from './scenes/Scene01Intro';
import {Scene02Expedition} from './scenes/Scene02Expedition';
import {Scene03Discovery} from './scenes/Scene03Discovery';
import {Scene04Analysis} from './scenes/Scene04Analysis';
import {Scene05Conclusion} from './scenes/Scene05Conclusion';

/**
 * Remotion Root — registers:
 * 1. Full-Documentary (2m10s = 3900 frames @ 1920x1080 30 FPS)
 * 2. Sample-Documentary-Scene (13s STYLE.md realistic sample preview)
 * 3. Test-Scene (10s fast pipeline check)
 * 4. Every individual scene inside "Scene-Previews" for scene-by-scene review
 */
export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id={SAMPLE_SCENE_CONFIG.compositionId}
        component={SampleDocumentaryScene}
        durationInFrames={SAMPLE_SCENE_CONFIG.durationFrames}
        fps={VIDEO_CONFIG.fps}
        width={VIDEO_CONFIG.width}
        height={VIDEO_CONFIG.height}
      />

      <Composition
        id="Full-Documentary"
        component={FullDocumentary}
        durationInFrames={TOTAL_DOCUMENTARY_FRAMES}
        fps={VIDEO_CONFIG.fps}
        width={VIDEO_CONFIG.width}
        height={VIDEO_CONFIG.height}
      />

      <Composition
        id={TEST_SCENE_CONFIG.compositionId}
        component={TestScene}
        durationInFrames={TEST_SCENE_CONFIG.durationFrames}
        fps={VIDEO_CONFIG.fps}
        width={VIDEO_CONFIG.width}
        height={VIDEO_CONFIG.height}
      />

      <Folder name="Scene-Previews">
        <Composition
          id={DOCUMENTARY_SCENES[0].compositionId}
          component={Scene01Intro}
          durationInFrames={DOCUMENTARY_SCENES[0].durationFrames}
          fps={VIDEO_CONFIG.fps}
          width={VIDEO_CONFIG.width}
          height={VIDEO_CONFIG.height}
        />
        <Composition
          id={DOCUMENTARY_SCENES[1].compositionId}
          component={Scene02Expedition}
          durationInFrames={DOCUMENTARY_SCENES[1].durationFrames}
          fps={VIDEO_CONFIG.fps}
          width={VIDEO_CONFIG.width}
          height={VIDEO_CONFIG.height}
        />
        <Composition
          id={DOCUMENTARY_SCENES[2].compositionId}
          component={Scene03Discovery}
          durationInFrames={DOCUMENTARY_SCENES[2].durationFrames}
          fps={VIDEO_CONFIG.fps}
          width={VIDEO_CONFIG.width}
          height={VIDEO_CONFIG.height}
        />
        <Composition
          id={DOCUMENTARY_SCENES[3].compositionId}
          component={Scene04Analysis}
          durationInFrames={DOCUMENTARY_SCENES[3].durationFrames}
          fps={VIDEO_CONFIG.fps}
          width={VIDEO_CONFIG.width}
          height={VIDEO_CONFIG.height}
        />
        <Composition
          id={DOCUMENTARY_SCENES[4].compositionId}
          component={Scene05Conclusion}
          durationInFrames={DOCUMENTARY_SCENES[4].durationFrames}
          fps={VIDEO_CONFIG.fps}
          width={VIDEO_CONFIG.width}
          height={VIDEO_CONFIG.height}
        />
      </Folder>
    </>
  );
};
