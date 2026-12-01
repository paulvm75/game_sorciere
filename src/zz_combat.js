/* ================= COMBAT v2: danger you can read, a perfect dodge that bends time, healing you earn, a checkpoint when a boss kills you ================= */
/* ---------- balance: Medium is the real game now; passive healing is slower, kills feed you instead ---------- */
Object.assign(DIFFS.medium,{hp:1,boss:.95,dmg:.9,wind:.55,regenDelay:6,regen:.009,label:'Medium: the real fight. Enemies telegraph, you dodge, kills heal you.'});
Object.assign(DIFFS.hard,{hp:1.2,boss:1.25,dmg:1.25,wind:.42,regenDelay:7,regen:.006,label:'Hard: fast bosses, heavy hits, almost no healing outside kills.'});

/* ---------- telegraphs: a red circle under every enemy winding up a blow ---------- */
const TGR={pool:[],tex:null};
function tgMesh(){let m=TGR.pool.find(o=>!o.visible);if(m)return m;if(!TGR.tex)TGR.tex=canvasTex(128,128,x=>{const g=x.createRadialGradient(64,64,8,64,64,64);g.addColorStop(0,'rgba(255,40,60,.05)');g.addColorStop(.72,'rgba(255,40,60,.35)');g.addColorStop(.9,'rgba(255,90,100,1)');g.addColorStop(1,'rgba(255,40,60,0)');x.fillStyle=g;x.fillRect(0,0,128,128)});
  m=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.MeshBasicMaterial({map:TGR.tex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));m.rotation.x=-Math.PI/2;m.renderOrder=2;scene.add(m);TGR.pool.push(m);return m}
function tgTick(){for(const m of TGR.pool)m.visible=false;if(MODE==='open'||CS.active)return;for(const e of enemies){if(e.dead||!(e.wind>0))continue;const m=tgMesh();const r=(e.def.range||2)+.6,w=DF().wind||.5,k=1-clamp(e.wind/w,0,1);
    m.position.set(e.pos.x,(e.pos.y||0)+.07,e.pos.z);m.scale.setScalar(r*(.55+.45*k));m.material.opacity=.5+.5*k;m.visible=true}}

/* ---------- witch time: dodge at the last instant and the world slows around you ---------- */
const SLW={k:1,t:0,n:0};
function sloPerfect(){if(MODE==='open'||!P.alive)return false;for(const e of enemies){if(e.dead||!(e.wind>0))continue;const d=Math.hypot(e.pos.x-P.pos.x,e.pos.z-P.pos.z);if(e.wind<.4&&d<(e.def.range||2)+2.2)return true}
  for(const p of eProjs){if(!p.pos)continue;const d=p.pos.distanceTo(P.pos);if(d<3.4)return true}return false}
function sloStart(){SLW.t=1.9;SLW.n++;P.invuln=Math.max(P.invuln||0,.6);document.body.classList.add('witchTime');try{x5Banner('WITCH TIME','PERFECT DODGE','#c8a8ff',1)}catch(x){}
  try{tone(1200,.5,'sine',.06,.35);tone(300,.7,'sine',.06,.5,.05);sfx.blink()}catch(x){}P.shake=Math.max(P.shake||0,.4);SP.emit(headOf(P.pos,1.2),{n:60,c0:0xffffff,c1:0x9a6aff,speed:6,life:.7,s0:.4,s1:.03});vib([20,30,40])}
{const _bl=blink;blink=function(){const can=started&&!paused&&P.alive&&!(P.blinkCd>0)&&!CS.active;const perfect=can&&SLW.t<=0&&sloPerfect();const r=_bl.apply(this,arguments);if(perfect){sloStart();P.blinkCd=0}return r}}
{const _ue=updateEnemies;updateEnemies=function(dt){return _ue.call(this,dt*SLW.k)}}
{const st=document.createElement('style');st.textContent=`body.witchTime canvas{filter:saturate(.55) hue-rotate(-18deg) brightness(1.06) contrast(1.06);transition:filter .2s}
body.witchTime::after{content:"";position:fixed;inset:0;pointer-events:none;z-index:20;background:radial-gradient(ellipse at center,transparent 55%,rgba(90,40,170,.35) 100%)}`;document.head.appendChild(st)}

/* ---------- healing you earn: kills drop motes of light that fly to you ---------- */
const HOR={list:[]};
function hoDrop(c,n){for(let i=0;i<n;i++){const s=glowSprite(0x7dffb0,.9,1);const c2=glowSprite(0xffffff,.3,1);s.add(c2);s.position.copy(c).add(V3(rand(-.8,.8),rand(.4,1.2),rand(-.8,.8)));scene.add(s);HOR.list.push({s,v:V3(rand(-2,2),rand(3,5),rand(-2,2)),t:0})}}
{const _ke=killEnemy;killEnemy=function(e){const c=(()=>{try{return eCenter(e).clone()}catch(x){return e.pos.clone()}})();const r=_ke.apply(this,arguments);try{if(MODE!=='open'&&!e.def.boss&&!e.opnWave)hoDrop(c,e.elite?3:(Math.random()<.55?1:2))}catch(x){}return r}}
function hoTick(dt){for(let i=HOR.list.length-1;i>=0;i--){const o=HOR.list[i];o.t+=dt;const tgt=headOf(P.pos,1.1),d=o.s.position.distanceTo(tgt);
    if(o.t>.45&&d<9&&P.alive){o.v.lerp(tgt.clone().sub(o.s.position).normalize().multiplyScalar(16),Math.min(1,dt*6))}else{o.v.y-=9*dt;o.v.multiplyScalar(1-dt*1.5)}
    o.s.position.addScaledVector(o.v,dt);const gy=groundAt(o.s.position.x,o.s.position.z)+.4;if(o.s.position.y<gy){o.s.position.y=gy;o.v.y=Math.abs(o.v.y)*.3}
    o.s.scale.setScalar(.9+Math.sin(o.t*8)*.12);o.s.material.opacity=o.t>12?Math.max(0,1-(o.t-12)/2):1;
    if(d<1.1&&o.t>.45&&P.alive){const h=Math.round(maxHP()*.045);P.hp=Math.min(maxHP(),P.hp+h);floatText(headOf(P.pos,2),'+'+h,'#7dffb0');try{tone(880+Math.random()*200,.12,'sine',.04)}catch(x){}SP.emit(tgt,{n:10,c0:0xffffff,c1:0x7dffb0,speed:2,life:.4,s0:.25,s1:.02});o.t=99}
    if(o.t>14){scene.remove(o.s);HOR.list.splice(i,1)}}}

/* ---------- checkpoint: a boss that kills you can be retried at once, without the weakness ---------- */
const CKP={retry:0,boss:null};
{const _die=die;die=function(){CKP.boss=P._diedToBoss||null;const r=_die.apply(this,arguments);try{let b=$('ckRetry');if(!b){b=document.createElement('button');b.id='ckRetry';b.className='btn';b.textContent='Retry from checkpoint';b.style.marginTop='10px';b.addEventListener('click',()=>{CKP.retry=1;revive()});$('reviveBtn').insertAdjacentElement('beforebegin',b)}
    b.style.display=CKP.boss&&MODE!=='open'?'':'none';$('reviveBtn').textContent=CKP.boss?'Retreat and train':'Rise again'}catch(x){}return r}}
{const _rv=revive;revive=function(){const D=DIFFS[DIFF],w=D.weaken;const retry=CKP.retry&&CKP.boss;if(retry){D.weaken=false;P._diedToBoss=null}let r;try{r=_rv.apply(this,arguments)}finally{D.weaken=w}
  if(retry){bossTimer=3;peaceT=0;P.hp=maxHP();after(.6,()=>{try{x5Banner('CHECKPOINT','THE FIGHT STARTS AGAIN','#f2d496',1.3)}catch(x){}})}CKP.retry=0;CKP.boss=null;return r}}

{const _mt=muTick;muTick=function(dt){_mt(dt);try{tgTick()}catch(x){}try{hoTick(dt)}catch(x){}
  if(SLW.t>0){SLW.t-=dt;SLW.k=SLW.t>.35?.22:lerp(1,.22,SLW.t/.35);if(SLW.t<=0){SLW.k=1;document.body.classList.remove('witchTime')}}}}
