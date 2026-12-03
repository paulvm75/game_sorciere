/* ================= the Hakuko chase, on foot =================
   No broom, no flying. It teaches you to run fast, then to focus:
   1. RUN: she races down the quay, faster than you run, slower than you sprint. Hold Shift.
      She waits if you fall far behind, bolts when you close in. Lose her for a few seconds: back to the last checkpoint.
   2. FOCUS: past the corner she is too fast to catch. Time slows; you keep chasing her in slow motion, aim and cast
      (1, click, or any spell key). The light finds her, she falls.
   Then a short, wide cinematic at the Trocadéro and Chapter I begins. */
/* the on-screen marker over her head and the chase HUD look (kept from the retired broom version of the chase) */
{const st=document.createElement('style');st.textContent=`
#ckHud{gap:12px!important;padding:7px 14px 7px 7px!important;border-radius:14px!important;background:rgba(12,8,16,.62)!important;border:1px solid rgba(255,255,255,.1)!important;box-shadow:0 8px 24px rgba(0,0,0,.35)!important}
#ckHud .mk{width:34px!important;height:34px!important;border-radius:50%!important}
#ckHud .ch{display:flex;gap:4px;margin-top:2px}#ckHud .ch i{width:16px;height:4px;border-radius:2px;background:rgba(255,255,255,.14);transition:background .25s,box-shadow .25s}#ckHud .ch i.on{background:#fff1c2;box-shadow:0 0 8px rgba(255,220,140,.9)}
#ckHud .st{display:none!important}
#ckMark{position:fixed;left:0;top:0;z-index:30;pointer-events:none;display:none;transform:translate(-50%,-100%);text-align:center;font:700 11px/1 Outfit,system-ui;letter-spacing:.14em;color:#fff;text-shadow:0 1px 3px #000}
#ckMark i{display:block;width:12px;height:12px;margin:0 auto 5px;transform:rotate(45deg);background:#ff8a5a;box-shadow:0 0 10px rgba(255,120,80,.9);border:2px solid #fff}
#ckMark.full i{background:#fff1c2;box-shadow:0 0 16px rgba(255,220,140,1)}
#ckRing{display:none!important}`;document.head.appendChild(st)}
function ck2Mark(){let m=$('ckMark');if(!m){m=document.createElement('div');m.id='ckMark';m.innerHTML='<i></i><b></b>';document.body.appendChild(m)}return m}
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
  /* her speed: phase 0 races (rubber band); phase 2 (focus) she is too fast, but time is slowed */
  let v;if(C.ph===0)v=d>40?3.5:d>26?7:d<7?13.2:10.6;else v=d>34?6:d<8?12:10.5;
  if(C.ph===2){CK3.slow=Math.max(CK3.slow,.25);CK3.slowK=.42}
  const a=R[C.i],b=R[C.i+1];
  if(!b){/* end of the street: she stops at bay; if you never focused, focus now */if(C.ph===0)ck3FocusStart();v=0}
  else{const L=Math.max(.5,a.distanceTo(b));C.t+=v*dt/L;if(C.t>=1){C.t=0;C.i++;if(C.i%6===0&&C.ph===0){C.cp=C.i;try{opnCheckpoint()}catch(x){}}}
    if(C.ph===0&&(C.i>=C.corner||C.tAll>24)&&d<28)ck3FocusStart();
    const aa=R[C.i],bb=R[C.i+1]||aa;const y=lerp(aa.y,bb.y,C.t);K.g.position.set(lerp(aa.x,bb.x,C.t),Math.max(y,groundAt(lerp(aa.x,bb.x,C.t),lerp(aa.z,bb.z,C.t))),lerp(aa.z,bb.z,C.t));
    if(v>0)K.g.rotation.y=lerpAngle(K.g.rotation.y,Math.atan2(bb.x-aa.x,bb.z-aa.z),Math.min(1,dt*8))}
  if(v===0)K.g.rotation.y=lerpAngle(K.g.rotation.y,Math.atan2(P.pos.x-K.g.position.x,P.pos.z-K.g.position.z),Math.min(1,dt*4));
  if(K.anim){K.fe.t+=dt;try{K.anim(K.fe,dt,v/9,0)}catch(x){}}
  if(Math.random()<.5)SP.emit(headOf(K.g.position,1.5),{n:1,c0:0xffe0a0,c1:0xff6040,speed:.4,life:.5,s0:.3,s1:.02});
  /* a speed streak on screen while you sprint: you feel fast */
  const spr=(keys.ShiftLeft||keys.ShiftRight||(joy.id!==null&&Math.hypot(joy.x,joy.y)>.93));ck3Streak(spr&&C.ph===0);
  const el=$('opnChase');el.innerHTML=`<i></i>HAKUKO<b>${Math.round(d)} m</b>`;el.classList.toggle('far',d>40);ck3Mark(K,d);
  if(C.ph===0&&d>36&&C.tipT<=0){C.tipT=6;try{x5Hint(isTouch?'Push the stick all the way to sprint':'Hold Shift to sprint|she is getting away')}catch(x){}}C.tipT-=dt;
  if(C.ph===2)C.cd-=dt;
  const lim=C.ph===2?42:60;if(d>lim){C.far+=dt;if(C.far>(C.ph===2?2:4.5)){C.far=0;ck3Restart()}}else C.far=Math.max(0,C.far-dt)};
function ck3Streak(on){let s=$('ck3Str');if(!s){const st=document.createElement('style');st.textContent=`#ck3Str{position:fixed;inset:0;z-index:5;pointer-events:none;opacity:0;transition:opacity .4s;background:repeating-conic-gradient(from 0deg at 50% 52%,rgba(255,255,255,.07) 0 .6deg,transparent .6deg 7deg);-webkit-mask:radial-gradient(circle at 50% 52%,transparent 34%,#000 75%);mask:radial-gradient(circle at 50% 52%,transparent 34%,#000 75%)}#ck3Str.on{opacity:1;animation:ck3S .35s linear infinite}@keyframes ck3S{to{transform:rotate(1.5deg) scale(1.02)}}`;document.head.appendChild(st);s=document.createElement('div');s.id='ck3Str';document.body.appendChild(s)}s.classList.toggle('on',!!on)}
function ck3Restart(){const C=OPN.chase,R=OPN.route,K=OPN.fox;opnFlash(700,'#000');if(C.ph===2){C.ph=0;C.tAll=0;CK3.slow=0;ftVig(false);ck3Tint(false);x5Hint('')}C.i=C.cp;C.t=0;const back=R[Math.max(0,C.cp-3)];P.pos.copy(back);P.vy=0;K.g.position.copy(R[C.cp]);
  try{x5Banner('SHE GOT AWAY','BACK TO THE LAST CHECKPOINT','#ff8a9a',1.6)}catch(x){}}
/* focus: she is too fast, so time slows; chase her in slow motion and cast */
function ck3FocusStart(){const C=OPN.chase;if(!C||C.ph===2)return;C.ph=2;C.cd=0;ck3Streak(false);CK3.slow=.4;CK3.slowK=.42;try{ftVig(true)}catch(x){}ck3Tint(true);
  try{sx('olcharge',.6,null,{rate:1.3})}catch(x){}try{x5Banner('FOCUS','SHE IS TOO FAST · TIME SLOWS','#fff1c2',1.3)}catch(x){}
  setTimeout(()=>{try{if(OPN.chase&&OPN.chase.ph===2)x5Hint(isTouch?'Tap a spell to cast at her':'Press 1 or click to cast at her')}catch(x){}},700)}
/* a cheap tint for the slow motion (no full-screen CSS filter on the canvas) */
function ck3Tint(on){let t=$('ck3Tint');if(!t){t=document.createElement('div');t.id='ck3Tint';t.style.cssText='position:fixed;inset:0;z-index:4;pointer-events:none;opacity:0;transition:opacity .5s;background:radial-gradient(ellipse at 50% 50%,rgba(255,236,200,.05) 30%,rgba(40,24,60,.32) 100%)';document.body.appendChild(t)}t.style.opacity=on?'1':'0'}
/* a light bolt from the wand, homing on her (assisted aim) */
function ck3Cast(){const C=OPN.chase,K=OPN.fox;if(!C||!K||C.ph!==2||C.cd>0||C.down)return;C.cd=.35;x5Hint('');P.face=Math.atan2(K.g.position.x-P.pos.x,K.g.position.z-P.pos.z);try{W.a.fire('Spell_Simple_Shoot',.6)}catch(x){}try{sx('olrel',.45,null,{rate:1.4})}catch(x){}
  const o=new THREE.Group();if(!CK3.geo){CK3.geo=new THREE.SphereGeometry(.16,12,10);CK3.mat=new THREE.MeshBasicMaterial({color:0xfff4d8})}const core=new THREE.Mesh(CK3.geo,CK3.mat);o.add(core);o.add(glowSprite(0xffc070,1.4,.85));
  let from=null;try{from=V3();W.orb.getWorldPosition(from)}catch(x){from=headOf(P.pos,1.3)}o.position.copy(from);scene.add(o);C.bolts.push({o,t:0,v:V3()})}
function ck3BoltTick(b,dt){const C=OPN.chase,K=OPN.fox;b.t+=dt;if(Math.random()<.9)SP.emit(b.o.position.clone(),{n:1,c0:0xffffff,c1:0xffa040,speed:.6,life:.35,s0:.35,s1:.03});
  if(b.back){b.o.position.addScaledVector(b.v,dt);b.v.y-=dt*6;if(b.t>1){scene.remove(b.o);return true}return false}
  const tgt=headOf(K.g.position,1.25);const to=tgt.clone().sub(b.o.position);const dd=to.length();b.v.lerp(to.normalize().multiplyScalar(28),Math.min(1,dt*9));b.o.position.addScaledVector(b.v,dt);
  if(dd<.9){scene.remove(b.o);if(!C.down)ck3Down(tgt);return true}
  if(b.t>2.5){scene.remove(b.o);return true}return false}
function ck3Down(p){const C=OPN.chase,K=OPN.fox;if(!C||!K)return;try{ftVig(false)}catch(x){}ck3Tint(false);CK3.slow=.6;CK3.slowK=.3;x5Hint('');try{SPX.blast(p,4,0xffd080,0x2a1208)}catch(x){}try{SPX.shock(p,0xffffff,.4,7,.5)}catch(x){}
  try{sx('olimp',.8)}catch(x){}P.shake=.5;C.down=.001;C.downY=K.g.position.y;$('opnChase').classList.remove('on');
  SP.emit(p,{n:120,c0:0xffffff,c1:0xffa040,speed:9,life:.8,s0:.4,s1:.03})}
{const _tc=tryCast;tryCast=function(i){const C=OPN.chase;if(C&&C.v3&&!CS.active){if(C.ph===2)ck3Cast();return}return _tc.apply(this,arguments)}}
{const _f=opnFaceoff;opnFaceoff=function(){const C=OPN.chase;if(C&&C.v3){for(const b of C.bolts||[])scene.remove(b.o);C.bolts=[];const K=OPN.fox;if(K){K.g.rotation.x=0}ck3Streak(false);ck3Tint(false);try{ftVig(false)}catch(x){}try{$('ckMark').style.display='none'}catch(x){}CK3.slow=0}const r=_f.apply(this,arguments);/* the face-off opens wide: no talking shot closer than 6 m */CK3.fo=1;return r}}
{const _uc=updateCutscene;updateCutscene=function(dt){const r=_uc.apply(this,arguments);try{if(CK3.fo&&CS.active&&CS.look){const c=camera.position,L=CS.look;const d=c.distanceTo(L);if(d<6&&d>.01){const p=L.clone().add(c.clone().sub(L).multiplyScalar(6/d));p.y=Math.max(p.y,groundAt(p.x,p.z,p.y+1)+.6);c.copy(p);camera.lookAt(L)}}}catch(x){}return r}}
{const _ec=endCutscene;endCutscene=function(){if(CK3.fo){CK3.fo=0;CK3.foEnd=performance.now()}return _ec.apply(this,arguments)}}
{const _a=opnAbort;opnAbort=function(){const C=OPN.chase;if(C&&C.v3){for(const b of C.bolts||[])scene.remove(b.o)}ck3Streak(false);ck3Tint(false);CK3.slow=0;try{$('ckMark').style.display='none'}catch(x){}return _a.apply(this,arguments)}}
