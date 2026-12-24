/* ================= hands, wand, katana, light: the November Maëlle and Kaen, finished =================
   1. Their hands really hold: fingers bent round the grip in the mesh.
   2. Maëlle's wand: ebony, a twisted grip inlaid with gold, a fine tapering shaft. Nothing stuck on its tip: only a small light
      that wakes up when she casts.
   3. Kaen's katana: a real curved blade (ridge, temper line, angled point), gold guard, wrapped handle.
   4. A soft rim of moonlight and sharper textures on the whole cast. */
/* ---------- hands that hold: the generated models come with open hands. Once, when a model is loaded, the fingers of its right
   hand are bent around the grip in the mesh itself (bind pose), so they follow every animation. Returns where the grip sits
   and which way it points, in the frame of the hand bone. ---------- */
const GRIPK={maelle:{k1:.46,R:.0165,pin:4.7,idx:2.3,tilt:.74,thA:.62,thB:.25,r0:0,cn:1.2},kaen:{k1:.5,R:.0285,pin:4.1,idx:3.9,tilt:.12,thA:.72,thB:.45,r0:0},kaen_lb:{k1:.52,R:.0265,pin:4.5,idx:4.3,tilt:.12,thA:.8,thB:.4,r0:0}};
function gsGrip(sm,key){const K=GRIPK[key];if(!K||!sm)return null;const g=sm.geometry;const sk=sm.skeleton,bi=sk.bones.findIndex(b=>b.name==='RightHand');if(bi<0)return null;
  for(const q of['position','normal']){const a=g.attributes[q],f=new Float32Array(a.count*3);for(let i=0;i<a.count;i++){f[i*3]=a.getX(i);f[i*3+1]=a.getY(i);f[i*3+2]=a.getZ(i)}g.setAttribute(q,new THREE.BufferAttribute(f,3))}
  const Pa=g.attributes.position,Na=g.attributes.normal,J=g.attributes.skinIndex,Wt=g.attributes.skinWeight,n=Pa.count;const wn=Wt.normalized?((Wt.array instanceof Uint8Array)?255:65535):1,GC=['getX','getY','getZ','getW'];/* (the files interleave their attributes: read through the accessors) */
  /* the bone's bind matrix, in the frame of the geometry */
  const B=new THREE.Matrix4().copy(sk.boneInverses[bi]).invert().premultiply(new THREE.Matrix4().copy(sm.bindMatrix).invert()),H=new THREE.Vector3().setFromMatrixPosition(B),v=new THREE.Vector3();
  const w=new Float32Array(n);let idx=[],dm=0;for(let i=0;i<n;i++){let a=0;for(let c=0;c<4;c++)if(J[GC[c]](i)===bi)a+=Wt[GC[c]](i)/wn;w[i]=a;if(a>.5){idx.push(i);v.fromBufferAttribute(Pa,i);dm=Math.max(dm,v.distanceTo(H))}}
  if(idx.length<60)return null;const u=new THREE.Vector3();for(const i of idx){v.fromBufferAttribute(Pa,i).sub(H);if(v.length()>dm*.9)u.add(v)}u.normalize();
  const r=new THREE.Vector3(0,0,1);r.addScaledVector(u,-r.dot(u)).normalize();const nn=new THREE.Vector3().crossVectors(u,r);if(nn.x*Math.sign(-H.x||1)<0)nn.negate();
  const S=new Float32Array(n*3);let sm1=0;for(const i of idx){v.fromBufferAttribute(Pa,i).sub(H);S[i*3]=v.dot(u);S[i*3+1]=v.dot(r);S[i*3+2]=v.dot(nn);sm1=Math.max(sm1,S[i*3])}
  /* the thumb: the piece that comes apart on the index side once you cut above the knuckles */
  const id=new Int32Array(n).fill(-1),mp=new Map();let nid=0;for(const i of idx){const k=Math.round(Pa.getX(i)*1e4)+'_'+Math.round(Pa.getY(i)*1e4)+'_'+Math.round(Pa.getZ(i)*1e4);let q=mp.get(k);if(q===undefined){q=nid++;mp.set(k,q)}id[i]=q}
  const I=g.index?g.index.array:null,tc=I?I.length:n;let thumb=null,tk=0;for(let f=.42;f<.72&&!thumb;f+=.03){const k=f*sm1,par=new Int32Array(nid);for(let i=0;i<nid;i++)par[i]=i;const fd=x=>{while(par[x]!==x){par[x]=par[par[x]];x=par[x]}return x};
    for(let t=0;t<tc;t+=3){const a=I?I[t]:t,b=I?I[t+1]:t+1,c=I?I[t+2]:t+2;if(w[a]>.5&&w[b]>.5&&w[c]>.5&&S[a*3]>k&&S[b*3]>k&&S[c*3]>k){par[fd(id[a])]=fd(id[b]);par[fd(id[b])]=fd(id[c])}}
    const ro=new Map();for(const i of idx)if(S[i*3]>k){const q=fd(id[i]);let o=ro.get(q);if(!o)ro.set(q,o={n:0,r:0,nn:0,l:[]});o.n++;o.r+=S[i*3+1];o.nn+=S[i*3+2];o.l.push(i)}
    let best=null;for(const o of ro.values())if(o.n>14&&o.r/o.n>sm1*.17&&(!best||o.r/o.n>best.r/best.n))best=o;if(best&&ro.size>1){thumb=best;tk=k}}
  const isT=new Uint8Array(n);if(thumb)for(const i of thumb.l)isT[i]=1;
  const k1=K.k1*sm1;/* centre line of the fingers (their natural bend), as a parabola past the knuckles */
  let rmin=1e9,rmax=-1e9;{const a=[];for(const i of idx)if(!isT[i]&&S[i*3]>k1*1.12)a.push(S[i*3+1]);a.sort((p,q)=>p-q);rmin=a[(a.length*.06)|0];rmax=a[(a.length*.94)|0]}
  const NB=10,cs=new Float32Array(NB),cn=new Float32Array(NB);for(const i of idx)if(!isT[i]&&S[i*3]>k1*.86&&S[i*3+1]<rmax*1.25){const b=Math.min(NB-1,Math.max(0,((S[i*3]-k1)/(sm1-k1)*NB)|0));cs[b]+=S[i*3+2];cn[b]++}
  let last=0;for(let b=0;b<NB;b++){if(cn[b])last=cs[b]/cn[b];cs[b]=last}const cl=s=>{const x=Math.max(0,Math.min(NB-1.001,(s-k1)/(sm1-k1)*NB-.5)),b=x|0;return cs[b]+(cs[Math.min(NB-1,b+1)]-cs[b])*(x-b)};
  const c0=cs[0],Lf=sm1-k1;const N0=new THREE.Vector3();
  const put=(i,s,rr,h)=>{Pa.setXYZ(i,H.x+u.x*s+r.x*rr+nn.x*h,H.y+u.y*s+r.y*rr+nn.y*h,H.z+u.z*s+r.z*rr+nn.z*h)};
  const rotN=(i,fn)=>{N0.fromBufferAttribute(Na,i);const a=[N0.dot(u),N0.dot(r),N0.dot(nn)];const b=fn(a);Na.setXYZ(i,u.x*b[0]+r.x*b[1]+nn.x*b[2],u.y*b[0]+r.y*b[1]+nn.y*b[2],u.z*b[0]+r.z*b[1]+nn.z*b[2])};
  for(const i of idx){const s=S[i*3],rr=S[i*3+1],h0=S[i*3+2];
    if(isT[i]){/* the thumb closes over the grip: swings across the palm, then towards the fingers */
      const e=Math.min(1,(s-tk)/(sm1*.18)+.25),a=K.thA*e,b=K.thB*e;const br=sm1*.19,bn=c0+sm1*.05;let R1=rr-br,N1=h0-bn;const c=Math.cos(a),si=Math.sin(a);const R2=R1*c-N1*si,N2=R1*si+N1*c;const cb=Math.cos(b),sb=Math.sin(b);const ds=s-tk;
      put(i,tk+ds*cb,br+R2-ds*sb,bn+N2);rotN(i,q=>[q[0],q[1]*c-q[2]*si,q[1]*si+q[2]*c]);continue}
    if(s<=k1||rr>rmax*1.35&&s<k1*1.25)continue;const f=Math.max(0,Math.min(1,(rr-rmin)/(rmax-rmin)));const ff=f*f*(3-2*f);const tot=K.pin+(K.idx-K.pin)*ff;
    const R=Math.max(K.R,Lf/tot),ph=Math.min(tot,(s-k1)/R),over=Math.max(0,(s-k1)-ph*R),h=h0-cl(s);const c=Math.cos(ph),si=Math.sin(ph);
    put(i,k1+R*si-h*si+over*c,rr*(1-.06*Math.min(1,ph)),c0+R*(1-c)+h*c+over*si);rotN(i,q=>[q[0]*c-q[2]*si,q[1],q[0]*si+q[2]*c])}
  Pa.needsUpdate=true;Na.needsUpdate=true;
  const Ci=new THREE.Matrix4().copy(B).invert();const C=H.clone().addScaledVector(u,k1+(K.cs||0)).addScaledVector(nn,c0+K.R*(K.cn==null?1:K.cn)).addScaledVector(r,K.r0);const D=r.clone().multiplyScalar(Math.cos(K.tilt)).addScaledVector(u,Math.sin(K.tilt)).normalize();
  const X=C.clone().add(D),Y=C.clone().add(u);C.applyMatrix4(Ci);X.applyMatrix4(Ci);Y.applyMatrix4(Ci);
  return{bone:sk.bones[bi],c:C,d:X.sub(C).normalize(),u:Y.sub(C).normalize()}}

{const _pl=gsPostLoad;gsPostLoad=function(g,T,key,U){try{let has=key==='maelle';if(key==='kaen'||key==='kaen_lb')g.traverse(o=>{if(o.userData.katana)has=true});
    if(has){let sm=null;T.traverse(o=>{if(!sm&&o.isSkinnedMesh)sm=o});T.userData.grip=gsGrip(sm,key)}}catch(x){console.warn('grip',x)}return _pl.apply(this,arguments)}}
/* where the grip is right now, in the world: point, direction of the wand or blade, direction of the fingers */
const GRW={c:new THREE.Vector3(),d:new THREE.Vector3(),u:new THREE.Vector3()};
function gripWorld(e){const G=e&&e.T&&e.T.userData.grip;if(!G)return null;const m=G.bone.matrixWorld;GRW.c.copy(G.c).applyMatrix4(m);GRW.d.copy(G.d).transformDirection(m);GRW.u.copy(G.u).transformDirection(m);return GRW}

/* ---------- the wand ---------- */
let WAND_TX=null;function wandTex(){if(WAND_TX)return WAND_TX;const c=document.createElement('canvas');c.width=64;c.height=512;const x=c.getContext('2d');x.fillStyle='#8a8480';x.fillRect(0,0,64,512);
  for(let i=0;i<260;i++){const a=Math.random();x.strokeStyle=`rgba(${a<.5?'30,20,16':'190,170,150'},${.05+Math.random()*.16})`;x.lineWidth=.5+Math.random()*1.4;const y0=Math.random()*512,xx=Math.random()*64;x.beginPath();x.moveTo(xx,y0);x.bezierCurveTo(xx+rand(-4,4),y0+40,xx+rand(-4,4),y0+90,xx+rand(-6,6),y0+rand(90,190));x.stroke()}
  WAND_TX=new THREE.CanvasTexture(c);WAND_TX.wrapS=WAND_TX.wrapT=THREE.RepeatWrapping;WAND_TX.encoding=THREE.sRGBEncoding;return WAND_TX}
wandBuild=function(len){const g=new THREE.Group(),q=len/.42;const NS=20,NT=96,pos=[],uv=[],ix=[];
  const R=t=>{const y=t*.42;if(y<.012)return .0082*Math.sqrt(Math.max(.02,y/.012));if(y<.115)return .0088+.0011*Math.sin((y-.012)/.103*Math.PI);if(y<.135)return lerp(.0088,.0070,(y-.115)/.02);const k=(y-.135)/.285;return lerp(.0070,.0019,Math.pow(k,.82))*(1+.05*Math.sin(k*19)*(1-k))};
  const bend=t=>.0042*Math.sin(t*Math.PI*1.15)*t;/* a wand cut from a branch: never quite straight */
  for(let i=0;i<=NT;i++){const t=i/NT,y=t*.42,grip=y>.014&&y<.117?Math.min(1,Math.min(y-.014,.117-y)/.008):0;for(let j=0;j<=NS;j++){const a=j/NS*TAU;const r=R(t)*(1+grip*.15*Math.cos(3*(a-y*62)));pos.push((Math.cos(a)*r+bend(t))*q,y*q,Math.sin(a)*r*q);uv.push(j/NS*2,t*2)}}
  for(let i=0;i<NT;i++)for(let j=0;j<NS;j++){const a=i*(NS+1)+j,b=a+NS+1;ix.push(a,b,a+1,b,b+1,a+1)}
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();
  const wood=std({color:0x7a4a34,map:wandTex(),roughness:.36,metalness:.05,emissive:0x140904}),gold=std({color:0xe6b95e,metalness:.9,roughness:.24,emissive:0x35210a});g.add(new THREE.Mesh(geo,wood));
  for(const[y,r,w]of[[.0135,.0093,.0014],[.1175,.0092,.0016],[.1235,.0086,.0009],[.134,.0074,.001]]){const t=new THREE.Mesh(new THREE.TorusGeometry(r*q,w*q,8,26),gold);t.rotation.x=Math.PI/2;t.position.set(bend(y/.42)*q,y*q,0);g.add(t)}
  /* gold thread laid in the three grooves of the twist */
  for(let n=0;n<3;n++){const pts=[];for(let i=0;i<=46;i++){const y=.016+i/46*.099,a=y*62+(n+.5)*TAU/3,r=R(y/.42)*.9;pts.push(new THREE.Vector3((Math.cos(a)*r+bend(y/.42))*q,y*q,Math.sin(a)*r*q))}g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),70,.00075*q,5,false),gold))}
  const cap=new THREE.Mesh(new THREE.SphereGeometry(.0086*q,18,12),gold);cap.scale.y=.62;cap.position.y=.001*q;g.add(cap);
  const tipY=.42*q,tx=bend(1)*q;const em=new THREE.Mesh(new THREE.SphereGeometry(.0019*q,10,8),new THREE.MeshStandardMaterial({color:0xffe9c4,emissive:0xffc46a,emissiveIntensity:1.2,roughness:.3}));em.position.set(tx,tipY,0);g.add(em);
  const gl=glowSprite(0xffd9a0,.16*q,0);gl.position.set(tx,tipY,0);g.add(gl);g.userData={tipY,crystal:em,tipGlow:gl,gripY:.066*q,wand3:1};return g};
function wandSeat(e,nw,orb){const G=gripWorld(e);if(!G||!nw||!nw.parent)return false;const w=nw.parent;w.updateMatrixWorld(true);
  WGRIP.q.setFromUnitVectors(WGRIP.Y,G.d);w.getWorldQuaternion(WGRIP.q2);nw.quaternion.copy(WGRIP.q2.invert().multiply(WGRIP.q));const ws=(w.getWorldScale(new THREE.Vector3()).x||1)*nw.scale.y;
  const b=G.c.clone().addScaledVector(G.d,-(nw.userData.gripY||nw.userData.tipY*.16)*ws);nw.position.copy(w.worldToLocal(b));
  if(orb){nw.updateMatrixWorld(true);const t=new THREE.Vector3(0,nw.userData.tipY,0);nw.localToWorld(t);orb.position.copy(w.worldToLocal(t))}return true}
{const _wg=wandGrip;wandGrip=function(e,nw,orb){if(e&&!e.pending&&wandSeat(e,nw,orb))return;return _wg.apply(this,arguments)}}
/* the mirror Maëlle and the cutscene Maëlles hold theirs the same way; the tip lights up only when she casts */
{let k=0;const _mt=muTick;muTick=function(dt){_mt(dt);try{for(const e of GS.list){if(e.key!=='maelle'||e.g===W.g||!e.g.parent||!e.g.userData.wandV2)continue;if(e._nw===undefined||!e._nw&&Math.random()<.02){e._nw=null;e.T.traverse(o=>{if(o.userData&&o.userData.wand3)e._nw=o})}
      if(e._nw){let orb=null;for(const c of e._nw.parent.children)if(c.isMesh&&c!==e._nw&&c.material&&c.material.isMeshBasicMaterial)orb=c;wandSeat(e,e._nw,orb)}}
    const w=W&&W.orb&&W.orb.parent,nw=w&&w.userData.v2;if(nw&&nw.userData.tipGlow){const on=P.castAnim>0||(typeof CHG!=='undefined'&&CHG)||P.lbT>0?1:0;k+=((on?1:0)-k)*Math.min(1,dt*(on?16:4));nw.userData.tipGlow.material.opacity=k*.85;nw.userData.crystal.material.emissiveIntensity=.5+k*3.5;if(nw.userData.wand3)W.orb.visible=false}}catch(x){}}}

/* ---------- the katana ---------- */
let KAT_TX=null;function katTex(){if(KAT_TX)return KAT_TX;const c=document.createElement('canvas');c.width=128;c.height=256;const x=c.getContext('2d');x.fillStyle='#e8dcc0';x.fillRect(0,0,128,256);
  for(let y=-32;y<288;y+=32)for(const s of[0,64]){x.fillStyle='#1c1626';x.beginPath();x.moveTo(s,y);x.lineTo(s+32,y+16);x.lineTo(s+64,y);x.lineTo(s+64,y+11);x.lineTo(s+32,y+27);x.lineTo(s,y+11);x.closePath();x.fill();x.beginPath();x.moveTo(s,y+32);x.lineTo(s+32,y+16);x.lineTo(s+64,y+32);x.lineTo(s+64,y+21);x.lineTo(s+32,y+5);x.lineTo(s,y+21);x.closePath();x.fill()}
  x.strokeStyle='rgba(120,90,170,.35)';x.lineWidth=1;for(let i=0;i<300;i++){const a=Math.random()*128,b=Math.random()*256;x.beginPath();x.moveTo(a,b);x.lineTo(a+4,b+2);x.stroke()}KAT_TX=new THREE.CanvasTexture(c);KAT_TX.encoding=THREE.sRGBEncoding;KAT_TX.wrapS=KAT_TX.wrapT=THREE.RepeatWrapping;return KAT_TX}
/* blade along -x from x=0, cutting edge towards -y, tip curving to +y; vertex colours carry the bright temper line of the edge */
function katBlade(L){const N=64,pos=[],col=[];const W0=.030,W1=.022,T0=.0068;for(let i=0;i<=N;i++){const t=i/N,cv=.062*t*t*L,w=lerp(W0,W1,t),k=Math.max(0,(t-.93)/.07),sp=w*.5,ed=-w*.5+w*Math.pow(k,1.6),rg=w*.12+(sp-w*.12)*Math.pow(k,2),th=T0*(1-.35*t)*(1-Math.pow(k,3));
    const x=-t*L;for(const[y,z,b]of[[ed,0,1.5],[lerp(ed,rg,.42),th*.36,1.22],[rg,th*.5,.8],[sp,th*.36,.72],[sp,-th*.36,.72],[rg,-th*.5,.8],[lerp(ed,rg,.42),-th*.36,1.22]]){pos.push(x,y+cv,z);const h=b>1.1&&b<1.3?b+.12*Math.sin(t*70)+.07*Math.sin(t*173):b;col.push(h,h,h)}}
    const V=i=>new THREE.Vector3(pos[i*3],pos[i*3+1],pos[i*3+2]);const p=[],c=[],n=[];/* smooth along the blade, crisp across the ridge */
  for(let j=0;j<7;j++){const fn=[];for(let i=0;i<N;i++){const a=i*7+j,b=i*7+(j+1)%7;fn.push(V(b).sub(V(a)).cross(V(a+7).sub(V(a))).negate().normalize())}const rn=i=>{const v=new THREE.Vector3();for(let q=i-2;q<=i+1;q++)if(fn[q]&&(i<N*.9||q===i-1||q===i))v.add(fn[q]);return v.lengthSq()>0?v.normalize():fn[Math.min(i,N-1)]};
    for(let i=0;i<N;i++){const a=i*7+j,b=i*7+(j+1)%7,r0=rn(i),r1=rn(i+1);for(const[v,r]of[[a,r0],[a+7,r1],[b,r0],[b,r0],[a+7,r1],[b+7,r1]]){p.push(pos[v*3],pos[v*3+1],pos[v*3+2]);c.push(col[v*3],col[v*3+1],col[v*3+2]);n.push(r.x,r.y,r.z)}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));return g}
/* the light on the cutting edge: a thin ribbon that fades into the blade and into the air */
function katGlow(L){const N=64,p=[],c=[],ix=[];for(let i=0;i<=N;i++){const t=i/N,k=Math.max(0,(t-.93)/.07),w=lerp(.030,.022,t),y=-w*.5+w*Math.pow(k,1.6)+.062*t*t*L,f=Math.min(1,t*14);[[-.009,0],[0,1],[.007,0]].forEach(([o,v])=>{p.push(-t*L,y+o,0);c.push(v*f,v*f,v*f)});}
  for(let i=0;i<N;i++)for(const j of[0,1]){const a=i*3+j;ix.push(a,a+3,a+1,a+1,a+3,a+4)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.setIndex(ix);return g}
function katFinish(m){const K=m&&m.K;if(!K||K.kat3)return;let bl=null;m.g.traverse(o=>{if(!bl&&o.isMesh&&o.material===K.bladeM)bl=o});if(!bl||!bl.parent)return;const kat=bl.parent;K.kat3=kat;kat.userData.katana=1;
  const L=.98,geo=katBlade(L);const keepC=o=>{o.userData.gsKeep=true;o.traverse(z=>z.userData.gsKeep=true);kat.add(o);return o};
  for(const c of kat.children.slice()){if(!c.isMesh)continue;if(c===bl){c.geometry=geo;c.position.set(-.128,0,0);c.renderOrder=2}/* drawn last, without depth: the soft glows no longer cut the blade into bands */else if(c.material===K.edge.material){c.geometry=katGlow(L);c.position.set(-.128,0,0);c.scale.set(1,1,1);c.material.vertexColors=true;c.material.side=THREE.DoubleSide;c.material.needsUpdate=true}else kat.remove(c)}
  K.bladeM.vertexColors=true;K.bladeM.color.setHex(0xcfd0e2);K.bladeM.roughness=.16;K.bladeM.metalness=.92;K.bladeM.side=THREE.FrontSide;K.bladeM.depthWrite=false;K.bladeM.needsUpdate=true;K.edge.material.opacity=.3;
  const gold=std({color:0xd9ab52,metalness:.92,roughness:.26,emissive:0x2a1a04}),blk=std({color:0x17131e,metalness:.75,roughness:.35}),wrap=std({map:katTex(),roughness:.82,metalness:0});wrap.map.repeat.set(2,3.2);
  /* handle: an oval, wrapped; guard: a lobed iron plate rimmed with gold; collar and end cap in gold */
  const h=new THREE.Mesh(new THREE.CylinderGeometry(.0142,.0155,.236,22,1),wrap);h.rotation.z=Math.PI/2;h.scale.z=.82;keepC(h);
  const shp=new THREE.Shape();for(let i=0;i<=64;i++){const a=i/64*TAU,r=.040*(1+.055*Math.cos(4*a));i?shp.lineTo(Math.cos(a)*r,Math.sin(a)*r*.92):shp.moveTo(r,0)}const gd=new THREE.Mesh(new THREE.ExtrudeGeometry(shp,{depth:.005,bevelEnabled:true,bevelSize:.0016,bevelThickness:.0014,bevelSegments:2}),blk);gd.rotation.y=Math.PI/2;gd.position.x=-.1225;keepC(gd);
  const pts=[];for(let i=0;i<64;i++){const a=i/64*TAU,r=.0415*(1+.055*Math.cos(4*a));pts.push(new THREE.Vector3(0,Math.sin(a)*r*.92,Math.cos(a)*r))}const rim=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,true),96,.0024,7,true),gold);rim.position.x=-.12;keepC(rim);
  const hab=new THREE.Mesh(new THREE.BoxGeometry(.024,.034,.0105),gold);hab.position.x=-.134;keepC(hab);for(const[x,r]of[[-.114,.0162],[.118,.0168]]){const f=new THREE.Mesh(new THREE.CylinderGeometry(r,r,.012,22),gold);f.rotation.z=Math.PI/2;f.scale.z=.84;f.position.x=x;keepC(f)}
  const cap=new THREE.Mesh(new THREE.SphereGeometry(.0165,18,12),gold);cap.scale.set(.5,1,.84);cap.position.x=.123;keepC(cap);
  K.glows.forEach((g,i)=>g.position.set(-.3-i*.2,.05*Math.pow((.17+i*.2)/L,2)*L,0))}
{const _bi=buildIllusion;buildIllusion=function(){const m=_bi.apply(this,arguments);try{katFinish(m)}catch(x){console.warn('katana',x)}return m};if(ETYPES.illusion)ETYPES.illusion.build=buildIllusion}
/* the katana sits in his fist: handle through the fingers, edge away from the knuckles */
const KTQ={X:new THREE.Vector3(),Y:new THREE.Vector3(),Z:new THREE.Vector3(),m:new THREE.Matrix4(),q:new THREE.Quaternion(),q2:new THREE.Quaternion()};
function katSeat(e){if(e._kat===undefined){e._kat=null;e.T.traverse(o=>{if(o.userData&&o.userData.katana)e._kat=o})}const k=e._kat;if(!k||!k.parent)return;const G=gripWorld(e);if(!G)return;
  KTQ.X.copy(G.d).negate();KTQ.Y.copy(G.u).negate();KTQ.Y.addScaledVector(KTQ.X,-KTQ.Y.dot(KTQ.X)).normalize();KTQ.Z.crossVectors(KTQ.X,KTQ.Y);KTQ.m.makeBasis(KTQ.X,KTQ.Y,KTQ.Z);KTQ.q.setFromRotationMatrix(KTQ.m);
  k.parent.updateMatrixWorld(true);k.parent.getWorldQuaternion(KTQ.q2);k.quaternion.copy(KTQ.q2.invert().multiply(KTQ.q));k.position.copy(k.parent.worldToLocal(G.c.clone()))}
{const _mt=muTick;muTick=function(dt){_mt(dt);for(const e of GS.list)if((e.key==='kaen'||e.key==='kaen_lb')&&e.T&&e.g.parent)try{katSeat(e)}catch(x){}}}

/* ---------- light on the cast: a thin rim of moonlight from above and behind, textures kept sharp at an angle ---------- */
function gsRim(m,k){const prev=m.onBeforeCompile,pk=m.customProgramCacheKey;m.onBeforeCompile=function(sh,r){if(prev&&prev!==THREE.Material.prototype.onBeforeCompile)prev.call(this,sh,r);
    sh.fragmentShader=sh.fragmentShader.replace('#include <dithering_fragment>',`#include <dithering_fragment>
{float fr=1.-clamp(dot(normalize(normal),normalize(vViewPosition)),0.,1.);float up=.35+.65*clamp(normalize(normal).y*.6+.5,0.,1.);gl_FragColor.rgb+=vec3(.62,.7,1.)*pow(fr,3.6)*up*${(k||.3).toFixed(3)}*(.35+diffuseColor.rgb*.9);}`)};
  m.customProgramCacheKey=function(){return(pk?pk.call(this):'')+'|rim'+k};m.needsUpdate=true}
{const _pl=gsPostLoad;gsPostLoad=function(g,T,key,U){const r=_pl.apply(this,arguments);try{const an=renderer.capabilities.getMaxAnisotropy();T.traverse(o=>{if(!o.isMesh||!o.material)return;const m=o.material;if(m.map){m.map.anisotropy=Math.min(16,an);m.map.needsUpdate=true}if(m.isMeshStandardMaterial)gsRim(m,.3)})}catch(x){console.warn('rim',x)}return r}}

/* ---------- title screen: she holds her wand up in front of her ---------- */
const MWQ=new THREE.Quaternion().setFromEuler(new THREE.Euler(-1.1,0,0));
{const _mp=menuPreview;menuPreview=function(dt,now){const r=_mp.apply(this,arguments);try{const e=W.g.userData.gs;if(e&&e.key==='maelle'&&e.pose&&!e.pending){e.pose.off.RightForeArm=MWQ;e._mw=1;const w=W.orb&&W.orb.parent;if(w){w.visible=true;const nw=w.userData.v2;if(nw){wandGrip(e,nw,W.orb);if(nw.userData.wand3){W.orb.visible=false;nw.userData.tipGlow.material.opacity=.55+.2*Math.sin(now*.0022);nw.userData.crystal.material.emissiveIntensity=2.6}}}}}catch(x){}return r}}
{const _mt=muTick;muTick=function(dt){const r=_mt.apply(this,arguments);try{const e=W.g.userData.gs;if(e&&e._mw&&e.pose&&started){e._mw=0;if(e.pose.off.RightForeArm===MWQ)delete e.pose.off.RightForeArm}}catch(x){}return r}}
