/* ================= VFX v3: a Seine you can see again (with real reflections), plane trees, moored péniches ================= */
/* ---------- the ground opens over the river: the water sits 2.3 below the quays and the cobbles were painted over it ---------- */
function rivHole(m){if(!m||m.__rivHole)return m;m.__rivHole=1;const prev=m.onBeforeCompile!==THREE.Material.prototype.onBeforeCompile?m.onBeforeCompile:null;
  m.onBeforeCompile=(sh,r)=>{if(prev)try{prev.call(m,sh,r)}catch(x){}
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vRW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvRW=(modelMatrix*vec4(transformed,1.)).xyz;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vRW;').replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(abs(vRW.z)<'+(RIVER+.34).toFixed(2)+'&&vRW.z>-500.&&vRW.z<500.)discard;')};
  const pk=m.customProgramCacheKey?m.customProgramCacheKey.bind(m):null;m.customProgramCacheKey=()=>'rivhole'+(pk?pk():'');m.needsUpdate=true;return m}
function rivOpen(){if(MODE==='open')return;try{const sm=pmStoneM();scene.traverse(o=>{if(o.isMesh&&o.name==='quayWall')o.material=sm})}catch(x){}scene.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||!o.geometry||o.geometry.type!=='PlaneGeometry'&&o.geometry.type!=='PlaneBufferGeometry')return;const p=o.geometry.parameters||{};
  if(Math.abs(o.position.y)>.08||Math.abs(o.rotation.x+Math.PI/2)>.01)return;const zc=o.position.z,hd=(p.height||0)/2;if(!(zc-hd<-RIVER&&zc+hd>RIVER))return;if(o.material===(scene.getObjectByName('riverWater')||{}).material)return;
  if(Array.isArray(o.material))return;if(!o.material.__rivHole){o.material=o.material.clone();rivHole(o.material)}})}
{const _lr=pmLowerRiver;pmLowerRiver=function(){const r=_lr.apply(this,arguments);try{rivOpen();rflScan()}catch(x){console.warn(x)}return r}}

/* ---------- planar reflection of the city in the Seine (desktop, high and ultra) ---------- */
var RFL;
function rflReady(){if(RFL)return RFL;RFL={rt:null,cam:new THREE.PerspectiveCamera(),tm:new THREE.Matrix4(),box:new THREE.Box3(),fr:new THREE.Frustum(),pm:new THREE.Matrix4(),pl:new THREE.Plane(),cp:new THREE.Vector4(),q:new THREE.Vector4(),
  f:new THREE.Vector3(),u:new THREE.Vector3(),h:-2.3,water:[],busy:false,on:false,w:0,hh:0,skip:0};return RFL}
WTR.U.uRef={value:new THREE.DataTexture(new Uint8Array([8,12,20,255]),1,1)};WTR.U.uRef.value.needsUpdate=true;WTR.U.uTM={value:new THREE.Matrix4()};WTR.U.uRM={value:0};WTR.U.uRH={value:-2.3};WTR.U.uRiv={value:MODE==='open'?0:1};
WTR.GLSL+='\nuniform sampler2D uRef;uniform mat4 uTM;uniform float uRM;uniform float uRH;uniform float uRiv;';
WTR.FRAG=WTR.FRAG.replace('vec3 L=normalize(uSunD);',
  `bool onRiv=uRiv>.5&&abs(P.y-uRH)<.45;
  if(onRiv){fr=max(fr,.1);if(uRM>.5){vec4 rc=uTM*vec4(P,1.);vec2 ru=rc.xy/rc.w+N.xz*.07;vec3 rf=texture2D(uRef,clamp(ru,.002,.998)).rgb;rf*=rf;sky=mix(sky*.5,rf*1.05+sky*.15,.92);}}
  vec3 L=normalize(uSunD);`).replace('gl_FragColor=vec4(wc,diffuseColor.a);',
  `if(onRiv){float bz=abs(P.z);float edge=smoothstep(${(RIVER-1.6).toFixed(2)},${(RIVER-.05).toFixed(2)},bz);
    float fn=wn(vec2(P.x*1.1+t*.55,P.z*2.3))*wn(vec2(P.x*.37-t*.21,P.z*4.1+t*.3));
    wc*=1.-edge*.3;wc+=vec3(.2,.24,.3)*edge*smoothstep(.22,.55,fn)*.55;
    float sl=wn(vec2(P.x*.08-t*.35,P.z*.9))*wn(vec2(P.x*.5-t*.9,P.z*1.7));wc+=vec3(.05,.07,.09)*smoothstep(.45,.75,sl)*(1.-edge);}
  gl_FragColor=vec4(wc,diffuseColor.a);`);
function rflScan(){const R=rflReady();const rw=scene.getObjectByName('riverWater');if(!rw)return;R.water.length=0;scene.traverse(o=>{if(o.isMesh&&o.material===rw.material)R.water.push(o)});
  if(R.water.length){R.h=R.water[0].position.y;WTR.U.uRH.value=R.h}R.box.set(V3(WB.x0-60,R.h-.3,-RIVER),V3(WB.x1+60,R.h+.3,RIVER))}
function rflWanted(){if(MODE==='open'||isTouch||typeof started==='undefined'||!started||typeof quality==='undefined'||quality<2)return false;const R=RFL;if(!R||!R.water.length||R.h>-1)return false;
  camera.updateMatrixWorld();if(camera.position.y<R.h+.3)return false;R.pm.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);R.fr.setFromProjectionMatrix(R.pm);return R.fr.intersectsBox(R.box)}
function rflRender(rawRender){const R=RFL;if(!rflWanted()){if(WTR.U.uRM.value)WTR.U.uRM.value=0;return}
  const W=Math.round(quality>=3?768:512),H=Math.max(64,Math.round(W*innerHeight/Math.max(1,innerWidth)));
  if(!R.rt||R.w!==W||R.hh!==H){if(R.rt)R.rt.dispose();R.rt=new THREE.WebGLRenderTarget(W,H,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat,depthBuffer:true});R.rt.texture.generateMipmaps=false;R.rt.texture.encoding=renderer.outputEncoding;R.w=W;R.hh=H}
  const c=camera,v=R.cam,h=R.h;c.updateMatrixWorld();v.fov=c.fov;v.aspect=c.aspect;v.near=c.near;v.far=c.far;
  v.position.set(c.position.x,2*h-c.position.y,c.position.z);R.f.set(0,0,-1).applyQuaternion(c.quaternion);R.f.y=-R.f.y;R.u.set(0,1,0).applyQuaternion(c.quaternion);R.u.y=-R.u.y;
  v.up.copy(R.u);v.lookAt(v.position.x+R.f.x,v.position.y+R.f.y,v.position.z+R.f.z);v.updateMatrixWorld();v.projectionMatrix.copy(c.projectionMatrix);
  R.tm.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);R.tm.multiply(v.projectionMatrix);R.tm.multiply(v.matrixWorldInverse);WTR.U.uTM.value.copy(R.tm);
  /* oblique near plane: nothing under the water line ends up in the reflection */
  R.pl.set(V3(0,1,0),-h);R.pl.applyMatrix4(v.matrixWorldInverse);R.cp.set(R.pl.normal.x,R.pl.normal.y,R.pl.normal.z,R.pl.constant);const e=v.projectionMatrix.elements;
  R.q.set((Math.sign(R.cp.x)+e[8])/e[0],(Math.sign(R.cp.y)+e[9])/e[5],-1,(1+e[10])/e[14]);R.cp.multiplyScalar(2/R.cp.dot(R.q));e[2]=R.cp.x;e[6]=R.cp.y;e[10]=R.cp.z+1-.003;e[14]=R.cp.w;
  const prevT=renderer.getRenderTarget(),prevSh=renderer.shadowMap.autoUpdate,prevAC=renderer.autoClear,vis=R.water.map(o=>o.visible);
  R.busy=true;try{for(const o of R.water)o.visible=false;renderer.shadowMap.autoUpdate=false;renderer.autoClear=true;renderer.setRenderTarget(R.rt);renderer.clear();rawRender(scene,v)}
  finally{R.water.forEach((o,i)=>o.visible=vis[i]);renderer.shadowMap.autoUpdate=prevSh;renderer.autoClear=prevAC;renderer.setRenderTarget(prevT);R.busy=false}
  WTR.U.uRef.value=R.rt.texture;WTR.U.uRM.value=1}
{const _r=renderer.render.bind(renderer);renderer.render=function(s,c){if(c===camera&&s===scene&&RFL&&!RFL.busy)try{rflRender(_r)}catch(x){RFL.busy=false;if(!RFL.err){RFL.err=1;console.warn(x)}}return _r(s,c)}}

/* ---------- péniches moored along the quays: dark hulls, lit cabins, pots on the roof, a string of bulbs ---------- */
var PEN;
function penBuild(len,hue){const g=new THREE.Group();const hullM=std({color:[0x14181e,0x1e1414,0x13201a][hue%3],roughness:.55,metalness:.2}),trim=std({color:[0xb02a2a,0x2a6a4a,0xc8a040][hue%3],roughness:.5}),
    wood=std({color:0x5a3a24,roughness:.8}),cream=std({color:0xd8cfb8,roughness:.75});
  const sh=new THREE.Shape();const L=len/2,W=1.55;sh.moveTo(-L,-W);sh.lineTo(L-2.4,-W);sh.quadraticCurveTo(L,-W,L,0);sh.quadraticCurveTo(L,W,L-2.4,W);sh.lineTo(-L+.6,W);sh.quadraticCurveTo(-L,W,-L,W-.6);sh.lineTo(-L,-W+.6);sh.quadraticCurveTo(-L,-W,-L+.6,-W);
  const hg=new THREE.ExtrudeGeometry(sh,{depth:1.5,bevelEnabled:false,curveSegments:6});hg.rotateX(-Math.PI/2);const hull=new THREE.Mesh(hg,hullM);hull.position.y=-.75;g.add(hull);
  const st=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:.12,bevelEnabled:false,curveSegments:6}),trim);st.geometry.rotateX(-Math.PI/2);st.scale.set(1.01,1,1.02);st.position.y=.5;g.add(st);
  const dk=new THREE.Mesh(new THREE.BoxGeometry(len-1.6,.08,W*2-.3),wood);dk.position.set(-.4,.78,0);g.add(dk);
  /* cabin with warm windows */
  const cl=len*.52;const wl=[0,1,2,3,4,5].map(i=>Math.random()<.8);const wd=bg=>x=>{x.fillStyle=bg;x.fillRect(0,0,128,32);for(let i=0;i<6;i++){x.fillStyle=wl[i]?['#ffb860','#ffd090','#ff9a50'][i%3]:(bg==='#000'?'#000':'#2a2224');x.fillRect(6+i*20,8,14,14);if(wl[i]){x.fillStyle='rgba(60,30,10,.55)';x.fillRect(6+i*20,8,14,4)}}};
  const cm=std({color:0xffffff,roughness:.7,map:canvasTex(128,32,wd('#cfc6ae')),emissive:0xffffff,emissiveMap:canvasTex(128,32,wd('#000')),emissiveIntensity:1.4});const cab=new THREE.Mesh(new THREE.BoxGeometry(cl,1.25,W*2-.7),[cm,cm,cream,cream,cm,cm]);cab.position.set(-.6,1.42,0);g.add(cab);
  const rf=new THREE.Mesh(new THREE.BoxGeometry(cl+.3,.1,W*2-.45),hullM);rf.position.set(-.6,2.08,0);g.add(rf);
  const wh=new THREE.Mesh(new THREE.BoxGeometry(1.6,1.1,1.8),cream);wh.position.set(-L+1.6,1.35,0);g.add(wh);const wr=new THREE.Mesh(new THREE.BoxGeometry(1.9,.1,2.1),hullM);wr.position.set(-L+1.6,1.95,0);g.add(wr);
  const pipe=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,.9,6),hullM);pipe.position.set(-.6+cl*.3,2.5,.5);g.add(pipe);
  const leaf=std({color:0x2a4a22,roughness:.9}),pot=std({color:0x8a4a2a,roughness:.9});
  for(let i=0;i<6;i++){const x=-.6-cl/2+.6+i*(cl-1.2)/5;const p=new THREE.Mesh(new THREE.CylinderGeometry(.22,.16,.3,7),pot);p.position.set(x,2.28,-.55+(i%2)*1.1);g.add(p);const b=new THREE.Mesh(new THREE.IcosahedronGeometry(.32,0),leaf);b.position.set(x,2.6,p.position.z);b.scale.y=.8;g.add(b)}
  /* bulbs on a line from the wheelhouse to the bow */
  const bl=new THREE.Group();g.add(bl);for(let i=0;i<9;i++){const k=i/8,x=-L+1.6+k*(len-2.4),y=2.4+.5*(1-Math.pow(2*k-1,2))-.25;const s=glowSprite(0xffd8a0,.55,.95);s.position.set(x,y,0);bl.add(s)}
  g.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true}});return g}
function rivDress(){if(MODE==='open'||PEN)return;PEN={boats:[],t:0};const R=rflReady();const h=R.water.length?R.h:-2.3;
  const spots=[[-385,-1],[-205,1],[-58,-1],[52,1],[168,-1],[328,1],[-312,1],[80,-1]];spots.forEach(([x,s],i)=>{if(BRIDGES.some(b=>Math.abs(b-x)<16))return;const len=13+(i%3)*2;const b=penBuild(len,i);b.position.set(x,h+.05,s*(RIVER-2.05));if(i%2)b.rotation.y=Math.PI;scene.add(b);PEN.boats.push({g:b,ph:i*1.7,y:h+.05})});
  /* a lantern on a mooring post by each boat, its light pooled on the water */
  for(const B of PEN.boats){const z=B.g.position.z;const gl=glowSprite(0xffb060,3.2,.35);gl.position.set(B.g.position.x,h+.12,z);scene.add(gl)}}
{const _mt=muTick;muTick=function(dt){_mt(dt);if(!PEN)return;PEN.t+=dt;for(const B of PEN.boats){if(Math.abs(B.g.position.x-P.pos.x)>160)continue;B.g.position.y=B.y+Math.sin(PEN.t*.8+B.ph)*.04;B.g.rotation.z=Math.sin(PEN.t*.6+B.ph)*.012}}}
{const _sn=pmSeine;pmSeine=function(){const r=_sn.apply(this,arguments);try{rflScan();rivDress()}catch(x){console.warn(x)}return r}}
if(MODE!=='open')try{rivOpen();rflScan();if(typeof PBR!=='undefined'&&PBR.emb)rivDress()}catch(x){console.warn(x)}

/* ---------- plane trees: bark in the platane camouflage, a real crown of leaf clusters, swaying in the night wind ---------- */
var PLT;
function pltTex(){const bark=canvasTex(128,256,x=>{x.fillStyle='#a49c80';x.fillRect(0,0,128,256);let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;
    for(let i=0;i<110;i++){x.fillStyle=['#cfc7a6','#857f62','#6c7056','#bcb291','#ddd6bb','#948a6a'][i%6];x.globalAlpha=.55+r()*.4;x.beginPath();x.ellipse(r()*128,r()*256,6+r()*16,8+r()*22,r()*3,0,7);x.fill()}
    x.globalAlpha=.25;x.fillStyle='#3a3628';for(let i=0;i<40;i++)x.fillRect(r()*128,r()*256,1+r()*2,8+r()*30)});bark.wrapS=bark.wrapT=THREE.RepeatWrapping;
  const leaf=canvasTex(256,256,x=>{let s=11;const r=()=>(s=(s*16807)%2147483647)/2147483647;const lf=(cx,cy,sz,a,col)=>{x.save();x.translate(cx,cy);x.rotate(a);x.fillStyle=col;x.beginPath();
      for(let k=0;k<5;k++){const t=k/5*Math.PI*2-Math.PI/2,t2=t+Math.PI/5;x.lineTo(Math.cos(t)*sz,Math.sin(t)*sz);x.lineTo(Math.cos(t2)*sz*.48,Math.sin(t2)*sz*.48)}x.closePath();x.fill();x.restore()};
    for(let i=0;i<520;i++){const a=r()*Math.PI*2,d=Math.pow(r(),.62)*104;const cx=128+Math.cos(a)*d,cy=128+Math.sin(a)*d*.86;const top=1-cy/256;const l=Math.round(15+top*22+r()*12),sa=Math.round(24+r()*20),hu=Math.round(82+r()*30);
      lf(cx,cy,7+r()*9,r()*6.3,`hsl(${hu},${sa}%,${l}%)`)}});
  leaf.anisotropy=4;return{bark,leaf}}
/* one tree variant as plain arrays: indexed wood (trunk and limbs) and a crown of crossed leaf cards */
function pltGeo(seed){let s=seed*9301+49297;const r=()=>(s=(s*16807)%2147483647)/2147483647;const Y=V3(0,1,0);const W={p:[],n:[],u:[],i:[]};
  const push=(D,g)=>{const b=D.p.length/3,P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv;for(let k=0;k<P.count;k++){D.p.push(P.getX(k),P.getY(k),P.getZ(k));D.n.push(N.getX(k),N.getY(k),N.getZ(k));D.u.push(U.getX(k),U.getY(k))}for(const k of g.index.array)D.i.push(b+k)};
  const lim=(a,b,r0,r1,seg)=>{const d=b.clone().sub(a),L=d.length();const g=new THREE.CylinderGeometry(r1,r0,L,seg,1,true);g.translate(0,L/2,0);g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(Y,d.normalize())));g.translate(a.x,a.y,a.z);push(W,g);g.dispose()};
  const H=3.4+r()*.6,lean=V3((r()-.5)*.35,H,(r()-.5)*.35);lim(V3(0,-.1,0),lean,.36,.24,7);const tips=[];
  const nb=4+(r()*2|0);for(let i=0;i<nb;i++){const a=i/nb*TAU+r()*.6,up=.9+r()*.5,L=2.4+r()*1.2;const e=lean.clone().add(V3(Math.cos(a)*L*.62,L*up*.7,Math.sin(a)*L*.62));lim(lean.clone().add(V3(0,-.2,0)),e,.17,.08,5);
    const a2=a+(r()-.5)*1.2;const e2=e.clone().add(V3(Math.cos(a2)*1.4,1.1+r()*.6,Math.sin(a2)*1.4));lim(e,e2,.08,.035,4);tips.push(e,e2)}
  const C=V3(lean.x,H+2.5,lean.z),K={p:[],n:[],u:[],i:[]};const tmp=V3(),n0=V3();
  const card=(c,sz,rot)=>{const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(rot.x,rot.y,rot.z));for(const pl of[0,1]){const b=K.p.length/3;const ax=pl?V3(0,0,1):V3(1,0,0);
      for(const [u,v] of[[0,0],[1,0],[1,1],[0,1]]){tmp.copy(ax).multiplyScalar((u-.5)*sz).add(V3(0,(v-.5)*sz,0)).applyQuaternion(q).add(c);K.p.push(tmp.x,tmp.y,tmp.z);n0.copy(tmp).sub(C);n0.y=n0.y*1.4+1.2;n0.normalize();K.n.push(n0.x,n0.y,n0.z);K.u.push(u,v)}
      K.i.push(b,b+1,b+2,b,b+2,b+3)}};
  for(const t of tips)for(let k=0;k<2;k++)card(t.clone().add(V3((r()-.5)*1.6,(r()-.2)*1.2,(r()-.5)*1.6)),2.8+r()*1.2,V3((r()-.5)*.8,r()*TAU,(r()-.5)*.8));
  for(let k=0;k<7;k++){const a=r()*TAU,d=r()*2.4;card(C.clone().add(V3(Math.cos(a)*d,(r()-.3)*1.8,Math.sin(a)*d)),3.2+r()*1.2,V3((r()-.5)*.6,r()*TAU,(r()-.5)*.6))}
  return{wood:W,crown:K}}
function pltSway(m,leaf){const U=PLT.U;m.onBeforeCompile=sh=>{sh.uniforms.uWind=U;if(leaf)sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_begin>',THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0','1.0'));
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform float uWind;attribute vec3 aRoot;').replace('#include <begin_vertex>',
  `#include <begin_vertex>
  {float w=max(transformed.y-aRoot.y-2.5,0.)*.035;vec3 ip=aRoot;transformed.x+=sin(uWind*1.3+ip.x*.31+ip.z*.17)*w+sin(uWind*3.7+ip.z+transformed.y)*w*.25;transformed.z+=cos(uWind*1.05+ip.x*.23)*w*.7;}`)};m.customProgramCacheKey=()=>'pltsway2'+(leaf?'L':'');return m}
function pltInit(){if(PLT)return PLT;const T=pltTex();const L={U:{value:0},vars:[]};PLT=L;
  L.woodM=pltSway(std({map:T.bark,color:0xd0c8b0,roughness:.92,metalness:0,envMapIntensity:.3}));
  L.leafM=pltSway(std({map:T.leaf,alphaTest:.42,side:THREE.DoubleSide,roughness:.82,metalness:0,envMapIntensity:.35,emissive:0x050a05,vertexColors:true}),true);
  L.depthM=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:T.leaf,alphaTest:.42});
  for(let i=0;i<3;i++)L.vars.push(pltGeo(i+1));return L}
{const _mt=muTick;muTick=function(dt){_mt(dt);if(PLT)PLT.U.value+=dt}}
/* overrides the Quaternius planter (items [x,z,scale]): trees are merged per 80-unit cell so the camera only draws the cells it sees */
function ptrPlant(items,parent,grille){if(!items||!items.length)return;const L=pltInit();const P0=parent||scene;const CH=80,cells=new Map();
  for(const it of items){const k=Math.floor(it[0]/CH)+','+Math.floor(it[1]/CH);if(!cells.has(k))cells.set(k,[]);cells.get(k).push(it)}
  const M=new THREE.Matrix4(),NM=new THREE.Matrix3(),q=new THREE.Quaternion(),Yx=V3(0,1,0),S=V3(),T=V3(),C=new THREE.Color(),v=V3();
  const tints=[0xc8d4bc,0xb8c8a8,0xd0dcc0,0xacc09c,0xd4c8a0,0xc4b488];
  const bake=(list,part,col)=>{let nv=0,ni=0;for(const it of list){const g=L.vars[it.vi][part];nv+=g.p.length/3;ni+=g.i.length}
    const pos=new Float32Array(nv*3),nor=new Float32Array(nv*3),uv=new Float32Array(nv*2),root=new Float32Array(nv*3),cl=col?new Float32Array(nv*3):null,idx=new Uint32Array(ni);let o=0,oi=0;
    for(const it of list){const g=L.vars[it.vi][part];M.compose(T.set(it[0],it.y,it[1]),q.setFromAxisAngle(Yx,it.rot),S.set(it.sc,it.sy,it.sc));NM.getNormalMatrix(M);if(col)C.setHex(it.tint);
      const n=g.p.length/3;for(let k=0;k<n;k++){v.set(g.p[k*3],g.p[k*3+1],g.p[k*3+2]).applyMatrix4(M);pos.set([v.x,v.y,v.z],(o+k)*3);v.set(g.n[k*3],g.n[k*3+1],g.n[k*3+2]).applyMatrix3(NM).normalize();nor.set([v.x,v.y,v.z],(o+k)*3);
        uv[(o+k)*2]=g.u[k*2];uv[(o+k)*2+1]=g.u[k*2+1];root[(o+k)*3]=it[0];root[(o+k)*3+1]=it.y;root[(o+k)*3+2]=it[1];if(col){cl[(o+k)*3]=C.r;cl[(o+k)*3+1]=C.g;cl[(o+k)*3+2]=C.b}}
      for(const k of g.i)idx[oi++]=k+o;o+=n}
    const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(pos,3));G.setAttribute('normal',new THREE.BufferAttribute(nor,3));G.setAttribute('uv',new THREE.BufferAttribute(uv,2));G.setAttribute('aRoot',new THREE.BufferAttribute(root,3));
    if(cl)G.setAttribute('color',new THREE.BufferAttribute(cl,3));G.setIndex(new THREE.BufferAttribute(idx,1));G.computeBoundingSphere();G.boundingSphere.radius+=1;return G};
  for(const list of cells.values()){for(const it of list){const h=ptrHash(it[1],it[0]);it.vi=Math.floor(ptrHash(it[0],it[1])*L.vars.length)%L.vars.length;it.sc=(it[2]||1)*(.9+h*.28);it.sy=it.sc*(.92+ptrHash(it[0]*2.3,it[1])*.2);it.rot=h*TAU;
      it.y=MODE==='open'&&typeof groundAt==='function'?groundAt(it[0],it[1]):0;it.tint=tints[Math.floor(ptrHash(it[0]*3.1,it[1]*1.7)*tints.length)%tints.length]}
    const w=new THREE.Mesh(bake(list,'wood',false),L.woodM),c=new THREE.Mesh(bake(list,'crown',true),L.leafM);c.customDepthMaterial=L.depthM;
    w.castShadow=true;c.castShadow=!isTouch;w.receiveShadow=c.receiveShadow=true;w.matrixAutoUpdate=c.matrixAutoUpdate=false;P0.add(w);P0.add(c);(L.meshes=L.meshes||[]).push(w,c)}
  /* cast-iron grilles round the trunks of street trees */
  if(!grille)return;
  const gm=PLT.grilleM||(PLT.grilleM=std({color:0x1a1c1e,roughness:.5,metalness:.6,map:canvasTex(64,64,x=>{x.fillStyle='#777';x.fillRect(0,0,64,64);x.fillStyle='#111';for(let r=6;r<32;r+=5){x.beginPath();x.arc(32,32,r,0,7);x.lineWidth=2;x.strokeStyle='#111';x.stroke()}for(let a=0;a<16;a++){x.save();x.translate(32,32);x.rotate(a/16*Math.PI*2);x.fillRect(-1,4,2,28);x.restore()}})}));
  const gr=new THREE.InstancedMesh(PLT.grilleG||(PLT.grilleG=new THREE.CircleGeometry(.95,20).rotateX(-Math.PI/2)),gm,items.length);items.forEach((it,i)=>{M.makeTranslation(it[0],(MODE==='open'&&typeof groundAt==='function'?groundAt(it[0],it[1]):0)+.035,it[1]);gr.setMatrixAt(i,M)});gr.instanceMatrix.needsUpdate=true;gr.receiveShadow=true;gr.frustumCulled=false;P0.add(gr)}
/* every blob tree goes: the plane trees take all of them, no Quaternius bushes in the streets */
function ptrSwap(list,parent){if(!list||!list.length||PTR.done.has(list))return;PTR.done.add(list);const P0=parent||scene;const Z=new THREE.Matrix4().makeScale(0,0,0);
  for(const o of P0.children){if(o.isInstancedMesh&&o.count===list.length&&o.geometry&&/^(Cylinder|Icosahedron)(Buffer)?Geometry$/.test(o.geometry.type)){for(let i=0;i<o.count;i++)o.setMatrixAt(i,Z);o.instanceMatrix.needsUpdate=true;o.visible=false}}
  ptrPlant(list,parent)}

/* the Eiffel model ships with a toy plaza and lollipop trees under the legs: cut them, keep the leg footings */
try{asLoad('lm_eiffel').then(src=>{if(!src)return;src.traverse(m=>{if(!m.isMesh||m.name!=='eiffel-tower_body'||m.geometry.__trim||!m.geometry.index)return;const g=m.geometry,P=g.attributes.position,I=g.index;g.__trim=1;const keep=[];
  for(let t=0;t<I.count;t+=3){let my=-1e9,cx=0,cz=0;for(let k=0;k<3;k++){const v=I.getX(t+k);my=Math.max(my,P.getY(v));cx+=P.getX(v)/3;cz+=P.getZ(v)/3}if(my<14)continue;keep.push(I.getX(t),I.getX(t+1),I.getX(t+2))}
  g.setIndex(keep);g.computeBoundingSphere()})})}catch(x){}
