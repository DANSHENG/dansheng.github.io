/* 旦生 rig: a lightweight, code-drawn version of the 旦生 interactive animation.
   One solid square head and one egg belly share the crack line; the crack moves like a sound wave.
   Colours come from CSS variables (--up, --lo, --bg for the cut-out eyes), so light and dark themes need no code.
   Usage: const d = new Dansheng(hostElement, {phase:'idle', mood:'none'}); Dansheng.start(); */
(function(){
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const A=reduce?.35:1;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const f2=v=>v.toFixed(2);
const ease=t=>t<.5?2*t*t:1-((-2*t+2)**2)/2;

/* crack: 7 points, ends pinned at the seams (54,74) and (146,74) */
const XS=[54,70,84,100,116,130,146],BASE=[0,7,-7,7,-7,7,0],WT=[0,.55,.85,1,.85,.55,0],BOW=[0,.5,.87,1,.87,.5,0];
const ORD=[3,1,0,2,4],GAP=10;

const base={y:0,sx:1,sy:1,tilt:0,eyeOpen:1,eyeScale:1,lookX:0,lookY:0,happy:0,blush:0,red:0,asym:1,brow:0,tear:0,q:0,ex:0,z:0,dots:0,bounce:0,breath:1,sway:.4,dizzy:0,puff:0,
  crackAmp:1,wave:1.2,spd:1.6,slope:0,bow:0,headH:0,round:0,shear:0,bellyW:0,bellyD:0,follow:0};
const PHASES={
  idle:{},
  listen:{y:3,sx:1.05,sy:1.05,eyeScale:1.14,lookY:.15,breath:.5,sway:.1,crackAmp:.55,wave:.6,spd:7,headH:3,bellyW:-5,bellyD:-3},
  think:{lookY:-.95,eyeOpen:.86,sway:.5,breath:.7,crackAmp:.9,wave:3,spd:1.1,headH:4,follow:1,dots:1},
  talk:{sway:.6,wave:.8,spd:9}
};
const MOODS={
  happy:{happy:1,blush:1,bounce:1,sway:.2,round:1,bellyW:6,crackAmp:1.25,wave:2.2,spd:6,bow:3},
  surprised:{eyeScale:1.32,eyeOpen:1.08,headH:6,bellyW:-4,bellyD:-2,crackAmp:.45,wave:.5,bow:-2,ex:1,y:-3,sway:.1},
  shy:{blush:2,lookX:.55,lookY:.6,eyeOpen:.7,round:.6,sx:.97,sy:.96,tilt:5,shear:2,crackAmp:.6,wave:1.2,spd:2.5,bow:1.5,sway:.2},
  proud:{eyeOpen:.5,lookY:-.15,headH:5,tilt:-4,shear:-3,bow:3,slope:-1.2,crackAmp:1.1,y:-2,sway:.2},
  confused:{tilt:6,asym:.5,lookX:-.35,lookY:-.45,q:1,shear:-6,slope:2.2,crackAmp:.8,sway:.2},
  sad:{eyeOpen:.72,eyeScale:.94,lookY:.55,brow:-1,tear:1,headH:-3,round:.4,bellyW:3,bellyD:2,crackAmp:.6,wave:.8,spd:.9,bow:-4,sy:.96,sway:.15,breath:1.4},
  angry:{eyeOpen:.58,brow:1,red:1,blush:1.6,headH:-2,bellyW:5,crackAmp:1.6,wave:.8,spd:4,bow:-2,puff:1,sway:.1},
  dizzy:{dizzy:1,wave:5,spd:2,sway:0,eyeOpen:.6},
  sleepy:{eyeOpen:.05,crackAmp:.35,wave:1.4,spd:.8,round:.5,headH:-3,bellyW:5,bellyD:3,z:1,tilt:4,breath:2.2,sway:.3,lookX:0,lookY:.3}
};
/* picked up: hanging by the top of its head from a finger */
const HELD={sx:.95,sy:1.06,eyeOpen:1.05,eyeScale:1.2,happy:0,z:0,bounce:0,sway:.1,tilt:0,wave:2.4,spd:5,headH:3,bellyW:-5,bellyD:5};
const FREE=new Set(['none','happy','surprised','angry','proud']);
const NOBLINK=new Set(['sleepy','happy','dizzy']);
const ACT={nod:1,shake:1.05,tilt:1.5,jump:1.05,hi:1.3};

/* personalities, ported from the animation: head shape (cr corner size, ch chamfer, sc scalloped top, an antenna, rd round, hh height),
   idle habits (mul / add on the motion targets), glance rhythm and style, blink rhythm, eye speed, squint on glances, body follow */
const PERS={
  steady:{sh:{cr:1,ch:0,sc:0,an:0,rd:0,hh:0},mul:{},add:{},gap:1,blink:1,eyeK:14,sq:1,follow:.4},
  genki:{sh:{cr:1,ch:0,sc:0,an:0,rd:.85,hh:-1},mul:{sway:.85,spd:2.6,wave:1.7,eyeScale:1.07,crackAmp:1.1},add:{bounce:.28},gap:.55,blink:.8,eyeK:20,sq:1.35,follow:.5},
  geek:{sh:{cr:.38,ch:0,sc:0,an:0,rd:0,hh:4},mul:{sway:.06,breath:.55,wave:.45,spd:1.2,crackAmp:.85},add:{},gap:.9,blink:1.9,eyeK:70,sq:0,follow:0,glance:'scan'},
  cool:{sh:{cr:.78,ch:1,sc:0,an:0,rd:0,hh:-2},mul:{eyeOpen:.64,sway:.12,spd:.9,crackAmp:1.35,breath:.8,wave:.8},add:{},gap:1.5,blink:1.35,eyeK:6,sq:.4,follow:.25,glance:'side'},
  gentle:{sh:{cr:1,ch:0,sc:1,an:0,rd:0,hh:0},mul:{sway:.65,breath:1.45,spd:.8,wave:1.6,eyeOpen:.88,crackAmp:.8},add:{bow:1.4},gap:1.25,blink:1.1,eyeK:6,sq:.5,follow:.35},
  curious:{sh:{cr:1,ch:0,sc:0,an:1,rd:.1,hh:1},mul:{eyeScale:1.09,sway:.5},add:{},gap:.42,blink:.9,eyeK:17,sq:1.1,follow:.6,glance:'up',tiltLook:5}
};
/* belly patterns in the belly's rest coordinates, clipped by the belly, drawn faintly in the background colour */
const heart=(x,y,z)=>`<path d="M${x} ${f2(y+z*.95)} C${f2(x-z*1.7)} ${f2(y-z*.1)} ${f2(x-z*.95)} ${f2(y-z*1.35)} ${x} ${f2(y-z*.4)} C${f2(x+z*.95)} ${f2(y-z*1.35)} ${f2(x+z*1.7)} ${f2(y-z*.1)} ${x} ${f2(y+z*.95)} Z"/>`;
const star=(x,y,z)=>`<path d="M${x} ${f2(y-z)} Q${x} ${y} ${f2(x+z)} ${y} Q${x} ${y} ${x} ${f2(y+z)} Q${x} ${y} ${f2(x-z)} ${y} Q${x} ${y} ${x} ${f2(y-z)} Z"/>`;
const PAT={
  genki:'<g stroke="none">'+[[86,8],[100,0],[114,8],[128,0],[142,8]].flatMap(([y,o])=>[50,64,78,92,106,120,134,148].map(x=>`<circle cx="${x+o-4}" cy="${y}" r="3.7"/>`)).join('')+'</g>',
  geek:'<g fill="none" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M54 96 H76 V108 H90 M146 100 H124 V118 H110 M62 126 H80 V138 M140 128 H118 V136 M100 118 V132"/><g stroke-width="2.4"><circle cx="90" cy="108" r="2.2"/><circle cx="110" cy="118" r="2.2"/><circle cx="80" cy="138" r="2.2"/><circle cx="118" cy="136" r="2.2"/><circle cx="100" cy="116" r="2.2"/></g></g>',
  cool:'<g fill="none" stroke-width="5.5" stroke-linejoin="miter" stroke-linecap="butt"><path d="M50 104 L100 122 L150 104"/><path d="M50 119 L100 137 L150 119"/></g>',
  gentle:'<g stroke="none">'+heart(72,100,4.2)+heart(124,98,3.6)+heart(99,114,5)+heart(80,130,3.6)+heart(121,128,4.2)+'</g>',
  curious:'<g stroke="none">'+star(70,100,5.2)+star(118,95,3.6)+star(97,117,6.4)+star(130,122,4.2)+star(77,131,3.8)+star(110,136,3)+'</g>'
};

const sparks=[-160,-128,-90,-52,-20].map(a=>{const r=a*Math.PI/180;return `<line x1="${f2(100+Math.cos(r)*58)}" y1="${f2(60+Math.sin(r)*58)}" x2="${f2(100+Math.cos(r)*72)}" y2="${f2(60+Math.sin(r)*72)}"/>`}).join('');
const SVG=n=>`<svg class="egg" viewBox="-20 -44 240 246" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><g class="bd">
<defs><clipPath id="dsc${n}"><path class="lc"/></clipPath></defs>
<path class="lo"/><g class="pt" clip-path="url(#dsc${n})"><g class="ptT"></g></g><g class="an" opacity="0"><path class="as"/><circle class="ab"/></g><path class="up"/><g class="sp" opacity="0">${sparks}</g>
<ellipse class="bl" rx="6" ry="3.5" fill-opacity="0"/><ellipse class="bl" rx="6" ry="3.5" fill-opacity="0"/>
<ellipse class="ey"/><ellipse class="ey"/><path class="ar" opacity="0"/><path class="ar" opacity="0"/>
<path class="bw" opacity="0"/><path class="bw" opacity="0"/><path class="te" opacity="0"/>
<g class="dt"><circle r="2.8" opacity="0"/><circle r="3.6" opacity="0"/><circle r="4.6" opacity="0"/></g>
<text class="q" x="156" y="20" opacity="0">?</text><text class="ex" x="156" y="22" opacity="0">!</text>
<g class="zz"><text opacity="0">z</text><text opacity="0">z</text><text opacity="0">z</text></g>
</g></svg>`;

function makeSim(){let st=0,dur=0,pk=0,gap=false;return now=>{if(now>st+dur){st=now;if(!gap&&Math.random()<.13){gap=true;dur=260+Math.random()*320;pk=0}else{gap=false;dur=150+Math.random()*110;pk=.4+Math.random()*.6}}const p=(now-st)/dur;return pk*Math.pow(Math.sin(Math.PI*clamp(p)),.8)}}
const mixHex=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.substr(i,2),16)*(1-t)+parseInt(b.substr(i,2),16)*t).toString(16).padStart(2,'0')).join('');

const rigs=[];let uid=0;
class Dansheng{
  constructor(host,o={}){
    host.insertAdjacentHTML('beforeend',SVG(++uid));
    const svg=host.lastElementChild,q=s=>[...svg.querySelectorAll(s)];
    this.host=host;this.svg=svg;
    this.E={bd:q('.bd')[0],up:q('.up')[0],lo:q('.lo')[0],sp:q('.sp')[0],bl:q('.bl'),ey:q('.ey'),ar:q('.ar'),bw:q('.bw'),te:q('.te')[0],lc:q('.lc')[0],pt:q('.pt')[0],ptT:q('.ptT')[0],an:q('.an')[0],as:q('.as')[0],ab:q('.ab')[0],dt:q('.dt circle'),q:q('.q')[0],ex:q('.ex')[0],zz:q('.zz text')};
    this.h={x:0,y:0,ang:0,av:0};
    const now=performance.now();
    this.phase=o.phase||'idle';this.mood=o.mood||'none';this.baseMood=this.mood;this.tok=0;
    this.cur={...base,...PHASES[this.phase],...(MOODS[this.mood]||{})};
    this.bigLook=o.bigLook??1.3;this.ant={a:0,v:0,pt:0,py:0};this.setPersona(o.persona||'steady');
    this.nextBlink=now+800+Math.random()*2500;this.blinkT0=-1;this.blinkEnd=-1e9;this.dbl=false;
    this.glance={x:0,y:0,steps:[],next:now+1200+Math.random()*3000};
    this.rip={a:0,t0:-1e9};this.act={name:null,t0:0,fx:false};this.hatchT=-1;this.hatchRip=false;
    this.ptr={x:0,y:0,t:-1e9};
    this.band=[0,0,0,0,0];this.bandT=[0,0,0,0,0];this.fAmp=Array(7).fill(1);this.cy=Array(7).fill(75);this.gp=Array(7).fill(GAP);
    this.wph=Math.random()*6;this.lvM=0;this.lvL=0;this.sim=makeSim();this.simL=makeSim();this.noise={v:[1,1,1,1,1],next:0};
    this.prevLX=0;this.last=now;this.visible=true;this.tt0=Math.random()*20;this.level=null;
    rigs.push(this);
    if('IntersectionObserver' in window){const io=new IntersectionObserver(es=>{for(const e of es)this.visible=e.isIntersecting});io.observe(host)}
    this.h={on:false,x:0,y:0,tx:0,ty:0,vy:0,ang:0,av:0,dir:0,turns:0};
    this.step(now);
  }
  setPersona(k){this.persona=PERS[k]?k:'steady';this.P=PERS[this.persona];this.E.ptT.innerHTML=PAT[this.persona]||''}
  poke(){this.squash();this.ant.v+=4}
  dispose(){const i=rigs.indexOf(this);if(i>=0)rigs.splice(i,1)}
  setPhase(p){this.phase=PHASES[p]?p:'idle'}
  setMood(m){this.mood=m;this.baseMood=m;this.tok++}
  flash(m,ms){this.mood=m;const k=++this.tok;setTimeout(()=>{if(this.tok===k)this.mood=this.baseMood},ms)}
  ripple(a){this.rip.a=a*A;this.rip.t0=performance.now()}
  play(n){if(this.hatchT>=0||!ACT[n])return;this.act={name:n,t0:performance.now(),fx:false};if(n==='hi')this.ripple(5)}
  squash(){this.cur.sy=.84;this.cur.sx=1.12;this.ripple(7)}
  hatch(delay=0){if(reduce)return;this.hatchT=performance.now()+delay;this.hatchRip=false}
  look(x,y){this.ptr.x=x;this.ptr.y=y;this.ptr.t=performance.now()}

  /* pickUp, carry(tx,ty) in egg units from its spot, putDown. home: it falls back to its spot; else it lands where it is */
  pickUp(){
    if(this.h.on||this.hatchT>=0)return false;
    this.act.name=null;Object.assign(this.h,{on:true,tx:this.h.x,ty:this.h.y,vy:0,dir:0,turns:0});
    this.cur.sy=1.14;this.cur.sx=.9;this.ant.v+=4;this.ripple(5);return true;
  }
  carry(x,y){this.h.tx=x;this.h.ty=y}
  putDown(){const h=this.h;if(!h.on)return;h.on=false;if(h.y>-2)this.landed()}
  landed(){this.cur.sy=.8;this.cur.sx=1.15;this.ripple(9);this.ant.v-=3;if(this.h.turns>=7)this.flash('dizzy',2400);else this.flash('happy',1000);this.h.turns=0}
  hang(dt){
    const h=this.h;
    if(h.on){
      const f=1-Math.exp(-dt*26),dx=(h.tx-h.x)*f;h.x+=dx;h.y+=(h.ty-h.y)*f;h.av+=dx/92*6*A;
      const d=Math.abs(dx)>.8?Math.sign(dx):0;if(d&&d!==h.dir){if(h.dir)h.turns++;h.dir=d}
    }else if(h.x||h.y||h.vy){
      h.x*=Math.exp(-dt*7);if(Math.abs(h.x)<.05)h.x=0;
      if(h.y<0){h.vy+=1500*dt;h.y+=h.vy*dt;if(h.y>=0){h.y=0;h.vy=0;this.landed()}}
      else{h.vy=0;h.y*=Math.exp(-dt*14);if(h.y<.05)h.y=0}
    }
    const n=Math.max(1,Math.ceil(dt/.017)),q=dt/n;
    for(let i=0;i<n;i++){h.av-=(h.ang*(h.on?110:260)+h.av*(h.on?6:20))*q;h.ang=clamp(h.ang+h.av*q,-.6,.6)}
  }
  /* Drag the egg with a pointer. move(dx,dy) in CSS pixels, when given, moves the host itself, so it stays where it is dropped;
     without it the drawing leaves its spot and falls back. Returns nothing; a tap still reaches the host as a click. */
  draggable({move,start,end}={}){
    const bd=this.E.bd,host=this.host;let g=null,ended=-1e9;bd.style.cursor='grab';host.style.userSelect='none';
    host.addEventListener('pointerdown',e=>{if(e.isPrimary&&!e.button&&bd.contains(e.target)&&this.hatchT<0)g={id:e.pointerId,x:e.clientX,y:e.clientY,ox:this.h.x,oy:this.h.y,lx:e.clientX,ly:e.clientY}});
    host.addEventListener('pointermove',e=>{
      if(!g||e.pointerId!==g.id)return;
      if(!g.up){if(Math.hypot(e.clientX-g.x,e.clientY-g.y)<6)return;if(!this.pickUp()){g=null;return}g.up=true;bd.style.cursor='grabbing';try{host.setPointerCapture(e.pointerId)}catch(_){}start&&start()}
      const m=this.svg.getScreenCTM();
      if(move){this.h.av+=(e.clientX-g.lx)/m.a/92*6*A;g.lx=e.clientX;g.ly=e.clientY;move(e.clientX-g.x,e.clientY-g.y)}
      else this.carry(g.ox+(e.clientX-g.x)/m.a,g.oy+(e.clientY-g.y)/m.d);
    });
    const drop=e=>{if(!g||e.pointerId!==g.id)return;if(g.up){ended=performance.now();this.putDown();bd.style.cursor='grab';end&&end()}g=null};
    for(const n of ['pointerup','pointercancel','lostpointercapture'])host.addEventListener(n,drop);
    host.addEventListener('touchmove',e=>{if(g)e.preventDefault()},{passive:false});
    host.addEventListener('click',e=>{if(performance.now()-ended<80){e.stopImmediatePropagation();e.preventDefault()}},true);
  }

  blinkVal(now){
    if(this.blinkT0<0&&now>this.nextBlink)this.blinkT0=now;
    if(this.blinkT0<0)return 0;
    const d=now-this.blinkT0;
    if(d>170){this.blinkT0=-1;this.blinkEnd=now;if(!this.dbl&&Math.random()<.18){this.dbl=true;this.nextBlink=now+90}else{this.dbl=false;this.nextBlink=now+((this.phase==='listen'?4200:2200)+Math.random()*3800)*this.P.blink}return 0}
    return d<65?d/65:1-(d-65)/105;
  }
  glancing(now){
    const g=this.glance;
    if(now>g.next){
      const s=Math.random()<.5?-1:1,r=Math.random(),y=()=>(Math.random()-.5)*.8;let t=now;g.steps=[];
      const add=(x,yy,d)=>{t+=d;g.steps.push({x,y:yy,end:t})};
      const st=this.P.glance;
      if(st==='scan'){const yy=(Math.random()-.5)*.3;for(let j=0;j<5;j++)add(s*(-1+j*.5),yy,340)}
      else if(st==='side'){add(s*1.15,.55,1300+Math.random()*700);if(Math.random()<.4)add(-s*1.15,.55,1100)}
      else if(st==='up'&&r<.6){add(s*(.4+Math.random()*.5),-.95,850);if(Math.random()<.5)add(-s*.9,-.6,700)}
      else if(r<.55)add(s*(.95+Math.random()*.45),y(),800+Math.random()*800);
      else if(r<.8){add(-s*1.25,y(),650);add(s*1.25,y(),750)}
      else add((Math.random()-.5)*.7,Math.random()<.5?-.95:.85,900);
      g.next=t+(2600+Math.random()*3800)*this.P.gap;
    }
    const st=g.steps.find(q=>now<q.end);
    if(st){g.x=st.x;g.y=st.y;return true}
    return false;
  }
  noiseBands(lv,now,out){
    const n=this.noise;
    if(now>n.next){for(let j=0;j<5;j++)n.v[j]=.35+.65*Math.random();n.next=now+90+Math.random()*60}
    const W=[1.05,.95,.95,.85,.8];for(let j=0;j<5;j++)out[j]=clamp(lv*n.v[j]*W[j]*1.15);
  }
  hatchPose(ms){
    const t=Math.max(0,ms/1000);
    const p={...base,crack:clamp((t-.85)/.4),eyeVis:t>=1.95?1:0,spark:0,sparkS:1,eyeOpen:0,wink:0,eyeW:1};
    if(t<.45){p.y=-130+130*(t/.45)**2;p.sy=1.04;p.sx=.97;p.headH=2}
    else if(t<.75){const k=(t-.45)/.3,s=Math.exp(-k*4)*Math.cos(k*9);p.sy=1-.18*s;p.sx=1+.12*s;p.headH=-4*s;p.bellyW=4*s}
    else if(t<1.3){const k=(t-.75)/.55,w=Math.sin(k*Math.PI*3)*(1-k*.5);p.tilt=8*w;p.shear=-3*w}
    if(t>=1.3&&t<1.9){const k=(t-1.3)/.6,s=Math.sin(Math.PI*k);p.headH=8*s;p.round=.5*s;p.bellyW=3*s;p.sy=1+.04*s;p.spark=k<.3?k/.3:1-(k-.3)/.7;p.sparkS=.6+k*.8}
    if(t>=1.95){const k=clamp((t-1.95)/.3);p.eyeOpen=k<.6?(1-(1-k/.6)**3)*1.15:1.15-.15*((k-.6)/.4)}
    if(t>=2.25&&t<2.75){const k=(t-2.25)/.5,s=Math.sin(Math.PI*k);p.y=-16*s;p.happy=s;p.bow=3*s}
    p.done=t>=2.75;
    return p;
  }
  actPose(now){
    const a=this.act;if(!a.name)return null;
    const t=(now-a.t0)/1000,k=t/ACT[a.name];
    if(k>=1){a.name=null;return null}
    const d={};
    switch(a.name){
      case 'nod':{const v=Math.sin(Math.PI*((k*2)%1))*(1-.35*k);d.headH=-5*v;d.y=2.5*v;d.lookY=.5*v;d.sy=-.03*v;break}
      case 'shake':{const v=Math.sin(6*Math.PI*k)*(1-k);d.shear=8*v;d.lookX=-.6*v;d.tilt=-2*v;break}
      case 'tilt':{const e=k<.18?ease(k/.18):k>.75?1-ease((k-.75)/.25):1;d.tilt=12*e;d.shear=4*e;d.lookY=-.25*e;d.lookX=.2*e;break}
      case 'jump':{
        if(t<.2){const e=Math.sin(Math.PI/2*t/.2);d.sy=-.15*e;d.sx=.1*e;d.headH=-3*e;d.y=2*e}
        else if(t<.65){const u=(t-.2)/.45,h=Math.sin(Math.PI*u),st=.08*Math.abs(Math.cos(Math.PI*u));d.y=-28*h*A;d.sy=st;d.sx=-st*.6;d.headH=3*st/.08;d.happy=clamp(h*1.8);d.lookY=-.3*h;d.bow=2*h}
        else if(t<.8){const e=Math.sin(Math.PI*(t-.65)/.15);d.sy=-.18*e;d.sx=.13*e;d.headH=-4*e;d.bellyW=4*e;if(!a.fx){a.fx=true;this.ripple(8)}}
        else{const u=(t-.8)/.25,w=Math.sin(u*Math.PI*2)*(1-u);d.sy=.04*w;d.sx=-.03*w}
        break}
      case 'hi':{
        d.y=t<.35?-8*Math.sin(Math.PI*t/.35):0;
        d.wink=t<.15?0:t<.3?(t-.15)/.15:t<.95?1:t<1.1?1-(t-.95)/.15:0;
        const sw=Math.sin(4*Math.PI*k)*(1-k);d.shear=4*sw;d.tilt=3*sw;d.bow=2.5*Math.sin(Math.PI*k);
        break}
    }
    return d;
  }

  step(now){
    const dt=Math.min(.05,(now-this.last)/1000);this.last=now;
    const tt=now/1000+this.tt0,cur=this.cur,bandT=this.bandT;
    let p;bandT.fill(0);
    if(this.hatchT>=0&&now>=this.hatchT-1){
      const ms=now-this.hatchT;p=this.hatchPose(ms);
      if(ms>=1300&&!this.hatchRip){this.hatchRip=true;this.ripple(10)}
      if(p.done){this.hatchT=-1;Object.assign(cur,base)}
    }else if(this.hatchT>=0){
      p=this.hatchPose(0);
    }else{
      let rawM=0,rawL=0;
      if(this.phase==='talk'){rawM=this.level?this.level(now):this.sim(now);this.noiseBands(rawM,now,bandT)}
      this.lvM+=(rawM-this.lvM)*(rawM>this.lvM?.55:.2);
      if(this.phase==='listen'){rawL=this.simL(now)*.8;this.noiseBands(rawL,now,bandT)}
      this.lvL+=(rawL-this.lvL)*(rawL>this.lvL?.5:.12);
      const t={...base,...PHASES[this.phase]};
      if(this.phase==='think')t.lookX=Math.sin(tt*.55)*.65;
      if(MOODS[this.mood])Object.assign(t,MOODS[this.mood]);
      if(this.h.on)Object.assign(t,HELD);
      const g=this.glancing(now);
      if(FREE.has(this.mood)&&this.phase!=='think'){
        const big=this.phase==='idle'?this.bigLook:1;
        if(now-this.ptr.t<1600){t.lookX=this.ptr.x*big;t.lookY=this.ptr.y*.8*big}
        else if(this.phase==='idle'&&g){t.lookX=this.glance.x;t.lookY=this.glance.y}
        else if(this.phase==='talk'&&g){t.lookX=this.glance.x*.27;t.lookY=this.glance.y*.3}
        if(this.phase==='idle'&&this.mood==='none')t.follow=this.P.follow;
      }
      const P=this.P;for(const k in P.mul)t[k]*=P.mul[k];for(const k in P.add)t[k]+=P.add[k];
      const kk=1-Math.exp(-dt*9),kl=1-Math.exp(-dt*P.eyeK);
      for(const k in t)cur[k]+=(t[k]-cur[k])*(k==='lookX'||k==='lookY'?kl:kk);
      p={...cur,crack:1,eyeVis:1,spark:0,sparkS:1,wink:0,eyeW:1};
      const per=3.4*(1+cur.z*.8),br=Math.sin(tt*2*Math.PI/per)*A*cur.breath;
      p.y+=br*1.3;p.sy+=br*.012;p.sx-=br*.006;p.headH+=br*.7;
      p.tilt+=Math.sin(tt*.9)*1.6*cur.sway*A;
      p.shear+=cur.lookX*7*cur.follow;
      if(this.P.tiltLook)p.tilt+=cur.lookX*this.P.tiltLook*A;
      if(cur.bounce>.01){const ph=(tt%.62)/.62,h=Math.sin(ph*Math.PI);p.y-=h*10*cur.bounce*A;if(h<.25){p.sy-=(.25-h)*.3*cur.bounce;p.sx+=(.25-h)*.18*cur.bounce}}
      if(cur.dizzy>.01){p.tilt+=Math.sin(tt*4)*6*cur.dizzy*A;p.shear+=Math.cos(tt*4)*5*cur.dizzy*A;p.lookX+=Math.cos(tt*6)*.8*cur.dizzy;p.lookY+=Math.sin(tt*6)*.8*cur.dizzy}
      if(cur.puff>.01){const h=Math.sin(tt*5)*.5+.5;p.bellyW+=cur.puff*3*h*A;p.headH-=cur.puff*1.2*h*A}
      if(this.phase==='talk'){p.y-=this.lvM*2.5;p.headH+=this.lvM*3.5;p.bellyD-=this.lvM*2.5;p.tilt+=(this.lvM-.3)*2}
      if(this.phase==='listen'){p.wave+=this.lvL*5;p.headH+=this.lvL*3;p.eyeScale+=this.lvL*.1;p.y-=this.lvL*2}
      const d=this.actPose(now);if(d)for(const k in d)p[k]=(p[k]||0)+d[k];
      const bv=this.blinkVal(now);
      if(!NOBLINK.has(this.mood))p.eyeOpen*=1-bv;
      if(this.phase==='idle'){
        const v=Math.abs(cur.lookX-this.prevLX)/Math.max(dt,.001),sq=Math.min(.32,v*.03)*this.P.sq;
        if(!NOBLINK.has(this.mood)){const k=(now-this.blinkEnd)/240;p.eyeW+=bv*.22;p.eyeOpen*=1+(k>=0&&k<1?Math.sin(Math.PI*k):0)*.14}
        p.eyeW+=sq;p.eyeOpen*=1-sq*.55;
      }
      this.prevLX=cur.lookX;
    }
    const kb=1-Math.exp(-dt*22),live=this.hatchT<0;
    for(let j=0;j<5;j++)this.band[j]+=(bandT[j]-this.band[j])*kb;
    for(let i=1;i<6;i++){const b=this.band[ORD[i-1]];const f=live&&this.phase==='talk'?clamp(.45+b*1.7,.3,2):live&&this.phase==='listen'?clamp(.7+b,.5,1.7):1;this.fAmp[i]+=(f-this.fAmp[i])*kb}
    this.wph+=dt*p.spd*A;
    this.hang(dt);
    this.render(p,tt,now);
  }

  head(p,x,y){const yy=74-(74-y)*(1+p.headH/50);return [x+p.shear*(74-yy)/50,yy]}
  eye(i,cx,cy0,open,hpy,side,p){
    const E=this.E,[bx,by]=this.head(p,cx,cy0);
    const sc=p.eyeScale,r=10*sc,x=bx+p.lookX*5,y=by+p.lookY*3.6,op=Math.max(.18,open),vis=p.eyeVis;
    const hp=clamp(hpy),ball=vis*(1-hp);
    const e=E.ey[i];e.setAttribute('cx',f2(x));e.setAttribute('cy',f2(y));e.setAttribute('rx',f2(7*sc*(p.eyeW||1)));e.setAttribute('ry',f2(r*op));e.setAttribute('opacity',ball.toFixed(3));
    E.ar[i].setAttribute('d',`M${f2(x-8)} ${f2(y+3)} Q${f2(x)} ${f2(y-10)} ${f2(x+8)} ${f2(y+3)}`);E.ar[i].setAttribute('opacity',(vis*hp).toFixed(3));
    const b=p.brow,c=y-Math.max(r*op,4)-4.5;
    E.bw[i].setAttribute('d',`M${f2(x+side*7)} ${f2(c-b*2.5)} L${f2(x-side*7)} ${f2(c+b*3.5)}`);E.bw[i].setAttribute('opacity',(vis*clamp(Math.abs(b)*1.5)).toFixed(3));
    return [x,y,r*op];
  }
  headD(p,q,cy){
    const rd=clamp(p.round),top=24-p.headH,cr=q.cr,hx=(24+rd*22)*cr,ys=top+(22+.4*p.headH+12*rd)*cr,dy=ys-top,c1=ys-.62*dy,ch=clamp(q.ch);
    const sh=y=>p.shear*(74-y)/50,P=(x,y)=>`${f2(x+sh(y))} ${f2(y)}`,L=(a,b)=>a+(b-a)*ch;
    let d=`M54 74 L${P(54,ys)} C${P(L(54,54+hx/3),L(c1,ys-dy/3))} ${P(L(54+hx*.4,54+hx*2/3),L(top,top+dy/3))} ${P(54+hx,top)}`;
    const xa=54+hx,w=(92-2*hx)/3,h=Math.min(4.6,w*.3)*clamp(q.sc);
    for(let i=0;i<3;i++){const x0=xa+w*i;d+=` Q${P(x0+w/2,top-2*h)} ${P(x0+w,top)}`}
    d+=` C${P(L(146-hx*.4,146-hx*2/3),L(top,top+dy/3))} ${P(L(146,146-hx/3),L(c1,ys-dy/3))} ${P(146,ys)} L146 74`;
    for(let i=5;i>0;i--)d+=` L${XS[i]} ${f2(cy[i])}`;
    return d+' Z';
  }
  render(p,tt,now){
    p.round=(p.round||0)+this.P.sh.rd;p.headH=(p.headH||0)+this.P.sh.hh;
    const E=this.E,cy=this.cy,gp=this.gp,fAmp=this.fAmp;
    const k=(now-this.rip.t0)/1000,rA=k<2.5?this.rip.a*Math.exp(-k*3):0;
    for(let i=0;i<7;i++){
      const loc=clamp((p.crack-i/6*.6)/.4);
      let y=74;
      if(i>0&&i<6){y=75+BASE[i]*p.crackAmp*fAmp[i]+p.wave*WT[i]*Math.sin(i*1.15-this.wph)+p.slope*(i-3)+p.bow*BOW[i]+rA*Math.sin(i*1.4-k*16)*WT[i];y=75+(clamp(y,63,94)-75)*loc}
      cy[i]=y;gp[i]=GAP*loc;
    }
    const S=this.P.sh;
    E.up.setAttribute('d',this.headD(p,S,cy));
    const bw=p.bellyW,bd=p.bellyD,y0=cy[0]+gp[0];
    let ld=`M54 ${f2(y0)}`;
    for(let i=1;i<7;i++)ld+=` L${XS[i]} ${f2(cy[i]+gp[i])}`;
    ld+=` C${f2(146+bw)} ${f2(115+bd*.5)} ${f2(130+bw*.5)} ${f2(142+bd)} 100 ${f2(142+bd)} C${f2(70-bw*.5)} ${f2(142+bd)} ${f2(54-bw)} ${f2(115+bd*.5)} 54 ${f2(y0)} Z`;
    E.lo.setAttribute('d',ld);E.lc.setAttribute('d',ld);
    if(PAT[this.persona])E.ptT.setAttribute('transform',`translate(100 84) scale(${(1+bw/60).toFixed(3)} ${(1+bd/58).toFixed(3)}) translate(-100 -84)`);
    if(S.an){const a=this.ant,dtt=Math.min(.05,Math.max(.001,(now-(a.t||now))/1000));a.t=now;
      const f=-(p.tilt-a.pt)/dtt*.012+(p.y-a.py)/dtt*.004+Math.sin(tt*1.3)*.6*A;a.pt=p.tilt;a.py=p.y;
      a.v+=(-120*a.a-7*a.v+f)*dtt;a.a=clamp(a.a+a.v*dtt,-.9,.9);
      const top=24-p.headH,bx=100+p.shear*(74-top)/50,by=top+2,L=15*S.an,tx=bx+Math.sin(a.a)*L,ty=by-Math.cos(a.a)*L;
      E.as.setAttribute('d',`M${f2(bx)} ${f2(by)} Q${f2(bx+Math.sin(a.a*.35)*L*.5)} ${f2(by-L*.55)} ${f2(tx)} ${f2(ty)}`);
      E.ab.setAttribute('cx',f2(tx));E.ab.setAttribute('cy',f2(ty));E.ab.setAttribute('r','4.8');E.an.setAttribute('opacity',clamp(p.crack*1.2).toFixed(3))}
    E.bd.setAttribute('transform',`translate(${f2(this.h.x)} ${f2(this.h.y)}) rotate(${f2(this.h.ang*180/Math.PI)} 100 24) translate(100 ${f2(142+p.y)}) rotate(${f2(p.tilt)}) scale(${p.sx.toFixed(4)} ${p.sy.toFixed(4)}) translate(-100 -142)`);
    const [lx,ly,lr]=this.eye(0,82,46,p.eyeOpen,p.happy,-1,p);
    this.eye(1,118,46,p.eyeOpen*p.asym,Math.max(p.happy,p.wink),1,p);
    const tr=clamp(p.tear)*p.eyeVis;
    if(tr>.01){const ph=(tt*.55)%1,tx=lx-4,ty=ly+lr+4+ph*13,s=.8+ph*.35;
      E.te.setAttribute('d',`M${f2(tx)} ${f2(ty-4*s)} C${f2(tx+3*s)} ${f2(ty)} ${f2(tx+3*s)} ${f2(ty+3*s)} ${f2(tx)} ${f2(ty+3*s)} C${f2(tx-3*s)} ${f2(ty+3*s)} ${f2(tx-3*s)} ${f2(ty)} ${f2(tx)} ${f2(ty-4*s)} Z`);
      E.te.setAttribute('opacity',(tr*(ph<.8?1:(1-ph)/.2)).toFixed(3))}
    else E.te.setAttribute('opacity','0');
    const b=Math.max(0,p.blush),bo=Math.min(1,b)*clamp(p.eyeVis),bs=1+Math.max(0,b-1)*.45;
    const bc=mixHex(mixHex('#F4B6C2','#EC8AA2',clamp((b-1)/.7)),'#E06A84',clamp(p.red));
    [[0,66],[1,134]].forEach(([i,x0])=>{const el=E.bl[i],[x,y]=this.head(p,x0,61);el.setAttribute('cx',x0);el.setAttribute('cy',61);el.style.fill=bc;el.setAttribute('fill-opacity',bo.toFixed(3));el.setAttribute('transform',`translate(${f2(x)} ${f2(y)}) scale(${bs.toFixed(3)}) translate(${-x0} -61)`)});
    E.sp.setAttribute('opacity',(p.spark||0).toFixed(3));E.sp.setAttribute('transform',`translate(100 60) scale(${(p.sparkS||1).toFixed(3)}) translate(-100 -60)`);
    const [qx,qy]=this.head(p,160,10);
    E.q.setAttribute('opacity',clamp(p.q).toFixed(3));E.q.setAttribute('transform',`translate(${f2(qx-160)} ${f2(qy-10+Math.sin(tt*3)*3)}) rotate(${(Math.sin(tt*2)*6).toFixed(1)} 165 8)`);
    const ex=clamp(p.ex);
    E.ex.setAttribute('opacity',ex.toFixed(3));E.ex.setAttribute('transform',`translate(${f2(qx-160)} ${f2(qy-10)}) translate(165 8) scale(${(.6+.4*ex).toFixed(3)}) translate(-165 -8)`);
    const dv=clamp(p.dots);
    [[148,14],[158,3],[170,-9]].forEach(([x0,y0],i)=>{const [x,y]=this.head(p,x0,y0),pu=.5+.5*Math.sin(tt*3.5-i*1.2);E.dt[i].setAttribute('cx',f2(x));E.dt[i].setAttribute('cy',f2(y));E.dt[i].setAttribute('opacity',(dv*(.25+.75*pu)).toFixed(3))});
    E.zz.forEach((z,i)=>{const ph=(tt*.45+i/3)%1;z.setAttribute('x',(150+ph*20).toFixed(1));z.setAttribute('y',(30-ph*44).toFixed(1));z.setAttribute('font-size',(10+ph*12).toFixed(1));z.setAttribute('opacity',(clamp(p.z)*Math.sin(Math.PI*ph)).toFixed(3))});
  }
}
let running=false;
Dansheng.start=function(){
  if(running)return;running=true;
  const loop=now=>{for(const r of rigs)if(r.visible)r.step(now);else r.last=now;requestAnimationFrame(loop)};
  requestAnimationFrame(loop);
};
Dansheng.reduce=reduce;
Dansheng.PERS=PERS;
window.Dansheng=Dansheng;
})();
