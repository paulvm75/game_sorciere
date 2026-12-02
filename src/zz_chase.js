/* ================= THE PAGE HUNT: the Hakuko chase, rebuilt =================
   One clear goal: hit Hakuko three times with your spells and she drops the page.
   She runs the quay to the Trocadéro and back; she waits if you fall behind (no resets), bolts when you close in.
   A lock ring shows when she is in range. Hit 1: she drops fox-fire behind her. Hit 2: she splits into illusions,
   only the one carrying the glowing page is real. Hit 3: cornered, the face-off. */
const CK={ui:null};
function ckUI(){if(CK.ui)return CK.ui;const st=document.createElement('style');st.textContent=`
#ckHud{position:fixed;left:50%;top:calc(12px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:31;display:none;align-items:center;gap:12px;padding:8px 16px 8px 8px;border-radius:16px;
  background:linear-gradient(180deg,rgba(26,14,30,.86),rgba(10,6,14,.92));border:1px solid rgba(242,212,150,.35);box-shadow:0 10px 30px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.07);font-family:Outfit,system-ui,sans-serif;color:#fff3e4;pointer-events:none;backdrop-filter:blur(6px)}
#ckHud.on{display:flex;animation:ckIn .5s cubic-bezier(.2,.8,.2,1)}@keyframes ckIn{from{opacity:0;transform:translate(-50%,-12px)}}
#ckHud .mk{width:38px;height:38px;border-radius:11px;background:radial-gradient(circle at 50% 38%,#fff 0 26%,#f3ead8 27% 52%,#c23a2a 53% 60%,#2a0e10 61%);box-shadow:0 0 0 1px rgba(255,255,255,.12),0 0 16px rgba(255,90,60,.35)}
#ckHud .tx{display:flex;flex-direction:column;gap:5px;min-width:150px}
#ckHud .tt{display:flex;align-items:baseline;justify-content:space-between;gap:14px;font:700 12px/1 Outfit;letter-spacing:.22em;text-transform:uppercase}
#ckHud .tt em{font-style:normal;font-weight:600;letter-spacing:.06em;color:rgba(255,243,228,.6);font-size:12px}
#ckHud .pp{display:flex;gap:6px}#ckHud .pp i{width:34px;height:7px;border-radius:4px;background:rgba(255,255,255,.12);box-shadow:inset 0 0 0 1px rgba(242,212,150,.25);transition:background .3s,box-shadow .3s}
#ckHud .pp i.on{background:linear-gradient(90deg,#ffe7a8,#f2b84a);box-shadow:0 0 12px rgba(255,200,90,.8)}
#ckHud .st{font:700 11px/1 Outfit;letter-spacing:.18em;text-transform:uppercase;padding:6px 9px;border-radius:8px;background:rgba(255,255,255,.07);color:rgba(255,243,228,.7);transition:all .25s;white-space:nowrap}
#ckHud .st.rng{background:linear-gradient(180deg,#ffe8a8,#f0b850);color:#2a1606;box-shadow:0 0 16px rgba(255,200,90,.6)}#ckHud .st.far{background:rgba(255,90,110,.2);color:#ffb3bd}
#ckRing{position:fixed;left:0;top:0;width:86px;height:86px;margin:-43px 0 0 -43px;z-index:30;pointer-events:none;display:none;border-radius:50%;
  border:2px solid rgba(255,230,170,.35);box-shadow:0 0 0 6px rgba(255,220,140,.05);transition:border-color .2s,transform .2s,width .2s,height .2s}
#ckRing::before,#ckRing::after{content:'';position:absolute;inset:-9px;border-radius:50%;border:2px solid transparent;border-top-color:rgba(255,230,170,.7);border-bottom-color:rgba(255,230,170,.7);animation:ckSpin 2.4s linear infinite}
#ckRing::after{inset:8px;animation-duration:1.6s;animation-direction:reverse;border-top-color:rgba(255,200,120,.5);border-bottom-color:transparent}
#ckRing.rng{border-color:#ffd98a;box-shadow:0 0 22px rgba(255,200,90,.55),inset 0 0 18px rgba(255,200,90,.25)}#ckRing.rng::before{border-top-color:#fff1c8;border-bottom-color:#fff1c8}
#ckRing b{position:absolute;left:50%;top:100%;transform:translate(-50%,8px);font:800 11px/1 Outfit;letter-spacing:.2em;color:#ffe7a8;text-shadow:0 1px 4px #000;white-space:nowrap}
@keyframes ckSpin{to{transform:rotate(360deg)}}
#ckPop{position:fixed;left:50%;top:26%;transform:translate(-50%,-50%);z-index:32;pointer-events:none;text-align:center;opacity:0;font:800 clamp(22px,3vw,34px)/1 Outfit,system-ui;letter-spacing:.12em;color:#fff3dc;text-shadow:0 0 18px rgba(255,190,90,.8),0 3px 0 rgba(60,20,0,.6)}
#ckPop small{display:block;margin-top:8px;font:600 12px Outfit;letter-spacing:.3em;color:rgba(255,226,170,.85);text-transform:uppercase}
#ckPop.on{animation:ckPop 1.6s cubic-bezier(.2,.8,.2,1) forwards}@keyframes ckPop{0%{opacity:0;transform:translate(-50%,-50%) scale(1.4)}15%{opacity:1;transform:translate(-50%,-50%) scale(1)}75%{opacity:1}100%{opacity:0;transform:translate(-50%,-60%)}}
@media (max-width:640px){#ckHud{padding:6px 12px 6px 6px;gap:9px}#ckHud .mk{width:30px;height:30px}#ckHud .tx{min-width:118px}#ckHud .pp i{width:24px}}`;document.head.appendChild(st);
  const h=document.createElement('div');h.id='ckHud';h.innerHTML='<div class="mk"></div><div class="tx"><div class="tt">Hakuko<em>0 m</em></div><div class="pp"><i></i><i></i><i></i></div></div><div class="st">Chase</div>';document.body.appendChild(h);
  const r=document.createElement('div');r.id='ckRing';r.innerHTML='<b></b>';document.body.appendChild(r);const p=document.createElement('div');p.id='ckPop';document.body.appendChild(p);
  CK.ui={h,r,p,d:h.querySelector('em'),pips:[...h.querySelectorAll('.pp i')],st:h.querySelector('.st'),rl:r.querySelector('b')};return CK.ui}
function ckPop(t,s){const u=ckUI();u.p.innerHTML=t+(s?`<small>${s}</small>`:'');u.p.classList.remove('on');void u.p.offsetWidth;u.p.classList.add('on')}
const CK_RANGE=24;
/* the illusions: the same fox, no page */
function ckDecoy(){let m=null;try{m=ETYPES.kitsune.build()}catch(x){}if(!m)return null;scene.add(m.g);m.fe={m,t:0,dead:false,busy:0,atk:0,flash:0,def:ETYPES.kitsune,type:'kitsune',pos:m.g.position};
  m.g.traverse(o=>{if(o.isMesh&&o.material){o.material=o.material.clone();o.material.transparent=true;o.material.opacity=.82}});return m}
function ckDecoysOff(){const C=OPN.chase;if(!C||!C.dec)return;for(const d of C.dec){if(d.m.g.parent){SM.emit(headOf(d.m.g.position,1),{c0:0x401010,c1:0x080204,s0:1,s1:3,life:1,a:.5,speed:1.5});scene.remove(d.m.g)}}C.dec=[]}

opnChase=function(next){if(OPN.ab)return;const K=opnFox();OPN.freeze=0;OPN.chase={i:1,t:0,dir:1,next,hits:0,stun:0,burst:0,tAll:0,inR:0,fire:[],fireT:0,dec:[],decT:0,tipped:0};opnCSS();
  try{$('opnChase').classList.remove('on')}catch(x){}const u=ckUI();u.h.classList.add('on');u.pips.forEach(p=>p.classList.remove('on'));bossTimer=Math.max(bossTimer,9999);
  try{sxLoop('opnRun','rush',.3,{fade:1})}catch(x){}ckPop('CATCH HAKUKO','Hit her 3 times with your spells');
  after(1.8,()=>{try{x5Hint(isTouch?'Chase her|push the stick to sprint · jump twice for the broom':'Chase her|Shift sprint · Space twice for the broom · F teleport')}catch(x){}});
  OPN.tipT&&clearTimeout(OPN.tipT);OPN.tipT=setTimeout(()=>{try{if(OPN.chase&&!OPN.chase.tipped)x5Hint('')}catch(x){}},9000)};
opnTip=function(){};
opnRestart=function(){};
opnWave=function(){};
function ckFoxAt(C,R){const a=R[C.i],b=R[C.i+C.dir];return{a,b}}
opnChaseTick=function(dt){const C=OPN.chase,R=OPN.route,K=OPN.fox;if(!C||!K||CS.active||paused)return;C.tAll+=dt;const u=ckUI();
  const d=Math.hypot(P.pos.x-K.g.position.x,P.pos.z-K.g.position.z)+Math.max(0,Math.abs(P.pos.y-K.g.position.y)-3);
  /* she is quick, but she wants you to follow: waits when you are far, bolts when you are close, freezes when hit */
  let v=d>40?2.4:d>26?7.2:d>13?10.2:13.5;if(C.burst>0){C.burst-=dt;v=15}if(C.stun>0){C.stun-=dt;v=0}
  let b=R[C.i+C.dir];if(!b){C.dir*=-1;b=R[C.i+C.dir];try{sx('cackle',.6)}catch(x){}}const a=R[C.i];
  const L=Math.max(.5,a.distanceTo(b));C.t+=v*dt/L;
  if(C.t>=1){C.t=0;C.i+=C.dir;b=R[C.i+C.dir];if(!b){C.dir*=-1;b=R[C.i+C.dir]}}
  const A=R[C.i],B=R[C.i+C.dir]||A;const jump=Math.abs(A.y-B.y)>1.2;const y=lerp(A.y,B.y,C.t)+(jump?Math.sin(C.t*Math.PI)*(2+L*.12):0);
  K.g.position.set(lerp(A.x,B.x,C.t),y,lerp(A.z,B.z,C.t));
  if(C.stun>0){K.g.rotation.y+=dt*9*Math.max(0,C.stun-.3);K.g.position.y+=Math.abs(Math.sin(C.stun*9))*.25}else K.g.rotation.y=lerpAngle(K.g.rotation.y,Math.atan2(B.x-A.x,B.z-A.z),Math.min(1,dt*8));
  if(K.anim){K.fe.t+=dt;try{K.anim(K.fe,dt,C.stun>0?0:Math.min(1.6,v/9),0)}catch(x){}}
  if(Math.random()<.6)SP.emit(headOf(K.g.position,1.5),{n:1,c0:0xffe0a0,c1:0xff6040,speed:.4,life:.5,s0:.3,s1:.02});
  /* fox-fire: burning prints she leaves behind after the first hit */
  if(C.hits>=1&&C.stun<=0&&v>5){C.fireT-=dt;if(C.fireT<=0){C.fireT=.55;const p=K.g.position.clone();p.y=groundAt(p.x,p.z);const dc=decal(SOFTFL||glowTex,0xff5a20,2.4);dc.position.set(p.x,p.y+.06,p.z);scene.add(dc);C.fire.push({dc,p,t:4.5})}}
  for(let i=C.fire.length-1;i>=0;i--){const f=C.fire[i];f.t-=dt;f.dc.material.opacity=Math.min(1,f.t)*(.75+Math.random()*.25);if(Math.random()<.5)SP.emit(f.p.clone().add(V3(rand(-.6,.6),.1,rand(-.6,.6))),{n:1,c0:0xffd080,c1:0xff3010,up:2.4,speed:.4,life:.5,s0:.35,s1:.04});
    if(f.t<=0){scene.remove(f.dc);C.fire.splice(i,1);continue}if(Math.hypot(P.pos.x-f.p.x,P.pos.z-f.p.z)<1.15&&Math.abs(P.pos.y-f.p.y)<1.4&&!P.flying&&(C.burnCD||0)<=0){C.burnCD=1;try{damagePlayer(maxHP()*.06)}catch(x){}try{sx('fireball',.4)}catch(x){}}}
  C.burnCD=(C.burnCD||0)-dt;
  /* the illusions run beside her */
  if(C.dec.length){C.decT-=dt;const side=V3(Math.cos(K.g.rotation.y),0,-Math.sin(K.g.rotation.y));C.dec.forEach((dd,j)=>{const tgt=K.g.position.clone().addScaledVector(side,(j?1:-1)*(3.6+Math.sin(C.tAll*2+j)*.8));tgt.y=groundAt(tgt.x,tgt.z)+(K.g.position.y-groundAt(K.g.position.x,K.g.position.z));
      dd.m.g.position.lerp(tgt,Math.min(1,dt*5));dd.m.g.rotation.y=K.g.rotation.y;if(dd.m.anim){dd.m.fe.t+=dt;try{dd.m.anim(dd.m.fe,dt,Math.min(1.6,v/9),0)}catch(x){}}});if(C.decT<=0)ckDecoysOff()}
  /* HUD + lock ring */
  const inR=d<CK_RANGE&&C.stun<=0;u.d.textContent=Math.round(d)+' m';u.st.textContent=inR?(isTouch?'In range · cast':'In range · cast'):d>36?'Too far':'Chase';u.st.className='st'+(inR?' rng':d>36?' far':'');
  const sp=headOf(K.g.position,1.3).project(camera);const on=sp.z<1&&Math.abs(sp.x)<1.1&&Math.abs(sp.y)<1.1;if(on){u.r.style.display='block';u.r.style.left=((sp.x+1)/2*innerWidth)+'px';u.r.style.top=((1-sp.y)/2*innerHeight)+'px';const s=clamp(70/Math.max(1,d)*6,46,110);u.r.style.width=u.r.style.height=s+'px';u.r.style.margin=(-s/2)+'px 0 0 '+(-s/2)+'px';u.r.classList.toggle('rng',inR);u.rl.textContent=inR?'CAST':''}else u.r.style.display='none';
  if(inR&&!C.inR&&!C.tipped){C.tipped=1;try{x5Hint(isTouch?'Hit her|tap a spell':'Hit her|1 to 4 or click to cast',null)}catch(x){}setTimeout(()=>{try{if(OPN.chase)x5Hint('')}catch(x){}},5000)}C.inR=inR}
/* any spell cast while she is in range sends a bolt that finds her (or the illusion you were facing) */
function ckTarget(){const C=OPN.chase,K=OPN.fox;if(!C||!K)return null;const fw=V3(-Math.sin(yaw),0,-Math.cos(yaw));let best=null,bs=1e9;
  const cands=[{g:K.g,real:1}].concat(C.dec.map(dd=>({g:dd.m.g,real:0,dd})));for(const c of cands){const v=V3(c.g.position.x-P.pos.x,0,c.g.position.z-P.pos.z);const dd=v.length();if(dd>CK_RANGE+2)continue;v.normalize();const ang=Math.acos(clamp(v.dot(fw),-1,1));const sc=ang*8+dd*.15;if(ang<1.1&&sc<bs){bs=sc;best=c}}
  if(!best){const dd=Math.hypot(K.g.position.x-P.pos.x,K.g.position.z-P.pos.z);if(dd<CK_RANGE)best={g:K.g,real:1}}return best}
function ckBolt(tg){const p0=headOf(P.pos,1.35),orb=glowSprite(0xffe7b0,.7,1);orb.add(glowSprite(0xffffff,.25,1));orb.position.copy(p0);scene.add(orb);
  addFx(orb,.32,(f,k)=>{const t=headOf(tg.g.position,1.3);const p=p0.clone().lerp(t,k*k*(3-2*k));p.y+=Math.sin(k*Math.PI)*.8;orb.position.copy(p);SP.emit(p.clone(),{n:3,c0:0xffffff,c1:0xffb050,speed:.6,life:.4,s0:.25,s1:.02})},()=>ckHit(tg))}
function ckHit(tg){const C=OPN.chase,K=OPN.fox;if(!C||!K)return;const hp=headOf(tg.g.position,1.3);SP.emit(hp,{n:60,c0:0xffffff,c1:0xffa040,speed:6,life:.7,s0:.3,s1:.02});try{sx('impact',.7)}catch(x){}
  if(!tg.real){try{sx('cackle',.6)}catch(x){}SM.emit(hp,{c0:0x501414,c1:0x080204,s0:1,s1:3.4,life:1.1,a:.6,speed:2});scene.remove(tg.g);C.dec=C.dec.filter(dd=>dd!==tg.dd);ckPop('ILLUSION','Find the one with the page');return}
  if(C.stun>0)return;C.hits++;C.stun=1.35;C.burst=2.2;P.shake=Math.max(P.shake||0,.35);try{flash(hp,0xffd070,14)}catch(x){}
  CK.ui.pips.forEach((p,i)=>p.classList.toggle('on',i<C.hits));
  /* a scrap of the page tears away and flies to you */
  const sh=glowSprite(0xfff0c0,.6,1);sh.position.copy(hp);scene.add(sh);addFx(sh,.9,(f,k)=>{sh.position.copy(hp.clone().lerp(headOf(P.pos,1.4),k).add(V3(0,Math.sin(k*Math.PI)*1.6,0)))},()=>{try{sx('ofsparkle',.6)}catch(x){}SP.emit(headOf(P.pos,1.4),{n:24,c0:0xffffff,c1:0xffc060,speed:2,life:.6})});
  if(C.hits===1){ckPop('HIT!','She drops fox-fire as she runs · dodge it');try{sx('cackle',.7)}catch(x){}}
  else if(C.hits===2){ckPop('HIT!','Illusions · only one carries the page');after(1.3,()=>{if(!OPN.chase)return;C.dec=[ckDecoy(),ckDecoy()].filter(Boolean).map(m=>({m}));C.decT=12;for(const dd of C.dec){dd.m.g.position.copy(K.g.position);SM.emit(headOf(K.g.position,1),{c0:0x501414,c1:0x080204,s0:1,s1:3,life:1,a:.6,speed:2})}try{sx('cackle',.9)}catch(x){}})}
  else if(C.hits>=3){ckPop('CAUGHT','');ckDecoysOff();after(.9,()=>opnFaceoff())}}
{const _tc=tryCast;tryCast=function(i){const C=OPN.chase,cd0=P.cds[i],mp0=P.mp;const r=_tc.apply(this,arguments);try{if(C&&!CS.active&&(P.cds[i]!==cd0||P.mp!==mp0)){const tg=ckTarget();if(tg)ckBolt(tg)}}catch(x){console.warn('ck',x)}return r}}
/* clean up on the face-off or an abort */
{const _f=opnFaceoff;opnFaceoff=function(){const C=OPN.chase;if(C){for(const f of C.fire||[])scene.remove(f.dc);C.fire=[];try{ckDecoysOff()}catch(x){}}try{CK.ui&&(CK.ui.h.classList.remove('on'),CK.ui.r.style.display='none')}catch(x){}return _f.apply(this,arguments)}}
{const _a=opnAbort;opnAbort=function(){const C=OPN.chase;if(C){for(const f of C.fire||[])scene.remove(f.dc);try{ckDecoysOff()}catch(x){}}try{CK.ui&&(CK.ui.h.classList.remove('on'),CK.ui.r.style.display='none')}catch(x){}return _a.apply(this,arguments)}}
