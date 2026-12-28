/* The quay, the square, the river, the sky. */
import {THREE,V,G,U,TAU,rand,lerp,scene,camera,onTick,fogLamp,fogLampC,FOGL,noiseTex,clamp01} from './core.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {texture,vec2,vec3,vec4,float,Fn,mix,smoothstep,saturate,max,min,pow,dot,normalize,uv,positionWorld,normalWorld,cameraPosition,reflect,time,sin,cos,uniform,fract,floor,abs,exp,length,atan,positionLocal,step,round,asin,screenUV} from 'three/tsl';
import {tex,stat,L,groundMats,litMat,glassMat,ironMat,leafMat,lampGlass,paint,barkMat,staticLights,clearP,camP,staticLN,STAT,abyss,eatGlow} from './mats.js';
export const gltf=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
export const load=u=>new Promise((r,j)=>gltf.load(u,r,undefined,j));
export const W={lamps:[],col:[],ex:[]/* solid things that stand in one place only */,quay:new THREE.Group(),attic:null,home:V(0,14.32,-16.5)};
/* ---------- lights that move ---------- */
export const moon=new THREE.DirectionalLight(0x8fb0ff,.62);moon.castShadow=true;moon.shadow.mapSize.set(2048,2048);moon.shadow.bias=-.0006;moon.shadow.normalBias=.03;{const c=moon.shadow.camera;c.near=1;c.far=110;c.left=c.bottom=-26;c.right=c.top=26}
export const moonDir=V(.42,.62,.66).normalize();
export const fx=[0,1,2].map(()=>{const l=new THREE.PointLight(0xffa050,0,22,1.7);l.position.y=-99;return l});
export const charL=[0,1,2].map(()=>{const l=new THREE.PointLight(0xffa860,0,17,1.6);l.position.y=-99;return l});
export const hemi=new THREE.HemisphereLight(0x6f92d8,0x3a2c22,.75),rim=new THREE.DirectionalLight(0x86a8ff,.42);
staticLights.push(moon,...fx);
/* a short flash or a carried glow: picks a free light */
const LQ=[];export function glow(pos,hex,power,dur,range){const o={pos:pos.clone?pos:V(),hex,power,dur,t:0,range:range||18};LQ.push(o);return o}
/* another ground under her feet: the frozen river, the roofs, the catacombs. Everything that asks where the floor is goes through here */
/* the quay goes on for ever: every 180 metres the same stones come back */export const BL=180,bx=x=>x-BL*Math.round(x/BL);
export function groundY(x,z){if(W.zone)return W.zone.y(x,z);x=bx(x);if(z<-8.5&&!(x>30&&x<66)||z>5.05)return .17;if(Math.abs(z+1.75)<6.75&&z>-8.5)return .02+.09*(1-((z+1.75)/6.75)**2);return .02}
/* where you can walk: the quay strip and the square, minus the solid things */
export const BX={x0:-61.5,x1:63.2};
export function solve(p,r=.42){if(W.zone)return W.zone.solve(p,r);const x0_=BL*Math.round(p.x/BL);p.x-=x0_;p.z=Math.min(p.z,8.35);const sq=p.x>30.4&&p.x<65.6;if(p.z<-12.55){if(p.z<-13.2&&(p.x>28&&p.x<68))p.x=Math.max(30.7,Math.min(65.3,p.x));if(!(p.x>30.3&&p.x<65.7))p.z=-12.55}if(sq)p.z=Math.max(p.z,-27.4);
  for(const c of W.col){const dx=p.x-c.x,dz=p.z-c.z,R=c.r+r,d=dx*dx+dz*dz;if(d<R*R&&d>1e-6){const q=Math.sqrt(d);p.x=c.x+dx/q*R;p.z=c.z+dz/q*R}}p.x+=x0_;for(const c of W.ex){const dx=p.x-c.x,dz=p.z-c.z,R=c.r+r,d=dx*dx+dz*dz;if(d<R*R&&d>1e-6){const q=Math.sqrt(d);p.x=c.x+dx/q*R;p.z=c.z+dz/q*R}}return p}
export const inSquare=(x,z)=>(x=bx(x))>30&&x<66&&z<-8;
/* camera kept out of the walls */
export function camClamp(c,t){if(W.zone)return W.zone.cam(c,t);const x0_=BL*Math.round(t.x/BL),tx=t.x-x0_;c.x-=x0_;const f=tx>30&&tx<66&&(t.z<-9||c.z<-12)?-26.6:-12.2;if(c.z<f)c.z=f;if(f<-20){c.x=Math.max(31,Math.min(65,c.x))}c.y=Math.max(c.y,groundY(c.x,c.z)+.35);/* over the river wall, never through it */if(c.z>8.2){c.z=Math.min(c.z,11.4);c.y=Math.max(c.y,1.75)}c.x+=x0_;return c}
export const DATA={};
function lay(){const LA=[],LB=[];for(let k=0;k<10;k++)LA.push([-90+18*k,-9.35,.18]);for(let k=0;k<10;k++)LB.push([-81+18*k,6,.18]);return[...LA,...LB,[36,-25.6,.02],[60,-25.6,.02]]}
export async function buildWorld(prog){
  const[q,pr,meta,lay2]=await Promise.all([load('a/quay.glb'),load('a/props.glb'),fetch('a/quay.json').then(r=>r.json()),fetch('a/layout.json').then(r=>r.json())]);prog&&prog(.5);
  const K=meta;const lm=tex('lm_quay.webp',false,false);lm.anisotropy=8;const gm=groundMats(lm,{a:K.ga,b:K.b});W.gm=gm;scene.add(gm.reflector.target);
  const MT={STONE:stat({map:'stone_d.webp',nrm:'stone_n.webp',rough:.85,relief:.9,K,grime:1,vary:.05}),TRIM:stat({color:[.60,.51,.39],rough:.8,K,grime:1,vary:.09}),ZINC:stat({map:'zinc_d.webp',nrm:'zinc_n.webp',rough:.42,metal:.25,K,relief:1.1}),PAINT:stat({map:'pal.png',rough:.42,K}),CLOTH:stat({map:'pal.png',rough:.95,K,side:THREE.DoubleSide}),POT:stat({map:'pal.png',rough:.8,K}),SIGN:stat({map:'signs.webp',rough:.4,K}),CURB:stat({color:[.24,.25,.28],rough:.55,K,vary:.4}),
    GLASS:glassMat(),LIT:litMat(1.55),SHOPLIT:litMat(2.1),IRON:ironMat(),COBBLE:gm.cobble,SLAB:gm.slab};
  q.scene.traverse(o=>{if(!o.isMesh)return;const n=o.name.replace(/^[A-Z]_/,'').replace(/_\d+$/,'').replace(/\d+$/,'');const m=MT[n]||MT[(o.material&&o.material.name)||''];if(!m){console.warn('no mat',o.name);return}o.material=m;o.castShadow=!/LIT|GLASS|COBBLE|SLAB|SIGN/.test(n);o.receiveShadow=!/LIT/.test(n);o.matrixAutoUpdate=false;if(/COBBLE|SLAB/.test(n))o.layers.set(5)});
  W.quay.add(q.scene);scene.add(W.quay);/* the same houses again to the left and to the right */q.scene.updateMatrixWorld(true);const tw=s=>{const g=q.scene.clone(true);g.position.x=s;g.userData.far=s;g.updateMatrixWorld(true);g.traverse(o=>{o.matrixAutoUpdate=false});W.quay.add(g)};if(!/[?&]one\b/.test(location.search)){tw(-BL);tw(BL)}
  /* the things that repeat */
  const PM={IRONP:paint({rough:.35,metal:.3}),PAINT:paint({rough:.5}),TRIMP:paint({rough:.35}),LAMPGLASS:lampGlass(),LAMPCORE:lampGlass(),BARK:barkMat(),LEAF:leafMat(),POSTER:null};
  {const m=paint();const c=texture(tex('posters.webp'),uv()).rgb;m.colorNode=c;m.roughnessNode=float(.6);const xa=round(positionWorld.x.add(90).div(18)).mul(18).sub(90);const d=vec3(xa,4.1,-9.35).sub(positionWorld);m.emissiveNode=c.mul(vec3(1.5,.86,.38).mul(12).mul(saturate(dot(normalWorld,normalize(d))).mul(.8).add(.2)).div(dot(d,d).add(1.5)).mul(L.lamp).add(vec3(.1,.13,.2).mul(L.sky)));PM.POSTER=m}
  const parts={};pr.scene.traverse(o=>{if(!o.isMesh)return;const m=/^P_([a-z0-9]+)_([A-Z]+)/.exec(o.name)||/^P_([a-z0-9]+)_([A-Z]+)/.exec(o.parent.name);if(m){o.updateWorldMatrix(true,false);const g=o.geometry.clone();for(const k in g.attributes){const a=g.attributes[k];if(a.array instanceof Float32Array&&!a.isInterleavedBufferAttribute)continue;const f=new Float32Array(a.count*a.itemSize);for(let i=0;i<a.count;i++)for(let c=0;c<a.itemSize;c++)f[i*a.itemSize+c]=a.getComponent(i,c);g.setAttribute(k,new THREE.BufferAttribute(f,a.itemSize))}g.applyMatrix4(o.matrixWorld);(parts[m[1]]=parts[m[1]]||[]).push([m[2],g])}});
  const inst=(n,l0)=>{const list=[...l0,...l0.map(p=>[p[0]-BL,...p.slice(1)]),...l0.map(p=>[p[0]+BL,...p.slice(1)])];for(const[mk,g]of parts[n]||[]){const im=new THREE.InstancedMesh(g,PM[mk],list.length);const M=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler();list.forEach((p,i)=>{e.set(0,p[3]||0,0);M.compose(V(p[0],p[1],p[2]),q.setFromEuler(e),V(1,1,1).multiplyScalar(p[4]||1));im.setMatrixAt(i,M)});im.castShadow=!/LAMP/.test(mk);im.receiveShadow=!/LAMP|LEAF/.test(mk);im.frustumCulled=false;W.quay.add(im)}};
  const lamps=lay();W.lamps=[0,-BL,BL].flatMap(s=>lamps.map(l=>V(l[0]+s,l[2]+3.95,l[1])));inst('lamp',lamps.map(l=>[l[0],l[2],l[1],0]));for(const l of lamps)W.col.push({x:l[0],z:l[1],r:.34});
  const T=lay2.trees;for(const k of[0,1])inst('tree'+k,T.filter(t=>t[4]===k).map(t=>[t[0],.15,-t[1],t[2],t[3]]));for(const t of T)W.col.push({x:t[0],z:-t[1],r:.32});
  const R={bench:.0,morris:.85,wallace:.75,books:0,table:.4,bollard:.16};for(const n in lay2.props){const l=lay2.props[n].map(p=>[p[0],n==='books'?1.13:groundY(p[0],-p[1]),-p[1],p[2]]);inst(n,l);if(R[n])for(const p of l)W.col.push({x:p[0],z:p[2],r:R[n]});if(n==='bench')for(const p of l)for(const s of[-.7,0,.7])W.col.push({x:p[0]+s,z:p[2],r:.42})}
  river();sky();farBank();
  camera.layers.enable(5);scene.add(moon,moon.target,...fx,...charL,hemi,rim,rim.target);prog&&prog(1);onTick(worldTick)}
/* ---------- the Seine ---------- */
export const riverU={boil:uniform(0),col:uniform(new THREE.Color(.012,.030,.042)),glowC:uniform(new THREE.Color(.10,1.0,.55))};
function skyCol(d){/* the same sky for the dome, the river and the far reflections */
  const h=saturate(d.y.mul(1.5));const base=mix(skyU.lo,skyU.hi,pow(h,.55));const mo=max(dot(d,skyU.md),0);return base.add(skyU.mc.mul(pow(mo,14).mul(.10).add(pow(mo,90).mul(.22))))}
export const skyU={line:uniform(1)/* the painted skyline */,lo:uniform(new THREE.Color(.075,.150,.245)),hi:uniform(new THREE.Color(.010,.022,.055)),mc:uniform(new THREE.Color(.75,.88,1.15)),md:uniform(moonDir.clone()),cloud:uniform(1),stars:uniform(1),dawn:uniform(0),magic:uniform(0),magicC:uniform(new THREE.Color(.45,.12,1))};
const pano=(d,lod)=>{const u=atan(d.z,d.x).div(TAU).add(.5);const t=texture(tex('skyline.webp',true,true),vec2(fract(u.add(.12)),saturate(asin(clampN(d.y)).div(.785).add(.60))));return t};const clampN=x=>x.clamp(-1,1);
function river(){const g=new THREE.PlaneGeometry(1200,160,1,1);g.rotateX(-Math.PI/2);const m=new THREE.MeshBasicNodeMaterial();const NT=noiseTex();const P=positionWorld.xz;
  const w1=texture(NT,P.mul(vec2(.020,.045)).add(vec2(time.mul(.010),time.mul(.006)))).rg.sub(.5),w2=texture(NT,P.mul(vec2(.07,.16)).add(vec2(time.mul(-.021),time.mul(.013)))).rg.sub(.5);const bz=texture(NT,P.mul(.09).add(vec2(time.mul(.05),time.mul(-.12)))).r;
  const n=normalize(vec3(w1.x.mul(.30).add(w2.x.mul(.22)),1,w1.y.mul(.42).add(w2.y.mul(.30))).add(vec3(bz.sub(.5),0,bz.sub(.5)).mul(riverU.boil).mul(1.4)));
  const VV=normalize(cameraPosition.sub(positionWorld));const R0=reflect(VV.negate(),n);const R=vec3(R0.x,abs(R0.y).add(.002),R0.z);const f=pow(float(1).sub(saturate(dot(VV,n))),3).mul(.86).add(.06);
  let r=skyCol(R);const pn=pano(normalize(vec3(R.x,R.y.mul(.55),R.z)));r=mix(r,pn.rgb.mul(1.0),smoothstep(.34,.10,R.y).mul(.95));r=mix(r,vec3(.16,.010,.018),abyss().mul(.85));
  /* the lamps of both banks draw long shaking streaks */
  const s=lampStreak(P,VV,n,float(6.0),float(18),float(-81)).add(lampStreak(P,VV,n,float(84.0),float(12),float(3)).mul(1.5));
  const foam=smoothstep(.62,.72,bz).mul(riverU.boil);
  m.colorNode=riverU.col.add(r.mul(f)).add(vec3(1.5,.80,.32).mul(s)).add(riverU.glowC.mul(riverU.boil).mul(smoothstep(46,0,length(P.sub(vec2(0,34)))).mul(bz.mul(1.4).add(foam.mul(1.5))))).add(eatGlow());STAT.add(m);
  const o=new THREE.Mesh(g,m);o.position.set(0,-6.1,89.2);W.river=o;W.quay.add(o)}
const lampStreak=Fn(([P,VV,n,lz,sp,off])=>{const x=round(P.x.sub(off).div(sp)).mul(sp).add(off);const l=vec3(x,4.2,lz);const p=vec3(P.x,-6.1,P.y);const d=l.sub(p);const Ld=normalize(d);const H=normalize(Ld.add(VV));const h=saturate(dot(n,H));return pow(h,420).mul(9).add(pow(h,60).mul(.22)).mul(smoothstep(90,8,length(d)))});
/* ---------- the sky: gradient, brushed clouds, stars, a big moon, the painted skyline ---------- */
function sky(){const g=new THREE.SphereGeometry(600,48,32);const m=new THREE.MeshBasicNodeMaterial({side:THREE.BackSide,depthWrite:false,fog:false});const d=normalize(positionLocal);const NT=noiseTex();
  const cuv=d.xz.div(max(d.y,.04).add(.22));const c1=texture(NT,cuv.mul(.16).add(vec2(time.mul(.0016),0))).r,c2=texture(NT,cuv.mul(.47).add(vec2(time.mul(.003),.3))).r;const cl=smoothstep(.44,.80,c1.mul(.72).add(c2.mul(.40))).mul(saturate(d.y.mul(5))).mul(skyU.cloud);
  const mo=dot(d,skyU.md);const disc=smoothstep(.99905,.99925,mo);const nm=texture(NT,d.xy.mul(7)).r;const moonC=vec3(1.0,.97,.88).mul(nm.mul(.5).add(.72)).mul(3.0);
  const sp=d.mul(210);const cell=floor(sp);const h=fract(sin(dot(cell,vec3(12.9898,78.233,37.719))).mul(43758.5453));const tw=sin(time.mul(h.mul(3).add(1)).add(h.mul(99))).mul(.35).add(.65);const star=step(.9972,h).mul(smoothstep(.5,.0,length(fract(sp).sub(.5)))).mul(tw).mul(1.6);
  let c=skyCol(d).add(vec3(.8,.9,1).mul(star).mul(skyU.stars).mul(float(1).sub(cl)).mul(smoothstep(.05,.3,d.y)));c=c.add(moonC.mul(disc));
  const lit=pow(saturate(mo.mul(.5).add(.5)),6);const edge=saturate(texture(NT,cuv.mul(.16).add(vec2(time.mul(.0016),0)).add(skyU.md.xz.mul(.02))).r.sub(c1).mul(-7).add(.5));const cc=mix(vec3(.018,.030,.062),vec3(.17,.25,.40),lit.mul(.85).add(edge.mul(.32))).mul(float(1).sub(skyU.dawn.mul(.6))).add(mix(vec3(1.15,.50,.30),vec3(.42,.36,.46),saturate(d.y.mul(1.8))).mul(skyU.dawn).mul(edge.mul(.45).add(.55)));c=mix(c,cc,cl.mul(.86));
  /* the night of the Crown: the clouds turn */
  const an=atan(d.z,d.x),sw=texture(NT,vec2(an.div(TAU).mul(3).add(d.y.mul(1.6)).add(time.mul(.02)),d.y.mul(1.3).sub(time.mul(.03)))).r;c=c.add(skyU.magicC.mul(smoothstep(.45,.85,sw)).mul(skyU.magic).mul(saturate(d.y.mul(2.4))).mul(.55));
  const pn=pano(d);const line=smoothstep(.215,.165,d.y).mul(skyU.line);c=mix(c,skyU.lo.mul(.40).add(vec3(.026,.017,.012)),smoothstep(.10,-.02,d.y).mul(float(1).sub(skyU.line)).mul(.96));c=mix(c,pn.rgb.mul(float(.86).sub(skyU.dawn.mul(.42))).add(skyU.magicC.mul(skyU.magic).mul(.03)).add(mix(vec3(1.10,.56,.28),vec3(1.05,.60,.40),saturate(d.y.mul(5))).mul(skyU.dawn).mul(smoothstep(-.12,.16,d.y).mul(.75).add(.22))),line);
  /* the abyss: under the street and all around it, a slow red dark that turns */
  const aq=d.xz.div(abs(d.y).add(.30));const a1=texture(NT,aq.mul(.21).add(vec2(time.mul(.008),time.mul(-.005)))).r,a2=texture(NT,aq.mul(.62).add(vec2(time.mul(-.015),time.mul(.011)))).g;const av=smoothstep(.42,.78,a1.mul(.68).add(a2.mul(.40)));const ab=vec3(.012,.001,.004).add(vec3(.30,.016,.030).mul(av).mul(smoothstep(-1,.0,d.y).mul(.7).add(.3))).add(vec3(.42,.030,.045).mul(exp(abs(d.y.sub(.02)).mul(-9))).mul(av.mul(.6).add(.5)));
  c=mix(c,ab,smoothstep(.30,.10,d.y).mul(abyss()));
  m.colorNode=c;const o=new THREE.Mesh(g,m);o.renderOrder=-10;o.frustumCulled=false;W.sky=o;scene.add(o)}
/* ---------- the other bank: a painted row of houses, its lamps, its wall ---------- */
function farBank(){const Hh=25,Wd=187;const m=new THREE.MeshBasicNodeMaterial({transparent:true,alphaTest:.3});const t=texture(tex('farbank.webp',true,true),vec2(uv().x.mul(6.0),uv().y));m.colorNode=t.rgb.mul(L.win.mul(.35).add(.65)).mul(1.1);m.opacityNode=t.a;STAT.add(m);const o=new THREE.Mesh(new THREE.PlaneGeometry(Wd*6,Hh),m);o.rotation.y=Math.PI;o.position.set(0,Hh/2-1.2,98);W.quay.add(o);
  const wl=new THREE.MeshBasicNodeMaterial();const n=texture(noiseTex(),positionWorld.xy.mul(vec2(.03,.08))).r;const lx=abs(fract(positionWorld.x.sub(3).div(12).add(.5)).sub(.5)).mul(12);wl.colorNode=vec3(.030,.040,.058).mul(n.add(.5)).add(vec3(.13,.070,.026).mul(exp(lx.mul(-.55))).mul(smoothstep(-6,1,positionWorld.y)).mul(L.lamp)).add(eatGlow());STAT.add(wl);const w=new THREE.Mesh(new THREE.PlaneGeometry(1200,8),wl);w.rotation.y=Math.PI;w.position.set(0,-3.2,83);W.quay.add(w);
  /* our own bank, from the parapet down to the water */const own=new THREE.Mesh(new THREE.PlaneGeometry(1200,7.3),wl);own.position.set(0,-3.05,9.24);W.quay.add(own);const top=new THREE.Mesh(new THREE.PlaneGeometry(1200,16),wl);top.rotation.x=-Math.PI/2;top.position.set(0,.8,91);W.quay.add(top);
  const pg=new THREE.SphereGeometry(.34,8,6),im=new THREE.InstancedMesh(pg,lampGlass(),100);const M=new THREE.Matrix4();for(let i=0;i<100;i++){M.makeTranslation(-600+12*i+3,4.4,84);im.setMatrixAt(i,M)}im.frustumCulled=false;W.quay.add(im);
  /* clumps of trees along it */
  const tm=new THREE.MeshBasicNodeMaterial({transparent:true,alphaTest:.35});const tt=texture(tex('leaves_d.webp',true,true,true),uv());tm.colorNode=tt.rgb.mul(vec3(.045,.065,.075)).add(vec3(.10,.055,.018).mul(smoothstep(.6,.1,uv().y)));tm.opacityNode=tt.a;STAT.add(tm);const ti=new THREE.InstancedMesh(new THREE.PlaneGeometry(9,8),tm,120);for(let i=0;i<120;i++){M.makeRotationY(Math.PI);M.setPosition(-580+i*9.7+rand(-2,2),5.2+rand(-.6,.8),85+rand(0,3));ti.setMatrixAt(i,M)}ti.frustumCulled=false;W.quay.add(ti)}
/* ---------- every frame: the nearest lamps light the people and the mist, the moon follows ---------- */
const _v=V();function worldTick(dt){const p=W.focus||camera.position;moon.target.position.copy(p);moon.target.position.y=p.y-1;const tx=60/2048;moon.target.position.x=Math.round(moon.target.position.x/tx)*tx;moon.target.position.z=Math.round(moon.target.position.z/tx)*tx;moon.position.copy(moon.target.position).addScaledVector(moonDir,60);
  camP.value.copy(camera.position);clearP.value.copy(p);if(W.focus)clearP.value.y+=1.2;rim.target.position.copy(p);rim.position.copy(p).add(_v.copy(camera.position).sub(p).setY(0).normalize().multiplyScalar(-6).setY(5));W.sky.position.copy(camera.position);
  const LP=W.lampSet||W.lamps,LC=W.lampC||[1,.60,.28];if(!W.inside&&LP.length){const n=LP.map(l=>[l,l.distanceToSquared(p)]).sort((a,b)=>a[1]-b[1]);charL.forEach((l,i)=>{if(!n[i]){l.intensity=0;return}l.position.copy(n[i][0]);const e=n[3]?Math.min(1,(n[3][1]-n[i][1])/60):1;l.color.setRGB(...LC);l.intensity=(W.lampP||26)*e*L.lamp.value});
    const c=camera.position,f=camera.getWorldDirection(_v);const m=LP.map(l=>{const dx=l.x-c.x,dz=l.z-c.z,dy=l.y-c.y,d=Math.sqrt(dx*dx+dy*dy+dz*dz),fr=(dx*f.x+dy*f.y+dz*f.z)/d;return[l,d*(fr>.1?1:3)]}).sort((a,b)=>a[1]-b[1]);
    const ex=(W.fogX||[]).slice(0,3);for(let i=0;i<FOGL;i++){const v=fogLamp.array[i],k=fogLampC.array[i];if(i<ex.length){v.set(ex[i].p.x,ex[i].p.y,ex[i].p.z,ex[i].k);k.set(ex[i].c)}else{const q=m[i-ex.length];if(!q){v.w=0;continue}const mx=m[FOGL-ex.length];const e=mx?clamp01((mx[1]-q[1])/12):1;v.set(q[0].x,q[0].y,q[0].z,e*L.lamp.value);k.setRGB(LC[0],LC[1]*.93,LC[2]*.86)}}}else for(let i=0;i<FOGL;i++){const e=(W.fogX||[])[i];fogLamp.array[i].w=0;if(e){fogLamp.array[i].set(e.p.x,e.p.y,e.p.z,e.k);fogLampC.array[i].set(e.c)}}
  for(let i=LQ.length-1;i>=0;i--){const o=LQ[i];if(o.dur){o.t+=dt;if(o.t>=o.dur){LQ.splice(i,1);continue}}else if(o.off)LQ.splice(i,1)}
  const S=LQ.map(o=>({o,k:o.power*(o.dur?(1-o.t/o.dur)**1.6:1)})).sort((a,b)=>b.k-a.k);fx.forEach((l,i)=>{const s=S[i];if(!s){l.intensity=0;l.position.y=-99;return}l.position.copy(s.o.pos);l.color.set(s.o.hex);l.intensity=s.k;l.distance=s.o.range})}
/* ---------- the illusion prison: a wall of violet light at each end of the quay ---------- */
export const wallU={rise:uniform(0),hit:uniform(new THREE.Vector4(0,0,0,0))};
export function prison(){if(W.prison)return W.prison;const g=new THREE.Group();const m=new THREE.MeshBasicNodeMaterial({transparent:true,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending});const NT=noiseTex();const p=positionWorld;const u=p.x.add(p.z);
  const wv=texture(NT,vec2(u.mul(.004).add(time.mul(.004)),p.y.mul(.006))).r;const a=texture(NT,vec2(u.mul(.016).add(wv.mul(.35)),p.y.mul(.0035).sub(time.mul(.010)))).r,b=texture(NT,vec2(u.mul(.055).add(wv.mul(.7)),p.y.mul(.006).sub(time.mul(.022)))).g;const v=smoothstep(.36,.78,a.mul(.62).add(b.mul(.46)));const vein=pow(smoothstep(.30,.72,b),3).mul(v);
  const top=wallU.rise.mul(70);const e=smoothstep(0,14,top.sub(p.y));const crest=smoothstep(3.5,0,abs(top.sub(p.y).sub(1))).mul(wallU.rise.oneMinus());const near=smoothstep(26,3,length(p.sub(cameraPosition)));const low=exp(p.y.max(0).mul(-.055)).mul(.85).add(.15).mul(smoothstep(69,30,p.y));
  m.colorNode=vec3(.17,.045,.50).mul(v.mul(.62).add(.07)).add(vec3(.42,.20,1.0).mul(vein).mul(.42)).mul(low).add(vec3(1.4,.8,2.4).mul(crest)).mul(e.mul(near.mul(.9).add(.42))).mul(abyss().oneMinus());m.opacityNode=float(1);
  const add=(w,x,z,r)=>{const o=new THREE.Mesh(new THREE.PlaneGeometry(w,72,1,1),m);o.position.set(x,34,z);o.rotation.y=r;g.add(o)};add(180,-63.5,76,Math.PI/2);add(180,65.8,78,Math.PI/2);add(1400,0,79,0);g.visible=false;W.prison=g;scene.add(g);return g}
