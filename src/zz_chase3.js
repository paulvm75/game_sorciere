/* ================= the Hakuko chase, on foot =================
   No broom, no flying. It teaches you to run fast:
   1. RUN: she races down the quay in a straight line, faster than you run, slower than you sprint. Hold Shift.
      She waits if you fall far behind, bolts when you close in. Lose her for a few seconds: back to the last checkpoint.
   2. INTERCEPT: after the corner she is within reach. Cast at her (E or any spell key): she deflects the first two.
   3. FOCUS: winded, she slows. E · Focus: a short slow motion, the aim locks on her, one bright bolt, she falls.
   All in game, no cutscene until she is down (then the usual face-off at the Trocadéro). */
const CK3={slow:0,slowK:1};
/* a tiny slow motion that every system feels (the frame clock itself is slowed) */
{const _fr=frame;frame=function(now){if(CK3.slow>0){const real=Math.min(.05,(now-last)/1000);CK3.slow-=real;last=now-(now-last)*CK3.slowK}return _fr.call(this,now)}}
function ck3Corner(R){let bi=1,bd=1e9;for(let i=1;i<R.length;i++){const d=Math.hypot(R[i].x+106,R[i].z+19);if(d<bd){bd=d;bi=i}}return bi}
opnChase=function(next){if(OPN.ab)return;const K=opnFox();const R=OPN.route;OPN.freeze=0;P.flying=false;P.glide=false;
  OPN.chase={v3:1,ph:0,i:1,t:0,next,tAll:0,far:0,cp:1,corner:ck3Corner(R),defl:0,cd:0,focus:0,down:0,bolts:[],tipT:0};opnCSS();
  const el=$('opnChase');el.classList.add('on');bossTimer=Math.max(bossTimer,9999);try{sxLoop('opnRun','rush',.3,{fade:1})}catch(x){}
  try{ckPop('CATCH HAKUKO','She is faster than you run · sprint')}catch(x){}
  after(1.2,()=>{if(OPN.chase&&OPN.chase.ph===0)x5Hint(isTouch?'Push the stick all the way to sprint':'Hold Shift to sprint|stay on her tail')})};
function ck3Mark(K,d,txt){const m=ck2Mark();const p=headOf(K.g.position,2.3).project(camera);if(p.z>1||p.z<-1){m.style.display='none';return}
  m.style.display='block';m.style.left=((p.x+1)/2*innerWidth)+'px';m.style.top=((1-p.y)/2*innerHeight)+'px';m.querySelector('b').textContent=txt||Math.round(d)+' m';m.classList.toggle('full',OPN.chase&&OPN.chase.ph===2)}
opnChaseTick=function(dt){const C=OPN.chase,R=OPN.route,K=OPN.fox;if(!C||!K||!C.v3||CS.active||paused)return;C.tAll+=dt;
  if(P.flying){P.flying=false;P.glide=false}
  const d=Math.hypot(P.pos.x-K.g.position.x,P.pos.z-K.g.position.z);
  for(let i=C.bolts.length-1;i>=0;i--){if(ck3BoltTick(C.bolts[i],dt))C.bolts.splice(i,1)}
  if(C.down){C.down+=dt;const k=Math.min(1,C.down/.55);K.g.rotation.x=-k*1.35;K.g.position.y=lerp(C.downY,groundAt(K.g.position.x,K.g.position.z)+.25,k);ck3Mark(K,d,'');if(C.down>2.1&&!C.fo){C.fo=1;try{$('ckMark').style.display='none'}catch(x){}opnFaceoff()}return}
  /* her speed: phase 0 races (rubber band), phase 1 keeps a catchable lead, phase 2 she is winded */
  let v;if(C.ph===0)v=d>40?3.5:d>26?7:d<7?13.2:10.6;else if(C.ph===1)v=d>30?5:d>18?8.5:d<9?11.5:9.5;else v=d>20?6:3.2;
  const a=R[C.i],b=R[C.i+1];
  if(!b){/* end of the street: she turns at bay; whatever phase you are in, finish it here */if(C.ph<2){C.ph=2;C.defl=2;ck3Winded()}v=0}
  else{const L=Math.max(.5,a.distanceTo(b));C.t+=v*dt/L;if(C.t>=1){C.t=0;C.i++;if(C.i%6===0&&C.ph===0){C.cp=C.i;try{opnCheckpoint()}catch(x){}}
      if(C.ph===0&&C.i>=C.corner){C.ph=1;C.cp=C.i;ck3Intercept()}}
    const aa=R[C.i],bb=R[C.i+1]||aa;const y=lerp(aa.y,bb.y,C.t);K.g.position.set(lerp(aa.x,bb.x,C.t),Math.max(y,groundAt(lerp(aa.x,bb.x,C.t),lerp(aa.z,bb.z,C.t))),lerp(aa.z,bb.z,C.t));
    if(C.ph<2||d>6)K.g.rotation.y=lerpAngle(K.g.rotation.y,Math.atan2(bb.x-aa.x,bb.z-aa.z),Math.min(1,dt*8))}
  if(C.ph===2&&d<14)K.g.rotation.y=lerpAngle(K.g.rotation.y,Math.atan2(P.pos.x-K.g.position.x,P.pos.z-K.g.position.z),Math.min(1,dt*4));
  if(K.anim){K.fe.t+=dt;try{K.anim(K.fe,dt,v/9,0)}catch(x){}}
  if(Math.random()<.5)SP.emit(headOf(K.g.position,1.5),{n:1,c0:0xffe0a0,c1:0xff6040,speed:.4,life:.5,s0:.3,s1:.02});
  /* a speed streak on screen while you sprint: you feel fast */
  const spr=(keys.ShiftLeft||keys.ShiftRight||(joy.id!==null&&Math.hypot(joy.x,joy.y)>.93));ck3Streak(spr&&C.ph===0);
  const el=$('opnChase');el.innerHTML=`<i></i>HAKUKO<b>${Math.round(d)} m</b>`;el.classList.toggle('far',d>40);ck3Mark(K,d);
  if(C.ph===0&&d>36&&C.tipT<=0){C.tipT=6;try{x5Hint(isTouch?'Push the stick all the way to sprint':'Hold Shift to sprint|she is getting away')}catch(x){}}C.tipT-=dt;
  if(C.ph>=1){C.cd-=dt;if(C.ph===1&&d<26&&!C.castHint){C.castHint=1;ck3CastHint()}}
  if(d>60){C.far+=dt;if(C.far>4.5){C.far=0;ck3Restart()}}else C.far=Math.max(0,C.far-dt)};
function ck3Streak(on){let s=$('ck3Str');if(!s){const st=document.createElement('style');st.textContent=`#ck3Str{position:fixed;inset:0;z-index:5;pointer-events:none;opacity:0;transition:opacity .4s;background:repeating-conic-gradient(from 0deg at 50% 52%,rgba(255,255,255,.07) 0 .6deg,transparent .6deg 7deg);-webkit-mask:radial-gradient(circle at 50% 52%,transparent 34%,#000 75%);mask:radial-gradient(circle at 50% 52%,transparent 34%,#000 75%)}#ck3Str.on{opacity:1;animation:ck3S .35s linear infinite}@keyframes ck3S{to{transform:rotate(1.5deg) scale(1.02)}}`;document.head.appendChild(st);s=document.createElement('div');s.id='ck3Str';document.body.appendChild(s)}s.classList.toggle('on',!!on)}
function ck3Restart(){const C=OPN.chase,R=OPN.route,K=OPN.fox;opnFlash(700,'#000');C.i=C.cp;C.t=0;const back=R[Math.max(0,C.cp-3)];P.pos.copy(back);P.vy=0;K.g.position.copy(R[C.cp]);
  try{x5Banner('SHE GOT AWAY','BACK TO THE LAST CHECKPOINT','#ff8a9a',1.6)}catch(x){}}
function ck3Intercept(){ck3Streak(false);try{x5Banner('INTERCEPT','CAST AT HER','#f2d496',1.4)}catch(x){}try{sx('cackle',.6,null,{rate:1.1})}catch(x){}}
function ck3CastHint(){const C=OPN.chase;if(!C||C.ph!==1)return;try{x5Hint('E · Cast at her',()=>{ck3Cast();setTimeout(ck3CastHint,350)})}catch(x){}}
function ck3Winded(){const C=OPN.chase;if(!C)return;try{x5Banner('SHE IS WINDED','FOCUS','#fff1c2',1.3)}catch(x){}try{epSay&&epSay('Hakuko','Ngh... persistent little witch!',1)}catch(x){}
  setTimeout(()=>{try{if(OPN.chase&&OPN.chase.ph===2&&!OPN.chase.focus)x5Hint('E · Focus',()=>ck3Focus())}catch(x){}},500)}
/* a light bolt from the wand, homing on her (assisted aim) */
function ck3Cast(){const C=OPN.chase,K=OPN.fox;if(!C||!K||C.ph!==1||C.cd>0)return;C.cd=.55;try{W.a.fire('Spell_Simple_Shoot',.6)}catch(x){}try{sx('olrel',.45,null,{rate:1.4})}catch(x){}
  const o=new THREE.Group();const core=new THREE.Mesh(new THREE.SphereGeometry(.16,12,10),new THREE.MeshBasicMaterial({color:0xfff4d8}));o.add(core);o.add(glowSprite(0xffc070,1.4,.85));
  let from=null;try{from=V3();W.orb.getWorldPosition(from)}catch(x){from=headOf(P.pos,1.3)}o.position.copy(from);scene.add(o);C.bolts.push({o,t:0,v:V3()})}
function ck3BoltTick(b,dt){const C=OPN.chase,K=OPN.fox;b.t+=dt;if(Math.random()<.9)SP.emit(b.o.position.clone(),{n:1,c0:0xffffff,c1:0xffa040,speed:.6,life:.35,s0:.35,s1:.03});
  if(b.back){b.o.position.addScaledVector(b.v,dt);b.v.y-=dt*6;if(b.t>1){scene.remove(b.o);return true}return false}
  const tgt=headOf(K.g.position,1.25);const to=tgt.clone().sub(b.o.position);const dd=to.length();b.v.lerp(to.normalize().multiplyScalar(28),Math.min(1,dt*9));b.o.position.addScaledVector(b.v,dt);
  if(dd<.9){/* she deflects the first two: a spin, a flash of fox-fire, the bolt bounces away */
    if(C.defl<2){C.defl++;b.back=1;b.t=0;b.v.set(rand(-6,6),7,rand(-6,6));const p=headOf(K.g.position,1.3);try{SPX.shock(p,0xffb060,.3,3.2,.35)}catch(x){}SP.emit(p,{n:30,c0:0xffffff,c1:0xff7040,speed:6,life:.4});
      try{sx('clash',.55,null,{rate:1.25})}catch(x){}try{sx('cackle',.45,null,{rate:1.2})}catch(x){}K.g.rotation.y+=Math.PI*.5;
      try{x5Banner('DEFLECTED',C.defl+' / 2','#ffb08a',.9)}catch(x){}if(C.defl>=2){C.ph=2;x5Hint('');setTimeout(ck3Winded,600)}return false}
    scene.remove(b.o);return true}
  if(b.t>2.5){scene.remove(b.o);return true}return false}
/* focus: slow motion, the aim locks, one bright bolt, she falls */
function ck3Focus(){const C=OPN.chase,K=OPN.fox;if(!C||!K||C.focus)return;C.focus=1;x5Hint('');CK3.slow=1.5;CK3.slowK=.3;
  try{ftVig(true)}catch(x){}try{sx('olcharge',.8,null,{rate:1.3})}catch(x){}const cv=renderer.domElement;try{cv.animate([{filter:'saturate(1)'},{filter:'saturate(.55) contrast(1.15)'},{filter:'saturate(1)'}],{duration:1500})}catch(x){}
  P.face=Math.atan2(K.g.position.x-P.pos.x,K.g.position.z-P.pos.z);try{W.a.fire('Spell_Simple_Shoot',.7)}catch(x){}
  let from=V3();try{W.orb.getWorldPosition(from)}catch(x){from=headOf(P.pos,1.3)}const to=headOf(K.g.position,1.2);
  after(.35,()=>{try{sx('olrel',.9)}catch(x){}try{ftBall(from,to,.35,(p)=>ck3Down(p))}catch(x){ck3Down(to)}})}
function ck3Down(p){const C=OPN.chase,K=OPN.fox;if(!C||!K)return;try{ftVig(false)}catch(x){}try{SPX.blast(p,4,0xffd080,0x2a1208)}catch(x){}try{SPX.shock(p,0xffffff,.4,7,.5)}catch(x){}
  try{sx('olimp',.8)}catch(x){}try{sx('oeshriek',.5,null,{rate:1.3})}catch(x){}P.shake=.5;C.down=.001;C.downY=K.g.position.y;$('opnChase').classList.remove('on');
  SP.emit(p,{n:120,c0:0xffffff,c1:0xffa040,speed:9,life:.8,s0:.4,s1:.03})}
{const _tc=tryCast;tryCast=function(i){const C=OPN.chase;if(C&&C.v3&&!CS.active){if(C.ph===1)ck3Cast();else if(C.ph===2&&!C.focus)ck3Focus();return}return _tc.apply(this,arguments)}}
{const _f=opnFaceoff;opnFaceoff=function(){const C=OPN.chase;if(C&&C.v3){for(const b of C.bolts||[])scene.remove(b.o);C.bolts=[];const K=OPN.fox;if(K){K.g.rotation.x=0}ck3Streak(false);try{$('ckMark').style.display='none'}catch(x){}CK3.slow=0}return _f.apply(this,arguments)}}
{const _a=opnAbort;opnAbort=function(){const C=OPN.chase;if(C&&C.v3){for(const b of C.bolts||[])scene.remove(b.o)}ck3Streak(false);CK3.slow=0;try{$('ckMark').style.display='none'}catch(x){}return _a.apply(this,arguments)}}
