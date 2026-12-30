import React from 'react';
import {Audio, Sequence, staticFile, useVideoConfig} from 'remotion';

export interface SfxCue {
  /** Filename inside public/audio/sfx/ */
  file: string;
  /** Time in seconds when the sound effect plays. */
  atSec: number;
  volume?: number;
}

interface AudioTrackProps {
  /** Path relative to public/ for narration WAV/MP3 (optional). */
  narrationFile?: string;
  narrationVolume?: number;
  /** Looping ambient bed inside public/audio/sfx/ */
  ambientFile?: string;
  ambientVolume?: number;
  /** Timed one-shot sound effects */
  sfxCues?: SfxCue[];
}

/**
 * Layers narration audio, ambient environmental beds, and timed SFX cues.
 * All audio files are generated locally using free open-source tools.
 */
export const AudioTrack: React.FC<AudioTrackProps> = ({
  narrationFile,
  narrationVolume = 1.0,
  ambientFile,
  ambientVolume = 0.22,
  sfxCues = [],
}) => {
  const {fps} = useVideoConfig();

  return (
    <>
      {narrationFile && (
        <Audio src={staticFile(narrationFile)} volume={narrationVolume} />
      )}

      {ambientFile && (
        <Audio
          src={staticFile(`audio/sfx/${ambientFile}`)}
          volume={ambientVolume}
          loop
        />
      )}

      {sfxCues.map((cue, idx) => (
        <Sequence
          key={`${cue.file}-${cue.atSec}-${idx}`}
          from={Math.max(0, Math.round(cue.atSec * fps))}
        >
          <Audio
            src={staticFile(`audio/sfx/${cue.file}`)}
            volume={cue.volume ?? 0.5}
          />
        </Sequence>
      ))}
    </>
  );
};
