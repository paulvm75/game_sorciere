/* ================= The Crown wearing Maëlle (mirror fight): the rules of her last stand =================
   1. She can never fall before her void surge. Whatever ends the fight (her bar at the floor, the clash, the second limit
      breaker), the first time it would end it, the void surge comes instead.
   2. During the surge she takes no damage at all, and she gets back to 27% of her life.
   3. She stays immune for 2.7 seconds after the surge ends (a black veil shows it), then she can be hurt again.
   4. Her orbs are fire now (a hot orange core in a red flame), not white balls.
   5. When she appears, Kaen and Lyra are shut in two prisons of black obsidian (a short shot each), and stay inside for the
      whole fight; the prisons shatter when she falls, vanish on a retry.
   6. Limit breaker scenes: hers shows only her (your Maëlle is hidden, black smoke around her, red eyes from the first frame);
      yours shows only you (hers is hidden). */
XF2.vul=0;XF2.sg=null;
function xm3Live(){const m=XO.mir;return m&&!m.dead&&XO.ph===2?m:null}
function xm3Immune(){return XF2.surge===1||XF2.vul>0}

/* ---------- 1-3. the surge ---------- */
xf2Surge=function(m){if(XF2.surge)return;XF2.surge=1;XF2.vul=0;XO.endT=0;m.invuln=true;m.busy=2.4;const c=eCenter(m);
  XF2.sg={m,t:0,h0:m.hp,want:Math.max(m.hp,Math.round(m.maxhp*.27))};
  try{CK3.slow=1.9;CK3.slowK=.42}catch(x){}try{x5Banner('VOID SURGE','SHE WILL NOT FALL SO EASILY','#c08aff',1.6)}catch(x){}try{sx('dcharge',.95,null,{rate:.75})}catch(x){}try{sx('riser',.8,null,{rate:.6})}catch(x){}
  try{m.m.actor.setBase('Spell_Simple_Idle_Loop',.1)}catch(x){}try{xmRedEyes(m)}catch(x){}P.shake=Math.max(P.shake,.7);
  for(let i=0;i<3;i++)after(i*.12,()=>{try{ring(V3(c.x,groundAt(c.x,c.z)+.1,c.z),i%2?0x8a40ff:0x120418,8-i*2,1,.5)}catch(x){}})};
/* the surge runs on game time (it pauses with the game): 1.3 s of healing, then 2.7 s of immunity */
function xm3SurgeTick(dt){const S=XF2.sg;if(S){const m=S.m;if(m.dead||XO.mir!==m){XF2.sg=null;return}S.t+=dt;const k=Math.min(1,S.t/1.3);m.invuln=true;m.hp=Math.max(m.hp,Math.round(S.h0+(S.want-S.h0)*k));const q=eCenter(m);
    for(let i=0;i<4;i++){const a=Math.random()*6.28,r=3.4-k*3;SM.emit(V3(q.x+Math.cos(a)*r,q.y+rand(-.6,1.4),q.z+Math.sin(a)*r),{c0:0x2a0a4a,c1:0x020004,s0:.7,s1:2,life:.6,a:.75,speed:-2.4})}
    if(Math.random()<.4)lightning(V3(q.x,q.y+2.4,q.z),V3(q.x+rand(-2,2),q.y+rand(-1,1),q.z+rand(-2,2)),0xa060ff);
    if(k>=1){XF2.sg=null;m.hp=S.want;XF2.surge=2;XF2.vul=2.7;try{m.m.actor.setBase('Idle_Loop',.3)}catch(x){}try{SPX.shock(q,0xa060ff,.5,9,.5)}catch(x){}flash(q,0x9a50ff,18);try{sx('impact',.7,null,{rate:.7})}catch(x){}
      floatText(headOf(m.pos,2.8),'+'+Math.round((S.want-S.h0)/m.maxhp*100)+'%','#c08aff',true);
      const d=V3(P.pos.x-q.x,0,P.pos.z-q.z);const L=d.length()||1;if(L<7)P.pos.addScaledVector(d,(7-L)/L*.6);SP.emit(q,{n:140,c0:0xffffff,c1:0x7a30ff,speed:14,life:.8,s0:.6,s1:.04})}}
  else if(XF2.vul>0){XF2.vul-=dt;const m=XO.mir;if(m&&!m.dead){m.invuln=true;const q=eCenter(m);if(Math.random()<.7)SM.emit(V3(q.x+rand(-.6,.6),q.y+rand(-1,1.2),q.z+rand(-.6,.6)),{c0:0x1a0828,c1:0,s0:.7,s1:1.9,life:.7,a:.55,up:1.6});
      if(XF2.vul<=0){m.invuln=false;m.busy=Math.min(m.busy,.3);try{sx('olrel',.4,null,{rate:.7})}catch(x){}}}}}
{const _uf=updateFx;updateFx=function(dt){const r=_uf.apply(this,arguments);try{xm3SurgeTick(dt)}catch(x){}return r}}
/* no hit lands while she surges or for 2.7 s after it */
{const _de=damageEnemy;damageEnemy=function(e,amt,c,dot){if(e&&e===XO.mir&&!e.dead&&xm3Immune()){if(!dot&&performance.now()-(XF2.imT||0)>350){XF2.imT=performance.now();floatText(headOf(e.pos,2.6),'IMMUNE','#c08aff')}return}return _de.apply(this,arguments)}}
/* every road to her death goes through the surge first, and none is open while she is immune */
{const _xe=xoEnd;xoEnd=function(){const m=xm3Live();if(m){if(!XF2.surge){if(CS.active||XO.fc){after(.3,xoEnd);return}XO.endT=0;xf2Surge(m);return}if(xm3Immune()){XO.endT=0;return}}return _xe.apply(this,arguments)}}
/* she can never be brought below 1% before the surge (a single huge hit used to skip it) */
{const _st=xmSagaTick;xmSagaTick=function(dt){const m=xm3Live();if(m){if(!XF2.surge&&m.hp<m.maxhp*.012)m.hp=Math.ceil(m.maxhp*.012);if(xm3Immune())m.invuln=true;
    if(!XF2.surge&&!CS.active&&!XO.fc&&m.hp<=m.maxhp*.03+1&&XO.bk&&XO.bk.x2){xf2Surge(m);return}}
  return _st.apply(this,arguments)}}
{const _g=xoMirrorGo;xoMirrorGo=function(){XF2.surge=0;XF2.vul=0;XF2.sg=null;return _g.apply(this,arguments)}}

/* ---------- 4. her orbs are fire ---------- */
const XM3_CORE=new THREE.MeshBasicMaterial({color:0xffc060});
{const _eo=enemyOrb;enemyOrb=function(from,dir,speed,dmg,color,size,o){const r=_eo.apply(this,arguments);try{if(xm3Live()){const p=eProjs[eProjs.length-1];if(p&&p.s){p.fire=1;
      for(const c of p.s.children)if(c.isMesh)c.material=XM3_CORE;p.s.material=p.s.material.clone();p.s.material.color.setHex(0xff4a10);const h=glowSprite(0xff9a30,(size||.3)*4.5,.9);p.s.add(h)}}}catch(x){}return r}}
{const _up=updateProjs;updateProjs=function(dt){const r=_up.apply(this,arguments);try{for(const p of eProjs)if(p.fire){FL.emit(p.pos.clone(),{n:2,c0:0xfff0a0,c1:0xff2a00,s0:.7,s1:.06,life:.32,speed:.6,up:.4});if(Math.random()<.25)SM.emit(p.pos.clone(),{c0:0x2a0e06,c1:0,s0:.3,s1:1,life:.5,a:.4})}}catch(x){}return r}}
xmLob=function(a,b,col,dur,arc){const s=glowSprite(col,1.6,1,false);scene.add(s);addFx(s,dur,(f,k)=>{s.position.copy(a).lerp(b,k);s.position.y+=Math.sin(k*Math.PI)*(arc||0);if(Math.random()<.9)FL.emit(s.position,{n:2,c0:0xfff0a0,c1:col,s0:.7,s1:.05,life:.4})},()=>scene.remove(s))};

/* ---------- 5. the prisons ---------- */
const XM3_BAR=std({color:0x050408,roughness:.18,metalness:.85,emissive:0x2a0a5a,emissiveIntensity:.45});
function xm3Cage(at){const g=new THREE.Group();g.position.copy(at);g.position.y=groundAt(at.x,at.z);const bars=[];
  for(let k=0;k<12;k++){const a=k/12*TAU;const b=new THREE.Mesh(new THREE.CylinderGeometry(.035,.075,3.2,6),XM3_BAR);b.position.set(Math.sin(a)*1.1,1.6,Math.cos(a)*1.1);b.rotation.set(Math.cos(a)*-.12,0,Math.sin(a)*.12);
    const sp=new THREE.Mesh(new THREE.ConeGeometry(.08,.4,6),XM3_BAR);sp.position.y=1.8;b.add(sp);b.scale.y=.001;g.add(b);bars.push(b)}
  const rings=[];for(const [y,r] of[[.12,1.2],[3.05,.78]]){const t=new THREE.Mesh(new THREE.TorusGeometry(r,.05,6,36),XM3_BAR);t.rotation.x=Math.PI/2;t.position.y=y;t.scale.setScalar(.001);g.add(t);rings.push(t)}
  const glow=glowSprite(0x5a2aaa,3.6,0);glow.position.y=1.4;g.add(glow);scene.add(g);return{g,bars,rings,glow,t:0,up:0}}
function xm3CageTick(c,dt){c.t+=dt;const k=Math.min(1,c.t/.55),e=1-Math.pow(1-k,3);for(let i=0;i<c.bars.length;i++){const q=Math.min(1,Math.max(0,(c.t-i*.025)/.45));c.bars[i].scale.y=Math.max(.001,1-Math.pow(1-q,3))}
  for(const r of c.rings)r.scale.setScalar(Math.max(.001,e));c.glow.material.opacity=.1+.04*Math.sin(c.t*5);
  if(k>=1&&!c.up){c.up=1;const p=headOf(c.g.position,.2);SP.emit(p,{n:60,c0:0xd8b0ff,c1:0x3a0a6a,speed:5,life:.6,s0:.4,s1:.03,flat:true});SM.emit(p,{n:16,c0:0x1a0828,c1:0,s0:1,s1:3,life:1,a:.6,speed:3})}
  const p=c.g.position;if(Math.random()<.35)SM.emit(V3(p.x+rand(-1,1),p.y+rand(.1,.6),p.z+rand(-1,1)),{c0:0x1a0828,c1:0,s0:.5,s1:1.6,life:.9,a:.35,up:.6});
  if(Math.random()<dt*.6){const a=Math.random()*TAU,b=a+rand(.5,1.4);lightning(V3(p.x+Math.sin(a)*1.1,p.y+rand(.5,3),p.z+Math.cos(a)*1.1),V3(p.x+Math.sin(b)*1.1,p.y+rand(.5,3),p.z+Math.cos(b)*1.1),0xa060ff)}}
function xm3CageClose(who){const a=who==='k'?KFW.a:LYR.a;if(!a)return null;a.g.visible=true;const c=xm3Cage(a.g.position.clone());c.who=who;(XO.cages||(XO.cages=[])).push(c);
  try{sx('cageform',.9)}catch(x){}try{sx('clash',.6,null,{rate:.6})}catch(x){}P.shake=Math.max(P.shake,.4);try{a.setBase('Hit_Chest',.1);setTimeout(()=>{try{a.setBase('Idle_Loop',.4)}catch(x){}},900)}catch(x){}return c}
function xm3CagesOff(shatter){if(!XO.cages)return;for(const c of XO.cages){if(shatter){const p=headOf(c.g.position,1.4);SP.emit(p,{n:120,c0:0xffffff,c1:0x7a3aff,speed:10,life:.9,s0:.5,s1:.04});SM.emit(p,{n:20,c0:0x1a0828,c1:0,s0:1,s1:4,life:1.2,a:.6,speed:5});try{sx('skyshatter',.6,null,{rate:1.2})}catch(x){}}scene.remove(c.g)}XO.cages=null}
/* the prison shots go into her entrance, just before Lyra speaks (her line now comes from inside the cage) */
{const _pc=playCutscene;playCutscene=function(shots,done){try{if(XO.ph===1.8&&Array.isArray(shots)&&typeof XL3!=='undefined'&&!shots._xm3){const i=shots.findIndex(s=>s&&s.text===XL3.lw_12);
      if(i>=0&&(KFW.a||LYR.a)){shots=shots.slice();shots._xm3=1;const mir=()=>XO.mir||null;const mk=(who,lbl)=>{const tg=()=>(who==='k'?x4K():x4L());let fired=0;
          return{dur:1.9,fov:46,cut:true,cam:k=>{const p=tg(),m=mir();const from=m?V3(m.pos.x-p.x,0,m.pos.z-p.z).normalize():V3(1,0,0);const sd=V3(from.z,0,-from.x);return{pos:headOf(p,1.9-k*.3).addScaledVector(from,4.6-k*.8).addScaledVector(sd,1.4),look:headOf(p,1.2)}},
            onStart:()=>{CS.speed=1;const m=mir();if(m)try{m.m.actor.fire('Spell_Simple_Shoot',.6)}catch(x){}const p=tg();if(m)try{xoBeam(headOf(m.pos,1.3),headOf(p,1.2),0x8a40ff,.3,.18)}catch(x){}flash(headOf(p,1.2),0x8a40ff,10);fired=0;after(.15,()=>{xm3CageClose(who);fired=1});if(lbl)after(.5,()=>x5Banner(lbl,'','#c9a6ff',.9,'#0a0612'))},
            update:dt=>{if(XO.cages)for(const c of XO.cages)xm3CageTick(c,dt)}}};
        const add=[];if(KFW.a)add.push(mk('k','KAEN, CAGED'));if(LYR.a)add.push(mk('l','LYRA, CAGED'));shots.splice(i,0,...add);
        const ly=shots[i+add.length];if(ly){const L=Object.assign({},ly);L.update=(dt,k)=>{if(XO.cages)for(const c of XO.cages)xm3CageTick(c,dt);ly.update&&ly.update(dt,k)};shots[i+add.length]=L}}}}catch(x){}
  return _pc.call(this,shots,done)}}
/* the prisons live through the fight: the two stay inside, visible, and the cages keep moving */
{const _mt=muTick;muTick=function(dt){const r=_mt.apply(this,arguments);try{if(XO.cages){if(XO.ph!==2&&XO.ph!==1.8&&XO.ph!==3){xm3CagesOff(false)}else{KFW.pin=1;LYR.pin=1;for(const c of XO.cages){if(!CS.active)xm3CageTick(c,dt);const a=c.who==='k'?KFW.a:LYR.a;if(a){a.g.visible=true;a.g.position.x=c.g.position.x;a.g.position.z=c.g.position.z;
      if(XO.mir){a.g.rotation.y=lerpAngle(a.g.rotation.y,Math.atan2(P.pos.x-a.g.position.x,P.pos.z-a.g.position.z),Math.min(1,dt*3))}}}}}}catch(x){}return r}}
{const _xe=xoEnd;xoEnd=function(){const pass=!(xm3Live()&&(!XF2.surge||xm3Immune()));const r=_xe.apply(this,arguments);if(pass&&XO.cages&&XO.ph===3)after(.2,()=>xm3CagesOff(true));return r}}
{const _a=x5OReset;x5OReset=function(){xm3CagesOff(false);return _a.apply(this,arguments)}}
{const _b=x5ORevive;x5ORevive=function(){xm3CagesOff(false);return _b.apply(this,arguments)}}

/* ---------- 6. limit breaker scenes show the right Maëlle ---------- */
{const _pc=playCutscene;playCutscene=function(shots,done){try{XO.lbWho=null;if(Array.isArray(shots)&&typeof XL3!=='undefined'&&XO.mir&&!XO.mir.dead){const tx=shots.map(s=>s&&s.text);
      if(tx.includes(XL3.mm_08)){XO.lbWho='mir';const m=XO.mir;try{xmRedEyes(m)}catch(x){}const f=()=>{const v=V3(P.pos.x-m.pos.x,0,P.pos.z-m.pos.z);if(v.lengthSq()<.01)v.set(0,0,1);return v.normalize()};
        shots=shots.map((s,i)=>{if(!s)return s;const o=Object.assign({},s);if(i===0)o.cam=k=>{const d=f(),r=V3(d.z,0,-d.x);const g=V3(m.pos.x,groundAt(m.pos.x,m.pos.z),m.pos.z);return{pos:g.clone().add(V3(0,1.05+k*.15,0)).addScaledVector(d,2.4-k*.4).addScaledVector(r,.55),look:g.clone().add(V3(0,.15,0))}};else if(i===1)o.cam=k=>{const d=f(),r=V3(d.z,0,-d.x);return{pos:headOf(m.pos,1.8+k*.6).addScaledVector(d,6.5-k*1.2).addScaledVector(r,1.8),look:headOf(m.pos,1.2)}};return o});arguments[0]=shots}else if(tx.includes(XL3.mw_33)||tx.includes(XL3.mw_37))XO.lbWho='me'}}catch(x){}return _pc.apply(this,arguments)}}
{const _uc=updateCutscene;updateCutscene=function(dt){const r=_uc.apply(this,arguments);try{if(CS.active&&XO.lbWho&&XO.mir&&!XO.mir.dead){const m=XO.mir;
      if(XO.lbWho==='mir'){W.g.visible=false;m.m.g.visible=true;const c=eCenter(m);for(let i=0;i<3;i++){const a=Math.random()*TAU,rr=rand(.3,1.1);SM.emit(V3(c.x+Math.cos(a)*rr,c.y+rand(-1,1.3),c.z+Math.sin(a)*rr),{c0:0x0a0608,c1:0,s0:.7,s1:2.4,life:1,a:.6,up:1.8})}}
      else{m.m.g.visible=false;W.g.visible=true}}}catch(x){}return r}}
{const _ec=endCutscene;endCutscene=function(){const who=XO.lbWho;XO.lbWho=null;const r=_ec.apply(this,arguments);try{if(who&&XO.mir&&!XO.mir.dead)XO.mir.m.g.visible=true}catch(x){}return r}}

/* ---------- 7. two filmed moments (Higgsfield, MAGI-2), unskippable: her death, and the Crown escaping as smoke ----------
   Each film opens on the exact in-game frame of that moment, so the cut in and out is seamless. They are fetched in the
   background as soon as she appears; if a file is not there in time, the in-game version plays instead. */
const XM3_FILMS={death:'assets/mirror_death.mp4?v=1',flee:'assets/crown_escape.mp4?v=1'};
{const _g=xoMirrorGo;xoMirrorGo=function(){const r=_g.apply(this,arguments);try{filmPrefetch(XM3_FILMS.death);filmPrefetch(XM3_FILMS.flee)}catch(x){}return r}}
const XM3={end:0,played:{}};
function xm3FilmOk(src){const p=FILM.pre&&FILM.pre[src];return !!(p&&p.url)}
function xm3FilmShot(s,src,after){const o=Object.assign({},s);const st=s.onStart,up=s.update;let film=0;
  o.onStart=()=>{if(!xm3FilmOk(src)){st&&st();return}film=1;XM3.played[src]=1;o.dur=999;CS.speed=1;
    playFilm(()=>{try{after&&after()}catch(x){}film=2;try{if(CS.active)nextShot()}catch(x){}},{src,subs:[],instant:true,noSkip:true,gameAudio:true,videoAudio:true})};
  o.update=(dt,k)=>{if(film)return;up&&up(dt,k)};return o}
{const _pc=playCutscene;playCutscene=function(shots,done){try{if(XO.ph===3&&Array.isArray(shots)&&typeof XL3!=='undefined'&&!shots._xm3f){const tx=shots.map(s=>s&&s.text);const i0=tx.indexOf(XL3.mw_18),i1=tx.indexOf(XL3.cr_11);
      if(i0>=0&&tx.includes(XL3.cr_10)){shots=shots.slice();shots._xm3f=1;const m=XO.mir;XM3.end=1;XM3.played={};XM3.m=m;
        shots[i0+2]=xm3FilmShot(shots[i0+2],XM3_FILMS.death,()=>{if(m){try{scene.remove(m.m.g)}catch(x){}m.dead=true}XO.mir=null;try{x4Kin('out')}catch(x){}try{renderer.domElement.style.filter='none';renderer.domElement.getAnimations().forEach(a=>a.cancel())}catch(x){}});
        if(i1>=0&&shots[i1+1]&&shots[i1+1].dur===3)shots[i1+1]=xm3FilmShot(shots[i1+1],XM3_FILMS.flee,()=>{try{xcFigOff()}catch(x){}});arguments[0]=shots}}}catch(x){}return _pc.apply(this,arguments)}}
/* the films cannot be skipped: skipping the ending scene still plays whichever film has not been shown yet, then ends it */
{const _ec=endCutscene;endCutscene=function(){if(XM3.end&&CS.active&&!FILM.on){const left=[XM3_FILMS.death,XM3_FILMS.flee].filter(s=>!XM3.played[s]&&xm3FilmOk(s));const self=this,args=arguments;
    if(left.length){const m=XM3.m;const run=i=>{if(i>=left.length){XM3.end=0;_ec.apply(self,args);return}XM3.played[left[i]]=1;if(left[i]===XM3_FILMS.death&&m){try{scene.remove(m.m.g)}catch(x){}m.dead=true;XO.mir=null}
        playFilm(()=>run(i+1),{src:left[i],subs:[],instant:true,noSkip:true,gameAudio:true,videoAudio:true})};run(0);return}}
  if(!FILM.on)XM3.end=0;return _ec.apply(this,arguments)}}
