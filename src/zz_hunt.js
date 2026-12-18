/* ================= CHAPTER I: HAKUKO, A RUNNING FIGHT =================
   A real boss fight with the game's own spells, in three rounds, entirely inside the playable map (south quay, the river,
   north quay; the world ends at x -212). You never catch her: she breaks away each round and escapes at the end.
     A  THE QUAY     she fights you on the south quay. A fox-fire veil eats most of your damage: hit her right after an attack,
                     or dodge at the last instant (F) for WITCH TIME (the world slows, her veil drops, your spells hit harder).
     B  THE CHASE    at two thirds she bolts over the river on fox-fire. Teleport across (F at the light) or take the bridge.
                     On the north quay she always runs a little faster than you, drops fox-fire mines, turns to throw.
                     Hit her as she runs; ice slows her. Get too close and she leaps away.
     C  THE MIRROR   cornered at the west end she splits in three. Witch time shows the real one (the copies fade).
                     Hitting a copy pops it and its fire comes back at you.
     END             her mask cracks (slow motion), she talks, leaps for the rooftops and vanishes. The monsters come. Chapter I.
   Her fire never takes you below 20% health: no hard fail in the first chapter. */

/* ---------- global slow motion for the big beats (the frame clock itself; also used by other chapters) ---------- */
const CK3={slow:0,slowK:1};
{const _fr=frame;frame=function(now){if(CK3.slow>0){const real=Math.min(.05,(now-last)/1000);CK3.slow-=real;last=now-(now-last)*CK3.slowK}return _fr.call(this,now)}}
function ck3Tint(on){let t=$('ck3Tint');if(!t){t=document.createElement('div');t.id='ck3Tint';t.style.cssText='position:fixed;inset:0;z-index:4;pointer-events:none;opacity:0;transition:opacity .35s;background:radial-gradient(ellipse at 50% 50%,rgba(200,226,255,.05) 30%,rgba(20,30,70,.42) 100%)';document.body.appendChild(t)}t.style.opacity=on?'1':'0'}
function ck3Streak(){}
function hkSlowMo(dur,k){CK3.slow=Math.max(CK3.slow,dur);CK3.slowK=k;ck3Tint(true);HNT.tint=1;try{sx('hkslow',.7)}catch(x){}}

/* ---------- the lines (voiced: Hakuko = Izumi, Maëlle = Blondie Intense) ---------- */
const HKL={hk_r1:'Haha! Look at you. The granddaughter of that pitiful old woman. My master fed on her light until there was nothing left.',hk_r2:'Enjoy your little illusion prison, witch. Nobody ever leaves it.',
  hk_3:'Ow! ...Lucky shot.',hk_4:"Well? I'm right here.",hk_5:'Water stops little witches. Not foxes.',hk_6:'Walking? How charming.',hk_7:'Run, run! The whole city is my playground tonight.',hk_9:"Let's see you dance.",hk_10:'You little...!',
  hk_11:'Which one of us is real, witch? Choose carefully.',hk_12:'Wrong one!',hk_13:"Clever girl. But clever isn't enough.",hk_14:'Enough games. Show me what that old woman left you.',
  hk_15:'Still standing? Stubborn. Just like her.',hk_16:"Persistent, aren't you? Just like her. She fought too, at the end. It did not help.",hk_17:'You want answers? Survive the night first. My master sends his regards.',hk_lg:'Hahaha!',
  hk_e1:"My mask...! You'll pay for that, witch. But not tonight.",
  hm_r1:'Hey! You, in the mask! Who are you? What do you know about the clocks?',hm_r2:'Your master...? The Crown? Wait! Tell me what happened to her!',hm_1:'Did you really think a river would stop me?',
  hm_2:'Missed me.',hm_3:'Which one... Focus. Find the real one.',hm_4:"She left me her light. And I'm not letting it go out.",hm_5:'Not yet... not like this.'};
for(const k in HKL)VO_MAP[HKL[k]]=k;
const HK_SX=['hkbells','hkfire','hkfly','hkburst','hksplit','hkpop','hkmask','hkhop','hktp','hkslow','hkfast','hkfocus','hkcrack','hkveil'];
for(const n of HK_SX)SX.sets[n]=1;
function hkSay(k,prio){const who=k.startsWith('hm')||k.startsWith('op_m')?'@':'Hakuko';const t=HKL[k]||(typeof XLO!=='undefined'&&XLO[k]);if(t)try{epSay(who,t,prio?1:0)}catch(x){}}
function hkTxt(k){return HKL[k]||(typeof XLO!=='undefined'&&XLO[k])||''}
function hkPre(){try{for(const k in HKL)voLoad(k);for(const k of['op_m5','op_m8','op_h6','op_h7','op_h8'])voLoad(k)}catch(x){}try{for(const n of HK_SX)clipLoad(sxKey(n,0))}catch(x){}try{for(const c in BK.kitsune)for(const it of BK.kitsune[c])voLoad(it[0])}catch(x){}}
function hkSx(n,v,o){try{sx(n,v,null,o)}catch(x){}}

/* ---------- the map: open quays only (checked against world bounds and colliders) ---------- */
const HKP={start:[-70,-24],perch:[-92,-9.35],steps:[[-94,-3.5],[-96,2.5],[-98,8]],land:[-98,14],tpFrom:[-92,-11.6],tpTo:[-94,13.2],
  run:[[-84,21],[-60,25],[-36,22],[-40,31],[-70,32],[-100,27],[-128,24],[-156,23],[-182,21],[-198,17]],cC:[-170,23]};
const HKB={A:{x0:-200,x1:-26,z0:-34,z1:-13},C:{x0:-204,x1:-134,z0:12.5,z1:34}};
const HNT={on:0,ph:'',t:0,K:null,e:null,hop:null,path:null,orbs:[],mines:[],copies:[],said:{},ui:null};
function hkTop(x,z){let y=groundAt(x,z);for(const b of boxes)if(x>b.x0&&x<b.x1&&z>b.z0&&z<b.z1&&b.h<y+2.5)y=Math.max(y,b.h);return y}
function hkV(p,y){return V3(p[0],y==null?hkTop(p[0],p[1]):y,p[1])}
function hkFree(x,z){for(const b of boxes)if(x>b.x0-1&&x<b.x1+1&&z>b.z0-1&&z<b.z1+1&&b.h>groundAt(x,z)+.4)return false;try{for(const t of treeList)if(Math.hypot(t[0]-x,t[1]-z)<1.3*(t[2]||1))return false}catch(x){}return true}
function hkIn(B,x,z){return x>B.x0&&x<B.x1&&z>B.z0&&z<B.z1}
function hkRing(c,r0,r1,B){for(let i=0;i<16;i++){const a=rand(0,TAU),r=rand(r0,r1);const x=c.x+Math.sin(a)*r,z=c.z+Math.cos(a)*r;if(hkIn(B,x,z)&&hkFree(x,z))return hkV([x,z])}
  return hkV([clamp(c.x+rand(-6,6),B.x0+1,B.x1-1),clamp(c.z+rand(-5,5),B.z0+1,B.z1-1)])}
function hkD(g){const p=(g||HNT.K.g).position;return Math.hypot(P.pos.x-p.x,P.pos.z-p.z)}

/* ---------- HUD: objective pill, a marker over her head (edge arrow when off screen), notches on the boss bar ---------- */
function hkUI(){if(HNT.ui)return HNT.ui;const st=document.createElement('style');st.textContent=`
#hkHud{position:fixed;left:50%;top:calc(12px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:31;display:none;align-items:center;gap:12px;padding:7px 16px 7px 8px;border-radius:999px;background:rgba(14,8,18,.72);border:1px solid rgba(242,212,150,.32);box-shadow:0 8px 24px rgba(0,0,0,.4);font:600 13px/1 Outfit,system-ui,sans-serif;color:#fff3e4;pointer-events:none;white-space:nowrap}
#hkHud.on{display:flex;animation:hkIn .4s cubic-bezier(.2,.8,.2,1)}@keyframes hkIn{from{opacity:0;transform:translate(-50%,-10px)}}
#hkHud .mk{width:26px;height:26px;border-radius:50%;background:radial-gradient(circle at 50% 40%,#fff 0 30%,#f3ead8 31% 55%,#c23a2a 56% 63%,#2a0e10 64%);box-shadow:0 0 12px rgba(255,90,60,.4)}
#hkHud .ob b{color:#ffd98a;font-weight:700}#hkHud .d{color:rgba(255,243,228,.55);font-weight:500}
#hkMark{position:fixed;left:0;top:0;z-index:30;pointer-events:none;display:none;transform:translate(-50%,-100%)}
#hkMark.edge{transform:translate(-50%,-50%)}#hkMark.edge i{width:0;height:0;border:9px solid transparent;border-bottom:16px solid #ff8a5a;background:none;box-shadow:none;transform:rotate(var(--a));filter:drop-shadow(0 0 6px rgba(255,120,80,.9))}
#hkMark i{display:block;width:11px;height:11px;transform:rotate(45deg);background:#ff8a5a;box-shadow:0 0 10px rgba(255,120,80,.9);border:2px solid #fff}#hkMark.open i{background:#fff1c2;box-shadow:0 0 18px rgba(255,220,140,1)}
#hkTip{position:fixed;left:50%;top:calc(56px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:31;display:none;padding:5px 14px;border-radius:10px;background:rgba(14,8,18,.6);font:500 12.5px/1.35 Outfit,system-ui,sans-serif;color:rgba(255,243,228,.92);text-align:center;pointer-events:none;max-width:min(90vw,560px)}#hkTip.on{display:block;animation:hkIn .35s cubic-bezier(.2,.8,.2,1)}#hkTip b{color:#ffd98a}
#boss .bar{position:relative}#boss .hkN{position:absolute;top:-3px;bottom:-3px;width:2px;background:#fff3d8;box-shadow:0 0 6px rgba(255,230,180,.9);opacity:.85}`;document.head.appendChild(st);
  const h=document.createElement('div');h.id='hkHud';h.innerHTML='<span class="mk"></span><span class="ob"></span><span class="d"></span>';document.body.appendChild(h);
  const m=document.createElement('div');m.id='hkMark';m.innerHTML='<i></i>';document.body.appendChild(m);const t=document.createElement('div');t.id='hkTip';document.body.appendChild(t);HNT.ui={h,m,t};return HNT.ui}
/* a short tip under the pill: '|' splits it into two lines */
function hkTip(text){const t=hkUI().t;if(!text){t.classList.remove('on');return}t.innerHTML=text.split('|').map((l,i)=>i?l:'<b>'+l+'</b>').join('<br>');t.classList.remove('on');void t.offsetWidth;t.classList.add('on')}
function hkObj(t){const o=hkUI().h.querySelector('.ob');if(o._t!==t){o._t=t;o.innerHTML=t}}
function hkNotches(on){const bar=document.querySelector('#boss .bar');if(!bar)return;bar.querySelectorAll('.hkN').forEach(n=>n.remove());if(on)for(const f of[.66]){const n=document.createElement('span');n.className='hkN';n.style.left=(f*100)+'%';bar.appendChild(n)}}
function hkHudTick(){const u=hkUI(),K=HNT.K;if(!K)return;u.h.querySelector('.d').textContent=HNT.ph==='B'||HNT.ph==='Bw'?Math.round(hkD())+' m':'';
  if(HNT.ph==='C'||HNT.ph==='END'||!K.g.visible){u.m.style.display='none';return}/* no marker in the mirror round: it would give her away */
  const p=headOf(K.g.position,2.6).project(camera);let x=p.x,y=p.y;const behind=p.z>1;if(behind){x=-x;y=-y}
  const on=!behind&&Math.abs(x)<.92&&y<.82&&y>-.9;if(!on){const m=Math.max(Math.abs(x)/.92,Math.abs(y)/.82,1e-3);x/=m;y/=m;if(behind&&Math.abs(y)<.5)y=-.5}
  u.m.style.display='block';u.m.style.left=((x+1)/2*innerWidth)+'px';u.m.style.top=((1-y)/2*innerHeight)+'px';u.m.classList.toggle('open',hkOpen());u.m.classList.toggle('edge',!on);u.m.style.setProperty('--a',(Math.atan2(-y,x)*180/Math.PI+90)+'deg')}

/* ---------- moves: hop on an arc, run a path, a straight dash ---------- */
function hkHop(st,g,to,dur,h,done){st.hop={g,a:g.position.clone(),b:to.clone(),t:0,d:dur,h,done};if(st===HNT)HNT.path=null;hkSx('hkhop',.5,{rate:rand(.95,1.1)})}
function hkHopTick(st,dt){const H=st.hop;if(!H)return false;H.t+=dt;const k=Math.min(1,H.t/H.d);H.g.position.lerpVectors(H.a,H.b,k);H.g.position.y+=Math.sin(k*Math.PI)*H.h;
  H.g.rotation.y=lerpAngle(H.g.rotation.y,Math.atan2(H.b.x-H.a.x,H.b.z-H.a.z),Math.min(1,dt*10));if(Math.random()<.5)FL.emit(headOf(H.g.position,.9),{n:1,c0:0xffe0a0,c1:0xff5020,s0:.6,s1:.05,life:.35,speed:.4});
  if(k>=1){st.hop=null;SP.emit(headOf(H.g.position,.2),{n:12,c0:0xffe0a0,c1:0xff6040,speed:2.4,life:.4,s0:.25,s1:.02,flat:true});H.done&&H.done()}return true}
function hkHopLen(a,b,base){return base+Math.hypot(b.x-a.x,b.z-a.z)/26}
function hkRun(pts,done){HNT.path=pts.map(p=>hkV(p));HNT.pi=0;HNT.done=done;HNT.hop=null}
function hkRunTick(dt,v){const g=HNT.K.g;const tgt=HNT.path[HNT.pi];if(!tgt){const f=HNT.done;HNT.path=null;HNT.done=null;f&&f();return 0}
  const dx=tgt.x-g.position.x,dz=tgt.z-g.position.z,L=Math.hypot(dx,dz);if(L<.3){HNT.pi++;return v/9}const s=Math.min(L,v*dt);g.position.x+=dx/L*s;g.position.z+=dz/L*s;g.position.y=hkTop(g.position.x,g.position.z);
  if(v>.5)g.rotation.y=lerpAngle(g.rotation.y,Math.atan2(dx,dz),Math.min(1,dt*10));else hkFace(g,dt);return Math.min(1.4,v/9)}
function hkFace(g,dt){g.rotation.y=lerpAngle(g.rotation.y,Math.atan2(P.pos.x-g.position.x,P.pos.z-g.position.z),Math.min(1,dt*7))}
function hkGlow(K){if(!K.vg){K.vg=glowSprite(0xfff0c8,1.7,0);K.vg.position.y=2.05;K.g.add(K.vg);K.vl=glowSprite(0xff7a30,3.6,0);K.vl.position.y=1.3;K.g.add(K.vl)}return K}
function hkOpen(){return HNT.rec>0||SLW.t>0||HNT.stag>0}

/* ---------- her fire: orbs (slowed by witch time), mines, the dash strike ---------- */
function hkOrb(from,dir,sp,o){o=o||{};const g=new THREE.Group();g.add(glowSprite(0xffd080,.6,1));g.add(glowSprite(0xff6a20,1.5,.7));g.position.copy(from);scene.add(g);
  const b={g,v:dir.clone().normalize().multiplyScalar(sp),t:0,life:o.life||3.4,home:o.home||0,dmg:o.dmg||.08,near:99};HNT.orbs.push(b);return b}
function hkHand(g){return headOf(g.position,1.35).add(V3(Math.sin(g.rotation.y)*.6,0,Math.cos(g.rotation.y)*.6))}
function hkVolley(g,n,spread,sp,o){const from=hkHand(g);const at=headOf(P.pos,1.1);const base=at.clone().sub(from);const yaw0=Math.atan2(base.x,base.z),L=Math.hypot(base.x,base.z);
  hkSx('hkfire',.75);for(let i=0;i<n;i++){const a=yaw0+(n>1?(i/(n-1)-.5)*spread:0);const d=V3(Math.sin(a),base.y/Math.max(1,L),Math.cos(a));hkOrb(from.clone().addScaledVector(d,i*.05),d,sp,o)}after(.1,()=>hkSx('hkfly',.45,{rate:rand(.9,1.1)}))}
function hkOrbsTick(dt){const ph=headOf(P.pos,1.1);for(let i=HNT.orbs.length-1;i>=0;i--){const b=HNT.orbs[i];b.t+=dt;if(b.home&&b.t>.3){const to=ph.clone().sub(b.g.position).normalize().multiplyScalar(b.v.length());b.v.lerp(to,Math.min(1,dt*b.home))}
  b.g.position.addScaledVector(b.v,dt);if(Math.random()<.8)FL.emit(b.g.position.clone(),{n:1,c0:0xffe8b0,c1:0xff3a10,s0:.7,s1:.08,life:.35,speed:.4,up:.6});
  const d=b.g.position.distanceTo(ph);b.near=d;let end=b.t>b.life||b.g.position.y<groundAt(b.g.position.x,b.g.position.z)-.2;
  if(d<1.05&&!(P.invuln>0)){end=true;try{damagePlayer(Math.round(maxHP()*b.dmg))}catch(x){}}
  if(end){scene.remove(b.g);HNT.orbs.splice(i,1);hkSx('hkburst',.45,{rate:rand(.9,1.15)});FL.emit(b.g.position.clone(),{n:14,c0:0xfff0b0,c1:0xff3010,s0:1,s1:.1,life:.45,speed:3,up:1.5})}}}
function hkMine(at){const p=at.clone();p.y=groundAt(p.x,p.z);const g=new THREE.Group();g.position.copy(p);const ring=new THREE.Mesh(new THREE.RingGeometry(.92,1,48),new THREE.MeshBasicMaterial({color:0xff7a30,transparent:true,opacity:.8,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=.08;g.add(ring);
  const core=glowSprite(0xffa040,1.4,.9);core.position.y=.35;g.add(core);scene.add(g);HNT.mines.push({g,ring,core,p,t:0,dur:1.7,r:2.6})}
function hkMinesTick(dt){for(let i=HNT.mines.length-1;i>=0;i--){const m=HNT.mines[i];m.t+=dt;const k=Math.min(1,m.t/m.dur);m.ring.scale.setScalar(m.r*(.3+.7*k));m.ring.material.opacity=.4+.6*k;m.core.material.opacity=.6+.4*Math.sin(m.t*(8+k*20));
  if(m.t>=m.dur){scene.remove(m.g);HNT.mines.splice(i,1);FL.emit(headOf(m.p,.4),{n:40,c0:0xfff0b0,c1:0xff3010,s0:1.4,s1:.1,life:.55,speed:6,up:3});hkSx('hkburst',.7,{rate:.85});
    if(Math.hypot(P.pos.x-m.p.x,P.pos.z-m.p.z)<m.r&&P.pos.y-m.p.y<2.2&&!(P.invuln>0))try{damagePlayer(Math.round(maxHP()*.1))}catch(x){}}}}
function hkClearFire(){for(const b of HNT.orbs)scene.remove(b.g);HNT.orbs=[];for(const m of HNT.mines)scene.remove(m.g);HNT.mines=[];HNT.strike=null;HNT.dashM=null;HNT.wind=null}
/* the strike: a line on the ground, then she dashes through it */
function hkStrike(from,to,dur){HNT.strike={a:from.clone(),b:to.clone(),t:0,dur};try{lineTelegraph(from,to,2.4,dur,0xff7040,null)}catch(x){}hkSx('hkbells',.55)}
function hkStrikeTick(dt){const S=HNT.strike;if(S){S.t+=dt;if(S.t>=S.dur){HNT.strike=null;HNT.dashM={a:S.a,b:S.b,t:0,d:.24,hit:0};hkSx('hkfire',.8,{rate:1.15})}}
  const D=HNT.dashM;if(!D)return false;const g=HNT.K.g;D.t+=dt;const k=Math.min(1,D.t/D.d);g.position.lerpVectors(D.a,D.b,k);g.position.y=hkTop(g.position.x,g.position.z);g.rotation.y=Math.atan2(D.b.x-D.a.x,D.b.z-D.a.z);
  SP.emit(headOf(g.position,1.1),{n:6,c0:0xffffff,c1:0xff7040,speed:2,life:.4,s0:.8,s1:.1});FL.emit(headOf(g.position,.9),{n:3,c0:0xfff0b0,c1:0xff3010,s0:1,s1:.1,life:.3,speed:1});
  if(!D.hit&&k>.4&&distToSeg(P.pos,D.a,D.b)<2&&Math.abs(P.pos.y-D.a.y)<3&&!(P.invuln>0)){D.hit=1;try{damagePlayer(Math.round(maxHP()*.14))}catch(x){}}
  if(k>=1){HNT.dashM=null;HNT.rec=1.7;HNT.e&&(HNT.e.atk=.3)}return true}
/* witch time also answers her fire: an orb on you, a mine about to blow under you, the dash coming through you */
function hkDanger(){if(!HNT.on)return false;if(HNT.orbs.some(b=>b.near<3.6))return true;
  for(const m of HNT.mines)if(m.t>m.dur-.5&&Math.hypot(P.pos.x-m.p.x,P.pos.z-m.p.z)<m.r+.6)return true;
  const S=HNT.strike;if(S&&S.t>S.dur-.5&&distToSeg(P.pos,S.a,S.b)<2.8)return true;const D=HNT.dashM;if(D&&distToSeg(P.pos,D.a,D.b)<2.8)return true;return false}
{const _sp=sloPerfect;sloPerfect=function(){if(HNT.on&&hkDanger())return true;return _sp.apply(this,arguments)}}

/* ---------- the boss entity: her model, the game's spells hit it; she never dies ---------- */
ETYPES.hkfox={name:'Hakuko, the Masked Fox',boss:true,hp:1000,speed:0,dmg:20,range:0,cd:999,xp:0,r:.9,h:2.6,fly:1,ghost:true,noCalm:true,build:()=>ETYPES.hkfox._m};
ETYPES.hkcopy=Object.assign({},ETYPES.hkfox,{build:()=>ETYPES.hkcopy._m});
BOSSAI.hkfox=(e,dt,d)=>hkAI(e,dt,d);BOSSAI.hkcopy=(e,dt,d)=>hkCopyAI(e,dt,d);
function hkSpawnEnt(type,m,at){const before=new Set(m.g.children),sc=m.g.scale.clone();ETYPES[type]._m=m;const keep=bossRef;const e=spawnEnemy(type,at.clone());
  for(const c of[...m.g.children])if(!before.has(c))m.g.remove(c);m.g.scale.copy(sc);m.g.position.copy(at);e.dash={};e.cd=1e9;e.quest=1;if(type==='hkcopy'){e.hkCopy=1;bossRef=keep}return e}
/* she is never teleported to you by the generic boss leash */
{const _tn=teleportNear;teleportNear=function(e){if(HNT.on&&e&&(e===HNT.e||e.hkCopy))return;return _tn.apply(this,arguments)}}
/* damage: the veil (guarded) eats most of it; witch time hits harder; copies pop */
{const _de=damageEnemy;damageEnemy=function(e,amt,color,dot){if(HNT.on&&e&&e.hkCopy){if(!dot&&!e.dead)hkCopyHit(e);return}
  if(HNT.on&&e&&e===HNT.e&&!e.invuln){const h0=e.hp,open=!e.guarded;if(SLW.t>0&&!dot){amt*=1.6;color='#ffe08a'}if(!open&&!dot)hkDeflect();
    const r=_de.call(this,e,amt,color,dot);const lost=h0-e.hp;if(lost>0){HNT.lost=(HNT.lost||0)+lost;if(open&&!dot)hkHurt(e)}return r}
  return _de.apply(this,arguments)}}
function hkDeflect(){const K=HNT.K;if(performance.now()-(HNT.defT||0)>120){HNT.defT=performance.now();hkSx('hkveil',.5,{rate:rand(.9,1.15)})}SP.emit(headOf(K.g.position,1.3),{n:14,c0:0xffe0a0,c1:0xff7a30,speed:4,life:.35,s0:.4,s1:.05});
  HNT.defN=(HNT.defN||0)+1;if(HNT.defN===3&&!HNT.said.veil){HNT.said.veil=1;try{hkTip(isTouch?'Her veil eats your spells|hit her right after she attacks · or dash at the last instant':'Her veil eats your spells|hit her right after she attacks · or F at the last instant')}catch(x){}after(6,()=>{try{hkTip('')}catch(x){}})}}
function hkHurt(e){e.flash=.15;if(!HNT.said.h1){HNT.said.h1=1;hkSay('hk_3',1)}else try{bark('kitsune','hurt',1,7,.35)}catch(x){}SP.emit(headOf(HNT.K.g.position,1.5),{n:24,c0:0xffffff,c1:0xffa040,speed:6,life:.5,s0:.35,s1:.03})}
/* no hard fail: her fire never takes you below 20% */
{const _dp=damagePlayer;damagePlayer=function(a){const r=_dp.apply(this,arguments);try{if(HNT.on){const fl=maxHP()*.2;if(P.hp<fl){P.hp=fl;if(!HNT.said.m5){HNT.said.m5=1;hkSay('hm_5',1)}}else if(P.hp<maxHP()*.45&&!HNT.said.k15){HNT.said.k15=1;after(.8,()=>hkSay('hk_15'))}}}catch(x){}return r}}

/* ---------- her mind ---------- */
function hkAI(e,dt,d){if(!HNT.on||HNT.e!==e)return;const K=HNT.K,g=K.g;e.rooted=0;e.frozen=Math.min(e.frozen,.5);e.stun=Math.min(e.stun,.3);e.dash=e.dash||{};
  HNT.rec=Math.max(0,HNT.rec-dt);HNT.stag=Math.max(0,(HNT.stag||0)-dt);let mv=0;
  if(HNT.vanish>0){HNT.vanish-=dt;if(HNT.vanish<=0)hkReappear()}
  else if(hkStrikeTick(dt))mv=.4;else if(hkHopTick(HNT,dt))mv=.3;
  else if(HNT.wind){const W=HNT.wind;W.t+=dt;hkFace(g,dt);e.atk=Math.max(e.atk,.2);if(Math.random()<.7)FL.emit(hkHand(g),{n:2,c0:0xfff0c0,c1:0xff5020,s0:.7,s1:.05,life:.3,speed:.6,up:.5});if(W.t>=W.d){HNT.wind=null;W.fn()}}
  const ph=HNT.ph;if(ph==='A')hkPhaseA(e,dt,d);else if(ph==='Bw')hkPhaseBw(e,dt,d);else if(ph==='B')mv=Math.max(mv,hkPhaseB(e,dt,d));else if(ph==='C')hkPhaseC(e,dt,d);
  if(!HNT.hop&&!HNT.path&&!HNT.dashM&&!HNT.strike)hkFace(g,dt);
  e.moveK=lerp(e.moveK||0,mv,Math.min(1,dt*8));
  const open=hkOpen();e.guarded=!open;hkGlow(K);K.vg.material.opacity=lerp(K.vg.material.opacity,open?.95:0,Math.min(1,dt*10));K.vl.material.opacity=open?lerp(K.vl.material.opacity,0,Math.min(1,dt*8)):.16+.07*Math.sin(HNT.t*7)}
/* round A: a duel on the south quay */
function hkAttack(kind){const g=HNT.K.g;HNT.last=kind;
  if(kind==='fan')HNT.wind={t:0,d:.6,fn:()=>{hkVolley(g,5,.85,13.5);HNT.rec=1.5}};
  else if(kind==='wisps')HNT.wind={t:0,d:.5,fn:()=>{hkSx('hkfire',.7);for(let i=0;i<3;i++)after(i*.3,()=>{if(HNT.on)hkOrb(hkHand(g),V3(rand(-1,1),.7,rand(-1,1)),8,{home:1.7,life:4.4,dmg:.06})});HNT.rec=1.6}};
  else if(kind==='strike'){const a=g.position.clone(),dir=V3(P.pos.x-a.x,0,P.pos.z-a.z);const L=dir.length()||1;dir.divideScalar(L);const B=HNT.ph==='C'?HKB.C:HKB.A;let b=a.clone().addScaledVector(dir,Math.min(26,L+5));b.x=clamp(b.x,B.x0+1,B.x1-1);b.z=clamp(b.z,B.z0+1,B.z1-1);b.y=hkTop(b.x,b.z);hkStrike(a,b,.85)}
  else if(kind==='behind'){HNT.vanish=.5;g.visible=false;SM.emit(headOf(g.position,1),{n:16,c0:0x5a2a2a,c1:0x0a0406,s0:.8,s1:2.6,life:.7,a:.5,speed:2});hkSx('hkbells',.7)}}
function hkReappear(){const g=HNT.K.g;const f=V3(Math.sin(P.face),0,Math.cos(P.face));const B=HKB.C;let a=P.pos.clone().addScaledVector(f,-7);a.x=clamp(a.x,B.x0+1,B.x1-1);a.z=clamp(a.z,B.z0+1,B.z1-1);a.y=hkTop(a.x,a.z);g.position.copy(a);g.visible=true;
  FL.emit(headOf(a,1.2),{n:24,c0:0xfff0b0,c1:0xff3010,s0:1,s1:.1,life:.4,speed:3,up:1});const dir=V3(P.pos.x-a.x,0,P.pos.z-a.z).normalize();let b=a.clone().addScaledVector(dir,12);b.x=clamp(b.x,B.x0+1,B.x1-1);b.z=clamp(b.z,B.z0+1,B.z1-1);b.y=hkTop(b.x,b.z);hkStrike(a,b,.7)}
function hkPick(list){const c=list.filter(k=>k!==HNT.last);return c[(Math.random()*c.length)|0]}
function hkPhaseA(e,dt,d){if(HNT.wind||HNT.hop||HNT.strike||HNT.dashM)return;
  if(e.hp<=Math.ceil(e.maxhp*.66)+1){hkBreakA();return}
  HNT.atkT-=dt;if(HNT.atkT>0||HNT.rec>0)return;
  if(!HNT.repo&&(d<7||d>17||Math.random()<.5)){HNT.repo=1;const to=hkRing(P.pos,9.5,13,HKB.A);hkHop(HNT,HNT.K.g,to,hkHopLen(HNT.K.g.position,to,.4),1.3,null);return}
  HNT.repo=0;hkAttack(hkPick(['fan','wisps','strike']));HNT.atkT=rand(2.6,3.4);try{bark('kitsune','taunt',0,9,.3)}catch(x){}
  if(!HNT.said.k4&&HNT.t>14&&(HNT.lost||0)<1){HNT.said.k4=1;hkSay('hk_4')}}
function hkBreakA(){const e=HNT.e,K=HNT.K;HNT.ph='X';e.invuln=true;hkClearFire();hkSlowMo(1.1,.22);try{x5Punch(12,.45)}catch(x){}hkSx('hkmask',.85);flash(headOf(K.g.position,1.4),0xffc080,10);
  SP.emit(headOf(K.g.position,1.5),{n:80,c0:0xffffff,c1:0xffa040,speed:9,life:.8,s0:.4,s1:.03});hkSay('hk_10',1);try{hkTip('')}catch(x){}
  const per=hkV(HKP.perch,.62);after(.5,()=>{if(!HNT.on)return;hkHop(HNT,K.g,per,hkHopLen(K.g.position,per,.6),2.4,()=>{hkSay('hk_5',1);after(1.1,()=>{if(HNT.on)hkRiverHops()})})})}
/* over the river on fox-fire stepping stones; you teleport across at the light, or take the bridge */
function hkRiverHops(){const S=HKP.steps.map(p=>V3(p[0],-.25,p[1]));HNT.steps3=S.map(p=>{const g=glowSprite(0xff8a3a,1.2,.9);g.position.copy(p).add(V3(0,.3,0));scene.add(g);return g});
  let i=0;const nx=()=>{if(!HNT.on)return;if(i<S.length){const p=S[i++];FL.emit(p.clone().add(V3(0,.2,0)),{n:16,c0:0xfff0b0,c1:0xff4010,s0:1,s1:.1,life:.5,speed:2,up:2});hkHop(HNT,HNT.K.g,p,.42,1.4,nx)}
    else hkHop(HNT,HNT.K.g,hkV(HKP.land),.5,1.6,()=>{HNT.ph='Bw';HNT.atkT=2.5;const e=HNT.e;e.invuln=false;e.hpFloor=.34;hkObj(`Cross the river · <b>${isTouch?'dash':'F'}</b> at the light`)})};nx()}
function hkPhaseBw(e,dt,d){hkPillar(dt);if(P.pos.z>9.5){hkGoB(false);return}
  if(!HNT.said.rt&&Math.hypot(P.pos.x-HKP.tpFrom[0],P.pos.z-HKP.tpFrom[1])<10){HNT.said.rt=1;try{x5Banner('NEW · TELEPORT',isTouch?'DASH AT THE LIGHT':'PRESS F AT THE LIGHT','#bfe8ff',1.6)}catch(x){}try{hkTip(isTouch?'Dash at the light: teleport across|or walk round by the bridge':'F at the light: teleport across|or walk round by the bridge')}catch(x){}}
  if(HNT.wind||HNT.hop)return;HNT.atkT-=dt;if(HNT.atkT<=0&&d<45){HNT.atkT=3.4;HNT.wind={t:0,d:.5,fn:()=>{hkVolley(HNT.K.g,1,0,12);HNT.rec=.9}}}}
function hkPillar(dt){if(!HNT.pil){const g=new THREE.Group();const c=new THREE.Mesh(new THREE.CylinderGeometry(.5,.7,3.2,16,1,true),new THREE.MeshBasicMaterial({color:0x9ad8ff,transparent:true,opacity:.22,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));c.position.y=1.6;g.add(c);g.add(glowSprite(0xbfe8ff,2.4,.6));
    g.position.copy(hkV(HKP.tpFrom));scene.add(g);HNT.pil=g}HNT.pil.children[0].material.opacity=.16+.1*Math.sin(HNT.t*4);if(Math.random()<.5)SP.emit(HNT.pil.position.clone().add(V3(rand(-.5,.5),rand(.2,3),rand(-.5,.5))),{n:1,c0:0xffffff,c1:0x7ac8ff,speed:.5,up:1.5,life:.7,s0:.2,s1:.02})}
function hkPillarOff(){if(HNT.pil){scene.remove(HNT.pil);HNT.pil=null}if(HNT.steps3){for(const g of HNT.steps3)scene.remove(g);HNT.steps3=null}}
function hkCross(){const a=P.pos.clone();hkSx('hktp',.85);SP.emit(headOf(a,1),{n:60,c0:0xffffff,c1:0x7a40ff,speed:6,life:.6});SM.emit(headOf(a,.8),{n:10,c0:0x3a3060,c1:0x0c0a14,s0:.8,s1:2.4,life:.8,a:.5,speed:2});
  const to=hkV(HKP.tpTo);P.pos.copy(to);P.vy=0;P.onGround=true;P.blinkCd=.9;P.invuln=Math.max(P.invuln,.4);P.face=-Math.PI/2;yaw=P.face+Math.PI;try{opnFlash(260,'#e8f0ff')}catch(x){}SP.emit(headOf(to,1),{n:60,c0:0xffffff,c1:0x7a40ff,speed:6,life:.6});hkGoB(true)}
function hkGoB(tp){if(HNT.ph!=='Bw')return;hkPillarOff();HNT.ph='B';HNT.atkT=3;HNT.bk=0;try{hkTip('')}catch(x){}hkSay(tp?'hm_1':'hk_6',1);hkObj('Chase her · <b>hit her</b> as she runs');
  after(tp?1.7:1.3,()=>{if(!HNT.on)return;hkSay('hk_7');hkRun(HKP.run,()=>{HNT.runDone=1})});after(.3,()=>{try{x5Banner('THE CHASE','SHE IS FASTER THAN YOU · HIT HER AS SHE RUNS','#ffd0a0',1.6)}catch(x){}})}
/* round B: she always runs a little faster than you, and leaps away if you get close */
function hkPhaseB(e,dt,d){const g=HNT.K.g;let mv=0;
  if(HNT.path&&!HNT.hop&&!HNT.strike&&!HNT.dashM){let v;if(HNT.wind||HNT.hold>0)v=0;else v=d>38?0:clamp(13.8+(15-d)*.9,7,20);if(e.slow>0)v*=.55;HNT.hold=Math.max(0,(HNT.hold||0)-dt);
    if(d<6.5&&!HNT.wind&&(HNT.evT=(HNT.evT||0)-dt)<=0){HNT.evT=1.6;const tgt=HNT.path[HNT.pi]||HNT.path[HNT.path.length-1];const dir=V3(tgt.x-g.position.x,0,tgt.z-g.position.z);const L=dir.length();
      if(L>2){dir.divideScalar(L);const to=g.position.clone().addScaledVector(dir,Math.min(9,L));to.y=hkTop(to.x,to.z);const keep=HNT.path,pi=HNT.pi,dn=HNT.done;hkHop(HNT,g,to,.45,1.6,()=>{HNT.path=keep;HNT.pi=pi;HNT.done=dn});
        hkSx('hkfly',.6);try{bark('kitsune','taunt',1,5,.7)}catch(x){};return .3}}
    mv=hkRunTick(dt,v)}
  if(HNT.runDone&&!HNT.path&&!HNT.hop){if(d<28){hkStartC();return 0}}
  if(HNT.wind||HNT.hop||HNT.dashM)return mv;HNT.atkT-=dt;if(HNT.atkT>0||d>32)return mv;
  HNT.bk++;if(HNT.bk%2){hkMine(g.position);hkSx('hkfire',.55,{rate:.8});HNT.atkT=2.4}else{HNT.wind={t:0,d:.55,fn:()=>{hkVolley(g,3,.42,14);HNT.rec=1.1;HNT.hold=1.1}};HNT.atkT=3.6}
  if(HNT.bk===2&&!HNT.said.k7b){HNT.said.k7b=1;after(1.5,()=>hkSay(['op_h6','op_h7'][(Math.random()*2)|0]))}return mv}
/* round C: three of her at the end of the quay; witch time shows the real one */
function hkStartC(){const e=HNT.e,K=HNT.K;HNT.ph='C0';e.invuln=true;e.hpFloor=.08;hkClearFire();hkSay('hk_14',1);hkObj('Find the real one · <b>witch time</b> reveals her');
  after(3.2,()=>{if(!HNT.on)return;HNT.ph='C';e.invuln=false;HNT.atkT=2.6;HNT.lost=0;hkSx('hksplit',.9);hkSlowMo(.7,.3);FL.emit(headOf(K.g.position,1.2),{n:50,c0:0xfff0b0,c1:0xff3010,s0:1.4,s1:.1,life:.6,speed:6,up:1});
    for(const c of HNT.copies)c.e=null;hkShuffle(true);hkSay('hk_11',1);after(3.4,()=>hkSay('hm_3',1));
    after(1.2,()=>{try{x5Banner('NEW · FOCUS','IN WITCH TIME THE COPIES FADE','#fff1c2',2.2)}catch(x){}try{hkTip(isTouch?'Dash at the last instant: witch time|the copies fade, the real one glows':'F at the last instant: witch time|the copies fade, the real one glows')}catch(x){}});after(9,()=>{try{hkTip('')}catch(x){}})})}
function hkShuffle(first){const c0=hkV(HKP.cC);const pts=[];const base=rand(0,TAU);for(let i=0;i<3;i++){const a=base+i*TAU/3,r=rand(7,10);let x=clamp(c0.x+Math.sin(a)*r,HKB.C.x0+1,HKB.C.x1-1),z=clamp(c0.z+Math.cos(a)*r,HKB.C.z0+1,HKB.C.z1-1);pts.push(hkV([x,z]))}
  pts.sort(()=>Math.random()-.5);const K=HNT.K;HNT.wind=null;HNT.strike=null;hkHop(HNT,K.g,pts[0],.55,1.8,null);
  HNT.copies.forEach((c,i)=>{if(!c.e||c.e.dead){c.m.g.position.copy(K.g.position);c.e=hkSpawnEnt('hkcopy',c.m,K.g.position.clone());c.e.hkc=c;c.atkT=rand(2,4)}hkHop(c,c.m.g,pts[i+1],.55,1.8,null)});if(!first)hkSx('hksplit',.6)}
function hkCopyAI(e,dt,d){const c=e.hkc;if(!c||!HNT.on)return;e.dash=e.dash||{};e.rooted=0;const g=c.m.g;let mv=0;if(hkHopTick(c,dt))mv=.3;else hkFace(g,dt);e.moveK=mv;e.guarded=true;
  if(HNT.ph!=='C')return;c.atkT-=dt;if(c.atkT<=0&&!c.hop){c.atkT=rand(4,5.5);hkVolley(g,1,0,11,{dmg:.05})}}
function hkCopyHit(e){const c=e.hkc;const at=headOf(e.pos,1.2);removeEnemy(e);if(c){c.e=null;c.hop=null}hkSx('hkpop',.8);SM.emit(at,{n:20,c0:0x5a2a2a,c1:0x0a0406,s0:1,s1:3.2,life:1,a:.6,speed:2});FL.emit(at,{n:24,c0:0xfff0b0,c1:0xff3010,s0:1.2,s1:.1,life:.5,speed:4,up:2});
  if(!HNT.said.k12){HNT.said.k12=1;hkSay('hk_12',1)}else try{bark('kitsune','taunt',1,6,.5)}catch(x){}
  after(.3,()=>{if(HNT.on)hkOrb(at,headOf(P.pos,1.1).sub(at),12,{dmg:.06})});after(3.2,()=>{if(HNT.on&&HNT.ph==='C')hkShuffle(false)})}
function hkPhaseC(e,dt,d){if(e.hp<=Math.ceil(e.maxhp*.08)+1){hkFinale();return}
  if(HNT.lost>e.maxhp*.08&&!HNT.hop&&!HNT.strike&&!HNT.dashM&&!HNT.wind&&!(HNT.vanish>0)){HNT.lost=0;hkShuffle(false);if(!HNT.said.k13){HNT.said.k13=1;hkSay('hk_13',1)}return}
  if(HNT.wind||HNT.hop||HNT.strike||HNT.dashM||HNT.vanish>0)return;HNT.atkT-=dt;if(HNT.atkT>0||HNT.rec>0)return;hkAttack(hkPick(['fan','wisps','strike','behind']));HNT.atkT=rand(2.4,3.2)}
/* copies fade in witch time (alpha on their own cloned materials) */
function hkCopyAlpha(c,a){if(Math.abs((c.a==null?1:c.a)-a)<.01)return;c.a=a;c.m.g.traverse(o=>{if(o.isMesh&&o.material&&!Array.isArray(o.material)){o.material.transparent=a<.99;o.material.opacity=a;o.material.depthWrite=a>.99}})}

/* ---------- the end: the mask cracks, she talks, she leaps for the rooftops and is gone ---------- */
function hkFinale(){const e=HNT.e,K=HNT.K;HNT.ph='END';e.invuln=true;hkClearFire();for(const c of HNT.copies){if(c.e&&!c.e.dead){const at=headOf(c.e.pos,1.2);removeEnemy(c.e);SM.emit(at,{n:16,c0:0x5a2a2a,c1:0x0a0406,s0:1,s1:3,life:.9,a:.5,speed:2})}c.e=null}
  hkSlowMo(2.2,.12);try{x5Punch(18,.6)}catch(x){}hkSx('hkcrack',1);hkSx('hkmask',.7);flash(headOf(K.g.position,2),0xffffff,16);try{x5Banner('THE MASK CRACKS','','#fff1c2',1.6)}catch(x){}
  SP.emit(headOf(K.g.position,2.2),{n:120,c0:0xffffff,c1:0xd8e0ff,speed:9,life:1,s0:.3,s1:.03});hkUI().h.classList.remove('on');hkUI().m.style.display='none';
  after(.3,()=>{if(HNT.on)hkEscape()})}
function hkEscape(){const K=HNT.K,e=HNT.e;removeEnemy(e);HNT.e=null;scene.add(K.g);K.g.visible=true;$('boss').classList.add('hidden');hkNotches(false);bossRef=null;CK3.slow=0;ck3Tint(false);try{hkTip('')}catch(x){}try{for(const o of floats)o.el.remove();floats.length=0}catch(x){}
  const kp=()=>K.g.position,toP=()=>V3(P.pos.x-kp().x,0,P.pos.z-kp().z).normalize(),sd=()=>{const t=toP();return V3(t.z,0,-t.x)};
  const fe={m:K,t:0,dead:false,busy:0,atk:0,flash:0,def:ETYPES.kitsune,type:'kitsune',pos:K.g.position,moveK:0};const an=dt=>{fe.t+=dt;try{K.anim&&K.anim(fe,dt,0,0)}catch(x){}};
  const face=()=>{K.g.rotation.y=Math.atan2(P.pos.x-kp().x,P.pos.z-kp().z)};const sparks=()=>{if(Math.random()<.4)SP.emit(headOf(kp(),2.35),{n:1,c0:0xffffff,c1:0xd0d8ff,speed:.6,life:.5,s0:.15,s1:.02})};
  const close=s=>k=>({pos:headOf(kp(),2.45).addScaledVector(toP(),2.9).addScaledVector(sd(),s),look:headOf(kp(),2.3)});
  playCutscene([
    {who:'Hakuko',text:hkTxt('hk_e1'),cam:close(.7),onStart:()=>{face();K.g.rotation.x=-.18},update:dt=>{an(dt);sparks()}},
    {who:'Hakuko',text:hkTxt('hk_16'),cam:close(-.7),onStart:()=>{face();K.g.rotation.x=0},update:dt=>{an(dt);sparks()}},
    {who:'@',text:hkTxt('hm_4'),cam:witchShot(1,3.4,2),update:an},
    {who:'Hakuko',text:hkTxt('hk_17'),cam:close(.5),onStart:face,update:dt=>{an(dt);sparks()}},
    /* the leap: up and away towards the rooftops, gone in a burst of fox-fire at the top */
    {dur:2.3,fov:50,cut:true,cam:k=>({pos:headOf(P.pos,1.9).addScaledVector(toP(),2.5).addScaledVector(sd(),1.6),look:headOf(HNT.leap?HNT.leap.b:kp(),2).lerp(headOf(kp(),1.5),.6)}),
      onStart:()=>{const a=kp().clone(),away=toP().multiplyScalar(-1);const b=a.clone().addScaledVector(away,6);b.z=Math.max(b.z,a.z+10);b.y=a.y+13;HNT.leap={a,b,t:0};hkSx('hkfly',.9,{rate:.8});hkSay('hk_lg')},
      update:dt=>{const L=HNT.leap;if(!L)return;an(dt);L.t+=dt;const k=Math.min(1,L.t/1.3);K.g.position.lerpVectors(L.a,L.b,k);K.g.position.y=lerp(L.a.y,L.b.y,k)+Math.sin(k*Math.PI)*2;if(Math.random()<.9)FL.emit(headOf(K.g.position,1),{n:2,c0:0xfff0c0,c1:0xff4020,s0:.9,s1:.08,life:.5,up:1,speed:1});
        if(k>=.85&&!L.gone){L.gone=1;K.g.visible=false;flash(headOf(K.g.position,1),0xff6040,24);SP.emit(headOf(K.g.position,1),{n:140,c0:0xffffff,c1:0xff5020,speed:12,life:1.1,s0:.5,s1:.04});FL.emit(headOf(K.g.position,1),{n:60,c0:0xfff0b0,c1:0xff3010,s0:2,s1:.1,life:.8,speed:8});hkSx('hkpop',.9,{rate:.8})}}},
    {who:'@',text:hkTxt('op_m8'),cam:witchShot(1,3.6,2)}
  ],()=>{if(!HNT.on)return;try{opnFoxOff()}catch(x){}HNT.leap=null;
    const rf=runeFlash;runeFlash=()=>{};try{for(let i=0;i<5;i++){const s=findSpot(P.pos.x,P.pos.z,9,20);if(s){spawnEnemy(i%2?'spider':'pig',s);SM.emit(V3(s.x,(s.y||0)+.4,s.z),{n:18,c0:0x3a1a4a,c1:0x07040a,s0:1,s1:3.4,life:1.3,a:.7,speed:1.6,up:1.2})}}}finally{runeFlash=rf}
    after(1.2,()=>hkSay('op_m5',1));after(4.2,hkFinish)})}
function hkFinish(){if(!HNT.on)return;const next=HNT.next;hkCleanup();OPN.chase=null;OPN.on=0;OPN.freeze=0;bossTimer=90;peaceT=0;CK3.foEnd=performance.now();
  try{opnCardShow('Chapter I','<span style="font-size:.42em;letter-spacing:.26em">The Masked Fox</span>',"Hakuko knows what happened to Grandma",3.8)}catch(x){}next&&next()}

/* ---------- start (opnRoof hands over here once Maëlle has landed on the quay) and the per-frame tick ---------- */
function opnChase(next){if(OPN.ab)return;const K=opnFox();OPN.freeze=0;P.flying=false;P.glide=false;hkPre();
  Object.assign(HNT,{on:1,ph:'A',t:0,next,K,orbs:[],mines:[],said:{},hop:null,path:null,wind:null,strike:null,dashM:null,rec:0,stag:0,atkT:2.4,repo:0,lost:0,vanish:0,runDone:0,last:'',hold:0,evT:0,tint:0,wt:0,defN:0});
  OPN.chase={hunt:1};bossTimer=Math.max(bossTimer,9999);try{W.aura.visible=false;x9HeroRings(true)}catch(x){}
  /* the two copies are built now, hidden, so the split costs nothing later */
  if(!HNT.copies.length)for(let i=0;i<2;i++){try{const m=ETYPES.kitsune.build();m.g.traverse(o=>{if(o.isMesh&&o.material&&!Array.isArray(o.material))o.material=o.material.clone()});HNT.copies.push({m,e:null,hop:null,atkT:3})}catch(x){}}
  const at=hkV(HKP.start);K.g.visible=true;K.g.rotation.x=0;const e=hkSpawnEnt('hkfox',K,at);HNT.e=e;e.maxhp=e.hp=Math.round(22*power()*95*((DF()&&DF().boss)||1));e.hpFloor=.66;bossRef=e;
  $('boss').classList.remove('hidden');hkNotches(true);hkUI().h.classList.add('on');hkObj(`Break her guard · <b>${isTouch?'dash':'F'}</b> at the last instant`);
  hkSay('hk_9',1);after(.6,()=>{try{x5Banner('HAKUKO','THE MASKED FOX','#ffd0a0',1.8)}catch(x){}});after(2.2,()=>{try{hkTip(isTouch?'Tap a spell to cast at her|dash to dodge her fire':'1 or click: cast at her|F: dodge her fire')}catch(x){}});after(8,()=>{try{if(!HNT.said.veil)hkTip('')}catch(x){}})}
function opnChaseTick(dt){if(!HNT.on||CS.active||paused)return;HNT.t+=dt;if(P.flying){P.flying=false;P.glide=false}const sdt=dt*SLW.k;
  hkOrbsTick(sdt);hkMinesTick(sdt);
  if(HNT.tint&&CK3.slow<=0){HNT.tint=0;ck3Tint(false);hkSx('hkfast',.45)}
  /* witch time: the first one explains itself; the copies fade while it lasts */
  if(SLW.t>0&&!HNT.wt){HNT.wt=1;hkSx('hkslow',.6);try{sxLoop('hkFoc','hkfocus',.22,{fade:.3})}catch(x){}if(!HNT.said.wt){HNT.said.wt=1;hkSay('hm_2');try{hkTip('Witch time! Her veil is down|hit her now')}catch(x){}after(4,()=>{try{hkTip('')}catch(x){}})}}
  else if(SLW.t<=0&&HNT.wt){HNT.wt=0;try{sxStop('hkFoc',.2)}catch(x){}hkSx('hkfast',.4)}
  for(const c of HNT.copies)if(c.e&&!c.e.dead)hkCopyAlpha(c,SLW.t>0?.2:1);
  if(Math.random()<.4&&HNT.K.g.visible)SP.emit(headOf(HNT.K.g.position,1.5),{n:1,c0:0xffe0a0,c1:0xff6040,speed:.4,life:.5,s0:.3,s1:.02});
  if(HNT.ph==='B'&&hkD()>40&&(HNT.callT=(HNT.callT||0)+dt)>9){HNT.callT=0;hkSay(['op_h7','op_h6'][(Math.random()*2)|0])}
  hkHudTick()}
/* F at the light crosses the river */
{const _bl=blink;blink=function(){if(HNT.on&&!CS.active&&HNT.ph==='Bw'&&!(P.blinkCd>0)&&!paused&&P.alive&&P.pos.z<-9&&Math.hypot(P.pos.x-HKP.tpFrom[0],P.pos.z-HKP.tpFrom[1])<8){hkCross();return}return _bl.apply(this,arguments)}}
function hkCleanup(){HNT.on=0;try{W.aura.visible=true;x9HeroRings(false)}catch(x){}HNT.ph='';CK3.slow=0;ck3Tint(false);try{sxStop('hkFoc',.2)}catch(x){}hkClearFire();hkPillarOff();
  if(HNT.e&&!HNT.e.dead)removeEnemy(HNT.e);HNT.e=null;for(const c of HNT.copies){if(c.e&&!c.e.dead)removeEnemy(c.e);scene.remove(c.m.g)}HNT.copies=[];
  if(bossRef&&(bossRef.type==='hkfox'||bossRef.type==='hkcopy'))bossRef=null;$('boss').classList.add('hidden');hkNotches(false);
  try{hkTip('')}catch(x){}if(HNT.ui){HNT.ui.h.classList.remove('on');HNT.ui.m.style.display='none'}}
{const _a=opnAbort;opnAbort=function(){if(HNT.on)hkCleanup();return _a.apply(this,arguments)}}
/* the roof lines are voiced too: warm everything as the roof scene starts */
{const _r=opnRoof;opnRoof=function(){hkPre();return _r.apply(this,arguments)}}
/* no objective tracker over the hunt pill during the opening */
{const _o=objTick;objTick=function(dt){const el=$('objTrack');if(OPN.on||OPN.chase){if(el&&el.style.display!=='none')el.style.display='none';return}if(el&&el.style.display==='none')el.style.display='';return _o.apply(this,arguments)}}
/* no rune ring under the target during this fight (the marker over her head does that job, and in the mirror round it would give her away) */
{const _tt=targetTick;targetTick=function(dt){const r=_tt.apply(this,arguments);try{if(HNT.on&&tRing)tRing.visible=false}catch(x){}return r}}
/* no rune circles anywhere on screen during this fight (some come from generic systems: boss markers, spawn flashes) */
function hkNoRunes(){const h=HNT.hid||(HNT.hid=new Set());for(const o of scene.children){const t=o.isMesh?[o]:o.isGroup?o.children:null;if(!t)continue;for(const m of t)if(m.isMesh&&m.visible&&m.material&&m.material.map===runeTex){m.visible=false;h.add(m)}}}
function hkRunesBack(){if(HNT.hid){for(const m of HNT.hid)m.visible=true;HNT.hid=null}}
{const _t=opnChaseTick;opnChaseTick=function(dt){const r=_t.apply(this,arguments);if(HNT.on)try{hkNoRunes()}catch(x){}return r}}
{const _c=hkCleanup;hkCleanup=function(){const r=_c.apply(this,arguments);try{hkRunesBack()}catch(x){}return r}}
