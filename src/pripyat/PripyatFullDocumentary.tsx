import React from 'react';
import {AbsoluteFill, Audio, Sequence, Series, staticFile, useVideoConfig} from 'remotion';
import captionsRaw from '../../public/pripyat/captions/pripyat-captions.json';
import type {WordCaption} from '../types';
import {WordTimedCaptions} from '../components/overlay/WordTimedCaptions';
import {PRIPYAT_SCENES} from './config';
import {PRIPYAT_NARRATION_OFFSET_SEC} from './components/PripyatSceneFrame';
import {Scene01Intro} from './scenes/Scene01Intro';
import {Scene02ModernCity} from './scenes/Scene02ModernCity';
import {Scene03PowerPlant} from './scenes/Scene03PowerPlant';
import {Scene04Accident} from './scenes/Scene04Accident';
import {Scene05Uncertainty} from './scenes/Scene05Uncertainty';
import {Scene06Evacuation} from './scenes/Scene06Evacuation';
import {Scene07Reclaimed} from './scenes/Scene07Reclaimed';
import {PripyatClosingTitle, Scene08Legacy} from './scenes/Scene08Legacy';

const pripyatCaptions = captionsRaw as WordCaption[];

/**
 * Full 2-minute-10-second (130s / 3900 frames @ 30 FPS) historical documentary:
 * PRIPYAT — THE CITY THAT TIME FORGOT
 * (Do NOT render yet — awaiting user storyboard approval!)
 */
export const PripyatFullDocumentary: React.FC = () => {
  const {fps} = useVideoConfig();
  const narrationFrom = Math.round(PRIPYAT_NARRATION_OFFSET_SEC * fps);

  return (
    <AbsoluteFill style={{backgroundColor: '#11161c'}}>
      <Series>
        <Series.Sequence durationInFrames={PRIPYAT_SCENES[0].durationFrames}>
          <Scene01Intro standalone={false} />
        </Series.Sequence>
        <Series.Sequence durationInFrames={PRIPYAT_SCENES[1].durationFrames}>
          <Scene02ModernCity standalone={false} />
        </Series.Sequence>
        <Series.Sequence durationInFrames={PRIPYAT_SCENES[2].durationFrames}>
          <Scene03PowerPlant standalone={false} />
        </Series.Sequence>
        <Series.Sequence durationInFrames={PRIPYAT_SCENES[3].durationFrames}>
          <Scene04Accident standalone={false} />
        </Series.Sequence>
        <Series.Sequence durationInFrames={PRIPYAT_SCENES[4].durationFrames}>
          <Scene05Uncertainty standalone={false} />
        </Series.Sequence>
        <Series.Sequence durationInFrames={PRIPYAT_SCENES[5].durationFrames}>
          <Scene06Evacuation standalone={false} />
        </Series.Sequence>
        <Series.Sequence durationInFrames={PRIPYAT_SCENES[6].durationFrames}>
          <Scene07Reclaimed standalone={false} />
        </Series.Sequence>
        <Series.Sequence durationInFrames={PRIPYAT_SCENES[7].durationFrames}>
          <Scene08Legacy standalone={false} />
          <PripyatClosingTitle />
        </Series.Sequence>
      </Series>

      {/* Subtle serious minor-key documentary music kept comfortably under narration */}
      <Audio src={staticFile('pripyat/audio/sfx/documentary-score.wav')} volume={0.22} />

      {/* Continuous exact verbatim English narration */}
      <Sequence from={narrationFrom}>
        <Audio src={staticFile('pripyat/audio/narration.wav')} volume={1.0} />
      </Sequence>

      {/* Scene-matched environmental ambience & subtle SFX */}
      <Sequence from={PRIPYAT_SCENES[0].startFrame} durationInFrames={PRIPYAT_SCENES[0].durationFrames}>
        <Audio src={staticFile('pripyat/audio/sfx/wind-overcast.wav')} volume={0.14} loop />
      </Sequence>
      <Sequence from={PRIPYAT_SCENES[1].startFrame} durationInFrames={PRIPYAT_SCENES[1].durationFrames}>
        <Audio src={staticFile('pripyat/audio/sfx/city-ambience.wav')} volume={0.14} loop />
      </Sequence>
      <Sequence from={PRIPYAT_SCENES[2].startFrame} durationInFrames={PRIPYAT_SCENES[2].durationFrames}>
        <Audio src={staticFile('pripyat/audio/sfx/plant-hum.wav')} volume={0.14} loop />
      </Sequence>
      <Sequence from={PRIPYAT_SCENES[3].startFrame} durationInFrames={PRIPYAT_SCENES[3].durationFrames}>
        <Audio src={staticFile('pripyat/audio/sfx/reactor-rumble.wav')} volume={0.26} />
      </Sequence>
      <Sequence from={PRIPYAT_SCENES[4].startFrame} durationInFrames={PRIPYAT_SCENES[4].durationFrames}>
        <Audio src={staticFile('pripyat/audio/sfx/wind-overcast.wav')} volume={0.15} loop />
      </Sequence>
      <Sequence from={PRIPYAT_SCENES[5].startFrame} durationInFrames={PRIPYAT_SCENES[5].durationFrames}>
        <Audio src={staticFile('pripyat/audio/sfx/bus-idle.wav')} volume={0.16} loop />
      </Sequence>
      <Sequence from={PRIPYAT_SCENES[6].startFrame} durationInFrames={PRIPYAT_SCENES[6].durationFrames + PRIPYAT_SCENES[7].durationFrames}>
        <Audio src={staticFile('pripyat/audio/sfx/wind-overcast.wav')} volume={0.14} loop />
      </Sequence>

      {/* Single-line Whisper word-timed captions synced with narration */}
      <WordTimedCaptions
        captions={pripyatCaptions}
        offsetMs={-PRIPYAT_NARRATION_OFFSET_SEC * 1000}
        wordsPerPage={6}
      />
    </AbsoluteFill>
  );
};
