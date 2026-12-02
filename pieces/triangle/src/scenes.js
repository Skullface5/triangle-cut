// THE LOCKED DOORS — Triangle Shirtwaist, 1911. cut-paper, beat-cut to the VO. Pure fns of TT.
const R = (s) => RNG(s);
function mixc(a, b, k){ const pa=[1,3,5].map(i=>parseInt(a.slice(i,i+2),16)), pb=[1,3,5].map(i=>parseInt(b.slice(i,i+2),16)); return '#'+pa.map((v,i)=>Math.round(v+(pb[i]-v)*k).toString(16).padStart(2,'0')).join(''); }
const HAIR = ['#2b211d','#3a2a22','#4a3426','#5a3b2a'];

// ---------- helpers ----------
function bgc(c){ fillAll(c); }
function wall(y, key, top='#c9a08f', n=7){
  cut(rect(-40,-40,W+80,H*0.34,0), '#d8c3a8', {key:key+'p', shadow:false});           // plaster
  cut(rect(-40,H*0.30,W+80,H+80,0), PAL.brick, {key:key+'b', shadow:false});             // brick lower
  const rr=R(key); for(let i=0;i<n;i++){ const yy=LY(0.30)+i*54*UNIT; cut(rect(-40,yy,W+80,4*UNIT,0),'rgba(0,0,0,0.10)',{key:key+'j'+i,shadow:false}); }
}
function pane(x,y,w,h,cols,rows,frame,glass,key,lit){
  cut(rect(x,y,w,h,6), frame, {key:key+'f'});
  const cw=(w-8)/cols, ch=(h-8)/rows;
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){ cut(rect(x+4+i*cw+2, y+4+j*ch+2, cw-4, ch-4, 2), lit? mixc(glass,PAL.yellow,0.5):glass, {key:key+i+'_'+j, shadow:false}); }
}
function machine(x,y,s,key){
  cut(rect(x-46*s,y-54*s,92*s,20*s,6*s), PAL.charcoal, {key:key+'a'});                   // arm
  cut(rect(x-52*s,y-30*s,34*s,46*s,8*s), PAL.charcoal, {key:key+'b'});                   // body
  cut(rect(x+30*s,y-36*s,16*s,18*s,4*s), PAL.grey, {key:key+'c', shadow:false});         // head
  ink([[x+38*s,y-20*s],[x+38*s,y-4*s]], {w:2.4*s,color:PAL.ink,amt:0.2,key:key+'n'});
}
function table(y,key,x0=-60,x1=W+60){
  cut(rect(x0,y,W-x0+ (x1-W<0?x1-W:0)+ (x1-W),18*UNIT,4), PAL.wood, {key:key+'t'});
  cut(rect(x0,y+18*UNIT,(x1-x0),34*UNIT,0), PAL.woodD, {key:key+'s', shadow:false});
  for(const lx of [x0+40,x1-70]) cut(rect(lx,y+46*UNIT,20*UNIT,150*UNIT,2), PAL.woodD, {key:key+'l'+Math.round(lx)});
}
function worker(x,y,s,v,key,mood='focus'){
  // hair bun + head + blouse bust (person draws head/torso); sit behind a table (torso hidden)
  cut(ellipsePts(x-52*s, y-214*s, 26*s, 30*s, 0, 16), HAIR[v%4], {key:key+'bun'});
  person(x, y, s, {key, shirt: ['#f4efe4','#dfe6ef','#efe2d6','#e7eef2'][v%4], skin: [PAL.skin1,PAL.skin2,PAL.skin3][v%3], hair: HAIR[v%4], mood});
}
function owner(x,y,s,key,mood='focus',walk=0){
  person(x,y,s,{key, shirt:'#2f3640', skin:PAL.skin1, hair:'#3a2a1c', mood});
  cut(rect(x-64*s, y-206*s, 128*s, 18*s, 3*s), PAL.charcoal, {key:key+'brim'});        // hat brim on the head
  cut(rect(x-44*s, y-282*s, 88*s, 82*s, 6*s), PAL.charcoal, {key:key+'hat'});          // top hat
}
function doorUnit(cx,y,w,h,key,opts={}){
  const {locked=true, inward=false, open=0} = opts;
  cut(rect(cx-w/2-24, y-24, w+48, h+24, 6), PAL.woodD, {key:key+'frm'});
  const dx = cx - w/2 + open* w* (inward? -1:1)*0.0; // door slides/none; we just draw
  cut(rect(cx-w/2, y, w, h, 4), palDoor(), {key:key+'door', pat: pat.stripes('rgba(60,30,10,0.16)', 8, 44, 0.4)});
  // panels
  cut(rect(cx-w/2+18, y+18, w-36, h*0.4, 4), mixc(palDoor(),'#000000',0.12), {key:key+'p1', shadow:false});
  cut(rect(cx-w/2+18, y+h*0.5, w-36, h*0.4, 4), mixc(palDoor(),'#000000',0.12), {key:key+'p2', shadow:false});
  // handle
  cut(ellipsePts(cx+w/2-34, y+h*0.52, 14,14,0,16), PAL.mustard, {key:key+'hnd'});
  if(locked){
    cut(rect(cx-w/2-10, y+h*0.34, w+20, 26, 4), '#5a6470', {key:key+'bar'});           // iron bolt across
    cut(rect(cx-26, y+h*0.34-6, 52, 40, 6), PAL.mustard, {key:key+'lock'});
    cut(arcPts(cx, y+h*0.34+2, 20, Math.PI, TAU, 12), '#5a6470', {key:key+'shk', w:8});
    cut(ellipsePts(cx, y+h*0.34+16, 6,6,0,12), PAL.ink, {key:key+'key', shadow:false});
  }
}
function palDoor(){ return '#9a6a3e'; }

function flame(x, baseY, s, key, k=1){
  const h=150*s*k, w=64*s*k; if(k<=0.01) return;
  const shape=(sc)=>{ const hh=h*sc, ww=w*sc, n=6, P=[[x-ww,baseY]];
    for(let i=1;i<=n;i++){ const u=i/n; P.push([x - ww*(1-u) + Math.sin(TT*9+i*1.3)*7*s, baseY - hh*Math.pow(u,0.8)]); }
    for(let i=n-1;i>=1;i--){ const u=i/n; P.push([x + ww*(1-u) + Math.sin(TT*8+i*1.1)*7*s, baseY - hh*Math.pow(u,0.8)]); }
    P.push([x+ww,baseY]); return P; };
  cut(shape(1.0), PAL.orangeD, {key:key+'a', shadow:false});
  cut(shape(0.72), PAL.orange, {key:key+'b', shadow:false});
  cut(shape(0.44), PAL.yellow, {key:key+'c', shadow:false});
}
function smoke(x,y,s,n,key){
  const cols=['#9a96a2','#8a8590','#726d78'];
  for(let i=0;i<n;i++){ const u=((TT*0.14+i*0.16)%1); const px=x+Math.sin(TT*0.5+i)*30*s+u*50*s, py=y-u*300*s; const r=(55+i*16)*s; cut(ellipsePts(px,py,r,r*0.82,0,18), cols[i%3], {key:key+i, shadow:false}); }
}
// ---------- 1. locked door (hook) 0.00 ----------
function sLocked(){
  bgc('#241c1b'); wall(0,'lw');
  doorUnit(CX, LY(0.30), 420*UNIT, 760*UNIT, 'ld', {locked:true});
  // hands on the handle
  hand(CX+250*UNIT, LY(0.30)+760*UNIT*0.52, 2.4*UNIT, -0.15, PAL.skin2, '#c9b7a0', {key:'lh'});
  smoke(CX, LY(0.86), 0.9*UNIT, 4, 'ls');
  // bolt glints
  cut(ellipsePts(CX+40*UNIT, LY(0.30)+760*UNIT*0.34+14, 60*UNIT, 10*UNIT, 0, 16), '#b9c0c8', {key:'lgl', shadow:false});
}
// ---------- 2. the crowd behind it 3.02 ----------
function sCrowd(){
  bgc('#2b2320'); wall(0,'cw');
  doorUnit(CX+330*UNIT, LY(0.28), 300*UNIT, 900*UNIT, 'cd', {locked:true});
  const r=R('cr');
  for(let i=0;i<11;i++){ const x=LX(0.08)+i*78*UNIT + (i%2)*20*UNIT, y=LY(0.5)+ (i%3)*44*UNIT; worker(x,y,1.6*UNIT,i,'cw'+i, i%3===0?'wow':'focus'); }
  smoke(CX, LY(0.9), 1.0*UNIT, 5, 'cs');
}
// ---------- 3. Manhattan 1911 7.75 ----------
function sManhattan(){
  cut(rect(-40,-40,W+80,LY(0.72),0), PAL.sky, {key:'msky', shadow:false});
  cut(rect(-40,LY(0.72),W+80,H,0), '#6f6656', {key:'mst', shadow:false});                 // street
  // tall facade with window grid
  cut(rect(LX(0.12), LY(0.06), LX(0.76), LY(0.7), 4), PAL.brick, {key:'mfac'});
  for(let c=0;c<4;c++)for(let rr=0;rr<7;rr++){ const lit=((c*7+rr*3)%5<2); cut(rect(LX(0.16)+c*150*UNIT, LY(0.10)+rr*150*UNIT, 96*UNIT, 110*UNIT, 2), lit?PAL.yellow:'#3a3644', {key:'mw'+c+'_'+rr, shadow:false}); }
  // entrance + two figures
  cut(rect(CX-90*UNIT, LY(0.72)-180*UNIT, 180*UNIT, 180*UNIT, 4), PAL.charcoal, {key:'ment'});
  worker(LX(0.3), LY(0.86), 2.0*UNIT, 1, 'mf1'); owner(LX(0.68), LY(0.86), 1.8*UNIT, 'mf2', 'focus');
}
// ---------- 4. the sewing floor 11.00 ----------
function sFloor(){
  bgc('#e9dcc6'); wall(0,'fw', '#d8c3a8', 0);
  // tall windows behind
  for(let i=0;i<3;i++) pane(LX(0.08)+i*300*UNIT, LY(0.08), 250*UNIT, 360*UNIT, 3, 4, PAL.woodD, '#cfe2ee', 'fw'+i, true);
  // three rows of tables with workers
  const rows=[0.5,0.66,0.82];
  rows.forEach((ry,ri)=>{ const y=LY(ry)-ri*20*UNIT; const s=(1.5+ri*0.35)*UNIT;
    for(let i=0;i<6;i++){ const x=LX(0.06)+i*168*UNIT + ri*40*UNIT; worker(x,y-40*UNIT, s, i+ri, 'f'+ri+i, 'focus'); machine(x, y-8*UNIT, s*0.9, 'fm'+ri+i); }
    table(y, 'ft'+ri);
  });
  // hanging lamps
  for(let i=0;i<3;i++){ cut(capsulePts(CX-300*UNIT+i*300*UNIT, 0, CX-300*UNIT+i*300*UNIT, LY(0.18), 6, 4), PAL.ink, {key:'flc'+i, shadow:false}); cut(ellipsePts(CX-300*UNIT+i*300*UNIT, LY(0.19), 34*UNIT,28*UNIT,0,16), PAL.mustard, {key:'flm'+i}); }
}
// ---------- 5. the strike 19.35 ----------
function sStrike(){
  bgc(PAL.sky); cut(rect(-40,LY(0.7),W+80,H,0),'#6f6656',{key:'kst',shadow:false});
  cut(rect(LX(0.55), LY(0.2), LX(0.45), LY(0.5), 4), PAL.brick, {key:'kfac'});
  cut(rect(CX+120*UNIT, LY(0.42), 150*UNIT, 260*UNIT, 4), PAL.charcoal, {key:'kdoor'});
  const r=R('st');
  for(let i=0;i<7;i++){ const x=LX(0.1)+i*130*UNIT, y=LY(0.76)+ (i%2)*40*UNIT; worker(x,y,1.9*UNIT,i,'sk'+i,'wow');
    // sign on a stick
    cut(rect(x-70*UNIT, y-320*UNIT, 150*UNIT, 84*UNIT, 4), PAL.cream, {key:'sg'+i, tear:1.4, rot:-0.06+i*0.02});
    cut(capsulePts(x,y-40*UNIT,x,y-240*UNIT,8*UNIT,4), PAL.woodD, {key:'sp'+i, shadow:false});
    ink([[x-44*UNIT,y-292*UNIT],[x+40*UNIT,y-292*UNIT]], {w:5*UNIT,color:PAL.ink,amt:0.2,key:'sg2'+i});
  }
}
// ---------- 6. refused 23.64 ----------
function sRefuse(){
  bgc('#cbb79c'); wall(0,'rw');
  doorUnit(CX-120*UNIT, LY(0.26), 360*UNIT, 760*UNIT, 'rd', {locked:true});
  owner(CX+300*UNIT, LY(0.78), 2.4*UNIT, 'ro', 'focus');   // turned away, back to the door
  cut(ellipsePts(CX+300*UNIT, LY(0.83), 90*UNIT, 20*UNIT, 0, 16), 'rgba(0,0,0,0.15)', {key:'rsh', shadow:false});
}
// ---------- 7. closing time 25.93 ----------
function sClosing(){
  bgc('#e6d6bd'); wall(0,'clw');
  clock(LX(0.5), LY(0.24), 150*UNIT, 4.75/12*TAU, 45/60*TAU, 'clk');   // ~4:45
  const r=R('cl');
  for(let i=0;i<6;i++){ const x=LX(0.12)+i*150*UNIT, y=LY(0.72); worker(x,y,1.9*UNIT,i,'cw2'+i,'happy');
    cut(rect(x-60*UNIT, y-40*UNIT, 120*UNIT, 150*UNIT, 6), mixc(PAL.tweed,'#000000',0.05), {key:'coat'+i}); }
}
// ---------- 8. the bin ignites 28.33 ----------
function sIgnite(){
  bgc('#6a5446'); wall(0,'igw');
  table(LY(0.66), 'igt');
  cut(rect(CX-110*UNIT, LY(0.66)-120*UNIT, 220*UNIT, 120*UNIT, 6), '#5a6470', {key:'bin'});   // metal scrap bin under table
  cut(rect(CX-70*UNIT, LY(0.66)-96*UNIT, 140*UNIT, 60*UNIT, 4), mixc(PAL.orangeD,'#000',0.15), {key:'scrap', shadow:false});
  const k=ev(E0,1.0); flame(CX, LY(0.66)-70*UNIT, 3.0*UNIT, 'igf', 0.5+k);
  // open bin rim so it reads as a bin, scraps poking out
  cut(rect(CX-124*UNIT, LY(0.66)-132*UNIT, 248*UNIT, 18*UNIT, 3), '#6a7078', {key:'binrim'});
}
// ---------- 9. it spreads 30.96 ----------
function sSpread(){
  bgc('#7a4a34');
  for(let i=0;i<3;i++) pane(LX(0.1)+i*300*UNIT, LY(0.06), 250*UNIT, 300*UNIT, 3,4, PAL.woodD, mixc('#cfe2ee',PAL.orange,0.5), 'spw'+i, true);
  const rows=[0.6,0.76,0.9];
  rows.forEach((ry,ri)=>{ const y=LY(ry); const s=(1.5+ri*0.35)*UNIT;
    for(let i=0;i<5;i++){ const x=LX(0.1)+i*180*UNIT+ri*30*UNIT; worker(x,y-30*UNIT,s,i+ri,'srw'+ri+i,'wow'); }
    table(y,'srt'+ri);
    for(let i=0;i<4;i++) flame(LX(0.14)+i*220*UNIT+ri*40*UNIT, y, (1.3+ri*0.3)*UNIT*0.9, 'srf'+ri+i, 0.9+0.3*Math.sin(TT*6+i));
  });
  smoke(CX, LY(0.55), 1.2*UNIT, 6, 'sps');
}
// ---------- 10. run for the stairs 36.34 ----------
function sRun(){
  bgc('#5e4034');
  // stairwell door far right
  doorUnit(LX(0.82), LY(0.3), 220*UNIT, 560*UNIT, 'runD', {locked:true});
  const r=R('run');
  for(let i=0;i<7;i++){ const x=LX(0.1)+i*120*UNIT, y=LY(0.66)+ (i%2)*30*UNIT; const s=1.7*UNIT;
    ctx.save(); ctx.translate(x,y); ctx.rotate(-0.12); worker(0,0,s,i,'rn'+i,'wow'); ctx.restore();
    // speed lines
    ink([[x-30*UNIT,y-160*UNIT],[x-150*UNIT,y-150*UNIT]], {w:4*UNIT,color:PAL.cream,amt:0.3,key:'rsl'+i});
  }
  flame(LX(0.16), LY(0.7), 1.4*UNIT, 'rnf', 1.0);
}
// ---------- 11. bolted 38.32 ----------
function sBolted(){
  bgc('#3a2c26'); wall(0,'bow');
  doorUnit(CX, LY(0.22), 460*UNIT, 900*UNIT, 'bd', {locked:true, inward:true});
  for(let i=0;i<5;i++) hand(CX+150*UNIT, LY(0.66)-i*46*UNIT, 1.7*UNIT, -Math.PI*0.1 + i*0.1, [PAL.skin1,PAL.skin2,PAL.skin3][i%3], '#c9b7a0', {key:'bh'+i});
  // the bolt is the villain: big padlock
  cut(rect(CX-60*UNIT, LY(0.22)+900*UNIT*0.34-20*UNIT, 120*UNIT, 70*UNIT, 8), PAL.mustard, {key:'biglock'});
  smoke(CX, LY(0.9), 0.8*UNIT, 3, 'bs');
}
// ---------- 12. the inward door jams 43.91 ----------
function sJam(){
  bgc('#3f2e26'); wall(0,'jmw');
  const k=smooth(ev(E0,2.0));
  // door opens inward: draw door swung open (an arc) and a crowd wedged in the gap
  cut(rect(CX-260*UNIT, LY(0.2), 520*UNIT, 900*UNIT, 6), PAL.woodD, {key:'jmfrm'});
  ctx.save(); ctx.translate(CX-250*UNIT, LY(0.22)+40*UNIT); ctx.rotate(-0.5*k);
  cut(rect(0,0,120*UNIT,860*UNIT,4), palDoor(), {key:'jdoor'}); ctx.restore();
  for(let i=0;i<9;i++){ const x=CX-120*UNIT + (i%3)*70*UNIT, y=LY(0.62)+(i%4)*34*UNIT; worker(x,y,1.5*UNIT,i,'jc'+i,'wow'); }
  // pressure arrows
  ink([[CX-200*UNIT,LY(0.5)],[CX-40*UNIT,LY(0.5)]], {w:6*UNIT,color:PAL.orange,amt:0.4,key:'ja1'});
}
// ---------- 13. elevator 48.43 ----------
function sElevator(){
  bgc('#2f2f38');
  cut(rect(CX-230*UNIT, LY(0.16), 460*UNIT, 960*UNIT, 6), '#5a6470', {key:'evf'});
  cut(rect(CX-190*UNIT, LY(0.2), 380*UNIT, 900*UNIT, 4), PAL.charcoal, {key:'evd'});
  // cage bars
  for(let i=0;i<5;i++) cut(rect(CX-180*UNIT+i*90*UNIT, LY(0.2), 14*UNIT, 900*UNIT, 2), '#8a8f98', {key:'evb'+i, shadow:false});
  // packed faces inside
  for(let i=0;i<6;i++){ const x=CX-150*UNIT+(i%3)*110*UNIT, y=LY(0.4)+(i<3?0:120*UNIT); worker(x,y,1.4*UNIT,i,'ev'+i,'wow'); }
  // operator with lever
  hand(CX+250*UNIT, LY(0.5), 1.8*UNIT, 0.2, PAL.skin2, PAL.charcoal, {key:'evh'});
  // floor arrow
  ink([[CX+330*UNIT,LY(0.3)],[CX+330*UNIT,LY(0.36)]], {w:6*UNIT,color:PAL.yellow,amt:0.4,key:'evar'});
}
// ---------- 14. fire escape buckles 51.82 ----------
function sEscape(){
  cut(rect(-40,-40,W+80,H,0), PAL.sky, {key:'essky', shadow:false});
  cut(rect(-40,LY(0.62),W+80,H,0), '#4a4550', {key:'esgr', shadow:false});
  // facade
  cut(rect(-40,-40,W*0.7,LY(0.62),0), PAL.brick, {key:'esfac', shadow:false});
  for(let c=0;c<3;c++)for(let rr=0;rr<4;rr++) cut(rect(40*UNIT+c*200*UNIT, 60*UNIT+rr*180*UNIT, 120*UNIT,140*UNIT,2), '#3a3644', {key:'esw'+c+rr, shadow:false});
  // fire escape: landings + stairs, one joint buckled
  const bx=LX(0.16);
  for(let i=0;i<4;i++){ const y=LY(0.18)+i*150*UNIT; const tilt=i>=2? 0.12*(i-1)*smooth(ev(E0,2.2)):0;
    ctx.save(); ctx.translate(bx, y); ctx.rotate(tilt);
    cut(rect(0,0,420*UNIT,20*UNIT,3), '#6a6f79', {key:'esl'+i});
    for(let b=0;b<5;b++) ink([[20*UNIT+b*90*UNIT,0],[20*UNIT+b*90*UNIT,-90*UNIT]], {w:4*UNIT,color:'#6a6f79',amt:0.2,key:'esr'+i+b});
    ctx.restore();
    if(i<3){ const tilt2=tilt; ctx.save(); ctx.translate(bx+400*UNIT, y+20*UNIT); ctx.rotate(0.9); cut(rect(0,0,18*UNIT,150*UNIT,3),'#6a6f79',{key:'ess'+i}); ctx.restore(); }
  }
  // figures on it
  for(let i=0;i<3;i++) worker(bx+120*UNIT+i*90*UNIT, LY(0.5)-60*UNIT, 1.3*UNIT, i,'esm'+i,'wow');
  smoke(LX(0.4), LY(0.2), 1.0*UNIT, 5, 'essm');
}
// ---------- 15. at the windows 55.21 ----------
function sWindows(){
  cut(rect(-40,-40,W+80,H,0), '#5a4a48', {key:'wns', shadow:false});
  cut(rect(-40,-40,W+80,LY(0.9),0), PAL.brick, {key:'wnfac', shadow:false});
  for(let c=0;c<3;c++)for(let rr=0;rr<4;rr++){
    const x=LX(0.08)+c*300*UNIT, y=LY(0.12)+rr*230*UNIT;
    cut(rect(x,y,220*UNIT,180*UNIT,2), '#2a2630', {key:'wnw'+c+rr, shadow:false});
    if((c*4+rr)%3===0){ const j=(c*4+rr)%2; cut(ellipsePts(x+110*UNIT, y+130*UNIT-j*40*UNIT, 30*UNIT, 46*UNIT, 0, 16), PAL.ink, {key:'wnp'+c+rr}); }
  }
  // one figure mid-air (silhouette, tasteful)
  cut(ellipsePts(LX(0.62), LY(0.7), 26*UNIT, 54*UNIT, 0.4, 18), PAL.ink, {key:'jump'});
  smoke(CX, LY(0.2), 1.1*UNIT, 6, 'wnsm');
}
// ---------- 16. "fireproof" / still standing 57.08 ----------
function sFireproof(){
  cut(rect(-40,-40,W+80,H,0), PAL.sky, {key:'fps', shadow:false});
  cut(rect(-40,LY(0.86),W+80,H,0), '#4a4550', {key:'fpg', shadow:false});
  // the intact tall facade
  cut(rect(LX(0.16), LY(0.04), LX(0.68), LY(0.86), 4), '#b98a7a', {key:'fpfac'});
  for(let c=0;c<3;c++)for(let rr=0;rr<6;rr++){ const lit=(rr%2===0); cut(rect(LX(0.2)+c*180*UNIT, LY(0.08)+rr*220*UNIT, 120*UNIT,150*UNIT,2), lit?mixc(PAL.yellow,PAL.orange,0.4):'#3a3644', {key:'fpw'+c+rr, shadow:false}); }
  // smoke from every window
  for(let c=0;c<3;c++)for(let rr=0;rr<3;rr++) smoke(LX(0.26)+c*180*UNIT, LY(0.1)+rr*220*UNIT, 0.5*UNIT, 3, 'fpsm'+c+rr);
  // watchers below
  for(let i=0;i<6;i++) worker(LX(0.12)+i*150*UNIT, LY(0.9), 1.5*UNIT, i,'fpcr'+i,'sad');
}
// ---------- 17. the funnel 64.58 ----------
function sFunnel(){
  bgc('#2a3a4a');
  // a big paper funnel
  cut([[LX(0.1),LY(0.18)],[LX(0.9),LY(0.18)],[CX+90*UNIT,LY(0.6)],[CX-90*UNIT,LY(0.6)]], '#c8d2dc', {key:'fn1'});
  cut([[CX-90*UNIT,LY(0.6)],[CX+90*UNIT,LY(0.6)],[CX+50*UNIT,LY(0.92)],[CX-50*UNIT,LY(0.92)]], '#aab6c2', {key:'fn2'});
  // crowd as dots pouring in, jamming at the neck
  for(let i=0;i<26;i++){ const u=((TT*0.25+i*0.13)%1); const wide=1-u; const x=CX + Math.sin(i*2.3)*(420*UNIT)*wide; const y=LY(0.22)+u*LY(0.68); cut(ellipsePts(x,y,16*UNIT,18*UNIT,0,12), [PAL.orange,PAL.mustard,PAL.pink][i%3], {key:'fnd'+i, shadow:false}); }
  // neck jam
  cut(rect(CX-60*UNIT, LY(0.86), 120*UNIT, 40*UNIT, 6), PAL.orangeD, {key:'fnjam'});
}
// ---------- 18. one locked door 74.21 ----------
function sBolt(){
  bgc('#241c1b');
  // extreme close: the bolt + padlock
  cut(rect(-40, LY(0.42), W+80, 120*UNIT, 6), '#5a6470', {key:'blbar'});
  for(let i=0;i<10;i++) cut(ellipsePts(60*UNIT+i*110*UNIT, LY(0.42)+30*UNIT, 10*UNIT,10*UNIT,0,10), '#3a4048', {key:'blnut'+i, shadow:false});
  cut(rect(CX-130*UNIT, LY(0.4)-10*UNIT, 260*UNIT, 200*UNIT, 14), PAL.mustard, {key:'bllock'});
  cut(arcPts(CX, LY(0.4)+6*UNIT, 90*UNIT, Math.PI, TAU, 20), '#5a6470', {key:'blshk', w:24*UNIT});
  // ticking seconds vanish
  for(let i=0;i<5;i++){ const k=1-clamp((TT-E0-i*0.5)/0.8); if(k>0) cut(ellipsePts(CX+300*UNIT, LY(0.3)+i*80*UNIT, 26*UNIT*k,26*UNIT*k,0,14), PAL.cream, {key:'bls'+i, shadow:false}); }
}
// ---------- 19. fire code 78.03 ----------
function sCode(){
  bgc('#e9e4d8');
  cut(rect(-40,LY(0.78),W+80,H,0), '#cbbfae', {key:'cdfl', shadow:false});
  // modern shop wall + a fire drill line + sprinkler
  cut(rect(-40,LY(0.1),W*0.55,H*0.68,0), '#d8d2c6', {key:'cdwall', shadow:false});
  // sprinkler head spraying
  cut(capsulePts(LX(0.3), 0, LX(0.3), LY(0.18), 12*UNIT,4), '#8a8f98', {key:'cdspr'});
  for(let i=0;i<8;i++){ const a=-Math.PI*0.5 + (i-4)*0.14; ink([[LX(0.3),LY(0.2)],[LX(0.3)+Math.cos(a)*220*UNIT, LY(0.2)-Math.sin(a)*220*UNIT]], {w:4*UNIT,color:'#7fb6d8',amt:0.3,key:'cdw'+i}); }
  // people walking out in a neat line
  for(let i=0;i<6;i++){ const x=LX(0.12)+i*120*UNIT, y=LY(0.62)+ (i%2)*6*UNIT; worker(x,y,1.7*UNIT,i,'cdr'+i,'happy'); }
  // push-bar door + EXIT sign
  cut(rect(LX(0.66), LY(0.16), 300*UNIT, 760*UNIT, 4), PAL.charcoal, {key:'cddoor'});
  cut(rect(LX(0.66)+30*UNIT, LY(0.5), 240*UNIT, 26*UNIT, 6), PAL.green, {key:'cdbar'});
  tag('EXIT', LX(0.71), LY(0.14), 60*UNIT, {rot:0, fill: PAL.green, color: PAL.paper});
}
// ---------- 20. the push-bar door 87.98 ----------
function sPushbar(){
  bgc('#d8cdbd');
  const k=smooth(ev(E0,1.6));
  // door swings outward into daylight
  cut(rect(-40,-40,W+80,LY(0.9),0), '#cfe2ee', {key:'pbsky', shadow:false});
  cut(rect(LX(0.2), LY(0.1), 60*UNIT, 800*UNIT, 3), PAL.charcoal, {key:'pbjamb'});
  ctx.save(); ctx.translate(LX(0.24), LY(0.12)); ctx.rotate(-1.1*k);
  cut(rect(0,0,520*UNIT,760*UNIT,6), '#7a8089', {key:'pbdoor'});
  cut(rect(60*UNIT, 360*UNIT, 400*UNIT, 26*UNIT, 6), PAL.green, {key:'pbpush'});
  ctx.restore();
  cut(rect(-40,LY(0.9),W+80,H,0), '#a89a86', {key:'pbfl', shadow:false});
  // a figure pushing it open
  worker(LX(0.62), LY(0.66), 2.2*UNIT, 2, 'pbf', 'happy');
  hand(LX(0.5), LY(0.56), 1.8*UNIT, 0.1, PAL.skin2, PAL.orange, {key:'pbh'});
}
// ---------- 21. court / both walked 92.52 ----------
function sCourt(){
  cut(rect(-40,-40,W+80,LY(0.8),0), '#b7c6d6', {key:'cosky', shadow:false});
  cut(rect(-40,LY(0.8),W+80,H,0), '#8a8272', {key:'cogr', shadow:false});
  // courthouse: steps + columns
  cut(rect(-40,LY(0.08),W+80,LY(0.58),0), PAL.cream, {key:'cofac', shadow:false});
  for(let i=0;i<5;i++) cut(rect(60*UNIT+i*200*UNIT, LY(0.12), 70*UNIT, LY(0.5), 4), PAL.cream, {key:'cocol'+i, shadow:true});
  for(let i=0;i<4;i++) cut(rect(-40, LY(0.64)+i*22*UNIT, W+80, 22*UNIT, 0), mixc(PAL.cream,'#000',0.08+i*0.04), {key:'costep'+i, shadow:false});
  // two owners walking away (backs turned)
  owner(LX(0.4), LY(0.78), 2.2*UNIT, 'co1', 'focus');
  owner(LX(0.6), LY(0.8), 2.0*UNIT, 'co2', 'focus');
  cut(ellipsePts(LX(0.4),LY(0.9),90*UNIT,18*UNIT,0,16),'rgba(0,0,0,0.12)',{key:'cosh1',shadow:false});
  cut(ellipsePts(LX(0.6),LY(0.92),80*UNIT,16*UNIT,0,16),'rgba(0,0,0,0.12)',{key:'cosh2',shadow:false});
}

// ================= overrides (later decls win) =================
function fist(x,y,s,a,key){
  cut(ellipsePts(x,y,36*s,32*s,a,18), PAL.skin2, {key:key+'p'});
  for(let i=0;i<4;i++){ const ang=a-Math.PI*0.5+i*0.34; cut(capsulePts(x,y,x+Math.cos(ang)*34*s,y+Math.sin(ang)*34*s,12*s,6), mixc(PAL.skin2,'#000',0.05), {key:key+'f'+i, shadow:false}); }
  cut(ellipsePts(x+Math.cos(a+Math.PI)*20*s, y+Math.sin(a+Math.PI)*20*s, 22*s,18*s,a,14), PAL.skin2, {key:key+'w'});
}
function sLocked(){
  fillAll('#2a2320');
  cut([[-40,-40],[LX(0.52),-40],[LX(0.74),LY(0.62)],[LX(0.12),LY(0.66)]], '#3a3230', {key:'lsHAFT', shadow:false});
  cut(rect(-40,LY(0.72),W+80,H,0), '#4a3d36', {key:'lfl', shadow:false});
  const dx=CX, dy=LY(0.24), dw=470*UNIT, dh=900*UNIT;
  doorUnit(dx, dy, dw, dh, 'ld', {locked:true});
  fist(dx+150*UNIT, dy+dh*0.38, 1.7*UNIT, -0.25, 'lf1');
  fist(dx+118*UNIT, dy+dh*0.47, 1.5*UNIT, 0.1, 'lf2');
  smoke(dx, LY(0.93), 1.0*UNIT, 5, 'lsm');
}
function sBolted(){
  fillAll('#33261f');
  cut(rect(-40,LY(0.7),W+80,H,0), '#4a3a30',{key:'bfl',shadow:false});
  const dx=CX, dy=LY(0.2), dw=500*UNIT, dh=1000*UNIT;
  doorUnit(dx,dy,dw,dh,'bd',{locked:true,inward:true});
  fist(dx+176*UNIT, dy+dh*0.35, 1.9*UNIT, -0.15,'bf1');
  fist(dx+150*UNIT, dy+dh*0.47, 1.7*UNIT, 0.05,'bf2');
  fist(dx+205*UNIT, dy+dh*0.28, 1.5*UNIT, -0.3,'bf3');
  smoke(dx, LY(0.93), 0.9*UNIT, 4, 'bsm');
}
function sFloor(){
  fillAll('#eadfca');
  // daylight wall + tall windows
  cut(rect(-40,LY(0.06),W+80,LY(0.36),0), '#d8c3a8', {key:'fwp', shadow:false});
  for(let i=0;i<3;i++){ const wx=LX(0.08)+i*300*UNIT; cut(rect(wx-8*UNIT,LY(0.07),266*UNIT,400*UNIT,6), PAL.woodD, {key:'fwfr'+i});
    pane(wx, LY(0.09), 250*UNIT, 360*UNIT, 3, 4, PAL.woodD, '#cfe6f4', 'fw'+i, false);
    cut(rect(wx-16*UNIT, LY(0.09)+360*UNIT, 282*UNIT, 20*UNIT, 3), PAL.cream, {key:'fwsill'+i}); }
  const rows=[0.52,0.68,0.84];
  rows.forEach((ry,ri)=>{ const y=LY(ry)-ri*20*UNIT; const s=(1.5+ri*0.32)*UNIT;
    for(let i=0;i<6;i++){ const x=LX(0.06)+i*168*UNIT + ri*40*UNIT; worker(x,y-40*UNIT, s, i+ri, 'f'+ri+i, 'focus'); }
    table(y, 'ft'+ri);
    for(let i=0;i<6;i++){ const x=LX(0.06)+i*168*UNIT + ri*40*UNIT; machine(x, y-22*UNIT, s*0.85, 'fm'+ri+i); }
  });
  for(let i=0;i<3;i++){ const lx=CX-300*UNIT+i*300*UNIT;
    cut(capsulePts(lx,0,lx,LY(0.13),6,4), PAL.ink,{key:'flc'+i,shadow:false});
    cut([[lx-34*UNIT,LY(0.13)],[lx+34*UNIT,LY(0.13)],[lx+22*UNIT,LY(0.19)],[lx-22*UNIT,LY(0.19)]], PAL.mustard,{key:'fls'+i});
    cut(ellipsePts(lx,LY(0.215),28*UNIT,10*UNIT,0,14), '#fff0b8',{key:'flg'+i,shadow:false}); }
}
function sIgnite(){
  fillAll('#6a5446'); wall(0,'igw');
  const ty=LY(0.62);
  cut(rect(-40,ty,W+80,26*UNIT,3), PAL.wood,{key:'igt'});
  cut(rect(-40,ty+26*UNIT,W+80,44*UNIT,0), PAL.woodD,{key:'igts',shadow:false});
  cut(rect(LX(0.2), ty-96*UNIT, 540*UNIT, 96*UNIT, 6), PAL.teal,{key:'igmat'});
  cut(capsulePts(LX(0.5),ty-72*UNIT, LX(0.57),ty-40*UNIT, 12*UNIT,4), '#9aa2ad',{key:'igsh1'});
  cut(capsulePts(LX(0.5),ty-72*UNIT, LX(0.43),ty-40*UNIT, 12*UNIT,4), '#c8ced6',{key:'igsh2'});
  cut(rect(CX-130*UNIT, ty+44*UNIT, 260*UNIT, 170*UNIT, 6), '#5a6470',{key:'igbin'});
  cut(rect(CX-104*UNIT, ty+54*UNIT, 208*UNIT, 46*UNIT, 3), mixc(PAL.orangeD,'#000',0.1),{key:'igscrap',shadow:false});
  const k=ev(E0,1.2);
  flame(CX, ty+50*UNIT, 2.6*UNIT, 'igf', 0.5+k);
  smoke(CX, ty-150*UNIT, 0.5*UNIT, 4, 'igsm');
}
function sCourt(){
  fillAll('#b7c6d6');
  cut(rect(-40,LY(0.82),W+80,H,0), '#8a8272',{key:'cogr',shadow:false});
  cut(rect(-40,LY(0.06),W+80,LY(0.64),0), PAL.cream,{key:'cofac',shadow:false});
  for(let i=0;i<5;i++){ const x=40*UNIT+i*210*UNIT; cut(rect(x,LY(0.10),86*UNIT,LY(0.52),4), PAL.cream,{key:'cocol'+i});
    cut(rect(x,LY(0.10),10*UNIT,LY(0.52),2), mixc(PAL.cream,'#000',0.12),{key:'coce'+i,shadow:false}); }
  for(let i=0;i<4;i++) cut(rect(-40, LY(0.68)+i*20*UNIT, W+80, 20*UNIT,0), mixc(PAL.cream,'#000',0.06+i*0.05),{key:'costep'+i,shadow:false});
  owner(LX(0.36), LY(0.80), 1.9*UNIT, 'co1', 'focus');
  owner(LX(0.66), LY(0.77), 1.8*UNIT, 'co2', 'focus');
  cut(ellipsePts(LX(0.36),LY(0.92),90*UNIT,18*UNIT,0,16),'rgba(0,0,0,0.12)',{key:'cosh1',shadow:false});
  cut(ellipsePts(LX(0.66),LY(0.9),80*UNIT,16*UNIT,0,16),'rgba(0,0,0,0.12)',{key:'cosh2',shadow:false});
}
