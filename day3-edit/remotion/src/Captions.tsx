// Word-pop captions (Day 2 style): uppercase Montserrat 900, keywords in Playfair italic gold/red or a maroon pill.
import React from 'react';
import {C, F, useT, back, prog} from './kit';
import WORDS from './words.json';

type W = {t: string; s: number; e: number; k: string};
const HIDE: [number, number][] = [[67.0, 99]];
const MAX_CHARS = 16;

const pages: {words: W[]; s: number; e: number}[] = [];
(() => {
  let cur: {words: W[]; s: number; e: number} | null = null;
  const ws = (WORDS as W[]).filter(w => !HIDE.some(([a, b]) => w.s >= a && w.s < b));
  ws.forEach((w, i) => {
    const prev = ws[i - 1];
    const gap = prev ? w.s - prev.e : 9;
    const chars = cur ? cur.words.map(x => x.t).join(' ').length : 0;
    const isKw = !!w.k;
    if (!cur || gap > 0.35 || chars + w.t.length + 1 > MAX_CHARS || (isKw && cur.words.some(x => x.k) && cur.words.length >= 2)) {
      cur = {words: [], s: w.s, e: w.e}; pages.push(cur);
    }
    cur.words.push(w); cur.e = w.e;
  });
  pages.forEach((p, i) => { const nx = pages[i + 1]; p.e = nx ? Math.min(nx.s, p.e + 0.7) : p.e + 0.6; });
})();

export const Captions: React.FC = () => {
  const t = useT();
  const p = pages.find(pg => t >= pg.s - 0.04 && t < pg.e);
  if (!p) return null;
  return (
    <div style={{position: 'absolute', left: 40, width: 1000, top: 1480, height: 220, display: 'flex', flexWrap: 'wrap',
      justifyContent: 'center', alignContent: 'center', gap: '0 22px', filter: 'drop-shadow(0 8px 0 rgba(0,0,0,.45))'}}>
      {p.words.map((w, i) => {
        const a = back(t, w.s - 0.04, 0.22, 2.2), vis = prog(t, w.s - 0.04, 0.06);
        const kw = !!w.k, box = w.k.includes('box'), col = w.k.startsWith('r') ? C.red : C.gold2;
        const live = t >= w.s - 0.04;
        const base: React.CSSProperties = {opacity: live ? vis : 0, transform: `translateY(${(1 - a) * 26}px) scale(${0.7 + 0.3 * a})`,
          whiteSpace: 'pre', display: 'inline-block', WebkitTextStroke: kw && !box ? '0px' : '0px'};
        if (!kw) return <span key={i} style={{...base, fontFamily: F.sans, fontWeight: 900, fontSize: 74, lineHeight: 1.12,
          textTransform: 'uppercase', letterSpacing: -1, color: '#fff', textShadow: '0 0 2px #000, 0 3px 10px rgba(0,0,0,.6)'}}>{w.t}</span>;
        return <span key={i} style={{...base, fontFamily: F.pf, fontStyle: 'italic', fontWeight: 900, fontSize: 100, lineHeight: 1,
          letterSpacing: -2, color: box ? '#fff' : col, textShadow: box ? 'none' : '0 0 2px #000, 0 4px 12px rgba(0,0,0,.6)',
          ...(box ? {background: w.k.startsWith('r') ? C.mar2 : C.mar, padding: '0 18px 8px', borderRadius: 14,
            boxShadow: `0 0 0 4px ${C.ink}`} : {})}}>{w.t}</span>;
      })}
    </div>
  );
};
