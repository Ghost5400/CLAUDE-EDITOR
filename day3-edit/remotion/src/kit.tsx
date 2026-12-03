// Shared look + motion helpers for the Day 3 reel (house style carried over from Day 1/2).
import React from 'react';
import {Easing, useCurrentFrame, useVideoConfig} from 'remotion';

export const C = {
  cream: '#F5ECDD', paper: '#EFE2CB', ink: '#1E1612', mar: '#8E1B1B', mar2: '#B3261E', gold: '#F0A020', gold2: '#FFC63A',
  red: '#FF5A4E', term: '#141210', green: '#3FB96A',
};
export const F = {
  sans: '"Montserrat", sans-serif', mono: '"JetBrains Mono", monospace', ds: '"DM Serif Display", serif', pf: '"Playfair Display", serif',
};

export const useT = () => { const f = useCurrentFrame(); const {fps} = useVideoConfig(); return f / fps; };
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const prog = (t: number, t0: number, d: number) => clamp01((t - t0) / d);
export const eOut = (t: number, t0: number, d: number) => Easing.out(Easing.cubic)(prog(t, t0, d));
export const eIn = (t: number, t0: number, d: number) => Easing.in(Easing.cubic)(prog(t, t0, d));
export const back = (t: number, t0: number, d: number, s = 1.6) => Easing.out(Easing.back(s))(prog(t, t0, d));
export const on = (t: number, a: number, b: number) => t >= a && t < b;
// deterministic noise
/* beat grid: The Real Slim Shady (Instrumental), 104.55 BPM; track starts 2.608 s in so a downbeat lands on the Linux reveal */
export const BPM = 104.55, P = 60 / BPM, B0 = 6.58, MUSIC_OFFSET = 2.608;
/** nearest beat if within 0.2 s, else nearest half-beat */
export const snap = (t: number) => { const k = (t - B0) / P, b = B0 + Math.round(k) * P; return Math.abs(b - t) <= 0.2 ? b : B0 + Math.round(k * 2) / 2 * P; };
/** decaying pulse on every beat (downbeats stronger) */
export const beatPulse = (t: number) => { const k = Math.floor((t - B0) / P), bt = B0 + k * P, down = ((k % 4) + 4) % 4 === 0;
  return (down ? 1 : 0.45) * Math.exp(-9 * (t - bt)); };
export const rnd = (n: number) => { const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };

/** paper card that slides up on a beat and drops out */
export const Card: React.FC<{tin: number; tout: number; style?: React.CSSProperties; children?: React.ReactNode; dark?: boolean}> =
({tin: tin0, tout: tout0, style, children, dark}) => {
  const t = useT(); const tin = snap(tin0), tout = snap(tout0);
  if (t < tin || t > tout + 0.4) return null;
  const a = back(t, tin, 0.45, 1.4), b = eIn(t, tout, 0.32);
  const y = 220 * (1 - a) + 160 * b, op = prog(t, tin, 0.2) * (1 - b), sc = 0.94 + 0.06 * a - 0.04 * b;
  return (
    <div style={{position: 'absolute', left: 70, top: 1000, width: 940, borderRadius: 30, padding: '40px 50px',
      background: dark ? C.term : 'linear-gradient(#F7F0E3,#EBDDC4)',
      boxShadow: `0 0 0 4px ${C.ink}, 0 26px 50px rgba(0,0,0,.45)`, color: dark ? '#EDE6DA' : C.ink,
      transform: `translateY(${y}px) scale(${sc})`, opacity: op, ...style}}>
      {children}
    </div>
  );
};

/** maroon mono pill sitting on a card's top edge */
export const Pill: React.FC<{children: React.ReactNode; style?: React.CSSProperties; gold?: boolean}> = ({children, style, gold}) => (
  <div style={{position: 'absolute', left: 50, top: -30, fontFamily: F.mono, fontWeight: 800, fontSize: 28, letterSpacing: 6,
    color: gold ? C.ink : '#fff', background: gold ? C.gold2 : C.mar, padding: '10px 24px', borderRadius: 999,
    boxShadow: `0 0 0 4px ${C.ink}`, whiteSpace: 'nowrap', ...style}}>{children}</div>
);

/** rubber stamp that slams in */
export const Stamp: React.FC<{t0: number; children: React.ReactNode; style?: React.CSSProperties; color?: string; rot?: number}> =
({t0, children, style, color = C.mar2, rot = -8}) => {
  const t = useT();
  if (t < t0) return null;
  const a = prog(t, t0, 0.18), s = 1.9 - 0.9 * Easing.out(Easing.cubic)(a);
  return (
    <div style={{position: 'absolute', fontFamily: F.mono, fontWeight: 800, letterSpacing: 6, color, border: `6px solid ${color}`,
      borderRadius: 14, padding: '8px 22px', transform: `rotate(${rot}deg) scale(${s})`, opacity: a, whiteSpace: 'nowrap',
      background: 'rgba(245,236,221,.35)', ...style}}>{children}</div>
  );
};

export const Check: React.FC<{size?: number; color?: string; p?: number}> = ({size = 56, color = C.mar, p = 1}) => (
  <svg width={size} height={size} viewBox="0 0 56 56">
    <circle cx="28" cy="28" r="26" fill={color} opacity={Math.min(1, p * 2)} />
    <path d="M15 29 L24 38 L41 19" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"
      strokeDasharray="40" strokeDashoffset={40 * (1 - p)} />
  </svg>
);
