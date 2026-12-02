/* ================= Ice lance becomes an ice spike =================
   Not a missile: a slender, sharp icicle that flies straight and true, a faint frost glitter behind it, no smoke, no ribbon.
   A full charge throws three spikes in a fan (the side ones seek the nearest other enemies).
   Each spike keeps the old damage (36 x power) and the old chill/freeze stacks (three hits freeze).
   Slow: 14% chance to slow the enemy for 2 s on a normal cast, 33% on a full charge (it used to slow on every hit). */
const ISP={geo:null,core:null,mat:null,cmat:null};
function ispMesh(){if(!ISP.geo){ISP.geo=new THREE.ConeGeometry(.085,1.25,7,1);ISP.geo.rotateX(Math.PI/2);ISP.geo.__shared=true;ISP.core=new THREE.ConeGeometry(.035,1.1,5,1);ISP.core.rotateX(Math.PI/2);ISP.core.__shared=true;
    ISP.mat=new THREE.MeshStandardMaterial({color:0xd6f6ff,emissive:0x2a8cd8,emissiveIntensity:.9,roughness:.06,metalness:.15,transparent:true,opacity:.9});ISP.mat.__shared=true;
    ISP.cmat=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false});ISP.cmat.__shared=true}
  const m=new THREE.Mesh(ISP.geo,ISP.mat);const c=new THREE.Mesh(ISP.core,ISP.cmat);c.position.z=.04;m.add(c);return m}
function ispFull(){return P.chgMulT>0&&P.chgMul>=2.1}
function ispOne(o,dir,t,full){const m=ispMesh();const spin=rand(0,TAU);
  const p=makeProj({from:o,dir,speed:58,dmg:36*power(),color:0x8fe4ff,size:.3,mesh:m,pierce:3,life:1.1,homing:t?5:0,target:t,
    trail:p=>{if(p.mesh){p.mesh.rotateZ(.25)}if(Math.random()<.7)SP.emit(p.pos,{n:1,c0:0xffffff,c1:0x8fe3ff,s0:.22,s1:.03,life:.28,speed:.4})},
    onHit:e=>{e.chill=(e.chill||0)+1;e.chillT=4;if(e.chill>=3)freeze(e,2.2);
      if(Math.random()<(full?.33:.14)){e.slow=Math.max(e.slow||0,2);try{floatText(eCenter(e).add(V3(0,1.2,0)),'SLOWED','#9fe6ff')}catch(x){}SP.emit(eCenter(e),{n:16,c0:0xffffff,c1:0x7fd8ff,speed:3,life:.5,s0:.3,s1:.03})}
      SP.emit(eCenter(e),{n:10,c0:0xffffff,c1:0x8fe3ff,speed:4,life:.35,s0:.25,s1:.03})}});
  return p}
CAST.lance=function(t){const o=orbPos();const full=ispFull();const dir=aimDir(o,t);try{sfx.ice()}catch(x){}
  ispOne(o,dir.clone(),t,full);
  if(full){/* the fan: two more spikes, each on the nearest other enemy if there is one, else 9 degrees out */
    const others=enemies.filter(e=>!e.dead&&e!==t&&!e.npc&&e.pos.distanceTo(P.pos)<28).sort((a,b)=>a.pos.distanceTo(t?t.pos:P.pos)-b.pos.distanceTo(t?t.pos:P.pos));
    for(const s of[-1,1]){const tg=others.shift()||null;const d=tg?aimDir(o,tg):dir.clone().applyAxisAngle(V3(0,1,0),s*.16);ispOne(o,d,tg,full)}
    try{const f=SPX.flare(0xd8f4ff,2.6,.8);f.position.copy(o);addFx(f,.2,(x,k)=>{f.material.opacity=.8*(1-k);f.scale.setScalar(2.6+k*2)})}catch(x){}}};
/* the open-world impact effects still treat it as ice */
{const _oi=owImpact;owImpact=function(pos,r,color){return _oi.call(this,pos,r,color===0x8fe4ff?0x8fe3ff:color)}}
try{SPELL_INFO.lance='Ice spike. Full charge throws three. 14% chance to slow for 2 s (33% fully charged). Three hits freeze. Combo: freeze, then fire = Steam Burst.'}catch(x){}
