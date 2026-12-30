import React from 'react';
import {AbsoluteFill} from 'remotion';
import {HASHIMA_VIDEO} from './config';

/**
 * Placeholder master composition for HASHIMA ISLAND: THE FORGOTTEN ISLAND.
 * Will assemble approved 3D scenes, ElevenLabs narration, Whisper captions,
 * and coastal/industrial ambience once storyboard and script are provided.
 */
export const HashimaFullDocumentary: React.FC = () => (
  <AbsoluteFill
    style={{
      backgroundColor: '#11161b',
      color: '#e6eaee',
      fontFamily: 'Inter, system-ui, sans-serif',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      textAlign: 'center',
      padding: 64,
    }}
  >
    <div style={{fontSize: 22, letterSpacing: 4, textTransform: 'uppercase', opacity: 0.72}}>
      Project Scaffold • Ready for Script &amp; Scenes
    </div>
    <h1 style={{fontSize: 64, fontWeight: 700, margin: '20px 0 12px'}}>
      {HASHIMA_VIDEO.title}
    </h1>
    <div style={{fontSize: 26, opacity: 0.75}}>
      {HASHIMA_VIDEO.width}×{HASHIMA_VIDEO.height} • {HASHIMA_VIDEO.fps} FPS • {HASHIMA_VIDEO.totalDurationSec}s
    </div>
  </AbsoluteFill>
);
