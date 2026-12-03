/* ================= Maëlle against the Crown's Maëlle: a void surge, then a fire finisher =================
   1. At the end of her life bar the mirror does not fall at once: a void surge (in game, no cutscene) gives her back 13%.
      You must bring her down a second time.
   2. The finisher uses Maëlle's real fireball (plasma core, ribbon, flare), thrown in slow motion.
   3. The mirror is hit, screams "NOOO", breaks up in a kinetic fade (glitching, colour split, smoke), groans, and is gone;
      the Crown comes back out of her and lashes out, then flees (the existing ending continues from there).
   4. The fight music keeps going through all of it. */
const XF2={surge:0,keep:null};
/* the music: hold the track that was playing when the ending started */
/* (the old hold went through the generic boss track, which is why another music started when she fell: now the mirror fight's own
   track is held through the whole ending, then it fades out slowly into London's music) */
{const _mw=muWant;muWant=function(){if(XF2.keep&&started&&MODE!=='open'){const t=bmTrack('mus_b_mirror');if(t.ok)return 'mus_b_mirror'}return _mw.apply(this,arguments)}}
{const _mt=muTick;muTick=function(dt){const r=_mt.apply(this,arguments);try{if(XF2.rel){const k=(performance.now()-XF2.rel)/7000;const t=BM.tr.mus_b_mirror;if(k>=1||!t)XF2.rel=0;else if(t.playing)t.v=Math.max(t.v,1-k)}}catch(x){}return r}}
/* in the fight, not at her death: when she is down to her last 1% she surges back to 16%. Time slows a little for a breath,
   Maëlle keeps control (slowed with everything else), the surge pushes her back */
function xf2Surge(m){XF2.surge=1;XO.endT=0;m.invuln=true;m.busy=1.4;const c=eCenter(m);const want=Math.round(m.maxhp*.16);try{CK3.slow=1.9;CK3.slowK=.42}catch(x){}
  try{x5Banner('VOID SURGE','SHE WILL NOT FALL SO EASILY','#c08aff',1.5)}catch(x){}try{sx('dcharge',.9,null,{rate:.8})}catch(x){}
  try{m.m.actor.setBase('Spell_Simple_Idle_Loop',.1)}catch(x){}P.shake=Math.max(P.shake,.6);
  /* a black-violet implosion, then the burst that pushes Maëlle back */
  for(let i=0;i<3;i++)after(i*.12,()=>{try{ring(V3(c.x,groundAt(c.x,c.z)+.1,c.z),i%2?0x8a40ff:0x120418,8-i*2,1,.5)}catch(x){}});
  const t0=performance.now();const iv=setInterval(()=>{const k=Math.min(1,(performance.now()-t0)/1100);m.hp=Math.max(m.hp,Math.round(m.maxhp*m.hpFloor+(want-m.maxhp*m.hpFloor)*k));
    for(let i=0;i<3;i++){const a=Math.random()*6.28,r=3-k*2.6;SM.emit(V3(c.x+Math.cos(a)*r,c.y+rand(-.5,1.2),c.z+Math.sin(a)*r),{c0:0x2a0a4a,c1:0x020004,s0:.6,s1:1.8,life:.6,a:.7,speed:-2})}
    if(k>=1){clearInterval(iv);m.hp=want;m.invuln=false;try{m.m.actor.setBase('Idle_Loop',.3)}catch(x){}try{SPX.shock(c,0xa060ff,.5,9,.5)}catch(x){}flash(c,0x9a50ff,18);sx('impact',.7,null,{rate:.7});
      const d=V3(P.pos.x-c.x,0,P.pos.z-c.z);const L=d.length()||1;if(L<7){P.pos.addScaledVector(d,(7-L)/L*.6)}SP.emit(c,{n:140,c0:0xffffff,c1:0x7a30ff,speed:14,life:.8,s0:.6,s1:.04})}},33)}
/* the ending itself no longer triggers the surge (that made it look like she surged while dying); it only holds the music */
{const _xe=xoEnd;xoEnd=function(){if(XO.mir)XF2.keep=1;return _xe.apply(this,arguments)}}
/* the surge belongs to the last stretch of the fight: once the final phase is on (after your second limit breaker) and her bar is
   nearly empty (3%), she surges back to 16% in game. It is checked before the rest of the fight logic, so it always comes before
   the 1.6% that ends the fight. Only once per fight. */
{const _st=xmSagaTick;xmSagaTick=function(dt){try{const m=XO.mir,B=XO.bk;if(m&&!m.dead&&B&&B.x2&&!XF2.surge&&!CS.active&&!XO.fc&&!m.invuln&&XO.ph===2&&m.hp<=m.maxhp*.03+1){xf2Surge(m);return}}catch(x){}return _st.apply(this,arguments)}}
{const _g=xoMirrorGo;xoMirrorGo=function(){XF2.surge=0;return _g.apply(this,arguments)}}
/* the finisher */
xoFinishShots=function(C){const {p,hp,dir,sd,m}=C;const S={};const body=h=>headOf(p,h);const hand=()=>{let v=null;try{v=V3();W.orb.getWorldPosition(v)}catch(x){v=headOf(P.pos,1.25).addScaledVector(dir,-.55)}return v};
  const mats=()=>{if(S.mats)return S.mats;S.mats=[];if(m&&m.m&&m.m.g)m.m.g.traverse(o=>{if(o.isMesh&&o.material&&!Array.isArray(o.material)){const n=o.material.clone();if(n.emissive===undefined)return;n.transparent=true;o.material=n;S.mats.push(n)}});return S.mats};
  const cv=renderer.domElement;
  return[
    /* over her shoulder, time slows: her fire gathers, and she throws her fireball */
    {dur:3.4,fov:46,cut:true,cam:k=>{const e=k*k*(3-2*k);return{pos:V3(hp.x+dir.x*(2.7-e*.7)+sd.x*1.15,1.95-e*.2,hp.z+dir.z*(2.7-e*.7)+sd.z*1.15),look:body(1.2)}},
      onStart:()=>{CS.speed=.55;P.face=Math.atan2(p.x-P.pos.x,p.z-P.pos.z);P.heroAnim='Spell_Simple_Idle_Loop';try{ftVig(true)}catch(x){}try{sx('olcharge',.8,null,{rate:.9})}catch(x){}try{sfx.fire()}catch(x){}
        try{cv.animate([{filter:'saturate(1)'},{filter:'saturate(.65) contrast(1.12)'}],{duration:900,fill:'forwards'})}catch(x){}},
      update:(dt,k)=>{const h=hand();if(k<.38){if(Math.random()<.9)FL.emit(h,{n:3,c0:0xfff0b0,c1:0xff4000,s0:.5+k*2,s1:.05,life:.3,speed:1});for(let i=0;i<2;i++){const a=Math.random()*6.28,r=1.6;const q=h.clone().add(V3(Math.cos(a)*r,rand(-.4,.8),Math.sin(a)*r));SP.emit(q,{n:1,c0:0xffffff,c1:0xff8020,s0:.15,s1:.02,life:.35,dir:h.clone().sub(q).multiplyScalar(2.6)})}}
        if(k>=.38&&!S.fb){S.fb=1;P.heroAnim='Spell_Simple_Shoot';try{sx('fireball',1,null,{rate:.8})}catch(x){}try{sx('olrel',.5,null,{rate:.8})}catch(x){}x5Punch(12,.4);
          try{ftBall(h,body(1.1),1.05,()=>{S.hit=1})}catch(x){S.hit=1}}
        if(S.hit&&!S.boom){S.boom=1;const t=body(1.1);try{SPX.blast(t,7,0xff8a2a,0x2a1208)}catch(x){}try{SPX.shock(t,0xffffff,.5,14,.7)}catch(x){}flash(t,0xffc060,40);x5Impact(150,.2);P.shake=1.6;
          try{sfx.boom()}catch(x){}sx('impact',1,null,{rate:.75});sx('mmno',1,null,{wet:.25});try{m.m.actor.setBase('Hit_Knockback',.05)}catch(x){}
          FL.emit(t,{n:90,c0:0xfff0b0,c1:0xff3000,s0:3,s1:.4,life:.9,speed:9});SP.emit(t,{n:200,c0:0xffffff,c1:0xffa040,speed:16,life:1,s0:.5,s1:.03})}}},
    /* close on her: she glitches, splits, burns away into smoke; the crown knots itself out of what is left */
    {dur:3.8,fov:42,cut:true,cam:k=>{const a=.6+k*.9;return{pos:V3(p.x+Math.cos(a)*3.6*dir.x-Math.sin(a)*3.6*sd.x,1.5+k*.4,p.z+Math.cos(a)*3.6*dir.z-Math.sin(a)*3.6*sd.z),look:body(1.2+k*.3)}},
      onStart:()=>{CS.speed=.8;try{ftVig(false)}catch(x){}try{cv.animate([{filter:'saturate(.65) contrast(1.12)'},{filter:'none'}],{duration:700,fill:'forwards'})}catch(x){}try{ftKinetic()}catch(x){}after(.5,()=>sx('mmargh',1,null,{wet:.3}));try{m.m.actor.setBase('Hit_Chest',.1)}catch(x){}},
      update:(dt,k)=>{if(k>.97)CS.speed=1;const g=m&&m.m&&m.m.g;const burn=Math.min(1,k/.6);
        if(g&&!S.gone){/* glitch: jitter, squash, colour flicker between red and violet, fading in steps */
          g.position.x=p.x+(Math.random()-.5)*.12*burn;g.position.z=p.z+(Math.random()-.5)*.12*burn;g.scale.set(1+(Math.random()-.5)*.08*burn,1-(Math.random()*.06)*burn,1);
          const fl=Math.random()<.5;for(const n of mats()){n.emissive.setRGB(1.3*burn,(fl?.45:.25)*burn,.03*burn);n.emissiveIntensity=1+burn*3;n.opacity=Math.max(0,1-Math.pow(Math.max(0,k-.25)/.4,1.5))*(Math.random()<.15*burn?.35:1)}
          /* she burns: flames climb her from the feet up, embers and ash rise */const fy=Math.min(2,k*3.2);for(let i=0;i<4;i++)FL.emit(body(rand(0,fy)).add(V3(rand(-.45,.45),0,rand(-.45,.45))),{n:2,c0:0xfff0b0,c1:0xff2a00,s0:.9+burn,s1:.1,life:.55,speed:1.2,up:3.2});
          if(Math.random()<.7)SM.emit(body(rand(.8,2.2)).add(V3(rand(-.5,.5),0,rand(-.5,.5))),{c0:0x2a1a14,c1:0x050302,s0:.8,s1:3.2,life:1.6,a:.45,speed:1,up:2});
          if(Math.random()<.8)SP.emit(body(rand(0,1.9)).add(V3(rand(-.4,.4),0,rand(-.4,.4))),{n:3,c0:0xffe090,c1:0xff2a00,speed:1.6,up:3,life:.7,s0:.4,s1:.02})}
        if(k>=.66&&!S.gone){S.gone=1;try{scene.remove(m.m.g)}catch(x){}m.dead=true;XO.mir=null;flash(body(1.2),0xff8030,30);FL.emit(body(1),{n:120,c0:0xfff0b0,c1:0xff2a00,s0:2.6,s1:.3,life:1,speed:6,up:3});SP.emit(body(1),{n:160,c0:0xffffff,c1:0xff7020,speed:9,life:1.4,s0:.3,s1:.02,up:2});sx('cageform',.8);P.shake=1;
          SM.emit(body(1.2),{n:80,c0:0x140a1c,c1:0x000000,s0:2,s1:7,life:2,a:.75,speed:6});const f=xcFig(1);f.g.position.copy(p);f.set('ball');f.cyc=.25;f.g.scale.setScalar(.05);C.setFig(f);S.fig=f;try{f.burst(1.2)}catch(x){}}
        if(S.fig){const q=clamp((k-.66)/.34,0,1),e=1-Math.pow(1-q,3);S.fig.g.scale.setScalar(.05+e*.95);S.fig.g.position.y=p.y+e*.4;S.fig.g.rotation.y+=dt*(4-e*3)}}}]};
/* once the whole ending is over, the music may stop as it used to */
{const _ec=endCutscene;endCutscene=function(){const r=_ec.apply(this,arguments);if(XF2.keep&&!CS.active&&!XF2.relT)XF2.relT=setTimeout(()=>{XF2.relT=0;if(CS.active)return;XF2.keep=null;XF2.rel=performance.now()},4000);return r}}
/* the fight music starts handing over to London earlier: as soon as the Crown has fled and Kaen speaks, not after the scene */
{const _mt=muTick;muTick=function(dt){try{if(XF2.keep&&!XF2.rel&&CS.active){const s=CS.shots[CS.i];if(s&&typeof XL3!=='undefined'&&s.text===XL3.kw_16){XF2.keep=null;XF2.rel=performance.now()}}}catch(x){}return _mt.apply(this,arguments)}}
