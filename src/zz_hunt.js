/* ================= CHAPTER I: THE HAKUKO HUNT =================
   Replaces the three earlier chases (the quay run, the page hunt, the teleport chase). It is a hunt that teaches the game,
   one move at a time, entirely inside the playable map (the south quay, the river, the north quay; the world ends at x -212).
   Hakuko never runs free: she moves along a fixed, checked path from perch to perch, waits when you fall behind and never
   goes where you cannot follow.
     1 TRACKS   follow her glowing pawprints along the south quay                       (move, sprint)
     2 PERCH    she taunts from the river wall: hit her                                 (cast: 1 or click)
     3 RIVER    she bounds over the Seine on fox-fire: teleport across (or take the bridge) (teleport: F)
     4 RUN      the long north quay, faster than your sprint: chain teleports           (teleport to keep up)
     5 DODGE    cornered at the west end, she throws fox-fire: teleport at the last instant
                = perfect dodge, time slows, her mask glows: hit her                     (perfect dodge, slow motion)
     6 MIRRORS  she splits in three: hold the cast button to focus, time slows and the real one shows (focus)
     7 DUEL     everything together, three hits; then she dissolves, the monsters come, Chapter I.
   No hard fail: her fire hurts but never takes you below 30% health. */

/* ---------- slow motion every system feels: the frame clock itself is slowed (also used by other chapters) ---------- */
const CK3={slow:0,slowK:1};
{const _fr=frame;frame=function(now){if(CK3.slow>0){const real=Math.min(.05,(now-last)/1000);CK3.slow-=real;last=now-(now-last)*CK3.slowK}return _fr.call(this,now)}}
function ck3Tint(on){let t=$('ck3Tint');if(!t){t=document.createElement('div');t.id='ck3Tint';t.style.cssText='position:fixed;inset:0;z-index:4;pointer-events:none;opacity:0;transition:opacity .35s;background:radial-gradient(ellipse at 50% 50%,rgba(255,236,200,.04) 30%,rgba(40,24,70,.38) 100%)';document.body.appendChild(t)}t.style.opacity=on?'1':'0'}
function ck3Streak(){}

/* ---------- the lines (all voiced: Hakuko = Izumi, Maëlle = Blondie Intense) ---------- */
const HKL={hk_r1:'Haha! Look at you. The granddaughter of that pitiful old woman. My master fed on her light until there was nothing left.',hk_r2:'Enjoy your little illusion prison, witch. Nobody ever leaves it.',
  hk_1:'Follow my footprints, little witch. If you can keep up.',hk_2:'Up here! Your grandmother could cast a spell. Can you?',hk_3:'Ow! ...Lucky shot.',hk_4:"Well? I'm right here.",
  hk_5:'Water stops little witches. Not foxes.',hk_6:'Walking? How charming.',hk_7:'Run, run! The whole city is my playground tonight.',hk_9:"Let's see you dance.",hk_10:'You little...!',
  hk_11:'Which one of us is real, witch? Choose carefully.',hk_12:'Wrong one!',hk_13:"Clever girl. But clever isn't enough.",hk_14:'Enough games. Show me what that old woman left you.',
  hk_15:'Still standing? Stubborn. Just like her.',hk_16:"Persistent, aren't you? Just like her. She fought too, at the end. It did not help.",hk_17:'You want answers? Survive the night first. My master sends his regards.',hk_lg:'Hahaha!',
  hm_r1:'Hey! You, in the mask! Who are you? What do you know about the clocks?',hm_r2:'Your master...? The Crown? Wait! Tell me what happened to her!',hm_1:'Did you really think a river would stop me?',
  hm_2:'Missed me.',hm_3:'Which one... Focus. Find the real one.',hm_4:"She left me her light. And I'm not letting it go out.",hm_5:'Not yet... not like this.'};
for(const k in HKL)VO_MAP[HKL[k]]=k;
/* the hunt's own sounds (ElevenLabs SFX v3), one file each */
for(const n of['hkbells','hkfire','hkfly','hkburst','hksplit','hkpop','hkmask','hkhop','hktp','hkslow','hkfast','hkfocus','hkbolt'])SX.sets[n]=1;
function hkSay(k,prio){const who=k.startsWith('hm')||k.startsWith('op_m')?'@':'Hakuko';const t=HKL[k]||(typeof XLO!=='undefined'&&XLO[k]);if(t)try{epSay(who,t,prio?1:0)}catch(x){}}
function hkPre(){try{for(const k in HKL)voLoad(k)}catch(x){}try{for(const n of['hkbells','hkfire','hkfly','hkburst','hksplit','hkpop','hkmask','hkhop','hktp','hkslow','hkfast','hkfocus','hkbolt'])clipLoad(sxKey(n,0))}catch(x){}}

/* ---------- the map: every point is on the open quays (checked against the world bounds and the colliders) ---------- */
const HKP={b1:[[-62,-22],[-74,-27],[-86,-24]],perch:[-92,-9.35],steps:[[-94,-3.5],[-96,2.5],[-98,8]],land:[-98,14],tpFrom:[-92,-11.6],tpTo:[-94,13.2],
  run:[[-112,20],[-136,24],[-160,23],[-184,21],[-198,17]],mirror:[[-168,17],[-158,31],[-147,19]],duel:[-158,24]};
const HNT={on:0,step:'',t:0,K:null,path:null,pi:0,v:0,hop:null,fp:[],fpT:0,orbs:[],bolts:[],copies:[],real:0,vul:0,said:{},held:0,heldT:0,foc:0,focT:0,focusOK:0,hits:0,volT:0,volN:0,pend:null,ui:null};
function hkTop(x,z){let y=groundAt(x,z);for(const b of boxes)if(x>b.x0&&x<b.x1&&z>b.z0&&z<b.z1&&b.h<y+2.5)y=Math.max(y,b.h);return y}
function hkV(p,y){return V3(p[0],y==null?hkTop(p[0],p[1]):y,p[1])}

/* ---------- HUD: one pill with the current objective, a marker over her head, a cast button on touch screens ---------- */
function hkUI(){if(HNT.ui)return HNT.ui;const st=document.createElement('style');st.textContent=`
#hkHud{position:fixed;left:50%;top:calc(12px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:31;display:none;align-items:center;gap:12px;padding:7px 16px 7px 8px;border-radius:999px;background:rgba(14,8,18,.72);border:1px solid rgba(242,212,150,.32);box-shadow:0 8px 24px rgba(0,0,0,.4);font:600 13px/1 Outfit,system-ui,sans-serif;color:#fff3e4;pointer-events:none;white-space:nowrap}
#hkHud.on{display:flex;animation:hkIn .4s cubic-bezier(.2,.8,.2,1)}@keyframes hkIn{from{opacity:0;transform:translate(-50%,-10px)}}
#hkHud .mk{width:26px;height:26px;border-radius:50%;background:radial-gradient(circle at 50% 40%,#fff 0 30%,#f3ead8 31% 55%,#c23a2a 56% 63%,#2a0e10 64%);box-shadow:0 0 12px rgba(255,90,60,.4)}
#hkHud .ob{letter-spacing:.04em}#hkHud .ob b{color:#ffd98a;font-weight:700}#hkHud .pp{display:none;gap:5px}#hkHud.duel .pp{display:flex}
#hkHud .pp i{width:22px;height:6px;border-radius:3px;background:rgba(255,255,255,.14)}#hkHud .pp i.on{background:linear-gradient(90deg,#ffe7a8,#f2b84a);box-shadow:0 0 10px rgba(255,200,90,.8)}
#hkHud .d{color:rgba(255,243,228,.55);font-weight:500}
#hkMark{position:fixed;left:0;top:0;z-index:30;pointer-events:none;display:none;transform:translate(-50%,-100%)}
#hkMark.edge{transform:translate(-50%,-50%)}#hkMark.edge i{width:0;height:0;border:9px solid transparent;border-bottom:16px solid #ff8a5a;background:none;box-shadow:none;transform:rotate(var(--a));filter:drop-shadow(0 0 6px rgba(255,120,80,.9))}
#hkMark i{display:block;width:11px;height:11px;transform:rotate(45deg);background:#ff8a5a;box-shadow:0 0 10px rgba(255,120,80,.9);border:2px solid #fff}#hkMark.vul i{background:#fff1c2;box-shadow:0 0 18px rgba(255,220,140,1)}
#hkBtn{position:fixed;right:calc(22px + env(safe-area-inset-right,0px));bottom:calc(150px + env(safe-area-inset-bottom,0px));z-index:32;width:78px;height:78px;border-radius:50%;display:none;border:2px solid rgba(255,230,170,.7);background:radial-gradient(circle at 50% 40%,rgba(255,240,200,.35),rgba(30,16,8,.75));color:#ffe7b0;font:800 26px/1 Outfit;touch-action:none}
body.touch #hkBtn.on{display:block}#hkBtn.foc{box-shadow:0 0 0 6px rgba(255,220,140,.3),0 0 24px rgba(255,200,90,.7)}
#hkFoc{position:fixed;inset:0;z-index:5;pointer-events:none;opacity:0;transition:opacity .25s;background:radial-gradient(ellipse at 50% 50%,transparent 35%,rgba(255,214,150,.10) 70%,rgba(30,14,40,.45) 100%)}#hkFoc.on{opacity:1}`;document.head.appendChild(st);
  const h=document.createElement('div');h.id='hkHud';h.innerHTML='<span class="mk"></span><span class="ob"></span><span class="pp"><i></i><i></i><i></i></span><span class="d"></span>';document.body.appendChild(h);
  const m=document.createElement('div');m.id='hkMark';m.innerHTML='<i></i>';document.body.appendChild(m);
  const b=document.createElement('button');b.id='hkBtn';b.textContent='✦';document.body.appendChild(b);b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();hkPress()});b.addEventListener('pointerup',e=>{e.preventDefault();e.stopPropagation();hkRelease()});b.addEventListener('pointercancel',()=>hkRelease());
  const f=document.createElement('div');f.id='hkFoc';document.body.appendChild(f);HNT.ui={h,m,b,f};return HNT.ui}
function hkObj(t){const u=hkUI();const o=u.h.querySelector('.ob');if(o._t!==t){o._t=t;o.innerHTML=t}}
function hkHudTick(){const u=hkUI(),K=HNT.K;if(!K)return;const d=Math.hypot(P.pos.x-K.g.position.x,P.pos.z-K.g.position.z);u.h.querySelector('.d').textContent=HNT.step==='duel'?'':Math.round(d)+' m';
  u.h.classList.toggle('duel',HNT.step==='duel');u.h.querySelectorAll('.pp i').forEach((e,i)=>e.classList.toggle('on',i<HNT.hits));
  /* the marker over her head; when she is off screen it waits at the edge, pointing the way */
  let tg=K;if(HNT.step==='mirror')tg=null;if(!tg||!tg.g.visible){u.m.style.display='none';return}
  const p=headOf(tg.g.position,2.5).project(camera);let x=p.x,y=p.y;const behind=p.z>1;if(behind){x=-x;y=-y}
  const on=!behind&&Math.abs(x)<.92&&y<.82&&y>-.9;if(!on){const m=Math.max(Math.abs(x)/.92,Math.abs(y)/.82,1e-3);x/=m;y/=m;if(behind&&Math.abs(y)<.5)y=-.5}
  u.m.style.display='block';u.m.style.left=((x+1)/2*innerWidth)+'px';u.m.style.top=((1-y)/2*innerHeight)+'px';u.m.classList.toggle('vul',HNT.vul>0);u.m.classList.toggle('edge',!on);
  u.m.style.setProperty('--a',(Math.atan2(-y,x)*180/Math.PI+90)+'deg')}

/* ---------- Hakuko's moves: run along a path, hop on an arc, face you, glow when she can be hit ---------- */
function hkRun(pts,v,done){HNT.path=pts.map(p=>Array.isArray(p)?hkV(p):p);HNT.pi=0;HNT.v=v;HNT.done=done;HNT.hop=null}
function hkHop(to,dur,h,done){const K=HNT.K;HNT.path=null;HNT.hop={a:K.g.position.clone(),b:to.clone(),t:0,d:dur,h,done};try{sx('hkhop',.55,null,{rate:rand(.95,1.1)})}catch(x){}}
function hkMove(dt){const K=HNT.K;if(!K)return 0;if(HNT.hop){const H=HNT.hop;H.t+=dt;const k=Math.min(1,H.t/H.d);K.g.position.lerpVectors(H.a,H.b,k);K.g.position.y+=Math.sin(k*Math.PI)*H.h;
    K.g.rotation.y=lerpAngle(K.g.rotation.y,Math.atan2(H.b.x-H.a.x,H.b.z-H.a.z),Math.min(1,dt*10));if(k>=1){HNT.hop=null;SP.emit(headOf(K.g.position,.2),{n:10,c0:0xffe0a0,c1:0xff6040,speed:2,life:.4,s0:.25,s1:.02,flat:true});H.done&&H.done()}return .25}
  if(!HNT.path)return 0;const tgt=HNT.path[HNT.pi];if(!tgt){const f=HNT.done;HNT.path=null;HNT.done=null;f&&f();return 0}
  const d=Math.hypot(P.pos.x-K.g.position.x,P.pos.z-K.g.position.z);let v=HNT.v;
  /* rubber band: she waits for you, and bolts when you get close */
  if(HNT.step==='tracks'){v=d>24?0:d>16?6:d<7?11.5:9}else if(HNT.step==='run'){v=d>34?0:d>24?7:d<9?16:14}
  const dx=tgt.x-K.g.position.x,dz=tgt.z-K.g.position.z,L=Math.hypot(dx,dz);if(L<.25){HNT.pi++;return v/9}
  const s=Math.min(L,v*dt);K.g.position.x+=dx/L*s;K.g.position.z+=dz/L*s;K.g.position.y=hkTop(K.g.position.x,K.g.position.z);
  if(v>0)K.g.rotation.y=lerpAngle(K.g.rotation.y,Math.atan2(dx,dz),Math.min(1,dt*10));else hkFace(dt);
  if(HNT.step==='tracks'&&v>0){HNT.fpT-=s;if(HNT.fpT<=0){HNT.fpT=1.15;hkPrint(K.g.position,K.g.rotation.y)}}
  if(v===0&&(HNT.idleT=(HNT.idleT||0)+dt)>7){HNT.idleT=0;hkSay(['op_h6','op_h7','op_h8'][(Math.random()*3)|0])}return v/9}
function hkFace(dt){const K=HNT.K;K.g.rotation.y=lerpAngle(K.g.rotation.y,Math.atan2(P.pos.x-K.g.position.x,P.pos.z-K.g.position.z),Math.min(1,dt*6))}
function hkAnim(K,dt,mv){if(K&&K.anim){K.fe.t+=dt;try{K.anim(K.fe,dt,mv,0)}catch(x){}}}
function hkGlow(K){if(!K.vg){K.vg=glowSprite(0xfff0c8,1.7,0);K.vg.position.y=2.05;K.g.add(K.vg)}return K.vg}

/* pawprints: small flat fox-fire prints that fade */
function hkPrint(p,ry){if(!HNT.fpGeo){HNT.fpGeo=new THREE.CircleGeometry(.16,10);HNT.fpGeo.rotateX(-Math.PI/2);HNT.fpMat=new THREE.MeshBasicMaterial({color:0xffb060,transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false})}
  HNT.fpSide=-(HNT.fpSide||1);const m=new THREE.Mesh(HNT.fpGeo,HNT.fpMat.clone());m.position.set(p.x+Math.cos(ry)*.22*HNT.fpSide,groundAt(p.x,p.z)+.04,p.z-Math.sin(ry)*.22*HNT.fpSide);m.scale.set(1,1,1.35);m.rotation.y=ry;scene.add(m);
  const g=glowSprite(0xff9a40,.7,.5);g.position.y=.15;m.add(g);HNT.fp.push({m,t:0});if(HNT.fp.length>70){const o=HNT.fp.shift();scene.remove(o.m)}}
function hkPrintsTick(dt){for(let i=HNT.fp.length-1;i>=0;i--){const f=HNT.fp[i];f.t+=dt;const k=1-f.t/16;if(k<=0){scene.remove(f.m);HNT.fp.splice(i,1);continue}f.m.material.opacity=.9*k*(.75+.25*Math.sin(f.t*5+i))}}

/* ---------- fox-fire orbs she throws ---------- */
function hkOrb(from,dir,sp,o){o=o||{};const g=new THREE.Group();g.add(glowSprite(0xffd080,.6,1));g.add(glowSprite(0xff6a20,1.5,.7));g.position.copy(from);scene.add(g);
  const b={g,v:dir.clone().normalize().multiplyScalar(sp),t:0,life:o.life||3.2,home:o.home||0,dmg:o.dmg||.09,near:0};HNT.orbs.push(b);return b}
function hkVolley(n,spread,sp,o){const K=HNT.K;if(!K)return;const from=headOf(K.g.position,1.5);const at=headOf(P.pos,1.1);const base=at.clone().sub(from);base.y*=.6;const yaw0=Math.atan2(base.x,base.z),L=Math.hypot(base.x,base.z);
  try{sx('hkfire',.75)}catch(x){}try{K.fe.atk=.4}catch(x){}
  for(let i=0;i<n;i++){const a=yaw0+(n>1?(i/(n-1)-.5)*spread:0);const d=V3(Math.sin(a),base.y/Math.max(1,L),Math.cos(a));after(i*.07,()=>{if(HNT.on)hkOrb(from,d,sp,o)})}after(.1,()=>{try{sx('hkfly',.45,null,{rate:rand(.9,1.1)})}catch(x){}})}
function hkOrbsTick(dt){for(let i=HNT.orbs.length-1;i>=0;i--){const b=HNT.orbs[i];b.t+=dt;if(b.home){const to=headOf(P.pos,1.1).sub(b.g.position).normalize().multiplyScalar(b.v.length());b.v.lerp(to,Math.min(1,dt*b.home))}
  b.g.position.addScaledVector(b.v,dt);if(Math.random()<.8)FL.emit(b.g.position.clone(),{n:1,c0:0xffe8b0,c1:0xff3a10,s0:.7,s1:.08,life:.35,speed:.4,up:.6});
  const d=b.g.position.distanceTo(headOf(P.pos,1.1));b.near=d;let end=b.t>b.life||b.g.position.y<groundAt(b.g.position.x,b.g.position.z)-.2;
  if(d<1.05&&P.invuln<=0){end=true;try{damagePlayer(Math.round(maxHP()*b.dmg))}catch(x){}}
  if(end){scene.remove(b.g);HNT.orbs.splice(i,1);try{sx('hkburst',.5,null,{rate:rand(.9,1.15)})}catch(x){}FL.emit(b.g.position.clone(),{n:14,c0:0xfff0b0,c1:0xff3010,s0:1,s1:.1,life:.45,speed:3,up:1.5})}}}
function hkClearOrbs(){for(const b of HNT.orbs)scene.remove(b.g);HNT.orbs=[]}

/* ---------- your light bolt: aimed at whoever is nearest the middle of the screen ---------- */
function hkTargets(){const a=[];if(HNT.K&&HNT.K.g.visible)a.push(HNT.K);for(const c of HNT.copies)if(c.g.visible&&!c.gone)a.push(c);return a}
function hkPick(){const fw=new THREE.Vector3();camera.getWorldDirection(fw);let best=null,bs=-2;for(const t of hkTargets()){const v=headOf(t.g.position,1.3).sub(camera.position).normalize();const s=v.dot(fw);if(s>bs){bs=s;best=t}}return best}
function hkBolt(strong){const tg=hkPick();if(!tg)return;const o=new THREE.Group();o.add(glowSprite(0xffffff,strong?.5:.35,1));o.add(glowSprite(0xffc070,strong?1.9:1.3,.85));
  let from;try{from=V3();W.orb.getWorldPosition(from)}catch(x){from=headOf(P.pos,1.3)}o.position.copy(from);scene.add(o);
  P.face=Math.atan2(tg.g.position.x-P.pos.x,tg.g.position.z-P.pos.z);try{W.a.fire('Spell_Simple_Shoot',.6)}catch(x){}try{sx('hkbolt',.7,null,{rate:strong?.9:rand(1,1.12)})}catch(x){}
  HNT.bolts.push({o,t:0,v:V3(),tg,strong})}
function hkBoltsTick(dt){for(let i=HNT.bolts.length-1;i>=0;i--){const b=HNT.bolts[i];b.t+=dt;if(Math.random()<.9)SP.emit(b.o.position.clone(),{n:1,c0:0xffffff,c1:0xffa040,speed:.5,life:.3,s0:b.strong?.45:.3,s1:.03});
  const tgt=headOf(b.tg.g.position,1.25);const to=tgt.clone().sub(b.o.position);const dd=to.length();b.v.lerp(to.normalize().multiplyScalar(b.strong?40:30),Math.min(1,dt*10));b.o.position.addScaledVector(b.v,dt);
  if(dd<.9||b.t>2.5){scene.remove(b.o);HNT.bolts.splice(i,1);if(dd<.9)hkStruck(b.tg,tgt)}}}
/* a bolt reaches its target */
function hkStruck(tg,at){if(!HNT.on)return;if(tg!==HNT.K){hkCopyHit(tg,at);return}
  const can=HNT.step==='perch'||HNT.step==='mirror'||HNT.vul>0;if(!can){/* not open: she slips aside, laughing */const K=HNT.K;const s=V3(Math.cos(K.g.rotation.y),0,-Math.sin(K.g.rotation.y)).multiplyScalar(Math.random()<.5?3:-3);const to=K.g.position.clone().add(s);to.y=hkTop(to.x,to.z);
    if(!HNT.hop&&!HNT.path&&!HNT.dash&&Math.abs(to.x)<205&&to.z<36&&to.z>-36)hkHop(to,.35,.8,()=>{});SP.emit(at,{n:20,c0:0xffffff,c1:0xffa040,speed:4,life:.4});if(!HNT.said.dodged||Math.random()<.3){HNT.said.dodged=1;hkSay('hk_lg')}
    if(!HNT.said.tipVul&&(HNT.step==='dodge'||HNT.step==='duel')){HNT.said.tipVul=1;try{x5Hint('Wait for her mask to glow|dodge her fire with F at the last instant')}catch(x){}}return}
  HNT.vul=0;try{sx('hkmask',.85)}catch(x){}try{SPX.blast(at,3,0xffd080,0x2a1208)}catch(x){}try{SPX.shock(at,0xffffff,.35,6,.45)}catch(x){}P.shake=Math.max(P.shake,.35);SP.emit(at,{n:70,c0:0xffffff,c1:0xffa040,speed:8,life:.7,s0:.35,s1:.03});
  CK3.slow=Math.max(CK3.slow,.3);CK3.slowK=.4;HNT.K.fe.flash=.3;hkHurtPose();hkOnHit()}
function hkHurtPose(){const K=HNT.K;HNT.trip=.9}
function hkCopyHit(c,at){c.gone=1;try{sx('hkpop',.8)}catch(x){}SM.emit(headOf(c.g.position,1.2),{n:20,c0:0x5a2a2a,c1:0x0a0406,s0:1,s1:3.2,life:1,a:.6,speed:2});FL.emit(headOf(c.g.position,1.2),{n:24,c0:0xfff0b0,c1:0xff3010,s0:1.2,s1:.1,life:.5,speed:4,up:2});c.g.visible=false;
  hkSay('hk_12',1);/* the copy's fire comes back at you */after(.3,()=>{if(HNT.on)hkOrb(headOf(c.g.position,1.4),headOf(P.pos,1.1).sub(headOf(c.g.position,1.4)),12,{dmg:.07})});after(1.6,()=>{if(HNT.on&&HNT.step==='mirror')hkShuffle()})}

/* ---------- input: tap = cast, hold = focus (once she has taught you), F = teleport / perfect dodge ---------- */
function hkCanCast(){return HNT.on&&!CS.active&&!paused&&P.alive&&['perch','dodge','mirror','duel','river','run','tracks'].includes(HNT.step)&&!HNT.out}
function hkPress(){if(!hkCanCast())return;if(HNT.castCd>0)return;HNT.held=1;HNT.heldT=0}
function hkRelease(){if(!HNT.held)return;HNT.held=0;const f=HNT.foc;hkFocus(false);if(!hkCanCast())return;HNT.castCd=f?.25:.32;hkBolt(f)}
function hkFocus(on){if(!!HNT.foc===!!on)return;HNT.foc=on?1:0;const u=hkUI();u.f.classList.toggle('on',!!on);u.b.classList.toggle('foc',!!on);
  if(on){HNT.focT=0;try{sx('hkslow',.6)}catch(x){}try{sxLoop('hkFoc','hkfocus',.25,{fade:.3})}catch(x){}}else{try{sxStop('hkFoc',.2)}catch(x){}try{sx('hkfast',.45)}catch(x){}}
  for(const c of HNT.copies)hkCopyAlpha(c,on?.22:1);if(HNT.K)hkGlow(HNT.K)}
function hkCopyAlpha(c,a){c.g.traverse(o=>{if(o.isMesh&&o.material&&!Array.isArray(o.material)){o.material.transparent=a<1;o.material.opacity=a;o.material.needsUpdate=true}})}
addEventListener('keydown',e=>{if(!HNT.on||e.repeat)return;let k=-1;try{k=slotOfKey(e)}catch(x){}if(k<0)return;e.stopImmediatePropagation();hkPress()},true);
addEventListener('keyup',e=>{if(!HNT.on)return;let k=-1;try{k=slotOfKey(e)}catch(x){}if(k<0)return;e.stopImmediatePropagation();hkRelease()},true);
canvas.addEventListener('pointerdown',e=>{if(HNT.on&&e.pointerType==='mouse'&&e.button===0)hkPress()});
addEventListener('pointerup',e=>{if(HNT.on&&e.pointerType==='mouse'&&e.button===0)hkRelease()});
/* during the hunt only the light bolt is cast (no other spell, no charge) */
{const _tc=tryCast;tryCast=function(i){if(HNT.on){if(isTouch&&!HNT.held){hkPress();hkRelease()}return}return _tc.apply(this,arguments)}}
{const _cs=chargeStart;chargeStart=function(k){if(HNT.on)return;return _cs.apply(this,arguments)}}
/* F: the river crossing, chained teleports on the long quay, and the perfect dodge */
{const _bl=blink;blink=function(){if(!HNT.on||CS.active)return _bl.apply(this,arguments);if(P.blinkCd>0||paused||!P.alive)return;
  if(HNT.step==='river'&&P.pos.z<-9&&Math.hypot(P.pos.x-HKP.tpFrom[0],P.pos.z-HKP.tpFrom[1])<8){hkCross();return}
  const danger=HNT.orbs.some(b=>b.near<3.6)||(HNT.pend&&HNT.pend.t<.45&&HNT.pend.t>0);
  const r=_bl.apply(this,arguments);
  if(HNT.step==='run'&&HNT.K){const K=HNT.K;const dx=K.g.position.x-P.pos.x,dz=K.g.position.z-P.pos.z,dd=Math.hypot(dx,dz);if(dd>8){const n=Math.min(11,dd-7);for(let i=0;i<11;i++)movePlayer(dx/dd*n/11,dz/dd*n/11);P.face=Math.atan2(dx,dz);yaw=P.face+Math.PI}P.blinkCd=Math.min(P.blinkCd,1.1)}
  if(danger&&(HNT.step==='dodge'||HNT.step==='mirror'||HNT.step==='duel'))hkPerfect();return r}}
function hkPerfect(){CK3.slow=1.5;CK3.slowK=.28;HNT.vul=Math.max(HNT.vul,2.2);hkGlow(HNT.K);try{sx('hkslow',.75)}catch(x){}ck3Tint(true);after(1.4*.28,()=>{ck3Tint(false);try{sx('hkfast',.5)}catch(x){}});
  try{x5Banner('PERFECT DODGE','TIME SLOWS · HER MASK GLOWS · CAST','#fff1c2',1.1)}catch(x){}if(!HNT.said.m2){HNT.said.m2=1;hkSay('hm_2')}
  if(HNT.pend)HNT.pend.miss=1;for(const b of HNT.orbs)b.home=0}
/* no hard fail: her fire never takes you below 30% */
{const _dp=damagePlayer;damagePlayer=function(a){const r=_dp.apply(this,arguments);try{if(HNT.on){const fl=maxHP()*.3;if(P.hp<fl){P.hp=fl;if(!HNT.said.m5){HNT.said.m5=1;hkSay('hm_5',1)}}}}catch(x){}return r}}

/* ---------- the steps ---------- */
function hkStep(s){HNT.step=s;HNT.t=0;HNT.vul=0;HNT.idleT=0;const T=isTouch;
  const obj={tracks:'Follow the <b>pawprints</b>',perch:`Hit her · <b>${T?'tap ✦':'1 or click'}</b>`,river:`Cross the river · <b>${T?'dash button':'F'}</b>`,run:`Keep up · <b>${T?'dash':'F'}</b> again and again`,
    dodge:`Dodge at the last instant · <b>${T?'dash':'F'}</b>, then hit her`,mirror:`Find the real one · <b>${T?'hold ✦':'hold 1 or click'}</b>`,duel:'Defeat <b>Hakuko</b>'}[s];if(obj)hkObj(obj)}
/* opnRoof hands over here once Maëlle has landed on the quay */
function opnChase(next){if(OPN.ab)return;const K=opnFox();OPN.freeze=0;P.flying=false;P.glide=false;hkPre();
  Object.assign(HNT,{on:1,next,K,orbs:[],bolts:[],fp:[],copies:[],hits:0,said:{},held:0,foc:0,castCd:0,out:0,trip:0,pend:null,volT:0,volN:0,focusOK:0,runDone:0});
  OPN.chase={hunt:1};bossTimer=Math.max(bossTimer,9999);const u=hkUI();u.h.classList.add('on');u.b.classList.add('on');
  /* the copies are built now, hidden, so the split later costs nothing */
  for(let i=0;i<2;i++){try{const m=ETYPES.kitsune.build();m.g.traverse(o=>{if(o.isMesh&&o.material&&!Array.isArray(o.material))o.material=o.material.clone()});m.g.visible=false;scene.add(m.g);m.fe={m,t:rand(0,3),dead:false,busy:0,atk:0,flash:0,def:ETYPES.kitsune,type:'kitsune',pos:m.g.position};HNT.copies.push(m)}catch(x){}}
  K.g.position.copy(hkV(HKP.b1[0]));K.g.visible=true;hkStep('tracks');hkRun(HKP.b1,9,()=>{hkHop(hkV(HKP.perch,.62),.6,1.6,()=>hkStep('perch'))});
  after(.4,()=>hkSay('hk_1',1));after(1.4,()=>{try{x5Hint(isTouch?'Push the stick all the way to sprint':'Hold Shift to sprint|follow her pawprints')}catch(x){}});after(7,()=>{try{if(HNT.step==='tracks')x5Hint('')}catch(x){}})}
function opnChaseTick(dt){if(!HNT.on||CS.active||paused)return;const K=HNT.K;HNT.t+=dt;HNT.castCd=Math.max(0,HNT.castCd-dt);if(P.flying){P.flying=false;P.glide=false}
  hkPrintsTick(dt);hkOrbsTick(dt);hkBoltsTick(dt);
  if(HNT.out){hkOutTick(dt);return}
  /* hold to focus (time slows, the copies fade, the real one glows), up to 2.6 s of real time */
  if(HNT.held){HNT.heldT+=dt;if(HNT.focusOK&&HNT.heldT>.18&&!HNT.foc)hkFocus(true)}
  if(HNT.foc){HNT.focT+=dt;CK3.slow=Math.max(CK3.slow,.12);CK3.slowK=.3;if(HNT.focT>.75)hkRelease()}
  HNT.vul=Math.max(0,HNT.vul-dt);{const g=hkGlow(K);g.material.opacity=lerp(g.material.opacity,HNT.vul>0||(HNT.foc&&HNT.step==='mirror')?.95:0,Math.min(1,dt*10))}
  let mv=0;if(HNT.trip>0){HNT.trip-=dt;const k=1-Math.abs(1-(.9-HNT.trip)/.45);K.g.rotation.x=-Math.max(0,Math.min(1,k))*.9;if(HNT.trip<=0){HNT.trip=0;K.g.rotation.x=0}}else mv=hkMove(dt);
  const st=HNT.step,d=Math.hypot(P.pos.x-K.g.position.x,P.pos.z-K.g.position.z);
  if(st==='perch'){hkFace(dt);if(HNT.t>.3&&!HNT.said.p){HNT.said.p=1;hkSay('hk_2',1);after(1.2,()=>{try{x5Hint(isTouch?'Tap ✦ to cast|aim at her':'Press 1 or click to cast|aim at her')}catch(x){}})}
    if(HNT.t>14&&!HNT.said.p2){HNT.said.p2=1;hkSay('hk_4')}}
  else if(st==='river'){if(!HNT.hop&&!HNT.path)hkFace(dt);if(P.pos.z>9.5)hkOverRiver(false);
    else if(!HNT.said.rt&&Math.hypot(P.pos.x-HKP.tpFrom[0],P.pos.z-HKP.tpFrom[1])<9){HNT.said.rt=1;try{x5Banner('NEW · TELEPORT',isTouch?'TAP THE DASH BUTTON AT THE WALL':'PRESS F AT THE WALL','#bfe8ff',1.6)}catch(x){}try{x5Hint(isTouch?'Dash button: teleport across|or walk round by the bridge':'F to teleport across|or walk round by the bridge')}catch(x){}}
    hkPillar(dt)}
  else if(st==='run'){if(!HNT.path&&!HNT.hop){hkFace(dt);if(HNT.runDone&&d<26)hkStep('dodge')}
    if(d>24&&!HNT.said.rn){HNT.said.rn=1;try{x5Hint(isTouch?'Too fast? Dash again and again|each teleport carries you to her':'Too fast? F again and again|each teleport carries you to her')}catch(x){}}}
  else if(st==='dodge'){hkFace(dt);if(!HNT.said.d){HNT.said.d=1;hkSay('hk_9',1);try{x5Banner('PERFECT DODGE',isTouch?'DASH JUST BEFORE THE FIRE HITS':'F JUST BEFORE THE FIRE HITS','#ffd0a0',1.8)}catch(x){}HNT.volT=2.6}
    HNT.volT-=dt;if(HNT.volT<=0&&!HNT.trip){HNT.volN++;hkVolley(3,.38,HNT.volN>3?10:13);HNT.volT=HNT.volN>3?4:3.4;if(HNT.volN===2)try{x5Hint(isTouch?'Dash when the fire is right on you|time slows: then tap ✦':'F when the fire is right on you|time slows: then cast')}catch(x){}}}
  else if(st==='mirror')hkMirrorTick(dt);
  else if(st==='duel')hkDuelTick(dt,d);
  hkAnim(K,dt,mv);for(const c of HNT.copies)if(c.g.visible){c.g.rotation.y=lerpAngle(c.g.rotation.y,Math.atan2(P.pos.x-c.g.position.x,P.pos.z-c.g.position.z),Math.min(1,dt*5));hkAnim(c,dt,0)}
  if(Math.random()<.4)SP.emit(headOf(K.g.position,1.5),{n:1,c0:0xffe0a0,c1:0xff6040,speed:.4,life:.5,s0:.3,s1:.02});
  /* way behind and lost: she calls you (never a reset) */
  if(d>48&&(HNT.callT=(HNT.callT||0)+dt)>9){HNT.callT=0;hkSay(['op_h7','op_h6'][(Math.random()*2)|0])}
  hkHudTick()}
/* what each hit on the real Hakuko does */
function hkOnHit(){const st=HNT.step;try{x5Hint('')}catch(x){}
  if(st==='perch'){hkSay('hk_3',1);after(1.1,()=>{if(!HNT.on)return;hkStep('river');hkSay('hk_5');hkRiverHops()});return}
  if(st==='dodge'){hkClearOrbs();hkSay('hk_10',1);after(.9,()=>{if(!HNT.on)return;hkStep('mirrorgo');hkRun([HKP.duel],14,()=>hkMirrorStart())});return}
  if(st==='mirror'){hkSay('hk_13',1);for(const c of HNT.copies){if(c.g.visible){try{sx('hkpop',.6)}catch(x){}SM.emit(headOf(c.g.position,1.2),{n:16,c0:0x5a2a2a,c1:0x0a0406,s0:1,s1:3,life:.9,a:.5,speed:2})}c.g.visible=false}HNT.focusOK=1;after(2.2,()=>{if(HNT.on)hkDuelStart()});return}
  if(st==='duel'){HNT.hits++;try{x5Banner('HIT',HNT.hits+' / 3','#ffe2a8',.9)}catch(x){}hkClearOrbs();HNT.pend=null;HNT.pat=0;HNT.patT=1.6;if(HNT.hits===2)after(.8,()=>hkSay('hk_15'));if(HNT.hits>=3)hkOut()}}
/* 3: over the river on fox-fire, then teleport (or the bridge) */
function hkRiverHops(){const S=HKP.steps.map(p=>V3(p[0],-.25,p[1]));HNT.steps3=S.map(p=>{const g=glowSprite(0xff8a3a,1.2,.9);g.position.copy(p).add(V3(0,.3,0));scene.add(g);return g});
  let i=0;const nx=()=>{if(!HNT.on)return;if(i<S.length){const p=S[i++];FL.emit(p.clone().add(V3(0,.2,0)),{n:16,c0:0xfff0b0,c1:0xff4010,s0:1,s1:.1,life:.5,speed:2,up:2});hkHop(p,.42,1.4,nx)}else hkHop(hkV(HKP.land),.5,1.6,()=>{HNT.K.g.rotation.y=Math.PI})};nx()}
function hkPillar(dt){if(!HNT.pil){const g=new THREE.Group();const c=new THREE.Mesh(new THREE.CylinderGeometry(.5,.7,3.2,16,1,true),new THREE.MeshBasicMaterial({color:0x9ad8ff,transparent:true,opacity:.22,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));c.position.y=1.6;g.add(c);g.add(glowSprite(0xbfe8ff,2.4,.6));
    g.position.copy(hkV(HKP.tpFrom));scene.add(g);HNT.pil=g}HNT.pil.children[0].material.opacity=.16+.1*Math.sin(HNT.t*4);if(Math.random()<.5)SP.emit(HNT.pil.position.clone().add(V3(rand(-.5,.5),rand(.2,3),rand(-.5,.5))),{n:1,c0:0xffffff,c1:0x7ac8ff,speed:.5,up:1.5,life:.7,s0:.2,s1:.02})}
function hkPillarOff(){if(HNT.pil){scene.remove(HNT.pil);HNT.pil=null}if(HNT.steps3){for(const g of HNT.steps3)scene.remove(g);HNT.steps3=null}}
function hkCross(){const a=P.pos.clone();try{sx('hktp',.85)}catch(x){}SP.emit(headOf(a,1),{n:60,c0:0xffffff,c1:0x7a40ff,speed:6,life:.6});SM.emit(headOf(a,.8),{n:10,c0:0x3a3060,c1:0x0c0a14,s0:.8,s1:2.4,life:.8,a:.5,speed:2});
  const to=hkV(HKP.tpTo);P.pos.copy(to);P.vy=0;P.onGround=true;P.blinkCd=.9;P.invuln=Math.max(P.invuln,.4);P.face=-Math.PI/2;yaw=P.face+Math.PI;opnFlash(260,'#e8f0ff');SP.emit(headOf(to,1),{n:60,c0:0xffffff,c1:0x7a40ff,speed:6,life:.6});hkOverRiver(true)}
function hkOverRiver(tp){if(HNT.step!=='river')return;hkPillarOff();try{x5Hint('')}catch(x){}if(tp){hkSay('hm_1',1)}else hkSay('hk_6',1);
  hkStep('run');after(tp?1.6:1.2,()=>{if(!HNT.on)return;hkSay('hk_7');hkRun(HKP.run,14,()=>{HNT.runDone=1})});after(.2,()=>{try{x5Banner('KEEP UP',isTouch?'DASH AGAIN AND AGAIN':'F AGAIN AND AGAIN','#bfe8ff',1.2)}catch(x){}})}
/* 6: three of her; focus shows the real one */
function hkMirrorStart(){const K=HNT.K;hkStep('mirror');HNT.focusOK=1;try{sx('hksplit',.85)}catch(x){}FL.emit(headOf(K.g.position,1.2),{n:40,c0:0xfff0b0,c1:0xff3010,s0:1.4,s1:.1,life:.6,speed:5,up:1});
  hkShuffle(true);hkSay('hk_11',1);after(2.6,()=>hkSay('hm_3',1));after(1,()=>{try{x5Banner('NEW · FOCUS',isTouch?'HOLD ✦ · TIME SLOWS · THE REAL ONE GLOWS':'HOLD 1 OR CLICK · TIME SLOWS · THE REAL ONE GLOWS','#fff1c2',2)}catch(x){}});
  after(3,()=>{try{x5Hint(isTouch?'Hold ✦: time slows, the copies fade|release to cast at the real one':'Hold 1 or the mouse button: time slows, the copies fade|release to cast at the real one')}catch(x){}});HNT.bellT=1.5;HNT.mvT=0}
function hkShuffle(first){const pts=HKP.mirror.map(p=>hkV(p));const order=[0,1,2].sort(()=>Math.random()-.5);const K=HNT.K;const all=[K,...HNT.copies];
  all.forEach((m,i)=>{const to=pts[order[i]];if(first&&m!==K){m.g.position.copy(K.g.position)}m.gone=0;m.g.visible=true;m.g.rotation.x=0;if(m!==K)hkCopyAlpha(m,HNT.foc?.22:1);
    const a=m.g.position.clone();let t=0;const anim=dt=>{t+=dt;const k=Math.min(1,t/.5);m.g.position.lerpVectors(a,to,k);m.g.position.y+=Math.sin(k*Math.PI)*1.6;return k<1};(HNT.tw=HNT.tw||[]).push(anim)});try{if(!first)sx('hksplit',.6)}catch(x){}}
function hkMirrorTick(dt){if(HNT.tw)HNT.tw=HNT.tw.filter(f=>f(dt));hkFace(dt);HNT.bellT-=dt;if(HNT.bellT<=0){HNT.bellT=2.4;/* her bells ring where she really is */try{const K=HNT.K;const toK=K.g.position.clone().sub(P.pos);const r=V3(Math.cos(P.face),0,-Math.sin(P.face));sx('hkbells',.5,null,{pan:Math.max(-1,Math.min(1,toK.normalize().dot(r)))})}catch(x){}}
  /* every few seconds one image throws a single fox-fire */
  HNT.mvT+=dt;if(HNT.mvT>4.2){HNT.mvT=0;const src=[HNT.K,...HNT.copies].filter(m=>m.g.visible)[(Math.random()*3)|0];if(src){const f=headOf(src.g.position,1.4);hkOrb(f,headOf(P.pos,1.1).sub(f),11,{dmg:.06});try{sx('hkfire',.5)}catch(x){}}}}
/* 7: the duel: fan of fire, homing wisps, a strike from behind; after each pattern her mask glows */
function hkDuelStart(){hkStep('duel');HNT.hits=0;HNT.pat=0;HNT.patT=2.5;hkSay('hk_14',1);after(3.6,()=>hkSay('hm_4',1));try{x5Hint('')}catch(x){}}
function hkDuelTick(dt,d){const K=HNT.K;if(!HNT.path&&!HNT.hop&&!HNT.dash)hkFace(dt);
  if(HNT.dash){const D=HNT.dash;D.t+=dt;if(D.t>.55&&!D.gone){D.gone=1;K.g.visible=false;try{sx('hkbells',.7)}catch(x){}SM.emit(headOf(K.g.position,1),{n:14,c0:0x5a2a2a,c1:0x0a0406,s0:.8,s1:2.4,life:.6,a:.5,speed:2})}
    if(D.t>1.15&&!D.back){D.back=1;const b=V3(Math.sin(P.face),0,Math.cos(P.face)).multiplyScalar(-3.2).add(P.pos);b.x=clamp(b.x,-206,-24);b.z=clamp(b.z,11,35);b.y=hkTop(b.x,b.z);K.g.position.copy(b);K.g.visible=true;hkFace(1);HNT.pend={t:.6,miss:0};try{sx('hkfire',.7)}catch(x){}
      FL.emit(headOf(b,1.4),{n:20,c0:0xfff0b0,c1:0xff3010,s0:1,s1:.1,life:.4,speed:3,up:1})}
    if(HNT.pend){HNT.pend.t-=dt;if(HNT.pend.t<=0){const P2=HNT.pend;HNT.pend=null;HNT.dash=null;if(!P2.miss&&Math.hypot(P.pos.x-K.g.position.x,P.pos.z-K.g.position.z)<3.4){try{damagePlayer(Math.round(maxHP()*.1))}catch(x){}}
        FL.emit(headOf(K.g.position,1.2).add(V3(Math.sin(K.g.rotation.y)*1.5,0,Math.cos(K.g.rotation.y)*1.5)),{n:30,c0:0xfff0b0,c1:0xff3010,s0:1.2,s1:.1,life:.4,speed:6,up:.5});HNT.vul=Math.max(HNT.vul,2.2);hkGlow(K)}}return}
  HNT.patT-=dt;if(HNT.patT>0||HNT.vul>0)return;
  const p=HNT.pat%3;if(p!==2&&!HNT.preHop){HNT.preHop=1;const a=rand(0,6.283),r=rand(7,11);const to=V3(clamp(P.pos.x+Math.sin(a)*r,-204,-120),0,clamp(P.pos.z+Math.cos(a)*r,13,34));to.y=hkTop(to.x,to.z);hkHop(to,.4,1.1,()=>{});HNT.patT=.55;return}
  HNT.preHop=0;HNT.pat++;
  if(p===0){hkVolley(5,.8,12.5);HNT.patT=1.8;after(1.4,()=>{if(HNT.on&&HNT.step==='duel')HNT.vul=Math.max(HNT.vul,2.2)})}
  else if(p===1){for(let i=0;i<3;i++)after(i*.35,()=>{if(!HNT.on)return;const f=headOf(K.g.position,1.5);const s=V3(rand(-1,1),.6,rand(-1,1));hkOrb(f,s,7,{home:1.6,life:4.2,dmg:.07})});try{sx('hkfire',.7)}catch(x){}HNT.patT=4.4;after(3.4,()=>{if(HNT.on&&HNT.step==='duel')HNT.vul=Math.max(HNT.vul,2.2)})}
  else{HNT.dash={t:0};HNT.patT=3.2}}
/* the end: she kneels, talks while she burns away into fox-fire; the monsters come; Maëlle answers; Chapter I */
function hkOut(){HNT.out=1;HNT.outT=0;CK3.slow=.8;CK3.slowK=.35;hkFocus(false);hkClearOrbs();try{x5Banner('CAUGHT','','#fff1c2',1)}catch(x){}const u=hkUI();u.h.classList.remove('on');u.b.classList.remove('on');u.m.style.display='none'}
function hkOutTick(dt){const K=HNT.K;HNT.outT+=dt;const t=HNT.outT;if(t<.5)K.g.rotation.x=-t/.5*.5;else K.g.rotation.x=lerp(K.g.rotation.x,0,Math.min(1,dt*3));hkFace(dt*.5);hkAnim(K,dt,0);const kp=K.g.position;
  if(!HNT.said.o1&&t>.8){HNT.said.o1=1;hkSay('hk_16',1)}if(!HNT.said.o2&&t>8.4){HNT.said.o2=1;hkSay('hk_17',1)}
  if(t>9){const k=Math.min(1,(t-9)/2.4);if(Math.random()<.9)FL.emit(headOf(kp,rand(0,2.4)).add(V3(rand(-.5,.5),0,rand(-.5,.5))),{n:2,c0:0xfff0c0,c1:0xff4020,s0:.8,s1:.08,life:.6,up:3,speed:1});
    K.g.traverse(o=>{if(o.isMesh&&o.material&&!Array.isArray(o.material)){if(!o.userData.hkm){o.material=o.material.clone();o.material.transparent=true;o.userData.hkm=1}o.material.opacity=1-k}});
    if(k>=1&&!HNT.gone){HNT.gone=1;flash(headOf(kp,1.2),0xff6040,24);SP.emit(headOf(kp,1.2),{n:120,c0:0xffffff,c1:0xff5020,speed:10,life:1,s0:.5,s1:.04});try{sx('hkpop',.9,null,{rate:.8})}catch(x){}try{opnFoxOff()}catch(x){}
      for(let i=0;i<5;i++){const s=findSpot(P.pos.x,P.pos.z,9,20);if(s){spawnEnemy(i%2?'spider':'pig',s);SM.emit(V3(s.x,(s.y||0)+.4,s.z),{n:18,c0:0x3a1a4a,c1:0x07040a,s0:1,s1:3.4,life:1.3,a:.7,speed:1.6,up:1.2})}}
      after(1.2,()=>hkSay('op_m5',1));after(4.2,hkFinish)}}}
function hkFinish(){if(!HNT.on)return;const next=HNT.next;hkCleanup();OPN.chase=null;OPN.on=0;OPN.freeze=0;bossTimer=40;peaceT=0;CK3.foEnd=performance.now();
  try{opnCardShow('Chapter I','<span style="font-size:.42em;letter-spacing:.26em">The Masked Fox</span>',"Hakuko knows what happened to Grandma",3.8)}catch(x){}next&&next()}
function hkCleanup(){HNT.on=0;HNT.step='';hkFocus(false);CK3.slow=0;ck3Tint(false);hkClearOrbs();for(const b of HNT.bolts)scene.remove(b.o);HNT.bolts=[];for(const f of HNT.fp)scene.remove(f.m);HNT.fp=[];hkPillarOff();
  for(const c of HNT.copies)scene.remove(c.g);HNT.copies=[];HNT.tw=null;HNT.pend=null;HNT.dash=null;try{x5Hint('')}catch(x){}if(HNT.ui){HNT.ui.h.classList.remove('on');HNT.ui.b.classList.remove('on');HNT.ui.m.style.display='none';HNT.ui.f.classList.remove('on')}}
{const _a=opnAbort;opnAbort=function(){if(HNT.on)hkCleanup();return _a.apply(this,arguments)}}

/* the roof lines are voiced too: warm them as the roof scene starts */
{const _r=opnRoof;opnRoof=function(){hkPre();return _r.apply(this,arguments)}}
/* no objective tracker over the hunt pill during the opening */
{const _o=objTick;objTick=function(dt){const el=$('objTrack');if(OPN.on||OPN.chase){if(el&&el.style.display!=='none')el.style.display='none';return}if(el&&el.style.display==='none')el.style.display='';return _o.apply(this,arguments)}}
