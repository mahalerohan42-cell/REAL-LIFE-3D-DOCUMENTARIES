import React from 'react';
import {AbsoluteFill, Audio, Sequence, Series, staticFile, useVideoConfig} from 'remotion';
import captionsRaw from '../../public/hashima/captions/hashima-captions.json';
import type {WordCaption} from '../types';
import {WordTimedCaptions} from '../components/overlay/WordTimedCaptions';
import {HASHIMA_NARRATION_OFFSET_SEC, HASHIMA_SCENES} from './config';
import {Scene01IslandInSea} from './scenes/Scene01IslandInSea';
import {Scene02DiscoveryOfCoal} from './scenes/Scene02DiscoveryOfCoal';
import {Scene03CityInOcean} from './scenes/Scene03CityInOcean';
import {Scene04DifficultHistory} from './scenes/Scene04DifficultHistory';
import {Scene05BeginningOfEnd} from './scenes/Scene05BeginningOfEnd';
import {Scene06FinalDays} from './scenes/Scene06FinalDays';
import {Scene07NatureTakesOver} from './scenes/Scene07NatureTakesOver';
import {HashimaClosingTitle, Scene08ForgottenIsland} from './scenes/Scene08ForgottenIsland';

const hashimaCaptions = captionsRaw as WordCaption[];

/**
 * Full 2-minute-10-second (130s / 3900 frames @ 30 FPS) historical documentary:
 * HASHIMA ISLAND: THE FORGOTTEN ISLAND
 */
export const HashimaFullDocumentary: React.FC = () => {
  const {fps} = useVideoConfig();
  const narrationFrom = Math.round(HASHIMA_NARRATION_OFFSET_SEC * fps);

  return (
    <AbsoluteFill style={{backgroundColor: '#11161b'}}>
      <Series>
        <Series.Sequence durationInFrames={HASHIMA_SCENES[0].durationFrames}>
          <Scene01IslandInSea standalone={false} />
        </Series.Sequence>
        <Series.Sequence durationInFrames={HASHIMA_SCENES[1].durationFrames}>
          <Scene02DiscoveryOfCoal standalone={false} />
        </Series.Sequence>
        <Series.Sequence durationInFrames={HASHIMA_SCENES[2].durationFrames}>
          <Scene03CityInOcean standalone={false} />
        </Series.Sequence>
        <Series.Sequence durationInFrames={HASHIMA_SCENES[3].durationFrames}>
          <Scene04DifficultHistory standalone={false} />
        </Series.Sequence>
        <Series.Sequence durationInFrames={HASHIMA_SCENES[4].durationFrames}>
          <Scene05BeginningOfEnd standalone={false} />
        </Series.Sequence>
        <Series.Sequence durationInFrames={HASHIMA_SCENES[5].durationFrames}>
          <Scene06FinalDays standalone={false} />
        </Series.Sequence>
        <Series.Sequence durationInFrames={HASHIMA_SCENES[6].durationFrames}>
          <Scene07NatureTakesOver standalone={false} />
        </Series.Sequence>
        <Series.Sequence durationInFrames={HASHIMA_SCENES[7].durationFrames}>
          <Scene08ForgottenIsland standalone={false} />
          <HashimaClosingTitle />
        </Series.Sequence>
      </Series>

      {/* Subtle serious minor-key underscore */}
      <Audio src={staticFile('hashima/audio/sfx/hashima-score.wav')} volume={0.14} />

      {/* Continuous English documentary narration */}
      <Sequence from={narrationFrom}>
        <Audio src={staticFile('hashima/audio/narration.wav')} volume={1.0} />
      </Sequence>

      {/* Continuous gentle East China Sea ocean surf */}
      <Audio src={staticFile('hashima/audio/sfx/ocean-surf.wav')} volume={0.13} loop />

      {/* Scene-matched environmental ambience */}
      <Sequence from={HASHIMA_SCENES[0].startFrame} durationInFrames={HASHIMA_SCENES[0].durationFrames}>
        <Audio src={staticFile('hashima/audio/sfx/coastal-wind.wav')} volume={0.10} loop />
      </Sequence>
      <Sequence from={HASHIMA_SCENES[1].startFrame} durationInFrames={HASHIMA_SCENES[1].durationFrames}>
        <Audio src={staticFile('hashima/audio/sfx/harbor-steam.wav')} volume={0.11} loop />
      </Sequence>
      <Sequence from={HASHIMA_SCENES[3].startFrame} durationInFrames={HASHIMA_SCENES[3].durationFrames}>
        <Audio src={staticFile('hashima/audio/sfx/mine-tunnel.wav')} volume={0.16} loop />
      </Sequence>
      <Sequence from={HASHIMA_SCENES[4].startFrame} durationInFrames={HASHIMA_SCENES[4].durationFrames}>
        <Audio src={staticFile('hashima/audio/sfx/coastal-wind.wav')} volume={0.11} loop />
      </Sequence>
      <Sequence from={HASHIMA_SCENES[5].startFrame + 45} durationInFrames={240}>
        <Audio src={staticFile('hashima/audio/sfx/ferry-horn.wav')} volume={0.22} />
      </Sequence>
      <Sequence from={HASHIMA_SCENES[6].startFrame} durationInFrames={HASHIMA_SCENES[6].durationFrames + HASHIMA_SCENES[7].durationFrames}>
        <Audio src={staticFile('hashima/audio/sfx/coastal-wind.wav')} volume={0.12} loop />
      </Sequence>

      {/* Single-line Whisper word-timed captions */}
      <WordTimedCaptions
        captions={hashimaCaptions}
        offsetMs={-HASHIMA_NARRATION_OFFSET_SEC * 1000}
        wordsPerPage={6}
      />
    </AbsoluteFill>
  );
};
