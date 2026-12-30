import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';

interface LowerThirdProps {
  title: string;
  subtitle: string;
  /** Seconds after scene start when the bar appears. */
  startSec?: number;
  /** How long the bar stays visible. */
  durationSec?: number;
}

/**
 * Clean broadcast-style documentary lower-third title card.
 */
export const LowerThird: React.FC<LowerThirdProps> = ({
  title,
  subtitle,
  startSec = 1.0,
  durationSec = 5.5,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const startFrame = startSec * fps;
  const endFrame = (startSec + durationSec) * fps;
  const fadeFrames = Math.round(0.55 * fps);

  if (frame < startFrame || frame > endFrame) {
    return null;
  }

  const opacity = interpolate(
    frame,
    [startFrame, startFrame + fadeFrames, endFrame - fadeFrames, endFrame],
    [0, 1, 1, 0],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
  );

  const translateX = interpolate(
    frame,
    [startFrame, startFrame + fadeFrames],
    [-32, 0],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
  );

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'flex-start',
        alignItems: 'flex-start',
        paddingLeft: 72,
        paddingTop: 64,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          opacity,
          transform: `translateX(${translateX}px)`,
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'stretch',
          backgroundColor: 'rgba(11, 17, 29, 0.72)',
          borderRadius: 10,
          overflow: 'hidden',
          border: '1px solid rgba(255, 255, 255, 0.14)',
        }}
      >
        <div style={{width: 6, backgroundColor: '#f4a261'}} />
        <div style={{padding: '14px 24px'}}>
          <div
            style={{
              fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif',
              color: '#f8fafc',
              fontSize: 30,
              fontWeight: 700,
              letterSpacing: '0.02em',
            }}
          >
            {title}
          </div>
          <div
            style={{
              fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif',
              color: '#cbd5e1',
              fontSize: 20,
              fontWeight: 500,
              marginTop: 3,
              letterSpacing: '0.04em',
              textTransform: 'uppercase',
            }}
          >
            {subtitle}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
