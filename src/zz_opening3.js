/* ================= the first time it works: an epic throw, then the walk, the cry, the echo, and the film =================
   In game, not a cutscene: time drags, the camera slips behind her shoulder, the little light swells into a sun in her
   hands, and she throws a fireball bigger than any spell she will ever cast. The shadow breaks; only its flight into
   the sky is a short cinematic. Then she walks, crying for her grandmother; her voice echoes into silence, the world
   blurs, a rush of light, and the Higgsfield film surfaces slowly out of the blur. */
const FT={on:0};
function ftVig(on){let v=$('ftVig');if(!v){v=document.createElement('div');v.id='ftVig';v.style.cssText='position:fixed;inset:0;z-index:57;pointer-events:none;opacity:0;transition:opacity .8s;background:radial-gradient(ellipse at 50% 55%,rgba(0,0,0,0) 50%,rgba(0,0,0,.28) 85%,rgba(0,0,0,.5) 100%)';document.body.appendChild(v)}v.style.opacity=on?'1':'0'}
function ftBall(from,to,dur,done){const g=new THREE.Group();const core=new THREE.Mesh(SPX_SPH(),SPX.orbMat(0xfff6dc,0xff6a10));core.scale.setScalar(1.25);g.add(core);
  const fl=SPX.flare(0xffd090,9,.95);g.add(fl);const fl2=SPX.flare(0xffffff,3.2,1);g.add(fl2);g.position.copy(from);scene.add(g);let pos=from.clone();
  try{SPX.ribbon(()=>pos,{a:0xfff0c0,b:0xff4a00,w:1.6,n:34,alive:()=>!!g.parent})}catch(x){}
  infernoLight.color.setHex(0xffa040);infernoLight.distance=40;
  addFx(g,dur,(f,k)=>{const e=k*k*(3-2*k);pos=from.clone().lerp(to,e);pos.y+=Math.sin(k*Math.PI)*1.2;g.position.copy(pos);core.material.uniforms&&(core.material.uniforms.uT.value=f.t*3);fl.material.rotation+=.2;
    infernoLight.position.copy(pos);infernoLight.intensity=8;FL.emit(pos.clone(),{n:9,c0:0xfff0b0,c1:0xff2a00,s0:3,s1:.3,life:.5,speed:3.5,jitter:.6});FL.emit(pos.clone(),{n:3,c0:0xffc060,c1:0x801000,s0:1.6,s1:.2,life:.8,speed:.6,up:1.5});SP.emit(pos.clone(),{n:2,c0:0xffffff,c1:0xffa040,speed:2,life:.5,s0:.3,s1:.02})},
    ()=>{infernoLight.intensity=0;done&&done(to)});return g}
function SPX_SPH(){if(!FT.sph)FT.sph=new THREE.SphereGeometry(1,32,24);return FT.sph}
opnFinalThrow=function(next){if(OPN.ab)return;const S=SMK.S;if(!S){opnToFilm(next);return}FT.on=1;S.auto=0;shdShape(S,'crown');OPN.lockMove=1;x5Hint('');
  const L=OPN.light;const f=()=>V3(Math.sin(P.face),0,Math.cos(P.face));const face=Math.atan2(S.g.position.x-P.pos.x,S.g.position.z-P.pos.z);
  /* 1. charge: in game, everything slows, the light swells, the world leans in */
  FT.cam={k:0};ftVig(true);try{sx('olcharge',1,null,{wet:.3})}catch(x){}try{sx('riser',.45,null,{rate:.8})}catch(x){}P.heroAnim='Spell_Simple_Idle_Loop';
  const t0=performance.now();const hand=()=>headOf(P.pos,.62).addScaledVector(f(),.32);
  FT.ck=0;FT.full=0;FT.rel=0;let lastT=performance.now();/* runs in the frame loop (not a timer), so the light and the camera move in step with the picture */const charge=FT.chargeFn=()=>{if(OPN.ab){FT.chargeFn=null;return}/* she focuses only while 1 (or the spell button) is held; let go when it is full to throw */const held=!self.KSP||KSP.held;const now=performance.now(),ddt=Math.min(.25,(now-lastT)/1000);lastT=now;FT.ck=Math.max(0,Math.min(1,FT.ck+(held?ddt/1.5:-ddt/2.2)));const k=FT.ck;if(k>=1&&!FT.full){FT.full=performance.now();try{sx('ofsparkle',.8,null,{rate:1.2})}catch(x){}}
    /* she settles toward the Crown gently (she is already facing it); the camera is never yanked around */P.face=lerpAngle(P.face,face,.08);if(self.KSP)KSP.ring=k;FT.cam.k=k;S.slow=.25;
    if(L){L.visible=true;L.position.copy(hand());L.scale.setScalar(.5+k*k*1.25)}OPN.orbBoost=1+k*4;
    for(let i=0;i<2;i++){const a=Math.random()*6.28,r=2.4+Math.random()*1.5,p=hand().add(V3(Math.cos(a)*r,rand(-.4,1.6),Math.sin(a)*r));SP.emit(p,{n:1,c0:0xffffff,c1:0xffb050,s0:.18,s1:.02,life:.45,dir:hand().sub(p).multiplyScalar(2.2),dirJ:.1})}
    if(k>.5&&Math.random()<.15)FL.emit(hand(),{n:3,c0:0xfff0c0,c1:0xff6010,s0:.6,s1:.05,life:.3,speed:1.2});
    if(k>.25&&Math.random()<.5)FL.emit(hand(),{n:2+(k*3|0),c0:0xfff0b0,c1:0xff3a00,s0:.4+k*1.1,s1:.05,life:.35,speed:1.4,up:1.2});
    if(FT.full&&(!held||performance.now()-FT.full>2500)){FT.chargeFn=null;if(self.KSP)KSP.ring=0;release()}};
  /* 2. release: the fireball */
  const release=()=>{if(OPN.ab)return;FT.rel=1;try{x5Hint('')}catch(x){}P.heroAnim=null;try{W.a.fire('Spell_Simple_Shoot',.7)}catch(x){}if(L)L.visible=false;try{sx('olrel',1.1,null,{wet:.3})}catch(x){}try{sx('fireball',.35,null,{rate:.7})}catch(x){}P.shake=.5;
    const from=hand(),to=S.g.position.clone().add(V3(0,1.3*S.sc,0));FT.cam.follow=1;
    ftBall(from,to,.62,(p)=>impact(p))};
  /* 3. impact: the shadow breaks apart */
  const impact=p=>{if(OPN.ab)return;S.slow=1;try{SPX.blast(p,9,0xff8a2a,0x2a1208)}catch(x){}try{SPX.shock(p,0xffffff,.5,16,.8);SPX.shock(V3(p.x,groundAt(p.x,p.z)+.1,p.z),0xffc060,1,22,1.1)}catch(x){}
    try{sx('olimp',1.15,null,{wet:.35})}catch(x){}try{sx('impact',.4,null,{rate:.55})}catch(x){}
    SP.emit(p,{n:120,c0:0xffffff,c1:0xffa040,speed:14,life:1.2,s0:.4,s1:.02});FL.emit(p,{n:40,c0:0xfff0b0,c1:0xff3000,s0:3.4,s1:.4,life:.8,speed:8});
    P.shake=1.8;opnFlash(420,'#fff1cc');try{vib&&vib([80,40,160])}catch(x){}shdBurst(S);S.fly={v:V3(rand(-2,2),11,-7)};FT.cam.follow=0;ftVig(false);
    after(.55,()=>flee())};
  /* 4. a quick cinematic: the shadow streaks over the rooftops, the eyes last */
  const flee=()=>{if(OPN.ab)return;OPN.lockMove=0;FT.cam=null;const bp=P.pos.clone();
    playCutscene([{dur:2.4,fov:58,cut:true,cam:k=>({pos:headOf(bp,.35).addScaledVector(f(),-1.6).add(V3(Math.cos(P.face)*.9,0,-Math.sin(P.face)*.9)),look:S.g.position.clone().add(V3(0,.6,0)).lerp(headOf(bp,1),k*.15)}),
      onStart:()=>{},update:(dt,k)=>{if(Math.random()<.8)SM.emit(S.g.position.clone(),{c0:0x0c0814,c1:0x020104,s0:1.2,s1:3,life:1.2,a:.5*(1-k),speed:.6})}}],
    ()=>{if(OPN.ab)return;FT.on=0;opnWalkCry(next)})}};
/* during the charge and the throw, the camera drifts to her shoulder; she cannot move */
{const _uc=updateCamera;updateCamera=function(dt){const r=_uc.apply(this,arguments);try{if(FT.cam&&!CS.active&&SMK.S){const k=FT.cam.k||0,f=V3(Math.sin(P.face),0,Math.cos(P.face)),sd=V3(Math.cos(P.face),0,-Math.sin(P.face));
    const want=headOf(P.pos,.95+(1-k)*.4).addScaledVector(f,-1.6-(1-k)*1.6).addScaledVector(sd,.55);camera.position.lerp(want,Math.min(1,dt*3));
    const lk=FT.cam.follow?SMK.S.g.position.clone().add(V3(0,1.2*SMK.S.sc,0)):headOf(P.pos,.7).addScaledVector(f,3).lerp(SMK.S.g.position.clone().add(V3(0,1.2,0)),.6);camera.lookAt(lk);
    const fv=60-k*14;if(Math.abs(camera.fov-fv)>.2){camera.fov=lerp(camera.fov,fv,Math.min(1,dt*4));camera.updateProjectionMatrix()}}}catch(x){}return r}}
{const _up=updatePlayer;updatePlayer=function(dt){if(OPN.lockMove){const p=P.pos.clone();const r=_up.apply(this,arguments);P.pos.x=p.x;P.pos.z=p.z;return r}return _up.apply(this,arguments)}}
/* the shadow moves in slow motion while she charges */
{const _st=shdTick;shdTick=function(S,dt){return _st.call(this,S,dt*(S&&S.slow?S.slow:1))}}

/* ---------- the walk and the cry: her voice echoes into silence, the world blurs, a rush, the film ---------- */
function ftEcho(key,vol){try{if(!AC)return;const go=b=>{if(!b)return;const s=AC.createBufferSource();s.buffer=b;const dry=AC.createGain();dry.gain.value=vol||1;s.connect(dry);dry.connect(master);
    const dl=AC.createDelay(2);dl.delayTime.value=.34;const fb=AC.createGain();fb.gain.value=.52;const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2600;const wet=AC.createGain();wet.gain.value=.55*(vol||1);
    s.connect(dl);dl.connect(lp);lp.connect(fb);fb.connect(dl);lp.connect(wet);wet.connect(master);s.start()};if(CLIP.buf[key])go(CLIP.buf[key]);else{const p=clipLoad(key);p&&p.then&&p.then(go)}}catch(x){console.warn('echo',x)}}
/* the ending of the escape: the Crown, high in the sky, throws a purple spell into the night and the prison walls rise
   around Paris (the same walls as in the game). Maëlle sinks down, hands to her face, and cries for her grandmother;
   the camera rises away from her, so each cry is further away and softer (no echo), the world blurs, and the film comes */
function ftCry(vol,lp,tail){const b=CLIP.buf.op_k4;const go=b=>{if(!b||!AC)return;try{const s=AC.createBufferSource();s.buffer=b;const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=lp;f.Q.value=.4;
    const g=AC.createGain();g.gain.value=vol;s.connect(f);f.connect(g);g.connect(master);/* tail: only the last call of her name, softer, so it does not sound like a repeat */if(tail)s.start(0,b.duration*.55);else s.start();FT.cries=(FT.cries||[]);FT.cries.push(s)}catch(x){}};if(b)go(b);else try{const p=voLoad('op_k4');if(p&&p.then)p.then(go)}catch(x){}}
/* the point on the nearest prison wall, to look at while it rises */
function ftWallPt(st){try{const{x0,x1,z0,z1}=WB;const c=[[x0,st.z,st.x-x0],[x1,st.z,x1-st.x],[st.x,z0,st.z-z0],[st.x,z1,z1-st.z]].sort((a,b)=>a[2]-b[2])[0];return V3(c[0],0,c[1])}catch(x){return V3(st.x+100,0,st.z)}}
function ftWalls(){try{prisonWall()}catch(x){}OPN.pwShow=1;const W0=PW.walls;if(!W0.length)return;const t0=performance.now();for(const w of W0){w.visible=true;w.scale.y=.001;w.userData.y0=w.userData.y0||w.position.y}
  const iv=setInterval(()=>{const k=Math.min(1,(performance.now()-t0)/3200),e=1-Math.pow(1-k,3);for(const w of W0){w.visible=!!OPN.pwShow;w.scale.y=Math.max(.001,e);w.position.y=-2+(w.userData.y0+2)*e}if(k>=1||!OPN.pwShow)clearInterval(iv)},33)}
{const _pb=pmBarrierTick;pmBarrierTick=function(){const r=_pb.apply(this,arguments);try{if(OPN.pwShow)for(const w of PW.walls)w.visible=true}catch(x){}return r}}
function opnWalkCry(next){if(OPN.ab)return;const cv=renderer.domElement;const S=SMK.S;const st=P.pos.clone();const f=()=>V3(Math.sin(P.face),0,Math.cos(P.face)),sd=()=>V3(Math.cos(P.face),0,-Math.sin(P.face));
  try{sxStop('opnShd',1.5)}catch(x){}try{FT.mg=master.gain.value}catch(x){}const sky=()=>S&&S.g.parent?S.g.position.clone():headOf(st,30);
  playCutscene([
    /* the purple spell into the sky, the walls come up all around the city */
    {dur:4.6,fov:60,cut:true,cam:k=>{const e=k*k*(3-2*k);const wl=ftWallPt(st);const d=V3(wl.x-st.x,0,wl.z-st.z).normalize();return{pos:headOf(st,1.1+e*.6).addScaledVector(d,-5.5).add(V3(d.z*1.4,0,-d.x*1.4)),look:sky().lerp(V3(wl.x,40,wl.z),Math.min(1,.25+e*1.1))}},
      onStart:()=>{P.heroAnim='Idle_Loop';after(.5,()=>{const a=sky(),b=a.clone().add(V3(rand(-6,6),70,rand(-6,6)));try{lightning(a,b,0xa050ff)}catch(x){}try{flash(b,0xb070ff,60)}catch(x){}try{sx('thunder',.7)}catch(x){}try{sx('cackle',.45,null,{rate:.7})}catch(x){}
          SP.emit(a,{n:120,c0:0xffffff,c1:0x8030ff,speed:10,life:1,s0:.6,s1:.05})});
        after(1.2,()=>{ftWalls();try{sx('cageform',1,null,{wet:.4})}catch(x){}try{sx('riser',.5,null,{rate:.6})}catch(x){}P.shake=.25})}},
    /* she sinks down and cries; the camera rises away from her, her voice goes small and far */
    {dur:7.6,fov:48,cut:true,cam:k=>{const e=k*k*(3-2*k);return{pos:headOf(st,.9+e*7.5).addScaledVector(f(),2.3+e*5.5).addScaledVector(sd(),.7+e*1.5),look:headOf(st,.45)}},
      onStart:()=>{P.face+=Math.PI;P.heroAnim='Crouch_Idle_Loop';cv.style.transition='filter 4.6s ease-in';
        const tok=FT.tok=(FT.tok||0)+1;const ok=()=>FT.tok===tok&&CS.active&&!OPN.ab;
        after(.5,()=>{if(ok())ftCry(1,9000)});after(3.6,()=>{if(ok())ftCry(.4,1800,true)});
        try{const t=AC.currentTime;master.gain.cancelScheduledValues(t);master.gain.setValueAtTime(master.gain.value,t);master.gain.linearRampToValueAtTime(master.gain.value*.85,t+3.5);master.gain.linearRampToValueAtTime(0,t+7.2)}catch(x){}
        after(3.4,()=>{if(ok())cv.style.filter='blur(14px) brightness(1.2) saturate(.6)'})},
      update:(dt,k)=>{/* small sobs */try{W.g.position.y=P.pos.y+Math.max(0,Math.sin(performance.now()*.011))*.025}catch(x){}if(k>.86&&!FT.kin){FT.kin=1;ftKinetic()}}}],
  ()=>{if(OPN.ab)return;P.heroAnim=null;OPN.pwShow=0;opnSoftFilm(next)})}
/* the kinetic beat: a soft rush of light streaks toward the centre */
function ftKinetic(){let k=$('ftKin');if(!k){k=document.createElement('div');k.id='ftKin';k.style.cssText='position:fixed;inset:-20%;z-index:58;pointer-events:none;opacity:0;mix-blend-mode:screen;background:repeating-conic-gradient(from 0deg at 50% 50%,rgba(255,236,200,.0) 0deg,rgba(255,236,200,.16) 1.2deg,rgba(255,236,200,0) 3deg);-webkit-mask:radial-gradient(circle,transparent 8%,#000 60%);mask:radial-gradient(circle,transparent 8%,#000 60%)';document.body.appendChild(k)}
  k.getAnimations&&k.getAnimations().forEach(a=>a.cancel());k.animate([{opacity:0,transform:'scale(1.4) rotate(0deg)'},{opacity:1,transform:'scale(1) rotate(6deg)',offset:.55},{opacity:0,transform:'scale(.7) rotate(10deg)'}],{duration:1800,easing:'cubic-bezier(.3,.1,.2,1)',fill:'forwards'});
  const cv=renderer.domElement;cv.animate([{transform:'scale(1)'},{transform:'scale(1.12)'}],{duration:1800,easing:'cubic-bezier(.5,0,.2,1)',fill:'forwards'});try{sx('riser',.35,null,{rate:.6})}catch(x){}}
/* nothing from the cry may leak past it: stop pending cries and timers, the blur goes when the film is up */
function ftCryStop(){FT.tok=(FT.tok||0)+1;for(const s of FT.cries||[])try{s.stop()}catch(x){}FT.cries=[]}
function opnSoftFilm(next){if(OPN.ab)return;const cv=renderer.domElement;FT.kin=0;
  playFilm(()=>{try{cv.getAnimations().forEach(a=>a.cancel())}catch(x){}cv.style.transition='none';cv.style.filter='';/* the game's sound comes back slowly */try{const t=AC.currentTime;master.gain.cancelScheduledValues(t);master.gain.setValueAtTime(0,t);master.gain.linearRampToValueAtTime(FT.mg!=null?FT.mg:.9,t+3.2)}catch(x){}
      opnBlack(true,0);try{opnCardShow('','<span style="font-size:.34em;letter-spacing:.5em">Tonight</span>','',2.2)}catch(x){}after(2.4,()=>opnRoof(next))},
    {soft:true,onFirst:()=>{setTimeout(()=>{ftCryStop();try{cv.getAnimations().forEach(a=>a.cancel())}catch(x){}cv.style.transition='none';cv.style.filter='';if(!FILM.on)return;opnEscClean();const R=OPN.R;if(R)P.pos.copy(R.L(0,-40,0));W.g.visible=false;opnBlack(true,0)},2800)}})}
/* the old white flash path still exists as a fallback, the escape now ends with the walk */
opnToFilm=function(next){opnWalkCry(next)};
{const _a=opnAbort;opnAbort=function(){FT.on=0;FT.cam=null;OPN.lockMove=0;ftVig(false);try{renderer.domElement.style.filter='';renderer.domElement.getAnimations().forEach(a=>a.cancel())}catch(x){}try{if(FT.mg!=null){master.gain.cancelScheduledValues(AC.currentTime);master.gain.value=FT.mg}}catch(x){}return _a.apply(this,arguments)}}
/* ================= Grandma's scenes: wider framing and a little more motion =================
   Every in-flat cutscene before the wardrobe pulls the camera back (kept inside the room), opens the lens a bit,
   breathes like a handheld camera and punches in on each cut. The crack view, the escape and the street are untouched. */
const OKIN={fov:0,i:-1,kick:0,cs:null};
{const _uc=updateCutscene;updateCutscene=function(dt){camera.fov-=OKIN.fov;OKIN.fov=0;_uc.apply(this,arguments);
  try{const R=OPN.R;if(!R||!CS.active||MODE==='open'||OPN.esc||OPN.street||FT.on||(typeof FILM!=='undefined'&&FILM.on)||P.pos.y<R.fy-2)return;
    if(OKIN.cs!==CS.shots||OKIN.i!==CS.i){OKIN.cs=CS.shots;OKIN.i=CS.i;OKIN.kick=1}OKIN.kick=Math.max(0,OKIN.kick-dt/.5);
    {const cx=camera.position.x-OPN_F.x,cz=camera.position.z-OPN_F.z;if(Math.abs(cx)>R.W||Math.abs(cz)>R.D||camera.position.y>R.fy+R.H||camera.position.y<R.fy){OKIN.kick=0;return}}
    OKIN.fov=10;camera.fov+=OKIN.fov;camera.updateProjectionMatrix();
    
  }catch(x){}}}
{const _ec=endCutscene;endCutscene=function(){if(OKIN.fov){camera.fov-=OKIN.fov;OKIN.fov=0;camera.updateProjectionMatrix()}OKIN.i=-1;OKIN.cs=null;return _ec.apply(this,arguments)}}

/* smooth cameras in the opening: no handheld wobble in cutscenes, and only small shakes */
{const _uc=updateCutscene;updateCutscene=function(dt){const tt=performance.now()*.001;const r=_uc.apply(this,arguments);if(OPN.on&&CS.active){camera.position.x-=Math.sin(tt*1.1)*.04;camera.position.y-=Math.sin(tt*1.7)*.03;camera.lookAt(CS.look)}return r}}
{const _uc=updateCamera;updateCamera=function(dt){if(OPN.on&&P.shake>.18)P.shake=.18;return _uc.apply(this,arguments)}}
