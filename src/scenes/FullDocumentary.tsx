import React from 'react';
import {AbsoluteFill, Audio, Sequence, Series, staticFile, useVideoConfig} from 'remotion';
import documentaryCaptionsRaw from '../../public/captions/documentary-captions.json';
import {DOCUMENTARY_SCENES} from '../config/video';
import type {WordCaption} from '../types';
import {WordTimedCaptions} from '../components/overlay/WordTimedCaptions';
import {Scene01Intro} from './Scene01Intro';
import {Scene02Expedition} from './Scene02Expedition';
import {Scene03Discovery} from './Scene03Discovery';
import {Scene04Analysis} from './Scene04Analysis';
import {Scene05Conclusion} from './Scene05Conclusion';

const documentaryCaptions = documentaryCaptionsRaw as WordCaption[];

const NARRATION_START_SEC = 2.0;

/**
 * Complete 2-minute 10-second (130s / 3900 frames @ 30 FPS) 3D documentary.
 * Combines all 5 scenes with continuous narration and Whisper word-timed captions.
 */
export const FullDocumentary: React.FC = () => {
  const {fps} = useVideoConfig();
  const narrationStartFrame = Math.round(NARRATION_START_SEC * fps);

  return (
    <AbsoluteFill style={{backgroundColor: '#0b111d'}}>
      <Series>
        <Series.Sequence durationInFrames={DOCUMENTARY_SCENES[0].durationFrames}>
          <Scene01Intro />
        </Series.Sequence>
        <Series.Sequence durationInFrames={DOCUMENTARY_SCENES[1].durationFrames}>
          <Scene02Expedition />
        </Series.Sequence>
        <Series.Sequence durationInFrames={DOCUMENTARY_SCENES[2].durationFrames}>
          <Scene03Discovery />
        </Series.Sequence>
        <Series.Sequence durationInFrames={DOCUMENTARY_SCENES[3].durationFrames}>
          <Scene04Analysis />
        </Series.Sequence>
        <Series.Sequence durationInFrames={DOCUMENTARY_SCENES[4].durationFrames}>
          <Scene05Conclusion />
        </Series.Sequence>
      </Series>

      {/* Continuous narration starts 2 seconds after the opening title card hit */}
      <Sequence from={narrationStartFrame}>
        <Audio src={staticFile('audio/narration.wav')} volume={1.0} />
      </Sequence>

      {/* Whisper word-timed captions shifted by -2000ms to match the narration start */}
      <WordTimedCaptions
        captions={documentaryCaptions}
        offsetMs={-NARRATION_START_SEC * 1000}
        wordsPerPage={7}
      />
    </AbsoluteFill>
  );
};
