/* Day 2 v2 — uncut talk, cards over video, beat-locked (112 BPM, BGM offset 98.28 s).
   Beats (reel s): 0.25 0.78 1.31 1.84 2.38 2.92 3.45 3.99 4.52 5.05 5.59 6.12 6.65 7.19 7.73 8.27 8.81 9.33 9.86 10.39
   10.92 11.46 12.0 12.53 13.06 13.6 14.14 14.67 15.2 15.73 16.27 16.81 17.34 17.88 18.41 18.94 19.47 20.01 20.55 21.09
   21.62 22.15 22.69 23.22 23.75 24.28 24.83 25.36 25.89 26.43 26.97 27.5 28.03 28.56 29.1 29.64 30.17 30.7 31.25 31.77
   32.3 32.84 33.37 33.9 34.44 34.98 35.52 36.06 36.58 37.11 37.65 38.19 38.72 39.25 39.8 40.32 40.85 41.39 41.93 42.46
   42.99 43.53 44.07 44.6 45.13 45.66 46.21 46.74 47.27 47.81 48.35 48.88 49.4 49.94 50.48 51.02 51.55 52.09 */
const DURATION = 52.6;
const LAYER = new URLSearchParams(location.search).get('layer') || 'all';
if (LAYER === 'front') document.getElementById('back').style.visibility = 'hidden';
if (LAYER === 'back') document.getElementById('front').style.visibility = 'hidden';

const $ = s => document.querySelector(s);
const tl = gsap.timeline({paused:true});
gsap.defaults({ease:'power3.out'});
const ft = (t, el, a, b) => tl.fromTo(el, a, Object.assign({immediateRender:false}, b), t);
const to = (t, el, v) => tl.to(el, v, t);
const set = (t, el, v) => tl.set(el, v, t);
const show = (t, el) => set(t, el, {autoAlpha:1});
const hide = (t, el) => set(t, el, {autoAlpha:0});
function shake(t, el, amp=10, dur=0.36){
  const pts=[[1,-.6],[-.9,.8],[.7,.9],[-.6,-.7],[.45,.3],[-.3,-.35],[.15,.2],[0,0]];
  pts.forEach((p,i)=>to(t+i*dur/pts.length, el, {x:p[0]*amp*(1-i/pts.length), y:p[1]*amp*(1-i/pts.length), duration:dur/pts.length, ease:'none'}));
}
const flash = (t, peak=.6, dur=.35, id='#flash') => ft(t, id, {opacity:peak}, {opacity:0, duration:dur, ease:'power2.out'});
function buildBurst(id, c1, c2){
  let h='';
  for(let i=0;i<32;i++){
    const a=i/32*Math.PI*2+(i%2?0.05:0), r1=240+(i%3)*25, r2=530-(i%4)*35;
    h+=`<line x1="${Math.cos(a)*r1}" y1="${Math.sin(a)*r1}" x2="${Math.cos(a)*r2}" y2="${Math.sin(a)*r2}" stroke="${i%2?c2:c1}" stroke-width="${i%3?10:16}" stroke-linecap="round"/>`;
  }
  $(id).innerHTML=h;
}
function burst(t, id, cy){ set(t, id, {top:cy-540}); ft(t, id, {opacity:1, scale:.5}, {opacity:0, scale:1.35, duration:.6, ease:'power2.out'}); }
buildBurst('#burst1', '#FFC63A', '#ffffff'); buildBurst('#burst2', '#B3261E', '#FFC63A');
// calm card in/out (slide + fade), always on a beat
function cardIn(t, el){ show(t, el); ft(t, el, {y:220, opacity:0, scale:.94}, {y:0, opacity:1, scale:1, duration:.45, ease:'back.out(1.4)'}); }
function cardOut(t, el){ to(t, el, {y:160, opacity:0, scale:.96, duration:.32, ease:'power2.in'}); set(t+.33, el, {visibility:'hidden'}); }
function behindIn(t, el, inner){ show(t, el); ft(t, inner||el, {scale:.6, opacity:0, y:60}, {scale:1, opacity:1, y:0, duration:.4, ease:'back.out(1.6)'}); }
function behindOut(t, el){ to(t, el, {opacity:0, y:-60, duration:.3, ease:'power2.in'}); }

let seed=11; const rnd=()=>{ seed=(seed*16807)%2147483647; return (seed-1)/2147483646; };
const G=$('#glitch'); const bars=[];
for(let i=0;i<12;i++){ const b=document.createElement('i'); G.appendChild(b); bars.push(b); }
function glitch(t, dur=.2, strength=.7){
  const n=Math.round(dur*30);
  for(let f=0;f<n;f++){
    const tt=t+f/30; set(tt, '#glitch', {opacity:1});
    bars.forEach((b,i)=>{
      const col=['rgba(255,40,60,.45)','rgba(0,220,255,.4)','rgba(255,198,58,.4)','rgba(255,255,255,.3)'][i%4];
      set(tt, b, {top:Math.floor(rnd()*1920), height:6+Math.floor(rnd()*50), x:(rnd()-.5)*120, background:col, opacity:rnd()<.5*strength?1:0});
    });
  }
  set(t+n/30, '#glitch', {opacity:0});
}

/* ---------- chrome ---------- */
tl.to('#progF', {scaleX:1, duration:DURATION, ease:'none'}, 0);
show(4.52, '#dayChip'); ft(4.52, '#dayChip', {x:-300}, {x:0, duration:.4, ease:'back.out(1.6)'});
to(48.2, '#dayChip', {x:-320, duration:.25, ease:'power2.in'});

/* ================= CAPTIONS ================= */
const HIDE_WIN = [[48.3, 99]];
const inHide = t => HIDE_WIN.some(([a,b])=>t>=a && t<b);
const clean = s => s.replace(/[.,!?]/g,'');
(function(){
  const W=window.WORDS.filter(w=>!inHide(w.s)), pages=[]; let cur=null;
  W.forEach((w,i)=>{
    const txt=clean(w.t); if(!txt) return;
    const prev=W[i-1], gap=prev? w.s-prev.e : 9;
    const chars=cur? cur.words.map(x=>x.txt).join(' ').length : 0;
    const prevP=prev && /[.,!?]$/.test(prev.t);
    const boxHere=w.k && w.k.includes('box');
    if(!cur || cur.words.length>=3 || gap>0.5 || prevP || chars+txt.length+1>16 || (boxHere && cur.words.length>=2)){ cur={words:[]}; pages.push(cur); }
    cur.words.push({txt, s:w.s, e:w.e, k:w.k});
  });
  const cap=$('#cap');
  pages.forEach((p,pi)=>{
    const el=document.createElement('div'); el.className='page';
    p.words.forEach(w=>{
      const s=document.createElement('span'); const parts=(w.k||'').split(' ').filter(Boolean);
      if(parts.includes('box')) s.className='w kw box';
      else s.className='w st'+(parts.length?' kw c-'+parts[0]:'');
      s.textContent=parts.length? w.txt.toLowerCase() : w.txt.toUpperCase(); s.dataset.t=s.textContent;
      el.appendChild(s); w.el=s;
    });
    cap.appendChild(el);
    const t0=p.words[0].s-0.04, next=pages[pi+1];
    let t1=p.words[p.words.length-1].e+0.5;
    if(next) t1=Math.min(t1, next.words[0].s-0.04);
    HIDE_WIN.forEach(([a,b])=>{ if(t0<a && t1>a) t1=a; });
    show(t0, el); hide(t1, el);
    p.words.forEach(w=>{
      const big=!!w.k;
      ft(Math.max(t0, w.s-0.03), w.el, {opacity:0, scale:big?1.5:.7, y:big?0:18, rotation:big?-4:0},
        {opacity:1, scale:1, y:0, rotation:big?-2:0, duration:big?.24:.16, ease:big?'back.out(2)':'back.out(2.2)'});
    });
  });
})();

/* ================= HOOK card 0.25 – 4.52 ================= */
cardIn(0.25, '#hk2');
ft(0.25, '#hk2 .pill', {y:-40, opacity:0}, {y:0, opacity:1, duration:.4, ease:'back.out(2)'});
ft(0.30, '#hkA', {x:-80, opacity:0}, {x:0, opacity:1, duration:.4});
ft(0.78, '#hkB', {x:-80, opacity:0}, {x:0, opacity:1, duration:.4});
set(0, '#hkC', {opacity:0});
ft(1.31, '#hkC', {scale:1.8, opacity:0, rotation:-6}, {scale:1, opacity:1, rotation:-2, duration:.3, ease:'back.out(1.8)'});
ft(1.84, '#hk2u', {scaleX:0}, {scaleX:1, duration:.4});
ft(0.78, '#hk2mini', {scale:0, rotation:20}, {scale:1, rotation:3, duration:.4, ease:'back.out(2)'});
to(2.38, '#hk2mini .nw', {clipPath:'inset(0 0% 0 0)', duration:.3, ease:'power3.inOut'});
ft(2.92, '#hk2seal', {scale:2.4, opacity:0, rotation:-40}, {scale:1, opacity:1, rotation:-12, duration:.2, ease:'power4.in'});
shake(3.1, '#hk2', 6, .25);
cardOut(4.52, '#hk2');

/* ================= "changes" behind 5.32 – 7.73 ================= */
behindIn(5.32, '#chgBack', '#chgBack div');
to(5.8, '#chgBack div', {scale:1.05, duration:1.9, ease:'none'});
behindOut(7.73, '#chgBack');

/* ================= BEFORE / AFTER browser card 8.27 – 13.6 ================= */
cardIn(8.27, '#br2');
ft(8.40, '#br2Lbl1', {x:-120, opacity:0}, {x:0, opacity:1, duration:.35, ease:'back.out(2)'});
to(9.33, '#baOldCol', {y:-140, duration:1.0, ease:'power2.inOut'});
to(10.58, '#br2Strike', {scaleX:1, rotation:-6, duration:.25, ease:'power3.out'});
set(11.44, '#br2Strike', {opacity:0});
to(11.46, '#baNewWrap', {clipPath:'inset(0 0 0 0%)', duration:.4, ease:'power3.inOut'});
ft(11.46, '#baWipe', {left:'100%'}, {left:'-3%', duration:.4, ease:'power3.inOut'});
set(11.87, '#baWipe', {opacity:0});
flash(11.8, .3, .3, '#flashG');
set(11.5, '#br2Lbl1', {opacity:0});
ft(11.5, '#br2Lbl2', {opacity:0, scale:1.6}, {opacity:1, scale:1, duration:.25, ease:'back.out(2)'});
to(12.0, '#baNewCol', {y:-420, duration:1.3, ease:'power2.inOut'});
ft(12.0, '#br2Tiger', {opacity:0, y:200, rotation:25}, {opacity:1, y:0, rotation:7, duration:.45, ease:'back.out(1.6)'});
ft(12.53, '#br2Seal', {opacity:0, scale:2.4, rotation:-40}, {opacity:1, scale:1, rotation:-10, duration:.2, ease:'power4.in'});
cardOut(13.6, '#br2');

/* ================= PROBLEMS behind 13.54 – 16.27 ================= */
behindIn(13.54, '#probBack', '#probTxt');
to(13.95, '#probTxt', {scale:1.06, duration:2.3, ease:'none'});
behindOut(16.27, '#probBack');

/* ================= NOT RESPONDING card 14.14 – 21.09 ================= */
cardIn(14.14, '#nr');
tl.to('#nrSpin', {rotation:360*12, duration:6.9, ease:'none'}, 14.14);
set(14.1, '#nrTitle', {opacity:0});
set(15.42, '#nrTitle', {opacity:1});
glitch(15.42, .2, .7); shake(15.44, '#nr', 12, .35);
const pct=$('#nrPct'); const pv={v:4};
set(17.05, '#nrBig', {textContent:'still loading…'});
ft(17.05, '#nrBig', {color:'#B3261E'}, {color:'#1E1612', duration:.5});
[17.34,17.88,18.41,18.94].forEach((t,i)=>{
  tl.to(pv, {v:4+(i+1)*2, duration:.12, ease:'none', onUpdate:()=>{ pct.textContent=Math.round(pv.v)+'%  · still waiting…'; }}, t);
  to(t, '#nrBar', {scaleX:.04+(i+1)*.02, duration:.12, ease:'none'});
});
const IMP=19.84;
to(IMP, '#nrBar', {scaleX:1, duration:.3, ease:'power3.in', background:'linear-gradient(90deg,#F0A020,#FFC63A)'});
tl.to(pv, {v:100, duration:.3, ease:'power3.in', onUpdate:()=>{ pct.textContent=Math.round(pv.v)+'%'; }}, IMP);
set(IMP+.32, '#nrPct', {textContent:'100% · loads instantly ⚡', color:'#8E1B1B'});
set(IMP+.3, '#nrTitle', {textContent:'✓ Loaded', color:'#2f8f3a'});
set(IMP+.3, '#nrBig', {textContent:'Fast. Finally.'});
set(IMP+.3, '#nrSpin', {borderColor:'#F0A020'});
ft(20.01, '#nrStamp', {scale:2.4, opacity:0, rotation:-30}, {scale:1, opacity:1, rotation:-10, duration:.2, ease:'power4.in'});
burst(20.03, '#burst1', 1220); flash(20.01, .25, .3, '#flashG');
cardOut(21.09, '#nr');

/* ================= MOBILE 21.09 – 25.89 (screen rec = the FIXED site) ================= */
show(21.09, '#mb2');
ft(21.09, '#phone2', {y:700, rotation:10}, {y:0, rotation:-4, duration:.5, ease:'back.out(1.3)'});
behindIn(21.34, '#mobBack', '#mobBack div');
behindOut(23.22, '#mobBack');
['#mc1','#mc2','#mc3','#mbBefore'].forEach(id=>set(0, id, {opacity:0}));
ft(21.62, '#mbBefore', {x:200, opacity:0}, {x:0, opacity:1, rotation:-2, duration:.4, ease:'back.out(1.8)'});
to(23.75, '#mbBefore', {x:-150, opacity:0, duration:.25, ease:'power2.in'});
[['#mc1',23.75],['#mc2',24.28],['#mc3',24.83]].forEach(([id,t],i)=>ft(t, id, {scale:.4, opacity:0, rotation:i%2?8:-8}, {scale:1, opacity:1, rotation:i%2?2:-2, duration:.35, ease:'back.out(2.2)'}));
to(25.89, '#mb2', {y:300, opacity:0, duration:.35, ease:'power2.in'});
set(26.25, '#mb2', {visibility:'hidden'});
window.SCR = t => (t<21.0 || t>26.3) ? null : Math.max(1, Math.min(150, 1 + Math.floor((t-21.09)*30)));

/* ================= UI/UX 26.43 – 28.56 ================= */
behindIn(26.46, '#uxBack', '#uxTxt');
to(26.9, '#uxTxt', {scale:1.05, duration:1.6, ease:'none'});
behindOut(28.56, '#uxBack');
show(26.43, '#uxTiger'); ft(26.43, '#uxTiger', {x:-400, rotation:-30}, {x:0, rotation:-9, duration:.5, ease:'back.out(1.4)'});
show(26.97, '#uxSeal'); ft(26.97, '#uxSeal', {scale:2.2, opacity:0, rotation:50}, {scale:1, opacity:1, rotation:12, duration:.22, ease:'power4.in'});
to(28.56, '#uxTiger', {x:-400, rotation:-25, duration:.3, ease:'power2.in'});
to(28.56, '#uxSeal', {x:300, opacity:0, duration:.3, ease:'power2.in'});

/* ================= WINDOWS -> LINUX card 32.84 – 36.58 ================= */
const WIN=33.88, TOO=34.18, DROP=34.40;
cardIn(32.84, '#wl2');
ft(32.9, '#winT2', {x:60, opacity:0}, {x:0, opacity:1, duration:.4});
ft(WIN, '#win2', {scale:1.25}, {scale:1, duration:.35, ease:'back.out(2.5)'});
document.querySelectorAll('#crack2 path').forEach((pa,i)=>{ pa.style.strokeDasharray=400; set(0, pa, {strokeDashoffset:400}); to(TOO-.02+i*.015, pa, {strokeDashoffset:0, duration:.1, ease:'power2.out'}); });
set(TOO-.02, '#crack2', {opacity:1});
shake(TOO, '#wl2', 12, .2); glitch(TOO, .14, .6);
set(TOO+.06, '#bsod2', {opacity:1}); set(DROP-.02, '#bsod2', {opacity:0});
// DROP on "Linux"
flash(DROP, .7, .35);
set(DROP, '#crack2', {opacity:0}); set(DROP, '#winT2', {opacity:0});
[['#p1',-420,-380,-70],['#p2',460,-380,60],['#p3',-440,380,-50],['#p4',440,420,80]].forEach(([id,x,y,r])=>to(DROP, id, {x, y, rotation:r, opacity:0, transformOrigin:'50% 50%', duration:.5, ease:'power3.out'}));
(function(){
  const box=$('#shards');
  for(let i=0;i<18;i++){
    const d=document.createElement('div'); const s=24+rnd()*60;
    d.style.cssText=`position:absolute;left:${260-s/2}px;top:${1230-s/2}px;width:${s}px;height:${s}px;background:${i%3?'#0A74DA':'#6fb6ff'};clip-path:polygon(${rnd()*40}% 0,100% ${rnd()*50}%,${50+rnd()*50}% 100%,0 ${40+rnd()*60}%)`;
    box.appendChild(d); set(0, d, {opacity:0});
    const a=rnd()*Math.PI*2, r=350+rnd()*600;
    ft(DROP, d, {opacity:1, x:0, y:0, rotation:0}, {x:Math.cos(a)*r, y:Math.sin(a)*r, rotation:(rnd()-.5)*600, opacity:0, duration:.8+rnd()*.3, ease:'power3.out'});
  }
})();
to(DROP, '#wl2', {background:'radial-gradient(ellipse at 30% 40%,#5a3b0b 0%,#140d05 75%)', boxShadow:'0 0 0 4px #FFC63A,0 26px 50px rgba(0,0,0,.55)', duration:.1});
ft(DROP, '#tux2', {y:260, opacity:0, scale:.5}, {y:0, opacity:1, scale:1, duration:.4, ease:'back.out(2)'});
ft(DROP+.12, '#lin2', {scale:1.7, opacity:0, rotation:-6}, {scale:1, opacity:1, rotation:-2, duration:.3, ease:'back.out(1.8)'});
burst(DROP+.1, '#burst1', 1150);
shake(DROP+.05, '#wl2', 12, .35);
to(34.98, '#tux2', {y:-14, duration:.53, ease:'sine.inOut', yoyo:true, repeat:2});
cardOut(36.58, '#wl2');

/* ================= TERMINAL card 37.11 – 44.6 ================= */
cardIn(37.11, '#term');
ft(37.4, '#termTux', {y:180, opacity:0}, {y:0, opacity:1, duration:.4, ease:'back.out(2)'});
set(37.11, '#T1', {opacity:1});
(function(){
  const typed=$('#tType'), cmd='"help me switch to linux"', p={n:0};
  tl.to(p, {n:cmd.length, duration:.9, ease:'none', onUpdate:()=>{ typed.textContent=cmd.slice(0, Math.floor(p.n+.001)); }}, 37.25);
  for(let t=37.1;t<44.6;t+=.535){ set(t,'#tCur',{opacity:1}); set(t+.27,'#tCur',{opacity:0}); }
})();
[['#T2',40.36],['#T3',40.85],['#T5',42.26]].forEach(([id,t])=>ft(t, id, {opacity:0, x:-30}, {opacity:1, x:0, duration:.25}));
ft(40.36, '#T2 .ok', {scale:2.2}, {scale:1, duration:.3, ease:'back.out(3)'});
ft(40.85, '#T3 .ok', {scale:2.2}, {scale:1, duration:.3, ease:'back.out(3)'});
(function(){
  const el=$('#tCd'), big=$('#cdNum'), p={s:48*3600};
  const fmt=s=>{ s=Math.max(0,Math.round(s)); const h=Math.floor(s/3600), m=Math.floor(s%3600/60), x=s%60; return [h,m,x].map(v=>String(v).padStart(2,'0')).join(':'); };
  tl.to(p, {s:48*3600-3, duration:2.9, ease:'steps(3)', onUpdate:()=>{ el.textContent=fmt(p.s); big.textContent=fmt(p.s); }}, 42.26);
})();
show(42.99, '#cd');
ft(42.99, '#cd', {y:-120, opacity:0}, {y:0, opacity:1, duration:.4, ease:'back.out(1.8)'});
cardOut(44.6, '#term');
to(45.13, '#cd', {y:-120, opacity:0, duration:.3, ease:'power2.in'});

/* ================= DAY 2 behind 46.04 – 47.81 ================= */
behindIn(46.04, '#d2Back', '#d2Txt');
ft(46.2, '#d2Txt', {color:'rgba(255,198,58,0)'}, {color:'rgba(255,198,58,1)', duration:.2});
behindOut(47.81, '#d2Back');

/* ================= END CARD 48.35 – 52.6 ================= */
const END=48.35;
(function(){
  const box=$('#dots');
  for(let i=1;i<=30;i++){
    const d=document.createElement('div'); d.className='dt30'+(i===1?' on':''); d.textContent=i; box.appendChild(d);
    set(END-.01, d, {scale:0});
    ft(END+.53+i*.015, d, {scale:0}, {scale:1, duration:.25, ease:'back.out(2.5)'});
    if(i===2){ set(49.4, d, {backgroundColor:'#F0A020'}); ft(49.4, d, {scale:1.8}, {scale:1, duration:.4, ease:'back.out(3)'}); }
  }
})();
show(END, '#end'); ft(END, '#end', {opacity:0}, {opacity:1, duration:.35, ease:'power2.out'});
['#next','#endTux','#follow','#hand','#endOf','#endDay'].forEach(id=>set(END-.01, id, {opacity:0}));
ft(END+.05, '#endDay', {scale:1.8, opacity:0, rotation:-6}, {scale:1, opacity:1, rotation:-3, duration:.35, ease:'back.out(1.6)'});
ft(END+.3, '#endOf', {y:30, opacity:0}, {y:0, opacity:1, duration:.35});
ft(49.94, '#next', {y:300, opacity:0}, {y:0, opacity:1, duration:.45, ease:'back.out(1.4)'});
ft(50.48, '#endTux', {y:140, opacity:0, rotation:20}, {y:0, opacity:1, rotation:-6, duration:.45, ease:'back.out(2)'});
ft(51.02, '#follow', {y:100, opacity:0}, {y:0, opacity:1, duration:.4, ease:'back.out(1.8)'});
ft(51.3, '#hand', {opacity:0, x:100, y:140}, {opacity:1, x:0, y:0, duration:.3});
to(51.55, '#hand', {scale:.85, duration:.08, yoyo:true, repeat:1});
to(51.57, '#fBtn', {scale:.93, duration:.08, yoyo:true, repeat:1});
set(51.65, '#fBtn', {textContent:'✓ Following', background:'#F0A020', color:'#1E1612', boxShadow:'0 10px 0 #9c6510'});
burst(51.65, '#burst1', 1590);

/* ================= seek / ready ================= */
const scrImg=$('#scrImg'); const SCR_CACHE={};
for(let i=1;i<=150;i++){ const im=new Image(); im.src=`assets/scr2/f_${String(i).padStart(3,'0')}.jpg`; SCR_CACHE[i]=im; }
let lastScr=-1;
window.seek = async t => {
  tl.seek(t, false);
  const f=window.SCR(t);
  if(f && f!==lastScr){ lastScr=f; scrImg.src=SCR_CACHE[f].src; try{ await scrImg.decode(); }catch(e){} }
};
window.DURATION = DURATION;
Promise.all([document.fonts.ready, ...Object.values(SCR_CACHE).map(im=>im.decode().catch(()=>{})),
  ...[...document.images].map(im=>im.decode().catch(()=>{}))]).then(()=>{ tl.seek(0); window.READY=true; });
