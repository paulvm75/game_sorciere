/* ================= the Hakuko chase, on foot =================
   No broom, no flying. Three rounds, about a minute:
   RUN: she races down the quay, faster than you run, slower than you sprint (hold Shift). She waits if you fall far behind,
        bolts when you close in. Lose her for a few seconds: back to the last checkpoint.
   TELEPORT: after a stretch she is suddenly too fast: the game teaches the teleport (F). Each teleport carries you further,
        straight at her.
   FOCUS: once you are on her heels and can see her, time slows, you keep chasing in slow motion, aim and cast (1, click,
        or any spell key). The light finds her and she goes down, rolls, is up again in a second and runs on, faster.
   The third hit drops her for good: in game, she taunts you while she dissolves into fox-fire and is gone; the monsters
   come, Maëlle answers, and the Chapter I card comes up. If she reaches the end of the quay she doubles back. */
/* the on-screen marker over her head and the chase HUD look (kept from the retired broom version of the chase) */
{const st=document.createElement('style');st.textContent=`
#ckHud{gap:12px!important;padding:7px 14px 7px 7px!important;border-radius:14px!important;background:rgba(12,8,16,.62)!important;border:1px solid rgba(255,255,255,.1)!important;box-shadow:0 8px 24px rgba(0,0,0,.35)!important}
#ckHud .mk{width:34px!important;height:34px!important;border-radius:50%!important}
#ckHud .ch{display:flex;gap:4px;margin-top:2px}#ckHud .ch i{width:16px;height:4px;border-radius:2px;background:rgba(255,255,255,.14);transition:background .25s,box-shadow .25s}#ckHud .ch i.on{background:#fff1c2;box-shadow:0 0 8px rgba(255,220,140,.9)}
#ckHud .st{display:none!important}
#ckMark{position:fixed;left:0;top:0;z-index:30;pointer-events:none;display:none;transform:translate(-50%,-100%);text-align:center;font:700 11px/1 Outfit,system-ui;letter-spacing:.14em;color:#fff;text-shadow:0 1px 3px #000}
#ckMark i{display:block;width:12px;height:12px;margin:0 auto 5px;transform:rotate(45deg);background:#ff8a5a;box-shadow:0 0 10px rgba(255,120,80,.9);border:2px solid #fff}
#ckMark.full i{background:#fff1c2;box-shadow:0 0 16px rgba(255,220,140,1)}
#ckRing{display:none!important}
#opnChase.foc{color:#fff1c2;box-shadow:0 0 0 1px rgba(255,220,140,.6),0 0 22px rgba(255,200,110,.35)}`;document.head.appendChild(st)}
function ck2Mark(){let m=$('ckMark');if(!m){m=document.createElement('div');m.id='ckMark';m.innerHTML='<i></i><b></b>';document.body.appendChild(m)}return m}
const CK3={slow:0,slowK:1};
/* a tiny slow motion that every system feels (the frame clock itself is slowed) */
{const _fr=frame;frame=function(now){if(CK3.slow>0){const real=Math.min(.05,(now-last)/1000);CK3.slow-=real;last=now-(now-last)*CK3.slowK}return _fr.call(this,now)}}
opnChase=function(next){if(OPN.ab)return;const K=opnFox();const R=OPN.route;/* every point of the run sits on the ground (the roof scene lifts the first one onto the wall) */for(const q of R)q.y=groundAt(q.x,q.z,1);OPN.freeze=0;P.flying=false;P.glide=false;
  OPN.chase={v3:1,ph:0,i:1,t:0,dir:1,next,tAll:0,run:0,hits:0,far:0,cp:1,cd:0,down:0,trip:0,bolts:[],tipT:0};opnCSS();
  const el=$('opnChase');el.classList.add('on');bossTimer=Math.max(bossTimer,9999);try{sxLoop('opnRun','rush',.3,{fade:1})}catch(x){}
  try{ckPop('CATCH HAKUKO','She is faster than you run · sprint')}catch(x){}
  after(1.2,()=>{if(OPN.chase&&OPN.chase.ph===0)x5Hint(isTouch?'Push the stick all the way to sprint':'Hold Shift to sprint|stay on her tail')})};
function ck3Mark(K,d,txt){const m=ck2Mark();const p=headOf(K.g.position,2.3).project(camera);if(p.z>1||p.z<-1){m.style.display='none';return}
  const sy=(1-p.y)/2*innerHeight;if(sy<90){m.style.display='none';return}m.style.display='block';m.style.left=((p.x+1)/2*innerWidth)+'px';m.style.top=sy+'px';m.querySelector('b').textContent='';m.classList.toggle('full',OPN.chase&&OPN.chase.ph===2)}
opnChaseTick=function(dt){const C=OPN.chase,R=OPN.route,K=OPN.fox;if(!C||!K||!C.v3||CS.active||paused)return;C.tAll+=dt;
  if(P.flying){P.flying=false;P.glide=false}
  const d=Math.hypot(P.pos.x-K.g.position.x,P.pos.z-K.g.position.z);
  for(let i=C.bolts.length-1;i>=0;i--){if(ck3BoltTick(C.bolts[i],dt))C.bolts.splice(i,1)}
  if(C.out){ck3OutTick(dt,d);return}
  /* knocked down by a hit: she rolls, and (unless it was the third) is up again almost at once */
  if(C.trip>0){C.trip-=dt;const k=1-Math.abs(1-(1.1-C.trip)/.55);K.g.rotation.x=-Math.max(0,Math.min(1,k))*1.2;K.g.position.y=groundAt(K.g.position.x,K.g.position.z)+Math.max(0,Math.min(1,k))*.1;
    if(K.anim){K.fe.t+=dt;try{K.anim(K.fe,dt,0,0)}catch(x){}}ck3Mark(K,d,'');if(C.trip<=0){C.trip=0;K.g.rotation.x=0;C.ph=0;C.run=0;try{x5Hint('')}catch(x){}}return}
  const sprint=C.hits*1.2;let v;if(C.ph===0)v=d>40?3.5:d>26?6.5:d<7?12.4+sprint:9.2+sprint;else if(C.ph===1)v=d>36?7:14;else v=d>34?6:d<8?12:10.5;
  if(C.ph===2){CK3.slow=Math.max(CK3.slow,.25);CK3.slowK=.42}else C.run+=dt;
  /* a stretch of running, then she is too fast: focus */
  const runFor=[8,6.5,6][C.hits]||6;if(C.ph===0&&C.run>runFor&&d<30&&ck3Sees(K))ck3TooFast();
  /* she is too fast: teleport (F) to close the gap; once you are on her heels and can see her, focus */
  if(C.ph===1){C.tpT=(C.tpT||0)+dt;if(C.tps>0&&d<20&&ck3Sees(K))ck3FocusStart();else if(C.tpT>9&&d<16&&ck3Sees(K))ck3FocusStart()}
  let a=R[C.i],b=R[C.i+C.dir];
  if(!b){/* end of the quay: she doubles back */C.dir*=-1;b=R[C.i+C.dir]}
  {const L=Math.max(.5,a.distanceTo(b));C.t+=v*dt/L;if(C.t>=1){C.t=0;C.i+=C.dir;if(C.i%6===0&&C.ph===0){C.cp=C.i;try{opnCheckpoint()}catch(x){}}}
    const aa=R[C.i],bb=R[C.i+C.dir]||aa;const y=lerp(aa.y,bb.y,C.t);K.g.position.set(lerp(aa.x,bb.x,C.t),Math.max(y,groundAt(lerp(aa.x,bb.x,C.t),lerp(aa.z,bb.z,C.t))),lerp(aa.z,bb.z,C.t));
    if(v>0)K.g.rotation.y=lerpAngle(K.g.rotation.y,Math.atan2(bb.x-aa.x,bb.z-aa.z),Math.min(1,dt*8))}
  if(v===0)K.g.rotation.y=lerpAngle(K.g.rotation.y,Math.atan2(P.pos.x-K.g.position.x,P.pos.z-K.g.position.z),Math.min(1,dt*4));
  if(K.anim){K.fe.t+=dt;try{K.anim(K.fe,dt,v/9,0)}catch(x){}}
  if(Math.random()<.5)SP.emit(headOf(K.g.position,1.5),{n:1,c0:0xffe0a0,c1:0xff6040,speed:.4,life:.5,s0:.3,s1:.02});
  /* a speed streak on screen while you sprint: you feel fast */
  const spr=(keys.ShiftLeft||keys.ShiftRight||(joy.id!==null&&Math.hypot(joy.x,joy.y)>.93));ck3Streak(spr&&C.ph===0);
  /* one pill at the top says it all (no second line of text under her, nothing on top of her words) */const el=$('opnChase');const tx=C.ph===2?`FOCUS · ${isTouch?'TAP A SPELL':'PRESS 1 OR CLICK'}<b>${Math.round(d)} m</b>`:C.ph===1?`TOO FAST · ${isTouch?'DASH BUTTON':'PRESS F'} TO TELEPORT<b>${Math.round(d)} m</b>`:`HAKUKO<b>${Math.round(d)} m</b>`;if(el._t!==tx){el._t=tx;el.innerHTML='<i></i>'+tx}el.classList.toggle('foc',C.ph>=1);el.classList.toggle('far',d>40);ck3Mark(K,d);
  if(C.ph===0&&d>36&&C.tipT<=0){C.tipT=6;try{x5Hint(isTouch?'Push the stick all the way to sprint':'Hold Shift to sprint|she is getting away')}catch(x){}}C.tipT-=dt;
  if(C.ph===2)C.cd-=dt;
  const lim=C.ph===2?42:60;if(d>lim){C.far+=dt;if(C.far>(C.ph===2?2:4.5)){C.far=0;ck3Restart()}}else C.far=Math.max(0,C.far-dt)};
function ck3Streak(on){let s=$('ck3Str');if(!s){const st=document.createElement('style');st.textContent=`#ck3Str{position:fixed;inset:0;z-index:5;pointer-events:none;opacity:0;transition:opacity .4s;background:repeating-conic-gradient(from 0deg at 50% 52%,rgba(255,255,255,.07) 0 .6deg,transparent .6deg 7deg);-webkit-mask:radial-gradient(circle at 50% 52%,transparent 34%,#000 75%);mask:radial-gradient(circle at 50% 52%,transparent 34%,#000 75%)}#ck3Str.on{opacity:1;animation:ck3S .35s linear infinite}@keyframes ck3S{to{transform:rotate(1.5deg) scale(1.02)}}`;document.head.appendChild(st);s=document.createElement('div');s.id='ck3Str';document.body.appendChild(s)}s.classList.toggle('on',!!on)}
function ck3Restart(){const C=OPN.chase,R=OPN.route,K=OPN.fox;opnFlash(700,'#000');if(C.ph>=1){C.ph=0;C.tAll=0;C.run=0;CK3.slow=0;ftVig(false);ck3Tint(false);x5Hint('')}C.i=C.cp;C.t=0;const back=R[Math.max(0,C.cp-3)];P.pos.copy(back);P.vy=0;K.g.position.copy(R[C.cp]);
  try{x5Banner('SHE GOT AWAY','BACK TO THE LAST CHECKPOINT','#ff8a9a',1.6)}catch(x){}}
/* focus: she is too fast, so time slows; chase her in slow motion and cast */
function ck3TooFast(){const C=OPN.chase;if(!C||C.ph!==0)return;C.ph=1;C.tps=0;C.tpT=0;
  try{if(!CK3.tpTaught){CK3.tpTaught=1;x5Banner('NEW · TELEPORT',isTouch?'TAP THE DASH BUTTON':'PRESS F','#bfe8ff',1.6)}else x5Banner('TOO FAST',isTouch?'TELEPORT · DASH BUTTON':'TELEPORT · F','#bfe8ff',1)}catch(x){}try{sx('olcharge',.4,null,{rate:1.6})}catch(x){}}
/* a teleport during the chase carries you further, straight at her */
{const _bl=blink;blink=function(){const C=OPN.chase,K=OPN.fox;const before=P.blinkCd;const r=_bl.apply(this,arguments);try{if(C&&C.v3&&C.ph===1&&K&&before<=0&&P.blinkCd>0){C.tps++;const dx=K.g.position.x-P.pos.x,dz=K.g.position.z-P.pos.z,dd=Math.hypot(dx,dz);if(dd>6){const n=Math.min(10,dd-5)/10;for(let i=0;i<10;i++)movePlayer(dx/dd*n,dz/dd*n);P.face=Math.atan2(dx,dz);yaw=P.face+Math.PI}P.blinkCd=Math.min(P.blinkCd,1.2)}}catch(x){}return r}}
/* focus only when you can actually see her: on screen, not too far, and nothing solid between you */
function ck3Sees(K){const h=headOf(K.g.position,1.2);const q=h.clone().project(camera);if(q.z>1||Math.abs(q.x)>.85||Math.abs(q.y)>.9)return false;
  const a=headOf(P.pos,1.2);for(let i=1;i<12;i++){const t=i/12,x=a.x+(h.x-a.x)*t,z=a.z+(h.z-a.z)*t,y=a.y+(h.y-a.y)*t;for(const b of boxes)if(b.h>y&&x>b.x0&&x<b.x1&&z>b.z0&&z<b.z1)return false}return true}
function ck3FocusStart(){const C=OPN.chase;if(!C||C.ph===2)return;C.ph=2;C.cd=0;ck3Streak(false);CK3.slow=.4;CK3.slowK=.42;try{ftVig(true)}catch(x){}ck3Tint(true);
  try{sx('olcharge',.6,null,{rate:1.3})}catch(x){}try{x5Banner('FOCUS',(C.hits+1)+' / 3 · SHE IS TOO FAST · TIME SLOWS','#fff1c2',1.3)}catch(x){}
}
/* a cheap tint for the slow motion (no full-screen CSS filter on the canvas) */
function ck3Tint(on){let t=$('ck3Tint');if(!t){t=document.createElement('div');t.id='ck3Tint';t.style.cssText='position:fixed;inset:0;z-index:4;pointer-events:none;opacity:0;transition:opacity .5s;background:radial-gradient(ellipse at 50% 50%,rgba(255,236,200,.05) 30%,rgba(40,24,60,.32) 100%)';document.body.appendChild(t)}t.style.opacity=on?'1':'0'}
/* a light bolt from the wand, homing on her (assisted aim) */
function ck3Cast(){const C=OPN.chase,K=OPN.fox;if(!C||!K||C.ph!==2||C.cd>0||C.trip||C.out)return;C.cd=.35;x5Hint('');P.face=Math.atan2(K.g.position.x-P.pos.x,K.g.position.z-P.pos.z);try{W.a.fire('Spell_Simple_Shoot',.6)}catch(x){}try{sx('olrel',.45,null,{rate:1.4})}catch(x){}
  const o=new THREE.Group();if(!CK3.geo){CK3.geo=new THREE.SphereGeometry(.16,12,10);CK3.mat=new THREE.MeshBasicMaterial({color:0xfff4d8})}const core=new THREE.Mesh(CK3.geo,CK3.mat);o.add(core);o.add(glowSprite(0xffc070,1.4,.85));
  let from=null;try{from=V3();W.orb.getWorldPosition(from)}catch(x){from=headOf(P.pos,1.3)}o.position.copy(from);scene.add(o);C.bolts.push({o,t:0,v:V3()})}
function ck3BoltTick(b,dt){const C=OPN.chase,K=OPN.fox;b.t+=dt;if(Math.random()<.9)SP.emit(b.o.position.clone(),{n:1,c0:0xffffff,c1:0xffa040,speed:.6,life:.35,s0:.35,s1:.03});
  if(b.back){b.o.position.addScaledVector(b.v,dt);b.v.y-=dt*6;if(b.t>1){scene.remove(b.o);return true}return false}
  const tgt=headOf(K.g.position,1.25);const to=tgt.clone().sub(b.o.position);const dd=to.length();b.v.lerp(to.normalize().multiplyScalar(28),Math.min(1,dt*9));b.o.position.addScaledVector(b.v,dt);
  if(dd<.9){scene.remove(b.o);if(C.ph===2&&!C.trip&&!C.out)ck3Hit(tgt);return true}
  if(b.t>2.5){scene.remove(b.o);return true}return false}
const CK3_TAUNT=['Ow! Persistent little witch!','Is that all your grandmother taught you?'];
function ck3Hit(p){const C=OPN.chase,K=OPN.fox;if(!C||!K)return;C.hits++;try{ftVig(false)}catch(x){}ck3Tint(false);x5Hint('');
  try{SPX.blast(p,3,0xffd080,0x2a1208)}catch(x){}try{SPX.shock(p,0xffffff,.35,6,.45)}catch(x){}try{sx('olimp',.7)}catch(x){}P.shake=.45;SP.emit(p,{n:80,c0:0xffffff,c1:0xffa040,speed:8,life:.7,s0:.35,s1:.03});
  for(const b of C.bolts)scene.remove(b.o);C.bolts=[];
  if(C.hits<3){CK3.slow=.35;CK3.slowK=.5;C.ph=0;C.trip=1.1;try{x5Banner('HIT',C.hits+' / 3','#ffe2a8',.9)}catch(x){}try{epSay('Hakuko',CK3_TAUNT[C.hits-1],1)}catch(x){}return}
  /* the third hit: down for good, then the in-game farewell */
  CK3.slow=.8;CK3.slowK=.35;C.out=1;C.outT=0;C.downY=K.g.position.y;$('opnChase').classList.remove('on');try{sxStop('opnRun',.6)}catch(x){}try{x5Banner('CAUGHT','','#fff1c2',1)}catch(x){}}
/* she kneels, faces you, talks while she dissolves into fox-fire, and is gone; the monsters come; Maëlle answers; Chapter I */
function ck3OutTick(dt,d){const C=OPN.chase,K=OPN.fox;C.outT+=dt;const t=C.outT;ck3Streak(false);try{$('ckMark').style.display='none'}catch(x){}
  if(t<.5){const k=t/.5;K.g.rotation.x=-k*.5}else K.g.rotation.x=lerp(K.g.rotation.x,0,Math.min(1,dt*3));
  K.g.rotation.y=lerpAngle(K.g.rotation.y,Math.atan2(P.pos.x-K.g.position.x,P.pos.z-K.g.position.z),Math.min(1,dt*3));if(K.anim){K.fe.t+=dt;try{K.anim(K.fe,dt,0,0)}catch(x){}}
  const kp=K.g.position;if(!C.s1&&t>.8){C.s1=1;try{epSay('Hakuko','Persistent, aren\'t you? Just like her. She fought too, at the end. It did not help.',1)}catch(x){}}
  if(!C.s2&&t>4.4){C.s2=1;try{epSay('Hakuko','You want answers? Survive the night first. My master sends his regards.',1)}catch(x){}}
  /* from 5 s she burns away into fox-fire */
  if(t>5){const k=Math.min(1,(t-5)/2.4);if(Math.random()<.9)FL.emit(headOf(kp,rand(0,2.4)).add(V3(rand(-.5,.5),0,rand(-.5,.5))),{n:2,c0:0xfff0c0,c1:0xff4020,s0:.8,s1:.08,life:.6,up:3,speed:1});
    if(Math.random()<.6)SP.emit(headOf(kp,rand(.4,2.4)),{n:2,c0:0xffffff,c1:0x9ae8ff,speed:1.4,up:2,life:.8,s0:.25,s1:.02});K.g.traverse(o=>{if(o.isMesh&&o.material&&!Array.isArray(o.material)){if(!o.userData.ck3m){o.material=o.material.clone();o.material.transparent=true;o.userData.ck3m=1}o.material.opacity=1-k}});
    if(k>=1&&!C.gone){C.gone=1;for(const e of enemies.slice())if(e.opnWave&&!e.dead)removeEnemy(e);flash(headOf(kp,1.2),0xff6040,24);SP.emit(headOf(kp,1.2),{n:120,c0:0xffffff,c1:0xff5020,speed:10,life:1,s0:.5,s1:.04});SM.emit(headOf(kp,1),{n:24,c0:0x401010,c1:0x080204,s0:2,s1:6,life:1.4,a:.6,speed:3});try{opnFoxOff()}catch(x){}for(const e of enemies.slice())if(e.opnWave&&!e.dead)removeEnemy(e);
      for(let i=0;i<5;i++){const s=findSpot(P.pos.x,P.pos.z,9,20);if(s){spawnEnemy(i%2?'spider':'pig',s);SM.emit(V3(s.x,(s.y||0)+.4,s.z),{n:18,c0:0x3a1a4a,c1:0x07040a,s0:1,s1:3.4,life:1.3,a:.7,speed:1.6,up:1.2})}}
      after(1.2,()=>{try{epSay('@','Fine. If I have to go through every monster in Paris to get to you, I will.',1)}catch(x){}});after(3.4,ck3Finish)}}}
function ck3Finish(){const C=OPN.chase;if(!C||C.done)return;C.done=1;const next=C.next;OPN.chase=null;try{x5Hint('')}catch(x){}CK3.slow=0;
  OPN.on=0;OPN.freeze=0;bossTimer=40;peaceT=0;CK3.foEnd=performance.now();
  try{opnCardShow('Chapter I','<span style="font-size:.42em;letter-spacing:.26em">The Masked Fox</span>',"Hakuko knows what happened to Grandma",3.8)}catch(x){}next&&next()}
{const _tc=tryCast;tryCast=function(i){const C=OPN.chase;if(C&&C.v3&&!CS.active){if(C.ph===2)ck3Cast();return}return _tc.apply(this,arguments)}}
{const _a=opnAbort;opnAbort=function(){const C=OPN.chase;if(C&&C.v3){for(const b of C.bolts||[])scene.remove(b.o)}ck3Streak(false);ck3Tint(false);CK3.slow=0;try{$('ckMark').style.display='none'}catch(x){}return _a.apply(this,arguments)}}

/* the chase runs along the open quay only: flat stone, no kiosks, no buildings (the old route cut through blocks and over roofs) */
opnRoutePts=function(){const fx=OPN_F.x;/* starts on the street side of the stone balustrade (it used to start on the river wall, beyond the rail, where you could not follow) */return[[fx-3,-21],[-410,-21]]};
/* no objective tracker over the chase pill during the opening */
{const _o=objTick;objTick=function(dt){const el=$('objTrack');if(OPN.on||OPN.chase){if(el&&el.style.display!=='none')el.style.display='none';return}if(el&&el.style.display==='none')el.style.display='';return _o.apply(this,arguments)}}
