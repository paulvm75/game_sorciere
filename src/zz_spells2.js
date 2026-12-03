/* ================= the fireball looks like fire, the ice spike looks like a cut crystal =================
   Damage, speed, cost and timing are untouched; only the look changes.
   Fireball (2): no plasma orb and no smooth magic ribbon any more. A small white-hot heart, a big orange glow, real flames
   licking off it all the way, embers and a little dark smoke behind.
   Ice spike: bigger, a long faceted crystal with a bright core and two small side shards, a cold glow, a glittering
   frost trail, and it bursts into ice splinters with a frost ring when it hits. */
delete SPX_PROJ[0xff7a2e];
{const _mp=makeProj;makeProj=function(o){const p=_mp.apply(this,arguments);try{if(o&&o.color===0xff7a2e&&p&&p.g){
    const core=p.g.children.find(c=>c.isMesh);if(core){core.material=new THREE.MeshBasicMaterial({color:0xfff2c8});core.scale.multiplyScalar(.42)}
    /* a soft round glow, not a star */for(const c of p.g.children)if(c.isSprite)c.scale.multiplyScalar(.3);const fl=glowSprite(0xff7a20,1.5,.55);p.g.add(fl);const fl2=glowSprite(0xfff0c0,.6,.8);p.g.add(fl2);p._fire={fl,fl2,last:p.pos.clone()}}}catch(x){}return p}}
{const _mt=muTick;muTick=function(dt){_mt(dt);try{for(const p of projs){const F=p._fire;if(!F)continue;
    const fk=.85+Math.random()*.3;F.fl.scale.setScalar(1.5*fk);F.fl2.scale.setScalar(.8*(.9+Math.random()*.2));
    /* flames along the path since the last frame, so the trail is continuous */
    const n=3;for(let i=0;i<n;i++){const q=F.last.clone().lerp(p.pos,i/n);FL.emit(q.add(V3(rand(-.15,.15),rand(-.1,.15),rand(-.15,.15))),{n:3,c0:0xfff0b0,c1:0xff2a00,s0:1.5,s1:.15,life:.4,speed:.9,up:1.4})}
    if(Math.random()<.5)SP.emit(p.pos.clone(),{n:1,c0:0xffe0a0,c1:0xff5010,speed:1.2,up:1.4,life:.6,s0:.12,s1:.02});
    if(Math.random()<.25)SM.emit(F.last.clone(),{c0:0x3a2418,c1:0x080404,s0:.35,s1:1.2,life:.8,a:.3,up:.8,speed:.2});
    F.last.copy(p.pos)}}catch(x){}}}
/* a bigger, prettier impact for the fireball: a burst of real flame */
{const _ex=explode;explode=function(pos,r,dmg,color){const R=_ex.apply(this,arguments);try{if(color===0xff7a2e){FL.emit(V3(pos.x,pos.y+.6,pos.z),{n:40,c0:0xfff0b0,c1:0xff2a00,s0:2.4,s1:.25,life:.6,speed:5,up:2.5});
  SM.emit(V3(pos.x,pos.y+1,pos.z),{c0:0x2a1a12,c1:0x050302,s0:1,s1:3.4,life:1.4,a:.4,up:1.6,speed:1.2})}}catch(x){}return R}}

/* ---------- the ice spike, as a crystal ---------- */
{const shard=(r,len)=>{/* a faceted crystal: a short back point, a waist, a long front point (six facets, flat shaded) */const g=new THREE.LatheGeometry([[0,-len*.2],[r,-len*.04],[r*.92,len*.1],[0,len*.8]].map(([x,y])=>new THREE.Vector2(x,y)),6);g.rotateX(Math.PI/2);g.computeVertexNormals();g.__shared=true;return g};
  ispMesh=function(){if(!ISP.geo2){ISP.geo2=shard(.12,1.6);ISP.side=shard(.055,.62);ISP.core2=new THREE.ConeGeometry(.035,1.25,5,1);ISP.core2.rotateX(Math.PI/2);ISP.core2.__shared=true;
      ISP.mat2=new THREE.MeshStandardMaterial({color:0xc8f2ff,emissive:0x2a7ad8,emissiveIntensity:.55,roughness:.05,metalness:.45,transparent:true,opacity:.9,flatShading:true});ISP.mat2.__shared=true;
      ISP.cmat2=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false});ISP.cmat2.__shared=true}
    const m=new THREE.Mesh(ISP.geo2,ISP.mat2);const c=new THREE.Mesh(ISP.core2,ISP.cmat2);c.position.z=.15;m.add(c);
    for(const s of[-1,1]){const sd=new THREE.Mesh(ISP.side,ISP.mat2);sd.position.set(s*.1,0,-.2);sd.rotation.y=s*.32;m.add(sd)}
    try{m.add(glowSprite(0x8fdcff,1.1,.5))}catch(x){}return m}}
{const _one=ispOne;ispOne=function(o,dir,t,full){const p=_one.apply(this,arguments);try{if(p){let pos=p.pos;SPX.ribbon(()=>p.pos,{a:0xf0fcff,b:0x4ab0ff,w:.22,n:18,alive:()=>!!p.g.parent});
    const ot=p.trail;p.trail=q=>{try{ot&&ot(q)}catch(x){}if(Math.random()<.8)SP.emit(q.pos.clone().add(V3(rand(-.12,.12),rand(-.12,.12),rand(-.12,.12))),{n:1,c0:0xffffff,c1:0x9fe6ff,s0:.18,s1:.02,life:.5,speed:.2,grav:2})};
    const oh=p.onHit;p.onHit=e=>{try{oh&&oh(e)}catch(x){}try{const c=eCenter(e);SP.emit(c,{n:22,c0:0xffffff,c1:0x6ac8ff,speed:6,life:.5,s0:.22,s1:.02,grav:6});SPX.shock(c,0xbff0ff,.3,2.6,.35)}catch(x){}}}}catch(x){}return p}}

/* ---------- Steam Burst: same damage, slow and stun, but no explosion every time ----------
   A thick cloud of steam and a light ring; no boom, a small shake. Only about 3 times in 10 is there a sound at all, and then
   one of five soft steam sounds (a puff, a long hiss, a double puff, a kettle hiss, a low rush), always quiet. */
function steamSnd(){if(!AC||muted)return;const v=Math.floor(Math.random()*5),g=.07+Math.random()*.03,pan=rand(-.3,.3);
  if(v===0)noise(.35,g,3400,'bandpass',null,{f1:2200,q:1.2,attack:.02,pan});
  else if(v===1)noise(1.1,g*.8,5200,'highpass',null,{f1:3800,q:.7,attack:.08,pan});
  else if(v===2){noise(.22,g,3000,'bandpass',null,{f1:2400,q:1.4,attack:.015,pan});noise(.3,g*.8,3600,'bandpass',null,{f1:2600,q:1.2,attack:.02,delay:.2,pan})}
  else if(v===3)noise(.8,g*.7,6800,'bandpass',null,{f1:6200,q:4,attack:.06,pan});
  else noise(.7,g*.9,900,'lowpass',null,{f1:2400,attack:.05,pan,brown:true})}
cmbSteam=function(e){const c=eCenter(e);e.frozen=0;e.chill=0;e.chillT=0;e.burn=0;
  SM.emit(c,{n:40,c0:0xffffff,c1:0xb8c8d8,s0:3,s1:10,speed:8,up:3,life:2,a:.65,drag:2.2});SM.emit(V3(c.x,c.y-1,c.z),{n:14,c0:0xf0f8ff,c1:0x8a9aa8,s0:3.5,s1:8,speed:10,flat:1,life:1.4,a:.45,drag:3});
  SP.emit(c,{n:24,c0:0xffffff,c1:0xd8f0ff,speed:8,life:.5,s0:.4,s1:.04});try{ring(V3(c.x,groundAt(c.x,c.z),c.z),0xe8f8ff,.5,7,.35)}catch(x){}P.shake=Math.max(P.shake,.25);
  if(Math.random()<.3)steamSnd();
  cmbArea(c,6.5,95,60,e,'#e8f4ff',o=>{o.slow=Math.max(o.slow,2.5);o.stun=Math.max(o.stun,o.def.boss?.2:.7)});cmbHit('steam')};
