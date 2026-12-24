/* ================= CHAPTER I: "FIND ME" =================
   No chase. Maëlle lands on the quay, Hakuko answers with two lines ("Then find me, little witch"), leaps for the rooftops and is
   gone; her pets crawl out of the smoke. Then the normal chapter: hunt monsters, and once enough of them are down (and she is
   level 5) Hakuko shows herself: a pillar of light somewhere near, she waits there, you walk up to her, she falls from the sky
   in a comet of fox-fire, and it is the normal boss fight. */

/* ---------- global slow motion for the big beats (the frame clock itself; also used by other chapters) ---------- */
const CK3={slow:0,slowK:1};
{const _fr=frame;frame=function(now){if(CK3.slow>0){const real=Math.min(.05,(now-last)/1000);CK3.slow-=real;last=now-(now-last)*CK3.slowK}return _fr.call(this,now)}}
function ck3Tint(on){let t=$('ck3Tint');if(!t){t=document.createElement('div');t.id='ck3Tint';t.style.cssText='position:fixed;inset:0;z-index:4;pointer-events:none;opacity:0;transition:opacity .35s;background:radial-gradient(ellipse at 50% 50%,rgba(200,226,255,.05) 30%,rgba(20,30,70,.42) 100%)';document.body.appendChild(t)}t.style.opacity=on?'1':'0'}
function ck3Streak(){}

/* ---------- the lines (voiced: Hakuko = Izumi, Maëlle = Blondie Intense) ---------- */
const HKL={hk_r1:'Haha! Look at you. The granddaughter of that pitiful old woman. My master fed on her light until there was nothing left.',hk_r2:'Enjoy your little illusion prison, witch. Nobody ever leaves it.',
  hm_r1:'Hey! You, in the mask! Who are you? What do you know about the clocks?',hm_r2:'Your master...? The Crown? Wait! Tell me what happened to her!',
  hk_f1:'Oh, you want the truth? Then find me, little witch.',hk_f2:'But first... my pets are hungry.',
  hk_i1:"Well, well. You found me. And you're still in one piece.",hm_i1:'No more games. What did your master do to my grandmother?',hk_i2:'Then come and take the truth from me, witch. If you can.',hk_lg:'Hahaha!'};
for(const k in HKL)VO_MAP[HKL[k]]=k;
const HK_SX=['hkbells','hkfire','hkfly','hkburst','hkpop','hkhop'];
for(const n of HK_SX)SX.sets[n]=1;
function hkTxt(k){return HKL[k]||(typeof XLO!=='undefined'&&XLO[k])||''}
function hkSx(n,v,o){try{sx(n,v,null,o)}catch(x){}}
function hkPre(){try{for(const k in HKL)voLoad(k);voLoad('op_m5')}catch(x){}try{for(const n of HK_SX)clipLoad(sxKey(n,0))}catch(x){}}
{const _r=opnRoof;opnRoof=function(){hkPre();return _r.apply(this,arguments)}}

/* HFD: the search. need = monsters to beat before she shows herself */
const HFD={on:0,need:8,from:0,said:0};
function hfdLeft(){return HFD.on?Math.max(0,HFD.need-(STATS.kills-HFD.from)):0}
function hkBurst(at,n,s){FL.emit(at,{n,c0:0xfff0b0,c1:0xff3010,s0:s||1.6,s1:.1,life:.7,speed:7,up:1.5});SP.emit(at,{n:n*2,c0:0xffffff,c1:0xff5020,speed:10,life:1,s0:.45,s1:.04})}

/* her eyes, wherever her body puts them (she stands almost three metres tall with her tails) */
function hkEyes(g){let hb=g.userData.hkHead;if(hb===undefined){hb=null;g.traverse(o=>{if(!hb&&o.isBone&&/^head$/i.test(o.name))hb=o});g.userData.hkHead=hb}if(!hb)return headOf(g.position,2.95);hb.updateWorldMatrix(true,false);const v=new THREE.Vector3().setFromMatrixPosition(hb.matrixWorld);v.y+=.12;return v}
/* cutscenes stay clean: no target ring, no "new spell" card over them (nor over a boss fight: it comes back after) */
{const _mt=muTick;muTick=function(dt){const r=_mt.apply(this,arguments);try{if(CS.active&&typeof tRing!=='undefined'&&tRing)tRing.visible=false;const c=$('tutCard');if(c){const h=(CS.active||bossRef)&&/New ·/.test(c.textContent)?'hidden':'';if(c.style.visibility!==h)c.style.visibility=h}}catch(x){}return r}}

/* ---------- on the quay: two lines, a leap, and her pets ---------- */
function opnChase(next){if(OPN.ab)return;const K=opnFox(),g=K.g;OPN.freeze=1;OPN.chase=null;P.flying=false;P.glide=false;hkPre();document.body.classList.add('opnHide');
  const f0=V3(Math.sin(P.face),0,Math.cos(P.face)),A=P.pos.clone().addScaledVector(f0,8.5);A.y=groundAt(A.x,A.z);g.position.copy(A);g.visible=true;g.rotation.set(0,Math.atan2(P.pos.x-A.x,P.pos.z-A.z),0);
  const kp=()=>g.position,toP=()=>V3(P.pos.x-kp().x,0,P.pos.z-kp().z).normalize(),sd=()=>{const t=toP();return V3(t.z,0,-t.x)};
  const fe={m:K,t:0,dead:false,busy:0,atk:0,flash:0,def:ETYPES.kitsune,type:'kitsune',pos:g.position,moveK:0,spin:0};
  const an=dt=>{fe.t+=dt;try{K.anim&&K.anim(fe,dt,0,0)}catch(x){}if(Math.random()<.5){const a=fe.t*2.2+rand(0,.4);FL.emit(headOf(kp(),.3+rand(0,1.6)).add(V3(Math.sin(a)*1.5,0,Math.cos(a)*1.5)),{n:1,c0:0xffe8b0,c1:0xff4a18,s0:.55,s1:.05,life:.6,up:1.4,speed:.3})}};
  let leap=null,pets=null;
  playCutscene([
    {dur:2,fov:46,cut:true,snap:true,cam:k=>({pos:headOf(kp(),1.7+k*.25).addScaledVector(toP(),-6.2+k*.6).addScaledVector(sd(),2.5),look:headOf(P.pos,1.7).lerp(hkEyes(g),.42)}),onStart:()=>hkSx('hkbells',.6),update:an},
    {who:'Hakuko',text:hkTxt('hk_f1'),fov:32,cut:true,cam:k=>{const e=hkEyes(g);return{pos:e.clone().addScaledVector(toP(),3.3-k*.55).addScaledVector(sd(),.7).add(V3(0,-.12,0)),look:e.add(V3(0,-.16,0))}},update:an},
    {who:'Hakuko',text:hkTxt('hk_f2'),fov:34,cut:true,cam:k=>{const e=hkEyes(g);return{pos:e.clone().addScaledVector(toP(),2.5-k*.3).addScaledVector(sd(),-.8).add(V3(0,-.5,0)),look:e.add(V3(0,-.06,0))}},onStart:()=>hkSx('hkfire',.6),update:an},
    /* up and away to the rooftops, gone in a burst of fox-fire */
    {dur:2.1,fov:52,cut:true,cam:k=>({pos:headOf(P.pos,1.7).addScaledVector(toP(),2.6).addScaledVector(sd(),1.5),look:headOf(leap?leap.b:kp(),1.5).lerp(headOf(kp(),1.5),.6)}),
      onStart:()=>{const a=kp().clone(),b=a.clone().addScaledVector(toP(),-9);b.y=a.y+15;leap={a,b,t:0};hkBurst(headOf(a,.4),26,1.4);SM.emit(headOf(a,.3),{n:22,c0:0x5a2a2a,c1:0x0a0406,s0:1.2,s1:4,life:1.3,a:.55,speed:4,flat:true});P.shake=Math.max(P.shake||0,.5);hkSx('hkhop',.8);hkSx('hkfly',.9,{rate:.8})},
      update:dt=>{if(!leap)return;an(dt);leap.t+=dt;const k=Math.min(1,leap.t/1.15);g.position.lerpVectors(leap.a,leap.b,k);g.position.y=lerp(leap.a.y,leap.b.y,1-(1-k)*(1-k));if(!leap.gone)FL.emit(headOf(g.position,1),{n:3,c0:0xfff0c0,c1:0xff4020,s0:1.1,s1:.08,life:.55,up:.6,speed:1});
        if(k>=.9&&!leap.gone){leap.gone=1;g.visible=false;flash(headOf(g.position,1),0xff6040,22);hkBurst(headOf(g.position,1),50,2);hkSx('hkpop',.9,{rate:.8});try{voPlay('Hakuko',HKL.hk_lg)}catch(x){}}}},
    /* her pets come out of the smoke */
    {dur:2.8,fov:50,cut:true,cam:k=>{const c=pets?pets.c:P.pos;return{pos:V3(c.x-f0.x*(5.6-k*.8)+f0.z*1.2,c.y+1.15+k*.35,c.z-f0.z*(5.6-k*.8)-f0.x*1.2),look:V3(c.x+f0.x*1.5,c.y+.95,c.z+f0.z*1.5)}},
      onStart:()=>{OPN.freeze=0;spawnT=Math.max(spawnT,6);const c=P.pos.clone().addScaledVector(f0,12);c.y=groundAt(c.x,c.z);pets={c,t:0,l:[]};const rf=runeFlash;runeFlash=()=>{};try{for(let i=0;i<5;i++){const a=P.face+(i-2)*.27,d=11+(i%2)*2.4;let s=V3(P.pos.x+Math.sin(a)*d,0,P.pos.z+Math.cos(a)*d);if(!validSpot(s.x,s.z))s=findSpot(c.x,c.z,0,4)||s;s.y=groundAt(s.x,s.z);
            const e=spawnEnemy(i%2?'spider':'pig',s);if(e){e.m.g.rotation.y=Math.atan2(P.pos.x-s.x,P.pos.z-s.z);pets.l.push({e,y:s.y});e.pos.y=s.y-2.4;e.m.g.position.copy(e.pos)}
            SM.emit(headOf(s,.3),{n:26,c0:0x3a1a4a,c1:0x07040a,s0:1.2,s1:4.2,life:1.8,a:.75,speed:1.8,up:1.4})}}finally{runeFlash=rf}try{sx('summon',.6)}catch(x){}try{sx('squelch',.5)}catch(x){}},
      update:dt=>{if(!pets)return;pets.t+=dt;const k=Math.min(1,pets.t/1.3),e=1-Math.pow(1-k,3);for(const q of pets.l){q.e.pos.y=q.y-2.4*(1-e);q.e.m.g.position.copy(q.e.pos);q.e.t+=dt;try{animateEnemy(q.e,dt,.25)}catch(x){}}
        if(k<1&&Math.random()<.7){const q=pets.l[(Math.random()*pets.l.length)|0];if(q)SM.emit(V3(q.e.pos.x+rand(-.6,.6),q.y+.2,q.e.pos.z+rand(-.6,.6)),{n:2,c0:0x3a1a4a,c1:0x07040a,s0:.8,s1:2.6,life:1.1,a:.6,speed:.8,up:1})}}},
    {who:'@',text:hkTxt('op_m5'),fov:36,cut:true,cam:k=>({pos:headOf(P.pos,1.72).addScaledVector(f0,2.75-k*.45).add(V3(-f0.z*.95,0,f0.x*.95)),look:headOf(P.pos,1.74)}),onStart:()=>{P.heroAnim='Spell_Simple_Idle_Loop'}}
  ],()=>{P.heroAnim=null;document.body.classList.remove('opnHide');if(pets)for(const q of pets.l)if(!q.e.dead)q.e.pos.y=q.y;try{opnFoxOff()}catch(x){}
    OPN.on=0;OPN.freeze=0;OPN.chase=null;peaceT=0;bossTimer=6;HFD.on=1;HFD.from=STATS.kills;HFD.said=0;CK3.foEnd=performance.now();
    try{opnCardShow('Chapter I','<span style="font-size:.42em;letter-spacing:.26em">The Masked Fox</span>','Find Hakuko',3.6)}catch(x){}next&&next()})}
function opnChaseTick(){}
/* leaving the chapter ends the search */
{const _ac=applyChapter;applyChapter=function(){HFD.on=0;return _ac.apply(this,arguments)}}

/* ---------- the search: she shows herself once her pets are dealt with ---------- */
{const _nb=nextBoss;nextBoss=function(){const b=_nb.apply(this,arguments);if(b==='kitsune'&&HFD.on&&hfdLeft()>0)return null;return b}}
{const _ot=objTick;objTick=function(dt){const el=$('objTrack');if(OPN.on){if(el&&el.style.display!=='none')el.style.display='none';return}if(el&&el.style.display==='none')el.style.display='';
  const r=_ot.apply(this,arguments);if(MODE==='open'||!el||beaten.has('kitsune')||bossRef||P.weak)return r;const q=enemies.find(q=>q.dormant&&!q.dead&&q.type==='kitsune');let t='';
  if(q)t=`Follow the light · <b>Hakuko</b> ${Math.round(q.pos.distanceTo(P.pos))}m`;else if(HFD.on){const n=hfdLeft();t=n>0?`Find <b>Hakuko</b> · defeat her pets ${HFD.need-n}/${HFD.need}`:P.level<ETYPES.kitsune.gate?`Find <b>Hakuko</b> · reach level ${ETYPES.kitsune.gate} (you are ${P.level})`:'<b>Hakuko</b> is close...'}
  if(t&&el.innerHTML!==t)el.innerHTML=t;return r}}
{const _bd=bossDormant;bossDormant=function(e){if(e&&e.type==='kitsune'&&MODE!=='open'){/* open ground: no wall, awning or tree right next to her */let b=null,bs=-1;for(let i=0;i<60;i++){const s=findSpot(P.pos.x,P.pos.z,42,70);if(!s)continue;let m=2;while(m<9&&validSpot(s.x,s.z,m))m+=1;if(m>bs){bs=m;b=s}if(m>=9)break}if(b){e.pos.set(b.x,groundAt(b.x,b.z),b.z);e.m.g.position.copy(e.pos)}}
  const r=_bd.apply(this,arguments);if(e&&e.type==='kitsune'&&MODE!=='open'){try{toast('She is waiting for you. Follow the light.','You found her trail',true)}catch(x){}hkSx('hkbells',.9);if(e.beacon)e.beacon.material.color.setHex(0xff9a50)}return r}}
/* "find me": she waits where she is, she does not come to you */
{const _bw=bossWake;bossWake=function(e,d,dt){if(!e||e.type!=='kitsune'||MODE==='open'||d>140||(d<20&&P.alive&&!CS.active&&Math.abs(P.pos.y-e.pos.y)<14))return _bw.apply(this,arguments);
  if(e.beacon){e.beacon.position.set(e.pos.x,e.pos.y+35,e.pos.z);e.beacon.material.opacity=.2+Math.sin(e.t*3)*.07}
  e.m.g.rotation.y=lerpAngle(e.m.g.rotation.y,Math.atan2(P.pos.x-e.pos.x,P.pos.z-e.pos.z),Math.min(1,dt*2));e.moveK=0;try{animateEnemy(e,dt,0)}catch(x){}
  if(d<70&&Math.random()<.35){const a=e.t*2+rand(0,.5);FL.emit(headOf(e.pos,.3+rand(0,1.8)).add(V3(Math.sin(a)*1.7,0,Math.cos(a)*1.7)),{n:1,c0:0xffe8b0,c1:0xff4a18,s0:.6,s1:.05,life:.7,up:1.6,speed:.3})}return true}}

/* ---------- her entrance: a comet of fox-fire, then the fight ---------- */
function hkIntro(e){HFD.on=0;const def=e.def;e.invuln=true;faceBoss(e);P.flying=false;P.glide=true;const boss=e.pos,H=def.h,gy=groundAt(boss.x,boss.z);const g=e.m.g;let st=0,hit=0;
  const dP=()=>V3(P.pos.x-boss.x,0,P.pos.z-boss.z).normalize(),sd=()=>{const d=dP();return V3(d.z,0,-d.x)};const idle=dt=>{e.t+=dt;animateEnemy(e,dt,0);if(Math.random()<.5){const a=e.t*2.4+rand(0,.4);FL.emit(headOf(boss,.3+rand(0,1.8)).add(V3(Math.sin(a)*1.6,0,Math.cos(a)*1.6)),{n:1,c0:0xffe8b0,c1:0xff4a18,s0:.6,s1:.05,life:.6,up:1.5,speed:.3})}};
  const land=()=>{if(hit)return;hit=1;g.visible=true;const c=headOf(V3(boss.x,gy,boss.z),.5);flash(c,0xffa060,34);opnFlash(260,'#ffe2b8');hkBurst(c,110,3);SM.emit(c,{n:46,c0:0x4a2622,c1:0x080406,s0:2,s1:8,life:2,a:.6,speed:10,flat:true});
    for(let i=0;i<26;i++){const a=i/26*TAU;FL.emit(V3(boss.x+Math.sin(a)*1.2,gy+.3,boss.z+Math.cos(a)*1.2),{n:3,c0:0xfff0b0,c1:0xff3010,s0:1.6,s1:.1,life:.9,dir:V3(Math.sin(a)*13,1,Math.cos(a)*13),speed:1})}
    try{groundMark(scorchTex,V3(boss.x,gy,boss.z),0xffffff,8,14,false,.8)}catch(x){}P.shake=1.5;try{x5Punch(20,.6)}catch(x){}CK3.slow=.55;CK3.slowK=.25;hkSx('hkburst',1,{rate:.7});try{sx('impact',1,null,{rate:.7})}catch(x){}sfx.bossIn()};
  const talk=s=>k=>{const e2=hkEyes(g);return{pos:e2.clone().addScaledVector(dP(),2.9-k*.4).addScaledVector(sd(),s).add(V3(0,-.4,0)),look:e2.add(V3(0,-.1,0))}};
  playCutscene([
    /* the sky lights up behind the roofs, and falls */
    {dur:1.9,fov:56,cut:true,snap:true,cam:k=>({pos:headOf(P.pos,1.05).addScaledVector(dP(),2.3).addScaledVector(sd(),1.15),look:headOf(boss,lerp(15,1.4,Math.min(1,k*1.25)))}),onStart:()=>{g.visible=false;hkSx('hkfly',1,{rate:.6});hkSx('hkbells',.8)},
      update:dt=>{st+=dt;const k=Math.min(1,st/1.35);if(k<1){const p=V3(boss.x-dP().x*16*(1-k)+sd().x*9*(1-k),gy+34*(1-k*k)+1,boss.z-dP().z*16*(1-k)+sd().z*9*(1-k));FL.emit(p,{n:9,c0:0xffffff,c1:0xff4a10,s0:2.4,s1:.2,life:.7,speed:1.6});SP.emit(p,{n:5,c0:0xffffff,c1:0xff7030,speed:3,life:.8,s0:.5,s1:.05})}else land()}},
    /* she rises out of the fire */
    {dur:3,fov:42,cut:true,cam:k=>{const e2=k*k*(3-2*k);return{pos:headOf(boss,.45+e2*2.1).addScaledVector(dP(),5.6-e2*1.2).addScaledVector(sd(),-2.2+e2*3.4),look:headOf(boss,1.2).lerp(hkEyes(g),e2)}},title:['Hakuko','The Masked Fox'],onStart:land,update:dt=>{idle(dt);if(Math.random()<.8)FL.emit(V3(boss.x+rand(-1.6,1.6),gy+.1,boss.z+rand(-1.6,1.6)),{n:2,c0:0xffe0a0,c1:0xff3a10,s0:1.1,s1:.1,life:.8,up:2.6,speed:.5})}},
    {who:'Hakuko',text:hkTxt('hk_i1'),fov:34,cut:true,cam:talk(-.6),update:idle},
    {who:'@',text:hkTxt('hm_i1'),fov:36,cut:true,cam:k=>{const f=V3(Math.sin(P.face),0,Math.cos(P.face));return{pos:headOf(P.pos,1.72).addScaledVector(f,2.6-k*.4).add(V3(f.z*.85,0,-f.x*.85)),look:headOf(P.pos,1.76)}},update:idle},
    {who:'Hakuko',text:hkTxt('hk_i2'),fov:30,cut:true,cam:talk(-.8),onStart:()=>hkSx('hkfire',.7),update:idle}
  ],()=>{g.visible=true;e.invuln=false;$('boss').classList.remove('hidden');try{x5Banner('HAKUKO','DEFEAT HER','#ffb070',1.4)}catch(x){}musicT=0})}
{const _bi=bossIntro;bossIntro=function(e){if(e&&e.type==='kitsune'&&MODE!=='open')return hkIntro(e);return _bi.apply(this,arguments)}}
