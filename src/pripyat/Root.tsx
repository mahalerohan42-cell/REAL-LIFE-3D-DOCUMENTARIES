import React from 'react';
import {Composition, Folder} from 'remotion';
import {PRIPYAT_SCENES, PRIPYAT_VIDEO} from './config';
import {PripyatFullDocumentary} from './PripyatFullDocumentary';
import {Scene01Intro} from './scenes/Scene01Intro';
import {Scene02ModernCity} from './scenes/Scene02ModernCity';
import {Scene03PowerPlant} from './scenes/Scene03PowerPlant';
import {Scene04Accident} from './scenes/Scene04Accident';
import {Scene05Uncertainty} from './scenes/Scene05Uncertainty';
import {Scene06Evacuation} from './scenes/Scene06Evacuation';
import {Scene07Reclaimed} from './scenes/Scene07Reclaimed';
import {Scene08Legacy} from './scenes/Scene08Legacy';

/**
 * Dedicated Remotion Root for PRIPYAT — THE CITY THAT TIME FORGOT.
 * Kept isolated under src/pripyat/ so zero existing working project files are overwritten.
 */
export const PripyatRoot: React.FC = () => (
  <>
    <Composition
      id="Pripyat-Full-Documentary"
      component={PripyatFullDocumentary}
      durationInFrames={PRIPYAT_VIDEO.totalFrames}
      fps={PRIPYAT_VIDEO.fps}
      width={PRIPYAT_VIDEO.width}
      height={PRIPYAT_VIDEO.height}
    />
    <Folder name="Pripyat-Scenes">
      <Composition id={PRIPYAT_SCENES[0].compositionId} component={Scene01Intro} durationInFrames={PRIPYAT_SCENES[0].durationFrames} fps={PRIPYAT_VIDEO.fps} width={PRIPYAT_VIDEO.width} height={PRIPYAT_VIDEO.height} />
      <Composition id={PRIPYAT_SCENES[1].compositionId} component={Scene02ModernCity} durationInFrames={PRIPYAT_SCENES[1].durationFrames} fps={PRIPYAT_VIDEO.fps} width={PRIPYAT_VIDEO.width} height={PRIPYAT_VIDEO.height} />
      <Composition id={PRIPYAT_SCENES[2].compositionId} component={Scene03PowerPlant} durationInFrames={PRIPYAT_SCENES[2].durationFrames} fps={PRIPYAT_VIDEO.fps} width={PRIPYAT_VIDEO.width} height={PRIPYAT_VIDEO.height} />
      <Composition id={PRIPYAT_SCENES[3].compositionId} component={Scene04Accident} durationInFrames={PRIPYAT_SCENES[3].durationFrames} fps={PRIPYAT_VIDEO.fps} width={PRIPYAT_VIDEO.width} height={PRIPYAT_VIDEO.height} />
      <Composition id={PRIPYAT_SCENES[4].compositionId} component={Scene05Uncertainty} durationInFrames={PRIPYAT_SCENES[4].durationFrames} fps={PRIPYAT_VIDEO.fps} width={PRIPYAT_VIDEO.width} height={PRIPYAT_VIDEO.height} />
      <Composition id={PRIPYAT_SCENES[5].compositionId} component={Scene06Evacuation} durationInFrames={PRIPYAT_SCENES[5].durationFrames} fps={PRIPYAT_VIDEO.fps} width={PRIPYAT_VIDEO.width} height={PRIPYAT_VIDEO.height} />
      <Composition id={PRIPYAT_SCENES[6].compositionId} component={Scene07Reclaimed} durationInFrames={PRIPYAT_SCENES[6].durationFrames} fps={PRIPYAT_VIDEO.fps} width={PRIPYAT_VIDEO.width} height={PRIPYAT_VIDEO.height} />
      <Composition id={PRIPYAT_SCENES[7].compositionId} component={Scene08Legacy} durationInFrames={PRIPYAT_SCENES[7].durationFrames} fps={PRIPYAT_VIDEO.fps} width={PRIPYAT_VIDEO.width} height={PRIPYAT_VIDEO.height} />
    </Folder>
  </>
);
