// Day 3 reel — "Windows is gone": tight-cut talk (MAIN audio kept), muted B-roll montage, premium paper/maroon/gold cards.
import React from 'react';
import {AbsoluteFill, OffthreadVideo, Sequence, staticFile, Img, Easing} from 'remotion';
import {C, F, useT, prog, eOut, eIn, back, on, rnd, Card, Pill, Stamp, Check, snap, beatPulse, P} from './kit';
import {Captions} from './Captions';

export const FPS = 30;
export const DURATION = 69.4;
const fr = (s: number) => Math.round(s * FPS);

/* ---------- camera: alternate punch-in on every jump cut, slow push, punch on the Linux reveal ---------- */
const CUTS = [0, 2.19, 4.32, 5.57, 7.85, 9.31, 13.46, 13.73, 14.33, 17.29, 18.94, 22.97, 23.43, 24.22, 25.1, 27.18, 27.84,
  28.45, 30.32, 30.66, 32.55, 33.32, 35.6, 40.38, 44.15, 45.64, 46.87, 51.36, 51.98, 53.79, 54.07, 57.78, 59.73, 60.9,
  63.65, 64.74, 66.78, 99];
const ZOOMS: number[] = (() => { const z: number[] = []; let tight = false;
  for (let i = 0; i < CUTS.length - 1; i++) { if (i > 0 && CUTS[i + 1] - CUTS[i] >= 0.9) tight = !tight; z.push(tight ? 1.09 : 1.0); }
  return z; })();
const REVEAL = 6.58;
function camera(t: number) {
  let i = 0; while (i < CUTS.length - 2 && CUTS[i + 1] <= t) i++;
  const segLen = Math.min(CUTS[i + 1] - CUTS[i], 6);
  let z = ZOOMS[i] + 0.025 * prog(t, CUTS[i], segLen);
  if (t >= REVEAL) z += 0.14 * Math.exp(-5 * (t - REVEAL));
  z += 0.012 * beatPulse(t);                                          // music bump
  let x = 0, y = 0;
  if (t >= REVEAL && t < REVEAL + 0.45) { const k = Math.exp(-8 * (t - REVEAL)); x = 14 * Math.sin(t * 93) * k; y = 10 * Math.sin(t * 71 + 1.3) * k; }
  return `translate(${x}px,${y}px) scale(${z})`;
}

/* ---------- B-roll montage on the eighth-note grid: "completely removed ... Windows ... and this is Linux" ---------- */
const E = P / 2;
const MONTAGE: {src: string; a: number; b: number; step: string; label: string; icon?: string}[] = [
  {src: 'b_bios.mp4', a: REVEAL - 11 * E, b: REVEAL - 9 * E, step: '01', label: 'BIOS · SAVE & EXIT'},
  {src: 'b_gparted.mp4', a: REVEAL - 9 * E, b: REVEAL - 7 * E, step: '02', label: 'WIPE THE WINDOWS DRIVE', icon: 'windows.svg'},
  {src: 'b_logs.mp4', a: REVEAL - 7 * E, b: REVEAL - 5 * E, step: '03', label: 'BOOT LINUX', icon: 'tux.svg'},
  {src: 'b_pcie.mp4', a: REVEAL - 5 * E, b: REVEAL - 3 * E, step: '04', label: 'PCIe ERRORS…'},
  {src: 'b_install.mp4', a: REVEAL - 3 * E, b: REVEAL, step: '05', label: 'INSTALL CUTEFISH OS', icon: 'cutefish.png'},
];
const Montage: React.FC = () => {
  const t = useT();
  const m = MONTAGE.find(x => on(t, x.a, x.b));
  return (<>
    {MONTAGE.map(x => (
      <Sequence key={x.src} from={fr(x.a)} durationInFrames={fr(x.b) - fr(x.a)} layout="none">
        <AbsoluteFill style={{transform: `scale(${1.16 - 0.1 * eOut(t, x.a, x.b - x.a)})`}}>
          <OffthreadVideo src={staticFile(x.src)} muted style={{width: 1080, height: 1920}} />
        </AbsoluteFill>
      </Sequence>))}
    {m && <>
      <AbsoluteFill style={{background: 'linear-gradient(rgba(0,0,0,.55),rgba(0,0,0,0) 30%,rgba(0,0,0,0) 70%,rgba(0,0,0,.5))'}} />
      <div style={{position: 'absolute', left: 0, width: 1080, top: 250, display: 'flex', justifyContent: 'center'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 18, transform: `translateY(${(1 - back(t, m.a, 0.25, 2)) * -30}px)`,
          opacity: prog(t, m.a, 0.06)}}>
          <span style={{fontFamily: F.mono, fontWeight: 800, fontSize: 30, color: C.ink, background: C.gold2, padding: '10px 16px',
            borderRadius: 10, boxShadow: `0 0 0 4px ${C.ink}`}}>{m.step}</span>
          <span style={{fontFamily: F.mono, fontWeight: 800, fontSize: 34, letterSpacing: 4, color: '#fff', background: C.mar,
            padding: '12px 26px', borderRadius: 10, boxShadow: `0 0 0 4px ${C.ink}`, display: 'flex', alignItems: 'center', gap: 16}}>
            {m.icon && <Img src={staticFile('img/' + m.icon)} style={{height: 40, width: 40, objectFit: 'contain',
              filter: 'drop-shadow(0 0 2px rgba(255,255,255,.6))'}} />}{m.label}</span>
        </div>
      </div>
      <div style={{position: 'absolute', top: 362, left: 0, width: 1080, display: 'flex', justifyContent: 'center', gap: 14}}>
        {MONTAGE.map((x, i) => <div key={i} style={{width: x === m ? 54 : 16, height: 16, borderRadius: 8,
          background: t >= x.a ? C.gold2 : 'rgba(255,255,255,.35)', boxShadow: '0 0 0 3px rgba(0,0,0,.5)'}} />)}
      </div>
    </>}
    <WindowsDeleted />
  </>);
};

/* Windows logo shatters + "Windows" struck out + DELETED, on the spoken word "Windows" */
const WIN_BLUE = '#0078D4';
const WindowsDeleted: React.FC = () => {
  const t = useT(); const t0 = REVEAL - 5 * E;
  if (!on(t, t0, REVEAL - 3 * E + 0.02)) return null;
  const a = back(t, t0, 0.2, 2.2), out = eIn(t, REVEAL - 3 * E - 0.1, 0.1), sh = eOut(t, t0 + 0.16, 0.4);
  const panes = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
  return (
    <div style={{position: 'absolute', left: 0, width: 1080, top: 560, display: 'flex', flexDirection: 'column', alignItems: 'center',
      transform: `scale(${(0.6 + 0.4 * a) * (1 + 0.2 * out)})`, opacity: 1 - out}}>
      <div style={{position: 'relative', width: 200, height: 200}}>
        {panes.map(([dx, dy], i) => <div key={i} style={{position: 'absolute', width: 94, height: 94, background: WIN_BLUE,
          left: 100 + dx * 50 - 47, top: 100 + dy * 50 - 47, boxShadow: '0 10px 30px rgba(0,0,0,.6)',
          transform: `translate(${dx * 160 * sh}px,${dy * 120 * sh + 260 * sh * sh}px) rotate(${(i % 2 ? 1 : -1) * 70 * sh}deg)`,
          opacity: 1 - 0.7 * sh}} />)}
      </div>
      <div style={{position: 'relative', fontFamily: F.pf, fontStyle: 'italic', fontWeight: 900, fontSize: 168, color: '#fff', marginTop: 20,
        letterSpacing: -4, textShadow: '0 0 4px #000, 0 10px 30px rgba(0,0,0,.8)'}}>
        Windows
        <div style={{position: 'absolute', left: -20, right: -20, top: '54%', height: 22, background: C.mar2, borderRadius: 6,
          boxShadow: `0 0 0 4px ${C.ink}`, transformOrigin: '0 50%', transform: `rotate(-5deg) scaleX(${eOut(t, t0 + 0.1, 0.14)})`}} />
      </div>
      <Stamp t0={t0 + 0.2} style={{position: 'relative', fontSize: 64, marginTop: 10, background: 'rgba(30,22,18,.55)'}} color={C.red}>DELETED</Stamp>
    </div>
  );
};

/* ---------- glitch bars + flashes (on the grid) ---------- */
const GLITCH: [number, number][] = [[REVEAL - 5 * E - 0.07, REVEAL - 5 * E + 0.06], [REVEAL - 3 * E - 0.06, REVEAL - 3 * E + 0.04], [REVEAL - 0.08, REVEAL + 0.02]];
const Glitch: React.FC = () => {
  const t = useT();
  if (!GLITCH.some(([a, b]) => on(t, a, b))) return null;
  const f = Math.round(t * 30);
  const cols = ['rgba(255,40,60,.5)', 'rgba(0,220,255,.45)', 'rgba(255,198,58,.45)', 'rgba(255,255,255,.35)'];
  return <AbsoluteFill style={{mixBlendMode: 'screen'}}>{Array.from({length: 12}, (_, i) =>
    rnd(f * 31 + i) < 0.6 ? <div key={i} style={{position: 'absolute', left: (rnd(f * 7 + i) - 0.5) * 120, width: 1080,
      top: Math.floor(rnd(f * 13 + i) * 1920), height: 6 + Math.floor(rnd(f * 17 + i) * 60), background: cols[i % 4]}} /> : null)}</AbsoluteFill>;
};
const FLASH: [number, number, number][] = [...MONTAGE.slice(0, 3).map(m => [m.a, .18, .12] as [number, number, number]),
  [REVEAL - 3 * E, .25, .15], [REVEAL, .8, .4], [snap(28.6), .25, .3], [snap(67.1), .3, .35]];
const Flash: React.FC = () => {
  const t = useT();
  const o = FLASH.reduce((m, [t0, pk, d]) => (t >= t0 && t < t0 + d ? Math.max(m, pk * (1 - eOut(t, t0, d))) : m), 0);
  return o > 0 ? <AbsoluteFill style={{background: '#fff', opacity: o}} /> : null;
};

/* ---------- persistent chrome (progress bar + day dot pulse on the beat) ---------- */
const Chrome: React.FC = () => {
  const t = useT();
  const tIn = snap(6.85), dIn = back(t, tIn, 0.4, 1.6), dOut = eIn(t, snap(66.9), 0.25), bp = beatPulse(t);
  return (<>
    <div style={{position: 'absolute', left: 0, top: 0, height: 10, width: 1080, background: 'rgba(0,0,0,.25)'}}>
      <div style={{height: '100%', width: `${100 * t / DURATION}%`, background: `linear-gradient(90deg,${C.gold},${C.gold2})`,
        boxShadow: `0 0 ${6 + 22 * bp}px rgba(255,198,58,${0.3 + 0.6 * bp})`}} />
    </div>
    {t >= tIn && <div style={{position: 'absolute', left: 44, top: 70, display: 'flex', alignItems: 'center', gap: 14, background: C.mar,
      color: '#fff', border: `3px solid ${C.gold2}`, padding: '10px 22px 10px 16px', borderRadius: 999, fontFamily: F.mono, fontWeight: 800,
      fontSize: 30, letterSpacing: 2, boxShadow: '0 10px 24px rgba(0,0,0,.35)', transform: `translateX(${-320 * (1 - dIn) - 340 * dOut}px)`}}>
      <span style={{width: 16, height: 16, borderRadius: '50%', background: C.gold2, transform: `scale(${1 + 0.5 * bp})`}} />DAY 3/30</div>}
  </>);
};

/* ---------- top "morph chip" (beat-snapped) ---------- */
const CHIPS: [number, number, string, string?][] = ([
  [7.4, 9.2, 'THIS IS LINUX', 'tux.svg'], [9.2, 11.2, 'CUTEFISH OS', 'cutefish.png'], [11.2, 12.25, 'MAC VIBES'],
  [12.25, 14.2, 'FULLY CUSTOMIZED'], [14.2, 16.0, 'SMOOTH ANIMATIONS'], [44.5, 46.9, 'ALL OF IT · IN ONE DAY', 'claude.svg'],
  [63.6, 66.7, 'NO WASTED DAYS'],
] as [number, number, string, string?][]).map(([a, b, s, i]) => [snap(a), snap(b), s, i] as [number, number, string, string?]);
const TopChip: React.FC = () => {
  const t = useT();
  const c = CHIPS.find(([a, b]) => on(t, a, b + 0.3));
  if (!c) return null;
  const [a, b, txt, icon] = c;
  const prev = CHIPS.find(([, pb]) => Math.abs(pb - a) < 0.01);
  const inA = prev ? back(t, a, 0.25, 2) : back(t, a, 0.4, 1.6);
  const nxt = CHIPS.find(([na]) => Math.abs(na - b) < 0.01);
  const o = nxt ? (t >= b ? 0 : 1) : 1 - eIn(t, b, 0.25);
  return (
    <div style={{position: 'absolute', left: 0, width: 1080, top: 175, display: 'flex', justifyContent: 'center', opacity: o}}>
      <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 34, letterSpacing: 5, color: C.ink, background: C.cream,
        padding: icon ? '10px 30px 10px 14px' : '14px 30px', borderRadius: 999, boxShadow: `0 0 0 4px ${C.ink}, 0 14px 30px rgba(0,0,0,.4)`,
        transform: prev ? `rotateX(${(1 - inA) * 90}deg)` : `translateY(${(1 - inA) * -120}px)`, display: 'flex', gap: 16, alignItems: 'center'}}>
        {icon ? <Img src={staticFile('img/' + icon)} style={{height: 52, width: 52, objectFit: 'contain'}} />
          : <span style={{width: 14, height: 14, borderRadius: '50%', background: C.mar2}} />}{txt}
      </div>
    </div>
  );
};

/* ---------- HOOK (0 – 3.1): "Windows ➜ Linux in 48h"; Windows logo hands over to Tux on the beats ---------- */
const Arrow: React.FC<{p: number; w?: number}> = ({p, w = 120}) => (
  <svg width={w} height="40" viewBox={`0 0 ${w} 40`} style={{overflow: 'visible'}}>
    <path d={`M4 20 H${w - 16}`} stroke={C.gold} strokeWidth="9" strokeLinecap="round" strokeDasharray={w} strokeDashoffset={w * (1 - p)} fill="none" />
    <path d={`M${w - 30} 6 L${w - 6} 20 L${w - 30} 34`} stroke={C.gold} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity={p > .8 ? 1 : 0} />
  </svg>
);
const Hook: React.FC = () => {
  const t = useT();
  const b1 = REVEAL - 11 * P, b2 = REVEAL - 10 * P, b3 = REVEAL - 11 * P;  // arrow + 48h on beat 0.27 s, Tux takes over on 0.84 s
  const arrow = eOut(t, b1, 0.35), tux = back(t, b2, 0.4, 2.2), winDim = eOut(t, b2, 0.3), h48 = back(t, b3, 0.35, 2);
  return (
    <Card tin={0.05} tout={3.1} style={{top: 930, padding: '56px 50px 42px'}}>
      <Pill>DAY 3 / 30</Pill>
      <div style={{fontFamily: F.pf, fontStyle: 'italic', fontWeight: 900, fontSize: 104, lineHeight: 1, color: C.mar, letterSpacing: -3,
        display: 'flex', alignItems: 'center', gap: 22, whiteSpace: 'nowrap'}}>
        Windows <Arrow p={arrow} w={110} /> Linux</div>
      <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 14}}>
        <div style={{fontFamily: F.ds, fontSize: 92, lineHeight: 1, color: C.ink}}>in{' '}
          <span style={{display: 'inline-block', fontFamily: F.pf, fontStyle: 'italic', fontWeight: 900, fontSize: 150, color: C.gold,
            letterSpacing: -4, transform: `scale(${0.4 + 0.6 * h48})`, transformOrigin: '0 70%', opacity: prog(t, b3, 0.08)}}>48h.</span></div>
        <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
          <Img src={staticFile('img/windows.svg')} style={{width: 96, height: 96, filter: `grayscale(${winDim}) opacity(${1 - 0.6 * winDim})`,
            transform: `scale(${1 - 0.25 * winDim}) rotate(${-14 * winDim}deg)`}} />
          <Arrow p={arrow} w={70} />
          <Img src={staticFile('img/tux.svg')} style={{width: 120, height: 140, objectFit: 'contain', opacity: prog(t, b2, 0.06),
            transform: `translateY(${(1 - tux) * 40}px) scale(${0.3 + 0.7 * tux})`}} />
        </div>
      </div>
      <Stamp t0={2.42} rot={9} style={{right: -24, top: -70, fontSize: 30, background: C.cream, boxShadow: `0 10px 20px rgba(0,0,0,.3)`}} color={C.mar2}>
        DAY 2 PROMISE ✓ KEPT</Stamp>
    </Card>
  );
};

/* ---------- Linux setup checklist (19.3 – 24.4) ---------- */
const Checklist: React.FC = () => {
  const t = useT();
  const items: [string, number][] = [['Compact', 21.94], ['Nice', 22.34], ['Clean', 22.82]];
  return (
    <Card tin={19.3} tout={24.3}>
      <Pill>MY LINUX SETUP</Pill>
      <div style={{display: 'flex', flexDirection: 'column', gap: 14, marginTop: 8}}>
        {items.map(([w, t0]) => (
          <div key={w} style={{display: 'flex', alignItems: 'center', gap: 26, opacity: 0.35 + 0.65 * prog(t, t0 - 0.05, 0.1)}}>
            <Check p={eOut(t, t0 - 0.05, 0.22)} />
            <span style={{fontFamily: F.ds, fontSize: 76, lineHeight: 1}}>{w}</span>
          </div>))}
      </div>
      {t >= 23.36 && <div style={{position: 'absolute', right: 40, top: 70, textAlign: 'center', transform: `rotate(6deg) scale(${back(t, 23.36, 0.3, 2.2)})`}}>
        <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 26, letterSpacing: 4, color: C.mar}}>BETTER THAN</div>
        <div style={{fontFamily: F.pf, fontStyle: 'italic', fontWeight: 900, fontSize: 96, color: C.ink, position: 'relative', lineHeight: 1}}>
          Windows
          <div style={{position: 'absolute', left: -8, right: -8, top: '52%', height: 12, background: C.mar2, transformOrigin: '0 50%',
            transform: `rotate(-6deg) scaleX(${eOut(t, 23.9, 0.18)})`}} />
        </div>
        <div style={{marginTop: 14, fontFamily: F.mono, fontWeight: 800, fontSize: 30, color: '#fff', background: C.mar, borderRadius: 10,
          padding: '8px 16px', display: 'inline-block', opacity: prog(t, 24.0, 0.1)}}>LINUX 1 — 0</div>
      </div>}
    </Card>
  );
};

/* ---------- RAM gauge (24.4 – 26.9) ---------- */
const Ram: React.FC = () => {
  const t = useT();
  const fill = 0.86 - 0.62 * Easing.inOut(Easing.cubic)(prog(t, 24.9, 0.7));
  return (
    <Card tin={24.35} tout={26.75}>
      <Pill>RAM USAGE</Pill>
      <div style={{display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginTop: 6}}>
        <div style={{fontFamily: F.pf, fontStyle: 'italic', fontWeight: 900, fontSize: 104, color: C.mar, lineHeight: 1, letterSpacing: -3}}>
          Barely <span style={{color: C.gold}}>touched.</span></div>
      </div>
      <div style={{position: 'relative', marginTop: 34, height: 64, borderRadius: 14, background: '#DCCDB3', boxShadow: `inset 0 0 0 4px ${C.ink}`, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${fill * 100}%`, borderRadius: 10,
          background: fill > 0.55 ? `linear-gradient(90deg,${C.mar},${C.mar2})` : `linear-gradient(90deg,${C.gold},${C.gold2})`,
          boxShadow: `inset 0 0 0 4px ${C.ink}`}} />
        {Array.from({length: 9}, (_, i) => <div key={i} style={{position: 'absolute', left: `${(i + 1) * 10}%`, top: 0, bottom: 0, width: 3, background: 'rgba(30,22,18,.25)'}} />)}
      </div>
      <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: F.mono, fontWeight: 800, fontSize: 26, letterSpacing: 3, marginTop: 14}}>
        <span style={{color: C.mar2, opacity: 1 - 0.7 * prog(t, 25.2, 0.3), display: 'flex', alignItems: 'center', gap: 10}}>
          <Img src={staticFile('img/windows.svg')} style={{width: 30, height: 30}} />WINDOWS: HUNGRY</span>
        <span style={{color: C.mar, opacity: prog(t, 25.3, 0.3), display: 'flex', alignItems: 'center', gap: 10}}>
          <Img src={staticFile('img/tux.svg')} style={{width: 34, height: 38, objectFit: 'contain'}} />LINUX: LIGHT ✓</span>
      </div>
    </Card>
  );
};

/* ---------- NEXT UP · DAY 4 : GAME DEV (28.6 – 33.6) ---------- */
const Pad: React.FC<{p: number}> = ({p}) => (
  <svg width="230" height="150" viewBox="0 0 230 150" style={{transform: `rotate(${-12 + 12 * p}deg) scale(${0.6 + 0.4 * p})`, opacity: p}}>
    <path d="M60 20 H170 C205 20 222 55 226 95 C230 130 205 145 185 128 L160 105 H70 L45 128 C25 145 0 130 4 95 C8 55 25 20 60 20Z"
      fill={C.mar} stroke={C.ink} strokeWidth="7" />
    <rect x="48" y="58" width="44" height="14" rx="4" fill={C.cream} /><rect x="63" y="43" width="14" height="44" rx="4" fill={C.cream} />
    <circle cx="160" cy="52" r="10" fill={C.gold2} /><circle cx="182" cy="72" r="10" fill={C.gold2} />
    <circle cx="138" cy="72" r="10" fill={C.cream} /><circle cx="160" cy="92" r="10" fill={C.cream} />
  </svg>
);
const Day4: React.FC = () => {
  const t = useT();
  const r0 = snap(28.6), rib = eOut(t, r0, 0.35), ribOut = eIn(t, snap(33.2), 0.3);
  return (<>
    {on(t, r0, snap(33.2) + 0.35) && <div style={{position: 'absolute', left: -40, width: 1160, top: 210, height: 96, background: C.mar,
      boxShadow: `0 0 0 4px ${C.ink}, 0 14px 30px rgba(0,0,0,.4)`, transform: `rotate(-3deg) scaleX(${rib}) translateY(${-200 * ribOut}px)`,
      transformOrigin: '0 50%', display: 'flex', alignItems: 'center', overflow: 'hidden'}}>
      <div style={{whiteSpace: 'nowrap', fontFamily: F.mono, fontWeight: 800, fontSize: 44, letterSpacing: 8, color: C.gold2,
        transform: `translateX(${-((t - 28.6) * 120) % 600}px)`}}>
        {'NEXT UP ▸ DAY 4 ▸ GAME DEV ▸ '.repeat(6)}</div>
    </div>}
    <Card tin={28.62} tout={33.2}>
      <Pill gold>DAY 4 · THE GOAL</Pill>
      <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
        <div>
          <div style={{fontFamily: F.ds, fontSize: 64, lineHeight: 1.05}}>Back to my</div>
          <div style={{fontFamily: F.pf, fontStyle: 'italic', fontWeight: 900, fontSize: 150, color: C.mar, lineHeight: 0.95, letterSpacing: -5}}>
            game <span style={{color: C.gold, opacity: prog(t, 32.1, 0.15)}}>dev.</span></div>
        </div>
        <Pad p={back(t, 29.0, 0.45, 1.8)} />
      </div>
    </Card>
  </>);
};

/* ---------- install terminal (33.7 – 44.2) ---------- */
const TermLine: React.FC<{t0: number; cmd: string; note?: string; done?: number; img?: string}> = ({t0, cmd, note, done, img}) => {
  const t = useT();
  if (t < t0) return null;
  const n = Math.floor(prog(t, t0, 0.35) * cmd.length);
  const ok = done !== undefined && t >= done;
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 18, fontFamily: F.mono, fontSize: 38, lineHeight: 1.55}}>
      <span style={{color: ok ? C.green : C.gold2, width: 34}}>{ok ? '✓' : '›'}</span>
      {img && <Img src={staticFile(img)} style={{height: 46, width: 46, objectFit: 'contain', transform: `scale(${back(t, t0 + 0.2, 0.3, 2)})`}} />}
      <span style={{color: '#EDE6DA', fontWeight: 500}}>{cmd.slice(0, n)}{n < cmd.length && <span style={{color: C.gold2}}>▍</span>}</span>
      {note && <span style={{color: '#8C8172', fontWeight: 500, fontSize: 30, opacity: prog(t, t0 + 0.4, 0.2)}}>{note}</span>}
    </div>
  );
};
const Install: React.FC = () => {
  const t = useT();
  const pct = Math.round(100 * Easing.inOut(Easing.quad)(prog(t, 34.0, 9.6)));
  return (
    <Card tin={33.7} tout={43.9} dark style={{padding: '0 0 34px', overflow: 'hidden'}}>
      <div style={{height: 58, background: '#2A2420', display: 'flex', alignItems: 'center', gap: 12, padding: '0 22px', borderBottom: `3px solid ${C.ink}`}}>
        {['#e0584f', '#f1b33b', '#5cc25b'].map(c => <i key={c} style={{width: 16, height: 16, borderRadius: '50%', background: c, display: 'block'}} />)}
        <span style={{marginLeft: 14, fontFamily: F.mono, fontSize: 24, color: '#A89C8A'}}>~/day4-gamedev — setup</span>
      </div>
      <div style={{padding: '26px 40px 0'}}>
        <TermLine t0={34.0} cmd="install claude skills" done={35.5} img="img/claude.svg" />
        <TermLine t0={35.6} cmd="install game-dev apps" done={38.3} />
        <TermLine t0={38.66} cmd="blender" note="# 3D assets" done={40.2} img="img/blender.svg" />
        <TermLine t0={41.0} cmd="story tools" note="# narrative" done={42.1} />
        <TermLine t0={42.55} cmd="+ a LOT more skills" img="img/claude.svg" />
      </div>
      <div style={{margin: '22px 40px 0', height: 22, borderRadius: 11, background: '#2A2420', overflow: 'hidden', boxShadow: 'inset 0 0 0 2px #3a322c'}}>
        <div style={{height: '100%', width: `${pct}%`, background: `linear-gradient(90deg,${C.gold},${C.gold2})`}} />
      </div>
      <div style={{margin: '10px 40px 0', fontFamily: F.mono, fontSize: 24, color: '#A89C8A', display: 'flex', justifyContent: 'space-between'}}>
        <span>prepping the game-dev stack</span><span>{pct}%</span></div>
    </Card>
  );
};

/* ---------- 30-day grid (47.1 – 50.8) ---------- */
const Grid30: React.FC = () => {
  const t = useT();
  return (
    <Card tin={47.15} tout={50.75}>
      <Pill>30 DAYS · NO DAY OFF</Pill>
      <div style={{fontFamily: F.pf, fontStyle: 'italic', fontWeight: 900, fontSize: 84, color: C.mar, letterSpacing: -2, lineHeight: 1, marginBottom: 26}}>
        Every day <span style={{color: C.gold}}>counts.</span></div>
      <div style={{display: 'grid', gridTemplateColumns: 'repeat(10, 1fr)', gap: 12}}>
        {Array.from({length: 30}, (_, i) => {
          const d0 = 47.5 + i * 0.03, a = back(t, d0, 0.25, 2), done = i < 3, today = i === 2;
          const pulse = today ? 1 + 0.08 * Math.max(0, Math.sin((t - 48.6) * 9)) * prog(t, 48.6, 0.1) : 1;
          return <div key={i} style={{height: 70, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: F.mono, fontWeight: 800, fontSize: 26, transform: `scale(${a * pulse})`,
            background: done ? (today ? C.gold2 : C.mar) : 'transparent', color: done ? (today ? C.ink : '#fff') : 'rgba(30,22,18,.45)',
            boxShadow: `inset 0 0 0 3px ${done ? C.ink : 'rgba(30,22,18,.3)'}`}}>{done && !today ? '✓' : i + 1}</div>;
        })}
      </div>
    </Card>
  );
};

/* ---------- subscription receipt (50.9 – 53.9) ---------- */
const Receipt: React.FC = () => {
  const t = useT();
  const rows: [string, string][] = [['CLAUDE SUBSCRIPTION', '1x'], ['TOKENS', 'LIMITED'], ['EXCUSES', '0']];
  return (
    <Card tin={50.9} tout={53.85} style={{left: 190, width: 700, padding: '44px 46px 50px', borderRadius: 8,
      background: '#FBF7EF', fontFamily: F.mono}}>
      <div style={{textAlign: 'center', fontWeight: 800, fontSize: 30, letterSpacing: 6}}>— RECEIPT —</div>
      <div style={{borderTop: `3px dashed ${C.ink}`, margin: '20px 0'}} />
      {rows.map(([a, b], i) => <div key={a} style={{display: 'flex', justifyContent: 'space-between', fontSize: 30, fontWeight: 500,
        lineHeight: 1.7, opacity: prog(t, 51.2 + i * 0.25, 0.12)}}><span>{a}</span><span>{b}</span></div>)}
      <div style={{borderTop: `3px dashed ${C.ink}`, margin: '20px 0'}} />
      <div style={{display: 'flex', justifyContent: 'space-between', fontSize: 40, fontWeight: 800}}><span>TOTAL</span><span>₹₹₹₹</span></div>
      <Stamp t0={53.1} rot={-12} style={{left: 120, top: 150, fontSize: 70, background: 'rgba(251,247,239,.6)'}}>EXPENSIVE</Stamp>
    </Card>
  );
};

/* ---------- weekly token meter (54.0 – 63.5) ---------- */
const Tokens: React.FC = () => {
  const t = useT();
  const pct = 50 * Easing.out(Easing.cubic)(prog(t, 58.3, 0.9));
  const squeeze = on(t, 55.2, 56.9) ? 1 - 0.06 * Math.abs(Math.sin((t - 55.2) * 6)) : 1;
  return (
    <Card tin={54.0} tout={63.45}>
      <Pill>THIS WEEK'S TOKENS</Pill>
      <Img src={staticFile('img/claude.svg')} style={{position: 'absolute', right: 40, top: 34, width: 110, height: 110,
        transform: `rotate(${(t - 54) * 40}deg) scale(${1 + 0.08 * beatPulse(t)})`}} />
      <div style={{fontFamily: F.pf, fontStyle: 'italic', fontWeight: 900, fontSize: 96, color: C.mar, letterSpacing: -3, lineHeight: 1,
        transform: `scaleX(${squeeze})`, transformOrigin: '0 50%'}}>
        Squeeze every <span style={{color: C.gold}}>token.</span></div>
      <div style={{position: 'relative', marginTop: 30, height: 70, borderRadius: 16, background: '#DCCDB3', boxShadow: `inset 0 0 0 4px ${C.ink}`, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${pct}%`, background: `linear-gradient(90deg,${C.mar},${C.mar2})`,
          boxShadow: `inset 0 0 0 4px ${C.ink}`, borderRadius: 12}} />
        <div style={{position: 'absolute', left: '50%', top: -6, bottom: -6, width: 4, background: C.ink, opacity: 0.5}} />
      </div>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 20}}>
        <span style={{fontFamily: F.mono, fontWeight: 800, fontSize: 56, color: C.mar2, opacity: prog(t, 58.25, 0.12)}}>{Math.round(pct)}% <span style={{fontSize: 28, color: C.ink}}>USED</span></span>
        <div style={{display: 'flex', gap: 12, alignItems: 'center', opacity: prog(t, 61.3, 0.2)}}>
          {[0, 1, 2].map(i => <div key={i} style={{width: 74, height: 84, borderRadius: 10, background: '#fff', boxShadow: `0 0 0 3px ${C.ink}`,
            overflow: 'hidden', transform: `translateY(${(1 - back(t, 62.2 + i * 0.12, 0.3, 2)) * 40}px)`, opacity: prog(t, 62.2 + i * 0.12, 0.1)}}>
            <div style={{height: 22, background: C.mar}} />
            <div style={{fontFamily: F.mono, fontWeight: 800, fontSize: 34, textAlign: 'center', lineHeight: '60px'}}>{i + 1}</div></div>)}
          <span style={{fontFamily: F.mono, fontWeight: 800, fontSize: 26, letterSpacing: 2, marginLeft: 6, opacity: prog(t, 62.9, 0.2)}}>DAYS<br />LEFT</span>
        </div>
      </div>
    </Card>
  );
};

/* ---------- END CARD (67.1 – end) ---------- */
const End: React.FC = () => {
  const t = useT();
  if (t < 67.0) return null;
  return (<>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 35%, rgba(0,0,0,0) 30%, rgba(0,0,0,.65) 100%)', opacity: prog(t, 67.0, 0.4)}} />
    <Card tin={67.1} tout={99} style={{top: 1080, padding: '50px 50px 44px', textAlign: 'left'}}>
      <Pill gold>SEE YOU TOMORROW</Pill>
      <div style={{display: 'flex', alignItems: 'baseline', gap: 22}}>
        <span style={{fontFamily: F.pf, fontStyle: 'italic', fontWeight: 900, fontSize: 150, color: C.mar, letterSpacing: -5, lineHeight: 1}}>Day 3</span>
        <span style={{fontFamily: F.mono, fontWeight: 800, fontSize: 44, color: C.ink}}>/30</span>
        <div style={{marginLeft: 'auto', alignSelf: 'center'}}><Check size={96} p={eOut(t, 67.5, 0.3)} /></div>
      </div>
      <div style={{fontFamily: F.ds, fontSize: 56, marginTop: 8, opacity: prog(t, 67.86, 0.2)}}>
        Next: <span style={{fontFamily: F.pf, fontStyle: 'italic', fontWeight: 900, color: C.gold}}>Day 4 · Game Dev</span></div>
      <div style={{marginTop: 24, display: 'inline-block', fontFamily: F.mono, fontWeight: 800, fontSize: 30, letterSpacing: 3, color: '#fff',
        background: C.mar, padding: '12px 24px', borderRadius: 999, boxShadow: `0 0 0 4px ${C.ink}`, opacity: prog(t, 68.6, 0.2),
        transform: `scale(${back(t, 68.6, 0.35, 2)})`}}>FOLLOW @ascend.of.adi</div>
    </Card>
  </>);
};

export const Day3: React.FC = () => {
  const t = useT();
  return (
    <AbsoluteFill style={{background: '#000', fontFamily: F.sans, fontVariantNumeric: 'lining-nums'}}>
      <AbsoluteFill style={{transform: camera(t), transformOrigin: '50% 40%'}}>
        <OffthreadVideo src={staticFile('main.mp4')} muted style={{width: 1080, height: 1920}} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 42%, rgba(0,0,0,0) 45%, rgba(0,0,0,.42) 100%)'}} />
      <Montage />
      <Hook /><Checklist /><Ram /><Day4 /><Install /><Grid30 /><Receipt /><Tokens /><End />
      <TopChip />
      <Captions />
      <Chrome />
      <Glitch /><Flash />
    </AbsoluteFill>
  );
};
