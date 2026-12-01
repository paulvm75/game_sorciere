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
function wandRemake(){const e=W&&W.g&&W.g.userData.gs;if(!e||e.pending||e.key!=='maelle'||!W.orb||!W.orb.parent)return false;const w=W.orb.parent;if(w.userData.v2)return true;
  W.g.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(e.root||W.g);const h=Math.max(.5,bb.max.y-bb.min.y);const ws=w.getWorldScale(new THREE.Vector3()).x||1;
  const len=h*.2/ws;
  for(const c of w.children)if(c!==W.orb&&c.isMesh)c.visible=false;if(w.userData.ring)w.userData.ring.visible=false;
  const nw=wandBuild(len);nw.rotation.z=Math.PI/2;nw.position.x=.03/ws;w.add(nw);
  const tip=V3(-(nw.userData.tipY)+nw.position.x,0,0);W.orb.position.copy(tip);W.orb.scale.multiplyScalar(.35);
  w.userData.v2=nw;return true}
{const _mt=muTick;muTick=function(dt){_mt(dt);if(W&&W.orb&&W.orb.parent&&!W.orb.parent.userData.v2&&(W._wandT=(W._wandT||0)-dt)<=0){W._wandT=.5;try{wandRemake()}catch(x){console.warn('wand',x)}}
  const nw=W&&W.orb&&W.orb.parent&&W.orb.parent.userData.v2;if(nw){const c=nw.userData.crystal;c.rotation.y+=dt*1.4;c.material.emissiveIntensity=1.2+Math.sin((W._wt=(W._wt||0)+dt)*3)*.35}}}
