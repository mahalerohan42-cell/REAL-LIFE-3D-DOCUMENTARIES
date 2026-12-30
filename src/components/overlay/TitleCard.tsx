import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';

interface TitleCardProps {
  kicker: string;
  title: string;
  subtitle: string;
  startSec?: number;
  durationSec?: number;
}

/**
 * Centered cinematic documentary opening or closing title card.
 */
export const TitleCard: React.FC<TitleCardProps> = ({
  kicker,
  title,
  subtitle,
  startSec = 0.5,
  durationSec = 4.5,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const startFrame = startSec * fps;
  const endFrame = (startSec + durationSec) * fps;
  const fadeFrames = Math.round(0.75 * fps);

  if (frame < startFrame || frame > endFrame) {
    return null;
  }

  const opacity = interpolate(
    frame,
    [startFrame, startFrame + fadeFrames, endFrame - fadeFrames, endFrame],
    [0, 1, 1, 0],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
  );

  const scale = interpolate(frame, [startFrame, endFrame], [0.97, 1.02], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        justifyContent: 'center',
        alignItems: 'center',
        pointerEvents: 'none',
        background:
          'radial-gradient(circle, rgba(8,12,20,0.42) 0%, rgba(8,12,20,0.12) 65%, rgba(8,12,20,0) 100%)',
        opacity,
      }}
    >
      <div
        style={{
          textAlign: 'center',
          transform: `scale(${scale})`,
          padding: '0 80px',
        }}
      >
        <div
          style={{
            fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif',
            color: '#ffd166',
            fontSize: 22,
            fontWeight: 700,
            letterSpacing: '0.26em',
            textTransform: 'uppercase',
            marginBottom: 14,
          }}
        >
          {kicker}
        </div>
        <div
          style={{
            fontFamily: 'Georgia, Cambria, Times New Roman, serif',
            color: '#ffffff',
            fontSize: 78,
            fontWeight: 700,
            lineHeight: 1.08,
            textShadow: '0 8px 32px rgba(0, 0, 0, 0.55)',
          }}
        >
          {title}
        </div>
        <div
          style={{
            fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif',
            color: 'rgba(241, 245, 249, 0.9)',
            fontSize: 28,
            fontWeight: 400,
            marginTop: 16,
            letterSpacing: '0.06em',
            textShadow: '0 4px 18px rgba(0, 0, 0, 0.55)',
          }}
        >
          {subtitle}
        </div>
      </div>
    </AbsoluteFill>
  );
};
