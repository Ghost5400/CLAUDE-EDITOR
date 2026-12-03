import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';

// Smoke test in the series house style (cream paper card, maroon + gold).
export const TestCard: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame, fps, config: {damping: 14}});
  const y = interpolate(s, [0, 1], [220, 0]);
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center'}}>
      <div style={{
        transform: `translateY(${y}px) scale(${0.94 + 0.06 * s})`, opacity: s,
        width: 940, padding: '48px 56px', borderRadius: 30,
        background: 'linear-gradient(#F7F0E3,#EBDDC4)', boxShadow: '0 0 0 4px #1E1612, 0 26px 50px rgba(0,0,0,.45)',
        fontFamily: 'Georgia, serif', color: '#1E1612',
      }}>
        <div style={{fontFamily: 'monospace', fontWeight: 800, fontSize: 28, letterSpacing: 6, color: '#8E1B1B'}}>DAY 3 / 30</div>
        <div style={{fontSize: 110, fontStyle: 'italic', fontWeight: 900, color: '#8E1B1B', lineHeight: 1.05}}>
          Remotion <span style={{color: '#F0A020'}}>works.</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
