import React from 'react';
import {Composition, Folder} from 'remotion';
import {HASHIMA_SCENES, HASHIMA_VIDEO} from './config';
import {HashimaFullDocumentary} from './HashimaFullDocumentary';
import {Scene01IslandInSea} from './scenes/Scene01IslandInSea';
import {Scene02DiscoveryOfCoal} from './scenes/Scene02DiscoveryOfCoal';
import {Scene03CityInOcean} from './scenes/Scene03CityInOcean';
import {Scene04DifficultHistory} from './scenes/Scene04DifficultHistory';
import {Scene05BeginningOfEnd} from './scenes/Scene05BeginningOfEnd';
import {Scene06FinalDays} from './scenes/Scene06FinalDays';
import {Scene07NatureTakesOver} from './scenes/Scene07NatureTakesOver';
import {Scene08ForgottenIsland} from './scenes/Scene08ForgottenIsland';

/**
 * Dedicated Remotion Root for HASHIMA ISLAND: THE FORGOTTEN ISLAND.
 * Kept fully isolated under src/hashima/ so zero existing Pripyat files are touched.
 */
export const HashimaRoot: React.FC = () => (
  <>
    <Composition
      id="Hashima-Full-Documentary"
      component={HashimaFullDocumentary}
      durationInFrames={HASHIMA_VIDEO.totalFrames}
      fps={HASHIMA_VIDEO.fps}
      width={HASHIMA_VIDEO.width}
      height={HASHIMA_VIDEO.height}
    />
    <Folder name="Hashima-Scenes">
      <Composition id={HASHIMA_SCENES[0].compositionId} component={Scene01IslandInSea} durationInFrames={HASHIMA_SCENES[0].durationFrames} fps={HASHIMA_VIDEO.fps} width={HASHIMA_VIDEO.width} height={HASHIMA_VIDEO.height} />
      <Composition id={HASHIMA_SCENES[1].compositionId} component={Scene02DiscoveryOfCoal} durationInFrames={HASHIMA_SCENES[1].durationFrames} fps={HASHIMA_VIDEO.fps} width={HASHIMA_VIDEO.width} height={HASHIMA_VIDEO.height} />
      <Composition id={HASHIMA_SCENES[2].compositionId} component={Scene03CityInOcean} durationInFrames={HASHIMA_SCENES[2].durationFrames} fps={HASHIMA_VIDEO.fps} width={HASHIMA_VIDEO.width} height={HASHIMA_VIDEO.height} />
      <Composition id={HASHIMA_SCENES[3].compositionId} component={Scene04DifficultHistory} durationInFrames={HASHIMA_SCENES[3].durationFrames} fps={HASHIMA_VIDEO.fps} width={HASHIMA_VIDEO.width} height={HASHIMA_VIDEO.height} />
      <Composition id={HASHIMA_SCENES[4].compositionId} component={Scene05BeginningOfEnd} durationInFrames={HASHIMA_SCENES[4].durationFrames} fps={HASHIMA_VIDEO.fps} width={HASHIMA_VIDEO.width} height={HASHIMA_VIDEO.height} />
      <Composition id={HASHIMA_SCENES[5].compositionId} component={Scene06FinalDays} durationInFrames={HASHIMA_SCENES[5].durationFrames} fps={HASHIMA_VIDEO.fps} width={HASHIMA_VIDEO.width} height={HASHIMA_VIDEO.height} />
      <Composition id={HASHIMA_SCENES[6].compositionId} component={Scene07NatureTakesOver} durationInFrames={HASHIMA_SCENES[6].durationFrames} fps={HASHIMA_VIDEO.fps} width={HASHIMA_VIDEO.width} height={HASHIMA_VIDEO.height} />
      <Composition id={HASHIMA_SCENES[7].compositionId} component={Scene08ForgottenIsland} durationInFrames={HASHIMA_SCENES[7].durationFrames} fps={HASHIMA_VIDEO.fps} width={HASHIMA_VIDEO.width} height={HASHIMA_VIDEO.height} />
    </Folder>
  </>
);
