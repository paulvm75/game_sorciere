/* ================= Maëlle's wand, remade =================
   The old wand was a stretched hexagonal stick scaled up to fit the new model. Now: a turned walnut wand about a fifth
   of her height, a carved grip with gold bands, a silver pommel, a tapering shaft and a small violet crystal at the tip.
   The cast orb (W.orb) stays, small, at the crystal, so every spell still starts from the tip. */
function wandBuild(len){const g=new THREE.Group();const wood=std({color:0x3a2216,roughness:.42,metalness:.05,emissive:0x0c0603}),dark=std({color:0x1e120c,roughness:.5}),gold=std({color:0xd9ad55,metalness:.85,roughness:.28,emissive:0x2a1a04}),silver=std({color:0xd0d4dc,metalness:.9,roughness:.22});
  const L=len;const prof=[[0,0],[.0105,.004],[.0118,.02],[.0102,.04],[.0116,.065],[.0104,.09],[.0112,.11],[.0088,.125],[.0078,.2],[.0062,.29],[.0046,.37],[.0034,.42],[0,.425]].map(([r,y])=>new THREE.Vector2(r*L/.42,y*L/.42));
  const shaft=new THREE.Mesh(new THREE.LatheGeometry(prof,18),wood);g.add(shaft);
  for(const[y,r]of[[.02,.0124],[.095,.0118],[.118,.0116]]){const t=new THREE.Mesh(new THREE.TorusGeometry(r*L/.42,.0016*L/.42,6,20),gold);t.rotation.x=Math.PI/2;t.position.y=y*L/.42;g.add(t)}
  /* a spiral carving down the grip */
  {const pts=[];for(let i=0;i<=40;i++){const k=i/40,a=k*Math.PI*6,y=(.025+k*.085)*L/.42,r=.0113*L/.42;pts.push(new THREE.Vector3(Math.cos(a)*r,y,Math.sin(a)*r))}const sp=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),80,.0012*L/.42,5,false),dark);g.add(sp)}
  const pom=new THREE.Mesh(new THREE.SphereGeometry(.0105*L/.42,14,10),silver);pom.position.y=-.004*L/.42;g.add(pom);
  const tipY=.425*L/.42;const cr=new THREE.Mesh(new THREE.OctahedronGeometry(.011*L/.42,0),new THREE.MeshStandardMaterial({color:0xe6d6ff,emissive:0x9a6cff,emissiveIntensity:1.4,roughness:.15,metalness:.1,transparent:true,opacity:.92}));
  cr.scale.set(1,1.7,1);cr.position.y=tipY+.006*L/.42;g.add(cr);const cg=glowSprite(0xc8a8ff,.09*L/.42*4,.55);cg.position.y=tipY+.008*L/.42;g.add(cg);
  g.userData={tipY:tipY+.008*L/.42,crystal:cr};return g}
function wandRemake(){const e=W&&W.g&&W.g.userData.gs;if(!e||e.pending||(e.key!=='maelle'&&e.key!=='kid')||!W.orb||!W.orb.parent)return false;const w=W.orb.parent;if(w.userData.v2&&w.userData.v2key===e.key)return true;
  /* the kid and the adult share the hand holder: rebuild at the right size when the model changes */
  if(w.userData.v2){w.remove(w.userData.v2);w.userData.v2=null}if(!w.userData.orbS)w.userData.orbS=W.orb.scale.clone();
  W.g.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(e.root||W.g);const h=Math.max(.5,bb.max.y-bb.min.y);const ws=w.getWorldScale(new THREE.Vector3()).x||1;
  const len=h*(e.key==='kid'?.15:.17)/ws;
  for(const c of w.children)if(c!==W.orb&&c.isMesh)c.visible=false;if(w.userData.ring)w.userData.ring.visible=false;
  const nw=wandBuild(len);nw.rotation.z=Math.PI/2;nw.position.x=.03/ws;w.add(nw);
  const tip=V3(-(nw.userData.tipY)+nw.position.x,0,0);W.orb.position.copy(tip);W.orb.scale.copy(w.userData.orbS).multiplyScalar(.3);
  /* the old glow was a big flat square at this scale: a soft small one instead */
  W.orb.traverse(o=>{if(o.isSprite&&o!==W.orb){o.visible=false}});
  w.userData.v2=nw;w.userData.v2key=e.key;return true}
{const _mt=muTick;muTick=function(dt){_mt(dt);if(W&&W.orb&&W.orb.parent&&(!W.orb.parent.userData.v2||W.orb.parent.userData.v2key!==(W.g.userData.gs||{}).key)&&(W._wandT=(W._wandT||0)-dt)<=0){W._wandT=.5;try{wandRemake()}catch(x){console.warn('wand',x)}}
  const nw=W&&W.orb&&W.orb.parent&&W.orb.parent.userData.v2;if(nw){const c=nw.userData.crystal;c.rotation.y+=dt*1.4;c.material.emissiveIntensity=1.2+Math.sin((W._wt=(W._wt||0)+dt)*3)*.35}}}
/* cutscene actors of Maëlle carry the same old stick, scaled up with the model: give them the new wand too */
function wandActorFix(e){const g=e.g;if(g.userData.wandV2)return;let stick=null;g.traverse(o=>{if(!stick&&o.isMesh&&o.geometry&&o.geometry.type==='CylinderGeometry'){const p=o.geometry.parameters;if(Math.abs(p.height-.34)<.001&&Math.abs(p.radiusTop-.007)<.0005)stick=o}});
  g.userData.wandV2=1;if(!stick)return;const w=stick.parent;g.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(e.root||g);const h=Math.max(.5,bb.max.y-bb.min.y);const ws=w.getWorldScale(new THREE.Vector3()).x||1;
  let orb=null;for(const c of w.children){if(c.isMesh&&c!==stick&&c.material&&c.material.isMeshBasicMaterial)orb=c;else if(c.isMesh)c.visible=false}stick.visible=false;
  const nw=wandBuild(h*.17/ws);nw.rotation.z=Math.PI/2;nw.position.x=.03/ws;w.add(nw);if(orb){orb.position.set(-(nw.userData.tipY)+nw.position.x,0,0);orb.scale.multiplyScalar(.3);orb.traverse(o=>{if(o.isSprite)o.visible=false})}}
{let t=0;const _mt=muTick;muTick=function(dt){_mt(dt);if((t-=dt)>0)return;t=.6;try{for(const e of GS.list)if(e.g!==W.g&&!e.pending&&(e.key==='maelle'||e.key==='kid')&&e.g.parent)wandActorFix(e)}catch(x){}}}
/* keep the real size right whatever the holder scale does later (the hand fix rescales holders after model swaps):
   measured in the world, the wand is ~19 cm for the child and ~28 cm for the adult */
function wandTrueSize(nw,want){if(!nw||!nw.userData||!nw.parent)return;nw.updateMatrixWorld(true);const a=V3(),b=V3();nw.getWorldPosition(a);nw.localToWorld(b.set(0,nw.userData.tipY,0));
  const L=a.distanceTo(b);if(L<1e-4)return;const k=want/L;if(Math.abs(k-1)>.06){nw.scale.multiplyScalar(k);const w=nw.parent;if(W.orb&&W.orb.parent===w){nw.updateMatrixWorld(true);const t=V3();nw.localToWorld(t.set(0,nw.userData.tipY,0));w.worldToLocal(t);W.orb.position.copy(t)}}}
{let t=0;const _mt=muTick;muTick=function(dt){_mt(dt);if((t-=dt)>0)return;t=.5;try{const w=W&&W.orb&&W.orb.parent;const nw=w&&w.userData.v2;if(nw)wandTrueSize(nw,w.userData.v2key==='kid'?.19:.28);
  for(const e of GS.list)if(e.g!==W.g&&e.g.userData.wandV2&&e.g.parent){e.g.traverse(o=>{if(o.userData&&o.userData.crystal&&o.userData.tipY)wandTrueSize(o,.28)})}}catch(x){}}}
/* the grip: every frame the wand is set in the palm of the visible model's right hand, pointing the way the fingers point,
   so it never sticks out of the sleeve or floats beside the hand */
const WGRIP={q:new THREE.Quaternion(),q2:new THREE.Quaternion(),Y:new THREE.Vector3(0,1,0)};
function wandGrip(e,nw,orb){if(!e||e.pending||!e.tb||!nw||!nw.parent)return;const tb=e.tb;const H=tb.RightHand,F=tb.RightForeArm;if(!H||!F)return;
  if(e._fing===undefined){e._fing=null;for(const n in tb){if(/right/i.test(n)&&/middle/i.test(n)&&/1$/.test(n)){e._fing=tb[n];break}}if(!e._fing)for(const n in tb){if(/right/i.test(n)&&/index/i.test(n)&&/1$/.test(n)){e._fing=tb[n];break}}}
  const h=V3(),f=V3();H.getWorldPosition(h);F.getWorldPosition(f);const arm=h.distanceTo(f)||.25;let ax,palm;
  if(e._fing){const m=V3();e._fing.getWorldPosition(m);ax=m.clone().sub(h).normalize();palm=h.clone().lerp(m,.62)}else{ax=h.clone().sub(f).normalize();palm=h.clone().addScaledVector(ax,arm*.3)}
  const w=nw.parent;w.updateMatrixWorld(true);const L=nw.userData.tipY*nw.scale.y*(w.getWorldScale(V3()).x||1);
  const base=palm.clone().addScaledVector(ax,-L*.2);/* a fifth of the wand behind the knuckles, the rest out in front */
  WGRIP.q.setFromUnitVectors(WGRIP.Y,ax);w.getWorldQuaternion(WGRIP.q2);nw.quaternion.copy(WGRIP.q2.invert().multiply(WGRIP.q));nw.position.copy(w.worldToLocal(base.clone()));
  if(orb){nw.updateMatrixWorld(true);const t=V3();nw.localToWorld(t.set(0,nw.userData.tipY,0));orb.position.copy(w.worldToLocal(t))}}
{const _mt=muTick;muTick=function(dt){_mt(dt);try{const w=W&&W.orb&&W.orb.parent;const nw=w&&w.userData.v2;if(nw)wandGrip(W.g.userData.gs,nw,W.orb)}catch(x){}}}
