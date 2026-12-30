import React from 'react';
import {Composition, Folder} from 'remotion';
import {HASHIMA_SCENES, HASHIMA_VIDEO} from './config';
import {HashimaFullDocumentary} from './HashimaFullDocumentary';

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
    {HASHIMA_SCENES.length > 0 && (
      <Folder name="Hashima-Scenes">
        {/* Individual scene preview compositions will be registered here */}
      </Folder>
    )}
  </>
);
