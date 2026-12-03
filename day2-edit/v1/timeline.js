/* Day 2 overlay timeline. All times = reel seconds (cut2.mov time). */
const DURATION = 34.6;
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
function shake(t, el, amp=16, dur=0.42){
  const pts=[[1,-.6],[-.9,.8],[.7,.9],[-.6,-.7],[.45,.3],[-.3,-.35],[.15,.2],[0,0]];
  pts.forEach((p,i)=>to(t+i*dur/pts.length, el, {x:p[0]*amp*(1-i/pts.length), y:p[1]*amp*(1-i/pts.length), duration:dur/pts.length, ease:'none'}));
}
const flash = (t, peak=.85, dur=.35, id='#flash') => ft(t, id, {opacity:peak}, {opacity:0, duration:dur, ease:'power2.out'});
function buildBurst(id, c1, c2){
  let h='';
  for(let i=0;i<32;i++){
    const a=i/32*Math.PI*2+(i%2?0.05:0), r1=240+(i%3)*25, r2=530-(i%4)*35;
    h+=`<line x1="${Math.cos(a)*r1}" y1="${Math.sin(a)*r1}" x2="${Math.cos(a)*r2}" y2="${Math.sin(a)*r2}" stroke="${i%2?c2:c1}" stroke-width="${i%3?10:16}" stroke-linecap="round"/>`;
  }
  $(id).innerHTML=h;
}
function burst(t, id, cy){ set(t, id, {top:cy-540}); ft(t, id, {opacity:1, scale:.5}, {opacity:0, scale:1.4, duration:.55, ease:'power2.out'}); }
buildBurst('#burst1', '#FFC63A', '#ffffff'); buildBurst('#burst2', '#B3261E', '#FFC63A');
// zoom-through exit for a full-screen takeover
function exitZoom(t, el){ to(t, el, {scale:1.6, opacity:0, filter:'blur(14px)', duration:.22, ease:'power3.in'}); set(t+.23, el, {visibility:'hidden'}); }
function enterTake(t, el){ show(t, el); ft(t, el, {scale:.82, opacity:0, filter:'blur(12px)'}, {scale:1, opacity:1, filter:'blur(0px)', duration:.24, ease:'power3.out'}); }

/* ---------- deterministic glitch bars ---------- */
let seed=11; const rnd=()=>{ seed=(seed*16807)%2147483647; return (seed-1)/2147483646; };
const G=$('#glitch'); const bars=[];
for(let i=0;i<14;i++){ const b=document.createElement('i'); G.appendChild(b); bars.push(b); }
function glitch(t, dur=.3, strength=1){
  const n=Math.round(dur*30);
  for(let f=0;f<n;f++){
    const tt=t+f/30;
    set(tt, '#glitch', {opacity:1});
    bars.forEach((b,i)=>{
      const on=rnd()<.55*strength;
      const col=['rgba(255,40,60,.55)','rgba(0,220,255,.5)','rgba(255,198,58,.5)','rgba(255,255,255,.35)'][i%4];
      set(tt, b, {top:Math.floor(rnd()*1920), height:6+Math.floor(rnd()*70), x:(rnd()-.5)*160, background:col, opacity:on?1:0});
    });
  }
  set(t+n/30, '#glitch', {opacity:0});
}

/* ---------- persistent chrome ---------- */
tl.to('#progF', {scaleX:1, duration:DURATION, ease:'none'}, 0);
show(2.62, '#dayChip'); ft(2.62, '#dayChip', {x:-300}, {x:0, duration:.35, ease:'back.out(1.8)'});
to(31.2, '#dayChip', {x:-320, duration:.2, ease:'power2.in'});

/* ================= CAPTIONS ================= */
const HIDE_WIN = [[14.45,18.0],[21.9,22.8],[31.25,99]];
const inHide = t => HIDE_WIN.some(([a,b])=>t>=a && t<b);
const clean = s => s.replace(/[.,!?]/g,'');
(function(){
  const W=window.WORDS, pages=[]; let cur=null;
  W.forEach((w,i)=>{
    const txt=clean(w.t); if(!txt) return;
    const prev=W[i-1], gap=prev? w.s-prev.e : 9;
    const chars=cur? cur.words.map(x=>x.txt).join(' ').length : 0;
    const prevP=prev && /[.,!?]$/.test(prev.t);
    const kwHere=w.k && w.k.includes('box');
    if(!cur || cur.words.length>=3 || gap>0.45 || prevP || chars+txt.length+1>15 || (kwHere && cur.words.length>=2)){ cur={words:[]}; pages.push(cur); }
    cur.words.push({txt, s:w.s, e:w.e, k:w.k});
  });
  const cap=$('#cap');
  pages.forEach((p,pi)=>{
    const el=document.createElement('div'); el.className='page';
    p.words.forEach(w=>{
      const s=document.createElement('span');
      const parts=(w.k||'').split(' ').filter(Boolean);
      s.className='w st'+(parts.length?' kw c-'+parts[0]+(parts.includes('box')?' box':''):'');
      if(parts.includes('box')) s.className='w kw box';
      s.textContent=parts.length? w.txt.toLowerCase() : w.txt.toUpperCase(); s.dataset.t=s.textContent;
      el.appendChild(s); w.el=s;
    });
    cap.appendChild(el);
    const t0=p.words[0].s-0.04, next=pages[pi+1];
    let t1=p.words[p.words.length-1].e+0.45;
    if(next) t1=Math.min(t1, next.words[0].s-0.04);
    HIDE_WIN.forEach(([a,b])=>{ if(t0<a && t1>a) t1=a; });
    show(t0, el); hide(t1, el);
    p.words.forEach(w=>{
      const big=!!w.k;
      ft(Math.max(t0, w.s-0.03), w.el, {opacity:0, scale:big?1.8:.55, y:big?0:24, rotation:big?-5:0},
        {opacity:1, scale:1, y:0, rotation:big?-2:0, duration:big?.2:.14, ease:big?'back.out(2.2)':'back.out(2.6)'});
    });
  });
})();

/* ================= HOOK 0 – 2.62 ================= */
show(0, '#hook');
flash(0, .7, .25);
ft(0.02, '#hkDay', {y:-80, opacity:0}, {y:0, opacity:1, duration:.3, ease:'back.out(2)'});
ft(0.10, '#hkL1', {x:-700, skewX:-18, opacity:0}, {x:0, skewX:0, opacity:1, duration:.3, ease:'power4.out'});
ft(0.24, '#hkL2', {x:700, skewX:18, opacity:0}, {x:0, skewX:0, opacity:1, duration:.3, ease:'power4.out'});
ft(0.20, '#hkBrowser', {y:500, rotation:6, opacity:0}, {y:0, rotation:-2, opacity:1, duration:.4, ease:'back.out(1.4)'});
ft(0.30, '#hkLblOld', {scale:0}, {scale:1, duration:.25, ease:'back.out(2.5)'});
tl.to('#hkSpin', {rotation:360*5, duration:1.4, ease:'none'}, 0.2);
ft(0.55, '#hkLag', {scale:1.6, opacity:0}, {scale:1, opacity:1, duration:.15, ease:'power4.in'});
glitch(0.62, .2, .8); shake(0.62, '#hkBrowser', 14, .3);
glitch(1.05, .16, .7); shake(1.05, '#hkBrowser', 10, .25);
// the SNAP: old -> new
const SNAP=1.42;
ft(SNAP-.08, '#hkSlash', {opacity:1, x:-900}, {x:900, duration:.24, ease:'power2.inOut'});
to(SNAP, '#hkNew', {clipPath:'inset(0 0% 0 0)', duration:.18, ease:'power4.inOut'});
set(SNAP+.02, '#hkUrl', {color:'#8E1B1B', fontWeight:800});
to(SNAP, '#hkBrowser', {rotation:2, scale:1.04, duration:.2, ease:'back.out(3)'});
flash(SNAP+.1, .6, .25, '#flashG');
set(SNAP+.05, '#hkLblOld', {opacity:0});
ft(SNAP+.05, '#hkLblNew', {opacity:0, scale:2}, {opacity:1, scale:1, duration:.18, ease:'power4.in'});
ft(SNAP+.28, '#hkL3', {scale:2.4, opacity:0, rotation:-8}, {scale:1, opacity:1, rotation:-3, duration:.2, ease:'power4.out'});
shake(SNAP+.46, '#hook', 18, .38);
ft(SNAP+.5, '#hkUnder', {scaleX:0}, {scaleX:1, duration:.3, ease:'power3.out'});
ft(SNAP+.42, '#hkSeal', {scale:3, opacity:0, rotation:-40}, {scale:1, opacity:1, rotation:-12, duration:.16, ease:'power4.in'});
to(1.95, '#hkTop', {scale:1.04, duration:.65, ease:'none'});
exitZoom(2.62, '#hook');
set(0, '#hkL3', {opacity:0});

/* ================= "a lot of changes" behind-text 2.62 – 4.62 ================= */
// (uses the probTxt style element via a dedicated clone)
const chg=document.createElement('div'); chg.id='chgBack'; chg.className='abs cx hide'; chg.style.top='230px';
chg.innerHTML='<div style="font-family:PF;font-weight:900;font-style:italic;font-size:270px;line-height:.9;letter-spacing:-9px;color:#fff;text-shadow:0 10px 0 rgba(0,0,0,.25),0 0 60px rgba(255,198,58,.5)">changes</div>';
$('#back').appendChild(chg);
show(3.62, chg); ft(3.62, chg, {scale:.4, opacity:0, y:120}, {scale:1, opacity:1, y:0, duration:.3, ease:'back.out(1.8)'});
to(4.45, chg, {opacity:0, scale:1.15, duration:.18, ease:'power2.in'});

/* ================= BEFORE / AFTER 4.62 – 8.24 ================= */
enterTake(4.62, '#ba');
ft(4.66, '#baTitle', {y:60, opacity:0}, {y:0, opacity:1, duration:.3, ease:'back.out(2)'});
ft(4.62, '#baBrowser', {y:900, rotation:-4}, {y:0, rotation:0, duration:.42, ease:'power4.out'});
ft(4.80, '#baLbl1', {x:-400}, {x:0, duration:.28, ease:'back.out(2)'});
set(5.10, '#baLbl1', {top:380});
set(4.6, '#baLbl1', {top:380}); set(4.6, '#baLbl2', {top:380});
to(5.12, '#baOldCol', {y:-30, duration:.9, ease:'power1.inOut'});
to(6.10, '#baOldCol', {y:-120, duration:.35, ease:'power3.inOut'});
shake(6.14, '#baBrowser', 8, .25);
to(6.62, '#baStrike', {scaleX:1, rotation:-8, duration:.18, ease:'power4.out'});
// wipe to new on "new" 7.34
const NEW=7.30;
set(NEW-.02, '#baStrike', {opacity:0});
to(NEW, '#baNewWrap', {clipPath:'inset(0 0 0 0%)', duration:.32, ease:'power4.inOut'});
ft(NEW, '#baWipe', {left:'100%'}, {left:'-3%', duration:.32, ease:'power4.inOut'});
set(NEW+.33, '#baWipe', {opacity:0});
flash(NEW+.3, .45, .25, '#flashG');
set(NEW+.05, '#baLbl1', {opacity:0});
ft(NEW+.08, '#baLbl2', {opacity:0, scale:2.2}, {opacity:1, scale:1, duration:.16, ease:'power4.in'});
to(NEW+.36, '#baNewCol', {y:-560, duration:.6, ease:'power3.inOut'});
ft(7.62, '#baTiger', {opacity:0, y:500, rotation:30}, {opacity:1, y:0, rotation:7, duration:.35, ease:'back.out(1.6)'});
ft(7.90, '#baSeal', {opacity:0, scale:3, rotation:-50}, {opacity:1, scale:1, rotation:-10, duration:.15, ease:'power4.in'});
shake(8.04, '#ba', 14, .25);
exitZoom(8.24, '#ba');

/* ================= PROBLEMS / LAG / SLOW / FIXED 8.3 – 14.4 ================= */
show(8.86, '#probBack');
ft(8.86, '#probTxt', {scale:2.2, opacity:0, rotation:-6}, {scale:1, opacity:1, rotation:-3, duration:.22, ease:'power4.out'});
to(9.2, '#probTxt', {scale:1.08, duration:2.6, ease:'none'});
to(11.85, '#probBack', {opacity:0, y:-80, duration:.22, ease:'power2.in'});

show(9.80, '#nr');
ft(9.80, '#nr', {y:400, opacity:0, scale:.85}, {y:0, opacity:1, scale:1, duration:.35, ease:'back.out(1.6)'});
tl.to('#nrSpin', {rotation:360*8, duration:4.2, ease:'none'}, 9.8);
set(9.8, '#nrTitle', {opacity:0});
// "lag" 10.80
set(10.78, '#nrTitle', {opacity:1});
glitch(10.78, .3, 1); shake(10.8, '#nr', 22, .45);
ft(10.8, '#nr', {filter:'grayscale(1) contrast(1.4)'}, {filter:'grayscale(0) contrast(1)', duration:.5, ease:'none'});
// stutter: bar hiccups
const pct=$('#nrPct'); const pv={v:4};
tl.to(pv, {v:12, duration:1.2, ease:'steps(4)', onUpdate:()=>{ pct.textContent=Math.round(pv.v)+'%  · 9.8s and counting…'; }}, 11.6);
to(11.6, '#nrBar', {scaleX:.12, duration:1.2, ease:'steps(4)'});
set(12.18, '#nrBig', {textContent:'still loading…'});
ft(12.18, '#nrBig', {scale:1.3, color:'#B3261E'}, {scale:1, color:'#1E1612', duration:.3, ease:'back.out(2)'});
// "improved" 13.70
const IMP=13.68;
to(IMP, '#nrBar', {scaleX:1, duration:.28, ease:'power4.in', background:'linear-gradient(90deg,#F0A020,#FFC63A)'});
tl.to(pv, {v:100, duration:.28, ease:'power4.in', onUpdate:()=>{ pct.textContent=Math.round(pv.v)+'%'; }}, IMP);
set(IMP+.3, '#nrPct', {textContent:'100% · loaded instantly ⚡', color:'#8E1B1B'});
set(IMP+.28, '#nrTitle', {textContent:'✓ Loaded', color:'#2f8f3a'});
set(IMP+.28, '#nrBig', {textContent:'Fast. Finally.'});
set(IMP+.28, '#nrSpin', {borderColor:'#F0A020'});
ft(IMP+.3, '#nrStamp', {scale:3, opacity:0, rotation:-30}, {scale:1, opacity:1, rotation:-10, duration:.14, ease:'power4.in'});
burst(IMP+.32, '#burst1', 1140); flash(IMP+.3, .4, .25, '#flashG');
shake(IMP+.4, '#nr', 14, .3);
to(14.36, '#nr', {y:420, opacity:0, duration:.2, ease:'power2.in'});

/* ================= MOBILE 14.45 – 18.0 ================= */
enterTake(14.45, '#mob');
ft(14.45, '#phone', {y:1100, rotation:8}, {y:0, rotation:-2, duration:.4, ease:'power4.out'});
set(14.45, '#phone .scr', {filter:'grayscale(1) brightness(.85)'});
const mk=$('#mobBig .kicker');
set(14.45, mk, {textContent:'MY SITE DIDN’T LOAD WELL ON'});
ft(14.5, mk, {y:-40, opacity:0}, {y:0, opacity:1, duration:.25});
ft(15.86, '#mobBig .a', {scale:2.6, opacity:0, rotation:-8}, {scale:1, opacity:1, rotation:-3, duration:.2, ease:'power4.out'});
set(14.4, '#mobBig .a', {opacity:0});
shake(16.05, '#mob', 14, .3);
const mx=document.createElement('div'); mx.id='mobX2'; mx.className='chk'; mx.style.cssText='left:250px;top:1700px;background:#B3261E;color:#fff';
mx.innerHTML='<span class="ok" style="background:#fff;color:#B3261E;font-size:34px">✕</span>Lagging &amp; broken'; $('#mob').appendChild(mx);
ft(15.0, mx, {scale:0, rotation:-10}, {scale:1, rotation:-3, duration:.25, ease:'back.out(2.4)'});
glitch(15.3, .18, .5);
// "now everything is possible" 16.86
const NOW=16.84;
to(NOW, '#phone .scr', {filter:'grayscale(0) brightness(1)', duration:.25});
to(NOW, mx, {scale:0, opacity:0, duration:.15, ease:'power2.in'});
set(NOW, mk, {textContent:'NOW EVERYTHING WORKS ON'});
ft(NOW, mk, {scale:1.25, color:'#8E1B1B'}, {scale:1, color:'#1E1612', duration:.3});
flash(NOW, .35, .2, '#flashG');
['#mc1','#mc2','#mc3'].forEach((id,i)=>{ set(0, id, {opacity:0}); ft(NOW+.12+i*.2, id, {scale:0, opacity:0, rotation:i%2?10:-10}, {scale:1, opacity:1, rotation:i%2?3:-3, duration:.28, ease:'back.out(2.6)'}); });
to(NOW, '#phone', {rotation:2, scale:1.03, duration:.6, ease:'power2.out'});
exitZoom(17.98, '#mob');
// screen-recording frame driver (handled in seek)
window.SCR = t => {
  if(t<14.45 || t>18.1) return null;
  if(t<NOW) return 1 + Math.floor((t-14.45)/0.45)*4;          // stuttering, laggy
  return Math.min(240, 22 + Math.floor((t-NOW)*30*3.2));       // buttery fast scroll
};

/* ================= UI/UX 18.0 – 20.2 ================= */
show(19.1, '#uxBack');
ft(19.1, '#uxTxt', {scale:.3, opacity:0, y:200}, {scale:1, opacity:1, y:0, duration:.32, ease:'back.out(1.7)'});
to(19.45, '#uxTxt', {scale:1.06, duration:.9, ease:'none'});
to(20.22, '#uxBack', {opacity:0, scale:1.2, duration:.2, ease:'power2.in'});
show(19.12, '#uxTiger'); ft(19.12, '#uxTiger', {x:-500, rotation:-40}, {x:0, rotation:-9, duration:.4, ease:'back.out(1.5)'});
show(19.34, '#uxSeal'); ft(19.34, '#uxSeal', {scale:3, opacity:0, rotation:60}, {scale:1, opacity:1, rotation:12, duration:.15, ease:'power4.in'});
shake(19.5, '#uxSeal', 10, .25);
to(20.22, '#uxTiger', {x:-500, rotation:-30, duration:.25, ease:'power2.in'});
to(20.22, '#uxSeal', {x:400, opacity:0, duration:.25, ease:'power2.in'});

/* ================= WINDOWS -> LINUX 21.54 – 23.32 ================= */
const SW=21.54, WIN=21.94, TOO=22.26, DROP=22.52;
enterTake(SW, '#wl');
set(SW, '#winWrap', {opacity:0}); set(SW, '#tuxWrap', {opacity:0}); set(SW, '#linTxt', {opacity:0}); set(SW, '#winTxt', {opacity:0});
ft(WIN-.13, '#winWrap', {scale:2.6, opacity:0}, {scale:1, opacity:1, duration:.13, ease:'power3.in'});
set(WIN, '#winWrap', {opacity:1});
ft(WIN+.04, '#winTxt', {y:60, opacity:0}, {y:0, opacity:1, duration:.2, ease:'back.out(2)'});
shake(WIN+.1, '#winWrap', 16, .3);
// cracks on "to"
ft(TOO-.04, '#crack', {opacity:0}, {opacity:1, duration:.05});
document.querySelectorAll('#crack path').forEach((pa,i)=>{ pa.style.strokeDasharray=400; set(0, pa, {strokeDashoffset:400}); to(TOO-.04+i*.012, pa, {strokeDashoffset:0, duration:.12, ease:'power2.out'}); });
shake(TOO, '#winWrap', 26, .25);
glitch(TOO, .22, 1);
// BSOD blink
set(TOO+.08, '#bsod', {opacity:1}); set(TOO+.2, '#bsod', {opacity:0});
// THE DROP on "Linux"
flash(DROP, 1, .4);
set(DROP, '#crack', {opacity:0}); set(DROP, '#winTxt', {opacity:0});
[['#p1',-520,-640,-70],['#p2',560,-600,60],['#p3',-600,620,-50],['#p4',540,700,80]].forEach(([id,x,y,r])=>{
  to(DROP, id, {x, y, rotation:r, opacity:0, transformOrigin:'50% 50%', duration:.55, ease:'power3.out'});
});
(function(){
  const box=$('#shards');
  for(let i=0;i<22;i++){
    const d=document.createElement('div'); d.className='shard';
    const s=26+rnd()*70; d.style.cssText=`left:${540-s/2}px;top:${780-s/2}px;width:${s}px;height:${s}px;background:${i%3?'#0A74DA':'#6fb6ff'};clip-path:polygon(${rnd()*40}% 0,100% ${rnd()*50}%,${50+rnd()*50}% 100%,0 ${40+rnd()*60}%)`;
    box.appendChild(d); set(0, d, {opacity:0});
    const a=rnd()*Math.PI*2, r=500+rnd()*700;
    ft(DROP, d, {opacity:1, x:0, y:0, rotation:0}, {x:Math.cos(a)*r, y:Math.sin(a)*r, rotation:(rnd()-.5)*720, opacity:0, duration:.7+rnd()*.3, ease:'power3.out'});
  }
})();
set(DROP, '#tuxWrap', {opacity:1});
ft(DROP, '#tuxWrap', {y:-900, scaleY:1.2, scaleX:.85}, {y:0, scaleY:1, scaleX:1, duration:.2, ease:'power4.in'});
ft(DROP+.2, '#tuxWrap', {scaleY:.8, scaleX:1.18}, {scaleY:1, scaleX:1, duration:.35, ease:'elastic.out(1.2,.4)'});
burst(DROP+.18, '#burst1', 760); burst(DROP+.24, '#burst2', 760);
shake(DROP+.2, '#stage', 28, .5);
ft(DROP+.26, '#linTxt', {scale:2.4, opacity:0, rotation:-8}, {scale:1, opacity:1, rotation:-3, duration:.2, ease:'power4.out'});
set(DROP+.1, '#wl', {background:'radial-gradient(ellipse at 50% 40%,#5a3b0b 0%,#140d05 70%)'});
to(DROP+.5, '#tuxWrap', {y:-16, duration:.4, ease:'sine.inOut', yoyo:true, repeat:1});
exitZoom(23.32, '#wl');

/* ================= TERMINAL 23.34 – 28.0 ================= */
show(23.34, '#term');
ft(23.34, '#term', {y:600, scale:.9, opacity:0}, {y:0, scale:1, opacity:1, duration:.36, ease:'back.out(1.5)'});
ft(23.5, '#termTux', {y:200, opacity:0}, {y:0, opacity:1, duration:.35, ease:'back.out(2.2)'});
set(23.34, '#T1', {opacity:1});
(function(){
  const typed=$('#tType'), cmd='"help me switch to linux"', p={n:0};
  tl.to(p, {n:cmd.length, duration:.85, ease:'none', onUpdate:()=>{ typed.textContent=cmd.slice(0, Math.floor(p.n+.001)); }}, 23.5);
  for(let t=23.4;t<28;t+=.5){ set(t,'#tCur',{opacity:1}); set(t+.25,'#tCur',{opacity:0}); }
})();
[['#T2',24.9],['#T3',25.5],['#T4',25.95],['#T5',26.58]].forEach(([id,t])=>ft(t, id, {opacity:0, x:-30}, {opacity:1, x:0, duration:.18}));
ft(24.9, '#T2 .ok', {scale:2.5}, {scale:1, duration:.25, ease:'back.out(3)'});
// countdown ticking
(function(){
  const el=$('#tCd'), big=$('#cdNum'), p={s:48*3600};
  const fmt=s=>{ s=Math.max(0,Math.round(s)); const h=Math.floor(s/3600), m=Math.floor(s%3600/60), x=s%60; return [h,m,x].map(v=>String(v).padStart(2,'0')).join(':'); };
  tl.to(p, {s:48*3600-95, duration:1.4, ease:'none', onUpdate:()=>{ el.textContent=fmt(p.s); big.textContent=fmt(p.s); }}, 26.6);
})();
// "2 days" 27.42
show(27.4, '#cd'); set(27.4, '#cd', {top:150});
ft(27.4, '#cd', {scale:2.4, opacity:0}, {scale:1, opacity:1, duration:.18, ease:'power4.in'});
shake(27.58, '#cd', 14, .3); flash(27.42, .35, .2, '#flashG');
to(27.98, '#cd', {y:-80, opacity:0, duration:.2, ease:'power2.in'});
to(27.98, '#term', {y:500, opacity:0, duration:.22, ease:'power2.in'});

/* ================= DAY 2 behind 29.1 – 30.6 ================= */
show(29.12, '#d2Back');
ft(29.12, '#d2Txt', {scale:.2, opacity:0}, {scale:1, opacity:1, duration:.3, ease:'back.out(1.8)'});
ft(29.94, '#d2Txt', {color:'rgba(255,198,58,0)'}, {color:'rgba(255,198,58,1)', duration:.15});
to(30.1, '#d2Txt', {scale:1.06, duration:.6, ease:'none'});
to(30.66, '#d2Back', {opacity:0, y:-100, duration:.2, ease:'power2.in'});

/* ================= END CARD 31.25 – 34.6 ================= */
const END=31.25;
(function(){
  const box=$('#dots');
  for(let i=1;i<=30;i++){
    const d=document.createElement('div'); d.className='dt30'+(i===1?' on':''); d.textContent=i; box.appendChild(d);
    ft(END+.25+i*.012, d, {scale:0}, {scale:1, duration:.2, ease:'back.out(3)'});
    if(i===2){ set(END+.95, d, {backgroundColor:'#F0A020'}); ft(END+.95, d, {scale:1.9}, {scale:1, duration:.35, ease:'back.out(3)'}); }
  }
})();
enterTake(END, '#end');
['#next','#endTux','#follow','#hand','#endOf','#endDay'].forEach(id=>set(END-.01, id, {opacity:0}));
document.querySelectorAll('.dt30').forEach(d=>set(END-.01, d, {scale:0}));
ft(END+.05, '#endDay', {scale:2.5, opacity:0, rotation:-8}, {scale:1, opacity:1, rotation:-3, duration:.22, ease:'power4.out'});
ft(END+.2, '#endOf', {y:30, opacity:0}, {y:0, opacity:1, duration:.25});
shake(END+.25, '#endTop', 14, .3);
ft(END+1.2, '#next', {y:500, opacity:0}, {y:0, opacity:1, duration:.38, ease:'back.out(1.5)'});
ft(END+1.5, '#endTux', {y:160, opacity:0, rotation:20}, {y:0, opacity:1, rotation:-6, duration:.4, ease:'back.out(2.4)'});
ft(END+1.85, '#follow', {y:120, opacity:0}, {y:0, opacity:1, duration:.32, ease:'back.out(2)'});
ft(END+2.3, '#hand', {opacity:0, x:120, y:160}, {opacity:1, x:0, y:0, duration:.3});
to(END+2.62, '#hand', {scale:.85, duration:.08, yoyo:true, repeat:1});
to(END+2.64, '#fBtn', {scale:.92, duration:.08, yoyo:true, repeat:1});
set(END+2.72, '#fBtn', {textContent:'✓ Following', background:'#F0A020', color:'#1E1612', boxShadow:'0 10px 0 #9c6510'});
burst(END+2.72, '#burst1', 1530);
to(END+2.6, '#endTux', {y:-14, duration:.35, ease:'sine.inOut', yoyo:true, repeat:3});

/* ================= seek / ready ================= */
const scrImg=$('#scrImg'); const SCR_CACHE={};
for(let i=1;i<=240;i++){ const im=new Image(); im.src=`assets/scr/f_${String(i).padStart(3,'0')}.jpg`; SCR_CACHE[i]=im; }
let lastScr=-1;
window.seek = async t => {
  tl.seek(t, false);
  const f=window.SCR(t);
  if(f && f!==lastScr){ lastScr=f; scrImg.src=SCR_CACHE[f].src; try{ await scrImg.decode(); }catch(e){} }
};
window.DURATION = DURATION;
Promise.all([document.fonts.ready, ...Object.values(SCR_CACHE).map(im=>im.decode().catch(()=>{})),
  ...[...document.images].map(im=>im.decode().catch(()=>{}))]).then(()=>{ tl.seek(0); window.READY=true; });
