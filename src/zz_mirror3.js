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
/* the prison: a tall smooth birdcage of black obsidian, bars curving in to a crown at the top, a violet sheen on their edges,
   light pulsing up them, and a faint shimmering skin between them. It grows out of the ground: a soft glow spreads, the bars
   rise one after the other and bend in, the crown closes with a flash, then the skin fades in. It dissolves when she falls. */
const XM3_VS='varying vec2 vUv;varying vec3 vN;varying vec3 vV;void main(){vUv=uv;vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}';
const XM3_BAR_FS='uniform float uT,uA,uE;uniform vec3 uC;varying vec2 vUv;varying vec3 vN;varying vec3 vV;void main(){vec3 n=normalize(vN),v=normalize(vV);float nd=max(dot(n,v),0.);float f=pow(1.-nd,3.2);'+
  'vec3 L=normalize(vec3(.4,.9,.5));vec3 h=normalize(L+v);float sp=pow(max(dot(n,h),0.),90.);float sp2=pow(max(dot(n,normalize(vec3(-.6,.3,.2)+v)),0.),40.);float df=max(dot(n,L),0.);'+
  'float band=exp(-pow((vUv.x-fract(uT*.3))*8.,2.))+.5*exp(-pow((vUv.x-fract(uT*.3+.5))*10.,2.));'+
  'vec3 col=vec3(.012,.008,.02)+vec3(.05,.035,.08)*df+vec3(1.,.95,1.)*sp*.9+uC*sp2*.35+uC*f*.75+uC*band*f*1.2*uE+uC*band*.22*uE;gl_FragColor=vec4(col,uA);}';
const XM3_SKIN_FS='uniform float uT,uA;uniform vec3 uC;varying vec2 vUv;varying vec3 vN;varying vec3 vV;void main(){float f=pow(1.-abs(dot(vN,vV)),2.2);'+
  'float st=.5+.5*sin(vUv.x*6.2832*24.+sin(vUv.y*9.+uT*1.3)*1.4);float fl=.5+.5*sin(vUv.y*26.-uT*3.2+vUv.x*40.);float fade=smoothstep(0.,.08,vUv.y)*smoothstep(1.,.85,vUv.y);'+
  'float a=(f*.55+pow(st,8.)*.22+fl*.05)*fade*uA;gl_FragColor=vec4(uC*a*1.6+vec3(1.)*pow(f,5.)*.1*uA,a);}';
let XM3_FLOOR=null;function xm3FloorTex(){if(XM3_FLOOR)return XM3_FLOOR;const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');const g=x.createRadialGradient(128,128,0,128,128,128);
  g.addColorStop(0,'rgba(190,140,255,.95)');g.addColorStop(.35,'rgba(120,60,230,.55)');g.addColorStop(.7,'rgba(60,20,140,.18)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,256,256);XM3_FLOOR=new THREE.CanvasTexture(c);return XM3_FLOOR}
const XM3_H=3.1;function xm3Prof(s){const y=s*XM3_H;let r;if(s<.7)r=1.05+.13*Math.sin(s/.7*Math.PI*.5);else{const t=Math.min(1,(s-.7)/.3);r=1.18*Math.pow(Math.max(0,1-t),1.45)+.07*t}return[r,y]}
function xm3Ease(q){q=Math.min(1,Math.max(0,q));return 1-Math.pow(1-q,3)}
function xm3Cage(at){const g=new THREE.Group();g.position.copy(at);g.position.y=groundAt(at.x,at.z);const C=new THREE.Color(0x9a5cff);
  const U={uT:{value:0},uA:{value:1},uE:{value:1},uC:{value:C}};const bm=new THREE.ShaderMaterial({uniforms:U,vertexShader:XM3_VS,fragmentShader:XM3_BAR_FS});
  const N=14,bars=[],TS=56,RS=10;for(let k=0;k<N;k++){const a0=k/N*TAU,tw=.38;const pts=[];for(let i=0;i<=16;i++){const s=i/16,[r,y]=xm3Prof(s),a=a0+tw*s*s;pts.push(new THREE.Vector3(Math.sin(a)*r,y,Math.cos(a)*r))}
    const geo=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),TS,.042,RS,false);geo.setDrawRange(0,0);const m=new THREE.Mesh(geo,bm);m.frustumCulled=false;g.add(m);bars.push({m,n:geo.index.count,TS,RS})}
  const ringAt=(y,r,th)=>{const t=new THREE.Mesh(new THREE.TorusGeometry(r,th,14,96),bm);t.rotation.x=Math.PI/2;t.position.y=y;t.scale.setScalar(.001);g.add(t);return t};
  const [r0]=xm3Prof(0),[r1,y1]=xm3Prof(.62);const rings=[ringAt(.04,r0+.02,.07),ringAt(.32,r0+.04,.03),ringAt(y1,r1+.005,.035)];
  const fin=new THREE.Group();fin.position.y=XM3_H+.02;const orb=new THREE.Mesh(new THREE.SphereGeometry(.11,24,16),bm);fin.add(orb);const sp=new THREE.Mesh(new THREE.ConeGeometry(.045,.42,16),bm);sp.position.y=.27;fin.add(sp);
  const fg=glowSprite(0xb488ff,1.3,0);fin.add(fg);fin.scale.setScalar(.001);g.add(fin);
  const SU={uT:{value:0},uA:{value:0},uC:{value:C}};const lp=[];for(let i=0;i<=24;i++){const [r,y]=xm3Prof(i/24*.985);lp.push(new THREE.Vector2(Math.max(.01,r-.01),y))}
  const skin=new THREE.Mesh(new THREE.LatheGeometry(lp,72),new THREE.ShaderMaterial({uniforms:SU,vertexShader:XM3_VS,fragmentShader:XM3_SKIN_FS,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));skin.renderOrder=2;g.add(skin);
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(3.6,3.6),new THREE.MeshBasicMaterial({map:xm3FloorTex(),transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending}));floor.rotation.x=-Math.PI/2;floor.position.y=.03;floor.scale.setScalar(.2);g.add(floor);
  const glow=glowSprite(0x6a35d0,3.4,0);glow.position.y=1.5;g.add(glow);scene.add(g);
  return{g,bars,rings,fin,fg,skin,floor,glow,U,SU,t:0,locked:0,die:0}}
function xm3CageTick(c,dt){c.t+=dt;const t=c.t,p=c.g.position;c.U.uT.value+=dt;c.SU.uT.value+=dt;
  if(c.die){c.die+=dt;const k=Math.min(1,c.die/.7),e=xm3Ease(k);c.U.uA.value=1-e;c.U.uE.value=1+e*3;c.SU.uA.value=(1-e)*.6;c.floor.material.opacity=(1-e)*.5;c.glow.material.opacity=(1-e)*.2;
    c.g.scale.set(1+e*.18,1+e*.06,1+e*.18);for(const b of c.bars){const keep=Math.floor(b.TS*(1-e))*b.RS*6;b.m.geometry.setDrawRange((b.n-keep),keep)}
    if(Math.random()<.9)SP.emit(V3(p.x+rand(-1.2,1.2),p.y+rand(.2,3),p.z+rand(-1.2,1.2)),{n:2,c0:0xe8d8ff,c1:0x6a2aff,speed:1.5,up:2,life:.6,s0:.25,s1:.02});
    if(k>=1){scene.remove(c.g);c.dead=1}return}
  /* the glow spreads on the ground */
  c.floor.material.opacity=Math.min(.55,xm3Ease(t/.3)*.55)*(.85+.15*Math.sin(t*3));c.floor.scale.setScalar(.2+.8*xm3Ease(t/.35));
  /* the bars rise one after the other, a soft spiral, and bend in */
  c.bars.forEach((b,i)=>{const q=xm3Ease((t-.08-((i*5)%14)*.022)/.5);b.m.geometry.setDrawRange(0,Math.floor(b.TS*q)*b.RS*6)});
  c.rings[0].scale.setScalar(Math.max(.001,xm3Ease(t/.3)));c.rings[1].scale.setScalar(Math.max(.001,xm3Ease((t-.18)/.3)));c.rings[2].scale.setScalar(Math.max(.001,xm3Ease((t-.42)/.3)));c.fin.scale.setScalar(Math.max(.001,xm3Ease((t-.6)/.2)));
  if(t<.75&&Math.random()<.7){const a=t*9+Math.random(),r=1.3-t*.4;SM.emit(V3(p.x+Math.sin(a)*r,p.y+rand(.05,.5)+t*2,p.z+Math.cos(a)*r),{c0:0x241038,c1:0x050208,s0:.5,s1:1.6,life:.8,a:.45,up:1.4})}
  /* the crown closes */
  if(t>=.72&&!c.locked){c.locked=1;const top=V3(p.x,p.y+XM3_H,p.z);flash(top,0xc8a0ff,12);SP.emit(top,{n:60,c0:0xffffff,c1:0x9a60ff,speed:5,life:.7,s0:.3,s1:.02});
    for(let i=0;i<40;i++){const a=i/40*TAU;SP.emit(V3(p.x+Math.sin(a)*1.15,p.y+.15,p.z+Math.cos(a)*1.15),{n:1,c0:0xe8d8ff,c1:0x7a3aff,speed:.8,up:1.2,life:.7,s0:.22,s1:.02})}
    try{sx('cageform',.85,null,{rate:1.1})}catch(x){}try{sx('clash',.45,null,{rate:.7})}catch(x){}P.shake=Math.max(P.shake,.3)}
  c.U.uE.value=c.locked?.55+.45*Math.sin(t*2.2)**2:1.6;c.fg.material.opacity=c.locked?.55+.25*Math.sin(t*3):0;
  c.SU.uA.value=xm3Ease((t-.72)/.6)*.6;c.glow.material.opacity=xm3Ease((t-.6)/.5)*(.13+.04*Math.sin(t*2));
  if(c.locked&&Math.random()<dt*7){const a=Math.random()*TAU,s=Math.random()*.6,[r,y]=xm3Prof(s);SP.emit(V3(p.x+Math.sin(a)*r,p.y+y,p.z+Math.cos(a)*r),{n:1,c0:0xf0e4ff,c1:0x7a3aff,speed:.3,up:1.1,life:.9,s0:.16,s1:.02})}}
function xm3CageClose(who){const a=who==='k'?KFW.a:LYR.a;if(!a)return null;a.g.visible=true;const c=xm3Cage(a.g.position.clone());c.who=who;(XO.cages||(XO.cages=[])).push(c);
  try{sx('riser',.45,null,{rate:1.4})}catch(x){}try{a.setBase('Hit_Chest',.1);setTimeout(()=>{try{a.setBase('Idle_Loop',.4)}catch(x){}},900)}catch(x){}return c}
const XM3_DIE=[];
function xm3CagesOff(shatter){if(!XO.cages)return;for(const c of XO.cages){if(shatter){c.die=.001;c.skin.material.depthWrite=false;for(const m of[c.U])void m;c.bars[0].m.material.transparent=true;c.bars[0].m.material.depthWrite=false;
      try{sx('skyshatter',.5,null,{rate:1.3})}catch(x){}flash(headOf(c.g.position,1.5),0xb488ff,14);XM3_DIE.push(c)}else scene.remove(c.g)}XO.cages=null}
{const _mt=muTick;muTick=function(dt){const r=_mt.apply(this,arguments);try{for(let i=XM3_DIE.length-1;i>=0;i--){xm3CageTick(XM3_DIE[i],dt);if(XM3_DIE[i].dead)XM3_DIE.splice(i,1)}}catch(x){}return r}}
/* Kaen and Lyra are put where you can see them first (either side of the fight, a few metres back), made visible (Kaen may have
   been hidden while the Crown wore him), then caged. The same two shots are used whether she arrives through her entrance scene
   or straight away (chapter "The Crown, part 2"). */
function xm3Pals(){try{if(!KFW.a&&typeof kfBuild==='function')kfBuild()}catch(x){}KFW.off=0;const m=XO.mir||XO.e;const c=m?m.pos.clone():P.pos.clone();const d=V3(c.x-P.pos.x,0,c.z-P.pos.z);if(d.lengthSq()<.01)d.set(1,0,0);d.normalize();
  const sd=V3(d.z,0,-d.x),mid=P.pos.clone().lerp(c,.35),B=XO.B;const spot=k=>{const q=mid.clone().addScaledVector(sd,k*6.5).addScaledVector(d,-2.5);if(B){q.x=clamp(q.x,B.x0+3,B.x1-3);q.z=clamp(q.z,B.z0+3,B.z1-3)}q.y=groundAt(q.x,q.z);return q};
  for(const [a,k] of[[KFW.a,1],[LYR.a,-1]]){if(!a)continue;if(!a.g.parent)scene.add(a.g);a.g.visible=true;a.g.position.copy(spot(k));a.g.rotation.y=Math.atan2(c.x-a.g.position.x,c.z-a.g.position.z);try{a.setBase('Idle_Loop',.2)}catch(x){}}
  KFW.pin=1;LYR.pin=1}
function xm3CageShots(stage){const mir=()=>XO.mir||XO.e||null;const mk=(who,lbl)=>{const tg=()=>(who==='k'?(KFW.a?KFW.a.g.position:P.pos):(LYR.a?LYR.a.g.position:P.pos));
    return{dur:1.9,fov:46,cut:true,cam:k=>{const p=tg(),m=mir();const from=m?V3(m.pos.x-p.x,0,m.pos.z-p.z).normalize():V3(1,0,0);const sd=V3(from.z,0,-from.x);return{pos:headOf(p,1.9-k*.3).addScaledVector(from,4.6-k*.8).addScaledVector(sd,1.4),look:headOf(p,1.2)}},
      onStart:()=>{CS.speed=1;if(stage&&!XO.palsSet){XO.palsSet=1;xm3Pals()}KFW.off=0;const a0=who==='k'?KFW.a:LYR.a;if(a0){if(!a0.g.parent)scene.add(a0.g);a0.g.visible=true}const m=mir();if(m)try{m.m.actor.fire('Spell_Simple_Shoot',.6)}catch(x){}const p=tg();if(m)try{xoBeam(headOf(m.pos,1.3),headOf(p,1.2),0x8a40ff,.3,.18)}catch(x){}flash(headOf(p,1.2),0x8a40ff,10);
        after(.12,()=>{if(!(XO.cages||[]).some(c=>c.who===who))xm3CageClose(who)});if(lbl)after(.5,()=>x5Banner(lbl,'','#c9a6ff',.9,'#0a0612'))},
      update:dt=>{if(XO.cages)for(const c of XO.cages)xm3CageTick(c,dt)}}};
  const has=w=>(XO.cages||[]).some(c=>c.who===w);const out=[];XO.palsSet=0;if((KFW.a||typeof kfBuild==='function')&&!has('k'))out.push(mk('k','KAEN, CAGED'));if(LYR.a&&!has('l'))out.push(mk('l','LYRA, CAGED'));return out}
{const _pc=playCutscene;playCutscene=function(shots,done){try{if(XO.ph===1.8&&Array.isArray(shots)&&typeof XL3!=='undefined'&&!shots._xm3){const i=shots.findIndex(s=>s&&s.text===XL3.lw_12);
      if(i>=0){shots=shots.slice();shots._xm3=1;const add=xm3CageShots(true);shots.splice(i,0,...add);
        const ly=shots[i+add.length];if(ly){const L=Object.assign({},ly);L.cam=k=>({pos:headOf(LYR.a?LYR.a.g.position:P.pos,1.45).add(V3(0,0,0)).addScaledVector(V3(Math.sin(LYR.a?LYR.a.g.rotation.y:0),0,Math.cos(LYR.a?LYR.a.g.rotation.y:0)),2.4-k*.2),look:headOf(LYR.a?LYR.a.g.position:P.pos,1.35)});
          L.update=(dt,k)=>{if(XO.cages)for(const c of XO.cages)xm3CageTick(c,dt);ly.update&&ly.update(dt,k)};shots[i+add.length]=L}}}}catch(x){}
  return _pc.call(this,shots,done)}}
/* straight into the fight (chapter "The Crown, part 2"): the same prison scene plays as soon as she is there */
{const _g=xoMirrorGo;xoMirrorGo=function(){const direct=XO.ph!==1.8;const e=_g.apply(this,arguments);if(direct&&!(XO.cages&&XO.cages.length>=2)){const go=()=>{if(!XO.mir||XO.mir.dead||XO.cages)return;if(CS.active){after(.3,go);return}const m=XO.mir;const ib=m.invuln,bz=m.busy;m.invuln=true;m.busy=999;
      const sh=xm3CageShots(true);if(!sh.length){m.invuln=ib;m.busy=Math.min(bz,.8);return}if(LYR.a&&typeof XL3!=='undefined')sh.push({who:'Lyra',text:XL3.lw_12,fov:40,cam:k=>({pos:headOf(LYR.a.g.position,1.45).addScaledVector(V3(Math.sin(LYR.a.g.rotation.y),0,Math.cos(LYR.a.g.rotation.y)),2.4-k*.2),look:headOf(LYR.a.g.position,1.35)}),update:dt=>{if(XO.cages)for(const c of XO.cages)xm3CageTick(c,dt)}});
      playCutscene(sh,()=>{m.invuln=ib;m.busy=Math.min(bz,.8);P.invuln=Math.max(P.invuln||0,1.2)})};after(1.6,go)}return e}}
/* the prisons live through the fight: the two stay inside, visible, and the cages keep moving */
{const _mt=muTick;muTick=function(dt){const r=_mt.apply(this,arguments);try{if(XO.cages){if(!XO.ph){xm3CagesOff(false)}else{KFW.pin=1;LYR.pin=1;KFW.off=0;for(const c of XO.cages){if(!CS.active)xm3CageTick(c,dt);const a=c.who==='k'?KFW.a:LYR.a;if(a){if(!a.g.parent)scene.add(a.g);a.g.visible=true;a.g.position.x=c.g.position.x;a.g.position.z=c.g.position.z;a.g.position.y=c.g.position.y;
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

/* ---------- the cages come with the Crown wearing Kaen (they replace the smoke coils that held Kaen and Lyra out of the last two
   fights): two short shots in Kaen's reveal, right after the real Kaen falls to his knees; then they stay through the mirror fight ---------- */
{const _c=xoCoil;xoCoil=function(on){const r=_c.apply(this,arguments);if(on){for(const c of XO.coil)Object.defineProperty(c,'visible',{get(){return false},set(){},configurable:true});
      if(!CS.active&&XO.ph!==1.6&&XO.ph!==1.55&&XO.ph!==1.8&&!(XO.cages&&XO.cages.length)){KFW.off=0;for(const w of['k','l'])xm3CageClose(w)}}return r}}
{const _pc=playCutscene;playCutscene=function(shots,done){try{if(XO.ph===1.6&&Array.isArray(shots)&&typeof XL3!=='undefined'&&!shots._xm3k){const i=shots.findIndex(s=>s&&s.text===XL3.kw_14);
      if(i>=0){shots=shots.slice();shots._xm3k=1;const add=xm3CageShots(false);shots.splice(i+1,0,...add);arguments[0]=shots}}}catch(x){}return _pc.apply(this,arguments)}}
