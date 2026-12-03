/* ================= the escape is dangerous: Maëlle has a life bar from the moment she leaves the wardrobe =================
   The smoke hunts her: in the flat it creeps after her and lunges (a short wind-up: it gathers, the eyes flare);
   in the street it also spits bolts of smoke that can be dodged. A hit costs a slice of life, three or four can kill.
   If she falls, the screen goes dark and she gets up again at the start of the part she was in. */
const OHP={on:0,hp:100,max:100,ui:null,inv:0,cd:2.4,wind:0,lunge:null,bolts:[],ghost:100,ck:null,dead:0,show:0};
function ohpUI(){if(OHP.ui)return OHP.ui;const st=document.createElement('style');st.textContent=`
#ohp{position:fixed;left:calc(22px + env(safe-area-inset-left,0px));top:calc(20px + env(safe-area-inset-top,0px));z-index:31;pointer-events:none;font-family:Outfit,system-ui,sans-serif;opacity:0;transform:translateX(-14px);transition:opacity .45s,transform .6s cubic-bezier(.2,.9,.2,1)}
#ohp.on{opacity:1;transform:none}
#ohp .nm{display:flex;align-items:center;gap:8px;margin:0 0 7px 2px;font:700 10.5px/1 Outfit,system-ui;letter-spacing:.32em;color:rgba(255,240,220,.9);text-shadow:0 1px 3px rgba(0,0,0,.9)}
#ohp .nm i{width:7px;height:7px;transform:rotate(45deg);background:#ffd38a;box-shadow:0 0 10px #ffb84a}
#ohp .fr{position:relative;width:min(240px,46vw);height:12px;transform:skewX(-18deg);border-radius:2px;background:rgba(12,8,18,.62);box-shadow:0 0 0 1px rgba(255,214,150,.55),0 0 18px rgba(255,170,80,.18),inset 0 1px 6px rgba(0,0,0,.6);overflow:hidden;clip-path:inset(0 100% 0 0)}
#ohp.on .fr{animation:ohpDraw .7s .1s cubic-bezier(.2,.9,.2,1) forwards}
#ohp .gh,#ohp .fl{position:absolute;left:0;top:0;bottom:0;width:0}
#ohp .gh{background:rgba(255,255,255,.85);transition:width .6s .25s ease-out}
#ohp .fl{background:linear-gradient(90deg,#ff7a6a,#ffb45a 45%,#ffe6a0);box-shadow:0 0 12px rgba(255,190,90,.7);transition:width .18s ease-out}
#ohp .fl::after{content:'';position:absolute;inset:0;background:linear-gradient(100deg,transparent 30%,rgba(255,255,255,.55) 50%,transparent 70%);background-size:220% 100%;animation:ohpSh 2.6s linear infinite}
#ohp .tk{position:absolute;inset:0;background:repeating-linear-gradient(90deg,transparent 0 calc(10% - 1px),rgba(10,6,14,.55) calc(10% - 1px) 10%)}
#ohp.low .fl{background:linear-gradient(90deg,#ff3a4a,#ff6a5a);animation:ohpLow .7s ease-in-out infinite alternate}
#ohp.hit .fr{animation:ohpHit .3s ease-out}
@keyframes ohpDraw{to{clip-path:inset(0 0 0 0)}}
@keyframes ohpSh{from{background-position:120% 0}to{background-position:-120% 0}}
@keyframes ohpLow{from{filter:brightness(1)}to{filter:brightness(1.6)}}
@keyframes ohpHit{0%{transform:skewX(-18deg) translateX(-5px)}40%{transform:skewX(-18deg) translateX(4px)}100%{transform:skewX(-18deg)}}
#ohpDown{position:fixed;inset:0;z-index:32;display:grid;place-items:center;pointer-events:none;opacity:0;transition:opacity .6s;background:radial-gradient(circle,rgba(20,4,10,.55),rgba(0,0,0,.92))}
#ohpDown.on{opacity:1}#ohpDown b{font:600 clamp(18px,2.2vw,26px)/1.2 Outfit,system-ui;letter-spacing:.06em;color:#fff;text-shadow:0 0 18px rgba(255,120,120,.5)}`;document.head.appendChild(st);
  const d=document.createElement('div');d.id='ohp';d.innerHTML='<div class="nm"><i></i>MAËLLE</div><div class="fr"><div class="gh"></div><div class="fl"></div><div class="tk"></div></div>';document.body.appendChild(d);
  const dn=document.createElement('div');dn.id='ohpDown';dn.innerHTML='<b>Get up, Maëlle.</b>';document.body.appendChild(dn);
  OHP.ui={d,fl:d.querySelector('.fl'),gh:d.querySelector('.gh'),dn};return OHP.ui}
function ohpDraw(){const U=ohpUI();const k=Math.max(0,OHP.hp/OHP.max)*100;U.fl.style.width=k+'%';U.gh.style.width=k+'%';U.d.classList.toggle('low',k<30)}
function ohpShow(on){const U=ohpUI();if(on&&!OHP.show){OHP.show=1;U.fl.style.transition='none';U.gh.style.transition='none';U.fl.style.width='0%';U.gh.style.width='0%';U.d.classList.remove('on');void U.d.offsetWidth;U.d.classList.add('on');
    setTimeout(()=>{U.fl.style.transition='width .9s cubic-bezier(.2,.9,.2,1)';U.gh.style.transition='width .9s cubic-bezier(.2,.9,.2,1)';ohpDraw();setTimeout(()=>{U.fl.style.transition='';U.gh.style.transition=''},950)},650);
    try{sx('ofsparkle',.35,null,{rate:1.3})}catch(x){}}
  else if(!on&&OHP.show){OHP.show=0;U.d.classList.remove('on')}}
function ohpStart(ck){OHP.on=1;OHP.ck=ck;if(!OHP.show){OHP.hp=OHP.max}OHP.cd=2.6;OHP.wind=0;OHP.lunge=null;OHP.inv=1.2;ohpShow(true)}
function ohpStop(hide){OHP.on=0;OHP.wind=0;OHP.lunge=null;for(const b of OHP.bolts)scene.remove(b.o);OHP.bolts=[];if(hide)ohpShow(false)}
function ohpHurt(a){if(OHP.inv>0||OHP.dead||!OHP.on)return;OHP.hp=Math.max(0,OHP.hp-a);OHP.inv=1;ohpDraw();const U=ohpUI();U.d.classList.remove('hit');void U.d.offsetWidth;U.d.classList.add('hit');
  P.shake=Math.max(P.shake||0,.55);try{vig.classList.remove('hit');void vig.offsetWidth;vig.classList.add('hit')}catch(x){}try{sx('impact',.32,null,{rate:1.35})}catch(x){}try{sfx.hit&&sfx.hit()}catch(x){}try{vib&&vib(40)}catch(x){}
  SP.emit(headOf(P.pos,.7),{n:26,c0:0x9a80ff,c1:0x0a0612,speed:4,life:.5,s0:.35,s1:.03});try{W.a.fire('Hit_Chest',.5)}catch(x){}
  if(OHP.hp<=0)ohpDie()}
function ohpDie(){OHP.dead=1;OHP.wind=0;OHP.lunge=null;for(const b of OHP.bolts)scene.remove(b.o);OHP.bolts=[];OPN.lockMove=1;try{W.a.fire('Death01',1)}catch(x){}try{sx('oeshriek',.5,null,{rate:.8})}catch(x){}
  const U=ohpUI();setTimeout(()=>U.dn.classList.add('on'),500);
  setTimeout(()=>{if(OPN.ab){U.dn.classList.remove('on');return}const c=OHP.ck&&OHP.ck();if(c){P.pos.copy(c.p);P.vy=0;P.face=c.face||P.face;yaw=P.face+Math.PI;const S=SMK.S;if(S&&c.s)S.g.position.copy(c.s)}
    OHP.hp=OHP.max;OHP.dead=0;OHP.inv=2;OHP.cd=3;OPN.lockMove=0;ohpDraw();try{W.a.fire('Idle_No_Loop',.6)}catch(x){}U.dn.classList.remove('on')},2300)}
/* a smoke bolt: a dark core trailing smoke, aimed where she stands */
function ohpBolt(S){const from=S.g.position.clone().add(V3(0,1.3*S.sc,0)),to=headOf(P.pos,.8);const v=to.sub(from).normalize().multiplyScalar(8.5);
  const o=new THREE.Mesh(new THREE.SphereGeometry(.22,12,10),new THREE.MeshBasicMaterial({color:0x0a0612,transparent:true,opacity:.9}));const gl=glowSprite(0x8a60ff,1.1,.55);o.add(gl);o.position.copy(from);scene.add(o);
  OHP.bolts.push({o,v,t:0});try{sx('oefizzle',.4,null,{rate:.7})}catch(x){}}
function ohpTick(dt){if(!OHP.on||OHP.dead||OPN.lockMove||OHP.thought)return;const S=SMK.S;if(!S||S.dead||S.fly||CS.active||FT.on||OPN.walk||OPN.flee||(typeof FILM!=='undefined'&&FILM.on))return;
  OHP.inv=Math.max(0,OHP.inv-dt);const R=OPN.R;const gy=(x,z,y)=>OPN.street?groundAt(x,z,y+5):R.fy;
  const sp=S.g.position,to=V3(P.pos.x-sp.x,0,P.pos.z-sp.z);const d=to.length()||1;to.multiplyScalar(1/d);
  /* lunge in progress */
  if(OHP.lunge){const L=OHP.lunge;L.t+=dt;const k=Math.min(1,L.t/.32);sp.copy(L.a.clone().lerp(L.b,k*k*(3-2*k)));
    if(k<1&&Math.hypot(P.pos.x-sp.x,P.pos.z-sp.z)<.9+.5*S.sc)ohpHurt(OPN.street?22:18);
    for(let i=0;i<3;i++)SM.emit(sp.clone().add(V3(rand(-.4,.4),rand(.3,1.6)*S.sc,rand(-.4,.4))),{c0:0x140a22,c1:0x020104,s0:.5,s1:1.6,life:.7,a:.55,speed:.8});
    if(L.t>.9){OHP.lunge=null;try{shdShape(S,'wraith')}catch(x){}}return}
  /* wind-up: it gathers, the eyes flare, then it throws itself at her */
  if(OHP.wind>0){OHP.wind-=dt;try{shdFace(S,P.pos)}catch(x){}if(Math.random()<.6)SM.emit(sp.clone().add(V3(rand(-.6,.6),rand(.2,1.8)*S.sc,rand(-.6,.6))),{c0:0x2a1050,c1:0x020104,s0:.4,s1:1.2,life:.5,a:.6,speed:-1.4});
    if(OHP.wind<=0){const reach=Math.min(d+.6,OPN.street?5.2:3.6);const b=sp.clone().addScaledVector(to,reach);b.y=gy(b.x,b.z,sp.y);
      if(!OPN.street&&R){b.x=OPN_F.x+clamp(b.x-OPN_F.x,-R.W+.4,R.W-.4);b.z=OPN_F.z+clamp(b.z-OPN_F.z,-R.D+.4,R.D-.4)}OHP.lunge={a:sp.clone(),b,t:0};try{sx('oeshriek',.35,null,{rate:1.25})}catch(x){}}return}
  /* stalk: keep a little distance, drift after her */
  const want=OPN.street?3.4:2.6;if(d>want){const st=Math.min(d-want,(OPN.street?2.2:1.5)*dt);sp.addScaledVector(to,st);sp.y=gy(sp.x,sp.z,sp.y)}try{shdFace(S,P.pos)}catch(x){}
  OHP.cd-=dt;if(OHP.cd<=0){OHP.cd=OPN.street?rand(2.2,3.2):rand(2.4,3.4);
    if(OPN.street&&Math.random()<.5)ohpBolt(S);else if(d<(OPN.street?6:4.6)){OHP.wind=.62;try{shdShape(S,'maw')}catch(x){}try{sx('heart',.25,null,{rate:1.3})}catch(x){}}}}
function ohpBolts(dt){for(let i=OHP.bolts.length-1;i>=0;i--){const b=OHP.bolts[i];b.t+=dt;b.o.position.addScaledVector(b.v,dt);if(Math.random()<.8)SM.emit(b.o.position.clone(),{c0:0x1a0c2a,c1:0x020104,s0:.3,s1:.9,life:.5,a:.5,speed:.3});
  const hit=b.o.position.distanceTo(headOf(P.pos,.8))<.75;if(hit)ohpHurt(15);if(hit||b.t>2.2||CS.active){scene.remove(b.o);OHP.bolts.splice(i,1)}}}
{const _t=opnTick;opnTick=function(dt){const r=_t.apply(this,arguments);try{ohpTick(dt);ohpBolts(dt)}catch(x){console.warn('ohp',x)}return r}}
/* when the danger starts and stops */
{const _s=opnStairs;opnStairs=function(){ohpStop(false);return _s.apply(this,arguments)}}
{const _e=opnEscape;opnEscape=function(next){const r=_e.apply(this,arguments);const R=OPN.R;
  /* the life bar appears as soon as she is out of the wardrobe and the first hint shows */
  const w=()=>{if(OPN.ab||!OPN.esc)return;if(CS.active)return setTimeout(w,200);if(R)ohpStart(()=>({p:R.L(.3,0,-2.5),face:-Math.PI/2,s:R.L(.78,0,2.6)}))};setTimeout(w,300);return r}}
{const _h=opnThrowHint;opnThrowHint=function(next){const r=_h.apply(this,arguments);if(!OHP.on&&OPN.street){const sp=opnStreetSpot();const st=sp.p.clone();ohpStart(()=>({p:st.clone(),face:Math.PI/2,s:st.clone().add(V3(5.2,0,.6))}))}return r}}
{const _f=opnFinalThrow;opnFinalThrow=function(){ohpStop(false);return _f.apply(this,arguments)}}
{const _w=opnWalkCry;opnWalkCry=function(){ohpStop(true);return _w.apply(this,arguments)}}
{const _c=opnEscClean;opnEscClean=function(){ohpStop(true);OHP.dead=0;OPN.lockMove=0;try{ohpUI().dn.classList.remove('on')}catch(x){}return _c.apply(this,arguments)}}
/* the child never blinks: the damage-flicker of the main game (invulnerability frames) was making her flash on and off in the flat */
{const _t=opnTick;opnTick=function(dt){const r=_t.apply(this,arguments);if(OPN.child||OPN.esc){if(P.invuln<4)P.invuln=4.2}return r}}
{const _sc=opnSetChild;opnSetChild=function(on){const r=_sc.apply(this,arguments);if(!on&&P.invuln>=4&&P.invuln<=4.3)P.invuln=0;return r}}
{const _c=opnEscClean;opnEscClean=function(){const r=_c.apply(this,arguments);if(P.invuln>=4&&P.invuln<=4.3)P.invuln=0;return r}}
/* the child carries her light cupped in her left hand (not floating in front of her chest) */
function opnKidHand(){const e=W.g.userData.gs;if(!e||e.pending||e.key!=='kid'||!e.tb)return null;const hb=e.tb.LeftHand||e.tb.mixamorigLeftHand;if(!hb)return null;const v=V3();hb.getWorldPosition(v);
  const f=V3(Math.sin(P.face),0,Math.cos(P.face));return v.addScaledVector(f,.04).add(V3(0,.05,0))}
{const _t=opnTick;opnTick=function(dt){const r=_t.apply(this,arguments);try{const L=OPN.light;if(L&&OPN.child&&!OPN.lightAt&&W.g.visible&&!(typeof FT!=='undefined'&&FT.on)){const h=opnKidHand();if(h)L.position.lerp(h,Math.min(1,dt*18))}}catch(x){}return r}}
/* Grandma's words mid-fight are a thought, not a cutscene: the game keeps running, the colour drains a little,
   her voice comes soft and far (filtered, roomy), her words float in italics, and the light in Maëlle's hand answers */
function opnThought(text,who,dur){let t=$('opnTh');if(!t){const st=document.createElement('style');st.textContent=`#opnTh{position:fixed;left:50%;top:38%;transform:translate(-50%,-50%);z-index:33;pointer-events:none;max-width:min(80vw,720px);text-align:center;opacity:0;transition:opacity 1s ease,filter 1.4s ease;filter:blur(6px);font:italic 500 clamp(18px,2.3vw,30px)/1.35 Georgia,'Times New Roman',serif;color:#fff3dc;text-shadow:0 0 18px rgba(255,190,110,.55),0 2px 10px rgba(0,0,0,.85);letter-spacing:.01em}#opnTh.on{opacity:1;filter:blur(0)}#opnTh small{display:block;margin-top:10px;font:600 10px/1 Outfit,system-ui;letter-spacing:.42em;font-style:normal;color:rgba(255,220,170,.7)}`;document.head.appendChild(st);t=document.createElement('div');t.id='opnTh';document.body.appendChild(t)}
  t.innerHTML=`“${text}”${who?`<small>${who.toUpperCase()}</small>`:''}`;t.classList.remove('on');void t.offsetWidth;t.classList.add('on');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('on'),(dur||3.6)*1000);
  const k=typeof VO_MAP!=='undefined'&&VO_MAP[text];const play=()=>{const b=CLIP.buf[k];if(!b||!AC)return;try{const s=AC.createBufferSource();s.buffer=b;const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=3200;lp.Q.value=.3;
      const hp=AC.createBiquadFilter();hp.type='highpass';hp.frequency.value=160;const g=AC.createGain();g.gain.value=.95;const dl=AC.createDelay(1);dl.delayTime.value=.085;const fb=AC.createGain();fb.gain.value=.22;const wet=AC.createGain();wet.gain.value=.35;
      s.connect(hp);hp.connect(lp);lp.connect(g);g.connect(master);lp.connect(dl);dl.connect(fb);fb.connect(dl);dl.connect(wet);wet.connect(master);s.start()}catch(x){}};
  if(k){if(CLIP.buf[k])play();else try{const p=voLoad(k);if(p&&p.then)p.then(play)}catch(x){}}}
/* Grandma's words: Maëlle does not stop. Time slows for a few seconds, the colours turn cold, the smoke holds back and cannot
   touch her (OHP.thought), her words float in italics, and the light in her hand answers. Then the colours warm up again. */
function ohpColdTint(on){let t=$('ohpTint');if(!t){t=document.createElement('div');t.id='ohpTint';t.style.cssText='position:fixed;inset:0;z-index:4;pointer-events:none;opacity:0;transition:opacity 1.1s ease;background:radial-gradient(ellipse at 50% 55%,rgba(120,170,255,.10) 20%,rgba(16,30,70,.46) 100%);mix-blend-mode:normal';document.body.appendChild(t)}t.style.opacity=on?'1':'0'}
opnGrandmaEcho=function(next){if(OPN.ab)return;const S=SMK.S;x5Hint('');OHP.thought=1;OHP.inv=99;OHP.wind=0;OHP.lunge=null;for(const b of OHP.bolts)scene.remove(b.o);OHP.bolts=[];OPN.kb=null;
  try{const d=V3(S.g.position.x-P.pos.x,0,S.g.position.z-P.pos.z);if(d.length()<5){d.normalize();S.g.position.x=P.pos.x+d.x*5;S.g.position.z=P.pos.z+d.z*5}}catch(x){}
  if(S)S.aT=.7;ohpColdTint(true);try{CK3.slow=4.2;CK3.slowK=.55}catch(x){}
  after(.3,()=>opnThought('It always finds its way home. Just like you.','Grandma',3.8));
  const t0=performance.now();const iv=setInterval(()=>{if(OPN.ab){clearInterval(iv);return}const k=Math.min(1,(performance.now()-t0)/4200);OPN.orbBoost=k*2.6;if(OPN.light)OPN.light.scale.setScalar(.55+k*.55);if(k>=1)clearInterval(iv)},50);
  setTimeout(()=>{if(OPN.ab)return;ohpColdTint(false);if(S)S.aT=1;OHP.thought=0;OHP.inv=1.6;OHP.cd=Math.max(OHP.cd,2.4);try{sx('ofsparkle',.7,null,{rate:.85})}catch(x){}if(OPN.light)SP.emit(OPN.light.position.clone(),{n:40,c0:0xffffff,c1:0xffb040,speed:1.6,life:.9,s0:.2,s1:.02});
    try{epSay('@','Please... please work.',1)}catch(x){}after(1.2,()=>{if(!OPN.ab)opnThrowHint(next)})},4400)};
/* (no more automatic turning toward the smoke: you have to face it yourself, see zz_kid) */

{const _sc=opnSetChild;opnSetChild=function(){OPN.kcam=null;return _sc.apply(this,arguments)}}
