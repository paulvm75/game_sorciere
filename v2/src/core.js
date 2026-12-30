/* Renderer, clock, camera, picture. One scene, WebGPU first, WebGL2 when the browser has no WebGPU. */
import * as THREE from 'three/webgpu';
import {If,pass,uniform,uniformArray,vec2,vec3,vec4,float,Fn,Loop,screenUV,mix,smoothstep,saturate,max,min,abs,pow,exp,dot,length,normalize,atan,sin,cos,fract,texture,renderOutput,getViewPosition,cameraProjectionMatrixInverse,cameraWorldMatrix,cameraPosition,clamp,sqrt,floor,mx_noise_float,select,time as tslTime,screenSize,positionWorld} from 'three/tsl';
import {bloom} from 'three/addons/tsl/display/BloomNode.js';
import {ao} from 'three/addons/tsl/display/GTAONode.js';
import {fxaa} from 'three/addons/tsl/display/FXAANode.js';
import {dof} from 'three/addons/tsl/display/DepthOfFieldNode.js';
export {THREE};
export const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),TAU=Math.PI*2,clamp01=x=>x<0?0:x>1?1:x,lerp=(a,b,k)=>a+(b-a)*k,rand=(a=0,b=1)=>a+Math.random()*(b-a),ease=k=>k*k*(3-2*k),damp=(a,b,l,dt)=>lerp(a,b,1-Math.exp(-l*dt));
export const lerpAng=(a,b,k)=>{let d=(b-a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return a+d*k};
export const Q=new URLSearchParams(location.search);
export const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(50,innerWidth/innerHeight,.08,900);
export const G={t:0,dt:0,slow:1,slowT:0,shake:0,paused:false,q:2,ticks:[],late:[]/* bodies, once everyone has moved */,mode:'menu',ready:false};
export const onTick=f=>{G.ticks.push(f);return()=>{const i=G.ticks.indexOf(f);if(i>=0)G.ticks.splice(i,1)}};
/* ---------- waits that follow the game clock (they stop with the pause and stretch with slow motion) ---------- */
const TM=[];export function after(s,f){const o={t:s,f};TM.push(o);return o}export const cancel=o=>{const i=TM.indexOf(o);if(i>=0)TM.splice(i,1)};
export const wait=s=>new Promise(r=>after(s,r));
export function slowmo(k,s){G.slow=k;G.slowT=s}
/* ---------- picture settings, all live ---------- */
export const U={exposure:uniform(.92),bloom:uniform(.55),fog:uniform(.012),fogK:uniform(1),fogCol:uniform(new THREE.Color(0x16263f)),fogH:uniform(.12),lampFog:uniform(1),sat:uniform(1.12),contrast:uniform(1.06),lift:uniform(new THREE.Color(0,0,0)),
  shadowTint:uniform(new THREE.Color(.90,1.0,1.12)),highTint:uniform(new THREE.Color(1.07,1.0,.92)),vig:uniform(.55),grain:uniform(.028),ca:uniform(.0075),crisp:uniform(.55),flash:uniform(new THREE.Color(0,0,0)),flashA:uniform(0),sepia:uniform(0),blur:uniform(0),hurt:uniform(0),focus:uniform(8),aperture:uniform(0),purple:uniform(0),black:uniform(0),ao:uniform(1),
  /* the drawn frame: ink on paper, its negative, and the lines that run to where the blow lands */ink:uniform(0),inkA:uniform(new THREE.Color(0,0,0)),inkB:uniform(new THREE.Color(1,1,1)),inkT:uniform(.3),neg:uniform(0),negC:uniform(new THREE.Color(1,1,1)),rush:uniform(0),burst:uniform(0),mb:uniform(0),mbN:uniform(3),pvp:uniform(new THREE.Matrix4()),kin:uniform(0),kinC:uniform(new THREE.Vector2(.5,.5)),kinS:uniform(0),kinR:uniform(.2),kinCol:uniform(new THREE.Color(1,1,1)),
  /* a page of an old book. mem: how much of the screen is that page; memR: how far the ink of the picture has spread over it; memW: from cold grey to sepia; memC: what is allowed to keep its colour */mem:uniform(0),memR:uniform(0),memW:uniform(1),memC:uniform(1)};
/* the lamps that glow in the mist: xyz + strength, colour */
export const FOGL=8,fogLamp=uniformArray(Array.from({length:FOGL},()=>new THREE.Vector4(0,-999,0,0)),'vec4'),fogLampC=uniformArray(Array.from({length:FOGL},()=>new THREE.Color(1,.6,.3)),'color');
/* the air itself: rings that run out from a blow and bend what is behind them, and places where heat makes the picture swim. x, y, radius on the screen (height = 1), strength */
const WN=4,HN_=3,wv=uniformArray(Array.from({length:WN},()=>new THREE.Vector4(0,0,0,0)),'vec4'),hv=uniformArray(Array.from({length:HN_},()=>new THREE.Vector4(0,0,.1,0)),'vec4');const WL=[],HL=[];const _w=V();
const onScr=(p,o)=>{_w.copy(p).project(camera);o.z=_w.z<1&&Math.abs(_w.x)<1.6&&Math.abs(_w.y)<1.6?1:0;o.x=_w.x*.5+.5;o.y=.5-_w.y*.5;return o};
export const shock=(p,k=.08,l=.5,s=1)=>{if(WL.length>=WN)WL.shift();WL.push({p:p.clone(),k,l,s,t:0})};export const haze=(p,r=2,l=1,k=1)=>{if(HL.length>=HN_)HL.shift();const o={p:p.isVector3?p.clone():p,r,l,k,t:0};HL.push(o);return o};
G.ticks.push(dt=>{const pt=q=>typeof q==='function'?q():q;for(let i=0;i<WN;i++){const o=WL[i],v=wv.array[i];v.w=0;if(!o)continue;o.t+=dt;const e=o.t/o.l;if(e>=1){WL.splice(i,1);continue}const s=onScr(o.p,{});if(!s.z)continue;const D=Math.max(2,camera.position.distanceTo(o.p)),R=(1-(1-e)**2.2)*7.5*o.s/D/(2*Math.tan(camera.fov*Math.PI/360));v.set(s.x,s.y,R,o.k*(1-e)**1.4*Math.min(1,9/D))}
  for(let i=0;i<HN_;i++){const o=HL[i],v=hv.array[i];v.w=0;if(!o)continue;o.t+=dt;if(o.t>o.l){HL.splice(i,1);continue}const p=pt(o.p),s=onScr(p,{});if(!s.z)continue;const D=Math.max(2,camera.position.distanceTo(p));v.set(s.x,s.y,Math.min(.6,o.r/D/(2*Math.tan(camera.fov*Math.PI/360))),.0042*o.k*Math.min(1,(o.l-o.t)/.4)*Math.min(1,o.t/.1))}});
export let renderer,pipe,scenePass,isGPU=false;
export async function initRenderer(){
  const canvas=document.getElementById('c');const force=Q.has('webgl')||!navigator.gpu;
  const mk=async gl=>{const r=new THREE.WebGPURenderer({canvas,antialias:false,forceWebGL:gl,powerPreference:'high-performance'});await r.init();return r};
  try{renderer=await mk(force)}catch(e){console.warn('webgpu failed, webgl2',e);renderer=await mk(true)}
  isGPU=!!renderer.backend.isWebGPUBackend;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;renderer.toneMapping=THREE.NoToneMapping;
  setQuality(+(Q.get('q')??localStorage.sorc2q??(matchMedia('(pointer:coarse)').matches?1:2)));buildPipe();resize();addEventListener('resize',resize)}
export function setQuality(q){G.q=q;const pr=Math.min(devicePixelRatio||1,[1,1,1.5,2][q]);G.scale=[.75,1,1,1][q];renderer.setPixelRatio(pr*G.scale);if(G.onQuality)G.onQuality(q);if(pipe){buildPipe();resize()}}
export function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix()}
let noiseTx=null;function noiseTex(){if(noiseTx)return noiseTx;/* tiling cloud noise, used by the mist, the water and the sky */const N=256,d=new Uint8Array(N*N*4);const lat=[];const R=(s,x,y)=>{const k=s*7919+(x%s)*131+(y%s)*17;const v=Math.sin(k*12.9898)*43758.5453;return v-Math.floor(v)};
  for(let y=0;y<N;y++)for(let x=0;x<N;x++)for(let c=0;c<2;c++){let v=0,a=.5,s=c?8:4;for(let o=0;o<5;o++){const fx=x/N*s,fy=y/N*s,ix=fx|0,iy=fy|0,tx=ease(fx-ix),ty=ease(fy-iy);v+=a*lerp(lerp(R(s,ix,iy),R(s,(ix+1)%s,iy),tx),lerp(R(s,ix,(iy+1)%s),R(s,(ix+1)%s,(iy+1)%s),tx),ty);a*=.5;s*=2}d[(y*N+x)*4+c]=v*255;d[(y*N+x)*4+2+c]=255}
  noiseTx=new THREE.DataTexture(d,N,N);noiseTx.wrapS=noiseTx.wrapT=THREE.RepeatWrapping;noiseTx.magFilter=THREE.LinearFilter;noiseTx.minFilter=THREE.LinearMipmapLinearFilter;noiseTx.generateMipmaps=true;noiseTx.needsUpdate=true;return noiseTx}
export {noiseTex};
function buildPipe(){
  if(pipe)pipe.dispose?.();pipe=new THREE.RenderPipeline(renderer);pipe.outputColorTransform=false;
  scenePass=pass(scene,camera,{samples:G.q>=2?4:0});const col=scenePass.getTextureNode(),dep=scenePass.getTextureNode('depth');
  const NT=noiseTex();
  /* mist: denser near the ground, drifting, and lit by every lamp (closed-form scattering along the view ray) */
  const atmosphere=Fn(([src])=>{
    const z=dep.sample(screenUV).r;const vp=getViewPosition(screenUV,z,cameraProjectionMatrixInverse);const wp=cameraWorldMatrix.mul(vec4(vp,1)).xyz;const ro=cameraPosition;const d=wp.sub(ro).toVar();const L=min(length(d),420).toVar();const rd=normalize(d).toVar();
    const hy=max(ro.y,0);const k=U.fogH;const f=rd.y.abs().max(.0008).mul(rd.y.lessThan(0).select(-1,1));const hf=exp(hy.negate().mul(k)).mul(float(1).sub(exp(L.negate().mul(f).mul(k)))).div(f.mul(k));
    const mid=ro.add(rd.mul(min(L,40).mul(.55)));const n=texture(NT,mid.xz.mul(.012).add(vec2(tslTime.mul(.004),tslTime.mul(.0016)))).r.mul(1.3).add(.35);
    const fog=float(1).sub(exp(hf.mul(U.fog).mul(U.fogK).mul(n).negate())).toVar();const c=src.mul(float(1).sub(fog)).add(U.fogCol.mul(fog)).toVar();
    const s=vec3(0).toVar();Loop(FOGL,({i})=>{const l=fogLamp.element(i);const q=ro.sub(l.xyz);const b=dot(rd,q);const h=sqrt(max(dot(q,q).sub(b.mul(b)),.05));const a=atan(b.add(L),h).sub(atan(b,h)).div(h);s.addAssign(fogLampC.element(i).mul(a.max(0)).mul(l.w))});
    return c.add(s.mul(U.lampFog).mul(.075).mul(n))});
  const bent=Fn(()=>{const a=screenSize.x.div(screenSize.y);const o=vec2(0).toVar();for(let i=0;i<WN;i++){const w=wv.element(i),q=screenUV.sub(w.xy).mul(vec2(a,1)),d=length(q).max(1e-4);const x=d.sub(w.z).div(w.z.mul(.22).add(.014));o.subAssign(q.div(d).mul(exp(x.mul(x).negate())).mul(w.w))}
    const n=texture(NT,screenUV.mul(vec2(2.6,1.7)).add(vec2(0,tslTime.mul(.9)))).rg.sub(.5);for(let i=0;i<HN_;i++){const w=hv.element(i),q=screenUV.sub(w.xy).mul(vec2(a,1)),d=length(q).div(w.z);o.addAssign(n.mul(exp(d.mul(d).mul(-1.6))).mul(w.w).mul(2))}return screenUV.add(o.div(vec2(a,1)))})().toVar();
  /* a lens: the colours part a little towards the corners, and where the air is bent */
  const lens=Fn(()=>{const p=screenUV.sub(.5),k=dot(p,p).mul(U.ca).add(length(bent.sub(screenUV)).mul(.10));const d=p.mul(k);const q=vec3(col.sample(bent.add(d)).r,col.sample(bent).g,col.sample(bent.sub(d)).b).toVar();/* and when she flies flat out, the edges run */const jt=fract(sin(dot(screenUV,vec2(913.7,1571.3))).mul(43758.5)).sub(.5);const N_=G.q>=2?12:8;
    /* what the camera did since the last picture, smeared as a shutter would smear it: whoever it follows stays sharp, the city runs */If(U.mb.greaterThan(.01),()=>{const dz=u=>getViewPosition(u,dep.sample(u).r,cameraProjectionMatrixInverse);const vp=dz(bent).toVar();const pc=U.pvp.mul(cameraWorldMatrix.mul(vec4(vp,1))).toVar();const pu=vec2(pc.x.div(pc.w).mul(.5).add(.5),float(.5).sub(pc.y.div(pc.w).mul(.5)));const v=bent.sub(pu).mul(U.mb).toVar();v.mulAssign(min(float(1),float(.085).div(max(length(v),1e-5))));const far=z=>smoothstep(U.mbN,U.mbN.mul(1.5).add(.6),z.negate());const k0=far(vp.z).toVar();If(length(v).mul(k0).greaterThan(.0008),()=>{const s=q.toVar(),w=float(1).toVar();for(let i=1;i<=N_;i++){const u=bent.sub(v.mul(k0).mul(jt.add(i).div(N_).sub(.5)).mul(1)).toVar();const k=far(dz(u).z).toVar();s.addAssign(col.sample(u).rgb.mul(k));w.addAssign(k)}q.assign(s.div(w))})});
    /* flat out, or thrown: the edges run away from the middle; a blow: everything runs away from where it landed */If(U.rush.add(U.burst).greaterThan(.004),()=>{const p2=screenUV.sub(U.kinC);const m=p.mul(smoothstep(.015,.34,dot(p,p)).mul(U.rush)).add(p2.mul(smoothstep(.004,.20,dot(p2,p2)).mul(U.burst))).mul(.022*7/N_);const s=q.toVar();for(let i=1;i<=N_;i++)s.addAssign(col.sample(bent.sub(m.mul(jt.add(i)))).rgb);q.assign(s.div(N_+1))});
    /* close to somebody, the city behind them goes soft. Only what lies further off, and never across an edge */if(G.q>=2&&!Q.has('nodof'))If(U.aperture.greaterThan(.01),()=>{const far_=u=>getViewPosition(u,dep.sample(u).r,cameraProjectionMatrixInverse).z.negate();const coc=smoothstep(U.focus.mul(1.35),U.focus.mul(1.35).add(9),far_(bent)).mul(U.aperture).toVar();If(coc.greaterThan(.03),()=>{const s=q.toVar(),w=float(1).toVar(),asp=screenSize.x.div(screenSize.y);for(let i=1;i<=16;i++){const a=i*2.39996,r=Math.sqrt(i/16)*.0085;const u=bent.add(vec2(Math.cos(a),asp.mul(Math.sin(a))).mul(coc.mul(r))).toVar();const k=smoothstep(U.focus.mul(1.2),U.focus.mul(1.5).add(.5),far_(u)).toVar();s.addAssign(col.sample(u).rgb.mul(k));w.addAssign(k)}q.assign(s.div(w))})});return q});
  /* and it is in focus: what is next to a pixel is held against it, but never beyond what is there */
  const crisp=Fn(([c])=>{const px=vec2(1).div(screenSize);const n=col.sample(bent.add(vec2(0,px.y))).rgb,s=col.sample(bent.sub(vec2(0,px.y))).rgb,e=col.sample(bent.add(vec2(px.x,0))).rgb,w=col.sample(bent.sub(vec2(px.x,0))).rgb;const lo=min(min(min(n,s),min(e,w)),c),hi=max(max(max(n,s),max(e,w)),c);const av=n.add(s).add(e).add(w).mul(.25);return clamp(c.add(c.sub(av).mul(U.crisp)),lo.mul(.86),hi.mul(1.10))});
  const pic=G.q>=1?crisp(lens()):col.rgb;
  let aoK=float(1);if(G.q>=2&&!Q.has('noao')){const aoN=ao(dep,null,camera);aoN.resolutionScale=.5;aoN.radius.value=.55;aoN.distanceExponent.value=1.5;aoN.thickness.value=1.2;/* the raw thing is a grid of dots, five by five: averaged over exactly one cell of it, the dirt on the faces is gone and the shade stays */const aT=aoN.getTextureNode(),px=vec2(2).div(screenSize),u0=screenUV.div(px).floor().add(.5).mul(px);const clean=Fn(()=>{const s=float(0).toVar();for(const x of[-1.5,0,1.5])for(const y of[-1.5,0,1.5])s.addAssign(aT.sample(u0.add(vec2(x,y).mul(px))).r.mul((x?2:1)*(y?2:1)/25));return s});aoK=mix(float(1),clean(),U.ao)}
  let c=atmosphere(pic.mul(aoK));
  c=vec4(c,1);
  if(G.q>=2&&!Q.has('nodof')){G.dofOn=true}
  const b=bloom(c,1,.75,.85);b.strength=U.bloom;b.smoothWidth.value=.6;
  let o=c.add(b);
  const tone=Fn(([x])=>{let v=x.rgb.mul(U.exposure).toVar();
    v.assign(renderOutput(vec4(v,1),THREE.AgXToneMapping,THREE.SRGBColorSpace).rgb);
    const l=dot(v,vec3(.2126,.7152,.0722)).toVar();v.assign(mix(vec3(l),v,U.sat));v.assign(v.sub(.45).mul(U.contrast.mul(1.2)).add(.44));
    v.mulAssign(mix(U.shadowTint,U.highTint,smoothstep(.12,.75,l)));v.addAssign(U.lift);
    const se=vec3(l.mul(1.08).add(.04),l.mul(.95).add(.02),l.mul(.74));v.assign(mix(v,se,U.sepia));
    const p=screenUV.sub(.5);const r=dot(p,p);v.mulAssign(float(1).sub(r.mul(U.vig).mul(1.5)));v.assign(mix(v,v.mul(vec3(1.0,.28,.26)).add(vec3(.10,0,.01)),saturate(r.mul(3.2).sub(.25)).mul(U.hurt)));
    v.assign(mix(v,v.mul(vec3(.86,.72,1.18)).add(vec3(.02,0,.04)),U.purple));
    const g=fract(sin(dot(screenUV.mul(screenSize).floor().add(fract(tslTime).mul(61.7)),vec2(12.9898,78.233))).mul(43758.5453)).sub(.5);v.addAssign(g.mul(U.grain).mul(float(1).sub(l.mul(.6))));
    const l2=dot(v,vec3(.2126,.7152,.0722)).toVar();
    const nl=float(1).sub(pow(saturate(l2.mul(1.45)),.70)).toVar();v.assign(mix(v,mix(vec3(nl),vec3(1).sub(saturate(v.mul(1.5))),.05).mul(mix(vec3(.16,.17,.30),vec3(.97,.98,1.03),smoothstep(0,.85,nl))).mul(U.negC),U.neg));
    If(U.mem.greaterThan(.002),()=>{const as=screenSize.x.div(screenSize.y),p1=screenUV.mul(vec2(as,1));const n1=texture(NT,p1.mul(.62).add(.13)).r,n2=texture(NT,p1.mul(2.3).add(.41)).g,fb=texture(NT,p1.mul(vec2(1.6,11))).g;
      /* cotton and age */const pap=vec3(.905,.835,.700).mul(n1.sub(.5).mul(.20).add(1)).mul(fb.sub(.5).mul(.10).add(1)).mul(n2.sub(.5).mul(.07).add(1)).mul(float(1).sub(smoothstep(.10,.42,r).mul(.34))).toVar();
      /* the picture, washed in one ink; only what burns keeps its colour */const mx=max(v.r,max(v.g,v.b)),mn=min(v.r,min(v.g,v.b));const keep=smoothstep(.17,.40,mx.sub(mn)).mul(smoothstep(.28,.50,mx)).mul(U.memC);const q0=saturate(l2.sub(.035).mul(1.22));const q=q0.add(n2.sub(.5).mul(.05)).toVar();
      const wa=mix(mix(vec3(.050,.034,.030),vec3(.43,.315,.215),smoothstep(0,.48,q)),vec3(.925,.850,.715),smoothstep(.36,1,q)),co=mix(mix(vec3(.034,.034,.040),vec3(.36,.355,.35),smoothstep(0,.48,q)),vec3(.90,.875,.82),smoothstep(.36,1,q));const t=mix(mix(co,wa,U.memW),v.mul(1.12),keep).toVar();
      /* it is painted in the upper part of the page, and nobody ruled its edge */const e2=abs(screenUV.sub(vec2(.5,.445)).div(vec2(.470,.405)));const d=pow(pow(e2.x,5).add(pow(e2.y,5)),.2).add(n1.sub(.5).mul(.20)).add(n2.sub(.5).mul(.11)).add(fb.sub(.5).mul(.05));const ins=smoothstep(.985,.925,d);const pool=smoothstep(.78,.95,d).mul(ins);t.assign(mix(t,t.mul(vec3(.62,.54,.48)),pool.mul(.55)));
      const rv=length(screenUV.sub(vec2(.5,.45)).mul(vec2(as,1))).mul(.78).add(n1.sub(.5).mul(.95)).add(n2.sub(.5).mul(.40)).add(.22);const op=smoothstep(rv,rv.add(.16),U.memR.mul(1.75)).toVar();const a=op.mul(ins);pap.mulAssign(mix(vec3(1),vec3(.60,.50,.42),op.mul(float(1).sub(op)).mul(2.6).mul(smoothstep(1.08,.98,d))));
      v.assign(mix(v,mix(pap,t,a),U.mem))});
    v.assign(mix(v,U.flash,U.flashA));return vec4(v.mul(float(1).sub(U.black)),1)});
  const dbg=Q.get("dbg");const out=dbg==="1"?col:dbg==="2"?c:dbg==="3"?o:tone(o);/* four samples a pixel smooth the shapes, but not what burns: bright rims are smoothed once more, after the light has been tamed */pipe.outputNode=dbg||Q.has('nofxaa')?out:fxaa(out);pipe.needsUpdate=true}
/* ---------- frame ---------- */
let last=0;export function step(real){const dtR=Math.min(real,.05);if(G.slowT>0){G.slowT-=dtR;if(G.slowT<=0)G.slow=1}
  const dt=G.paused?0:dtR*G.slow;G.dt=dt;G.dtR=dtR;G.t+=dt;if(!G.paused)for(let i=TM.length-1;i>=0;i--){const o=TM[i];if(!o)continue;o.t-=dt;if(o.t<=0){TM.splice(TM.indexOf(o),1);try{o.f()}catch(e){console.error('after',e)}}}
  for(const f of G.ticks.slice())try{f(dt,dtR)}catch(e){if(!f._e){f._e=1;console.error('tick',e)}}for(const f of G.late)f(dt,dtR)}
const vpP=new THREE.Matrix4(),vpC=new THREE.Matrix4(),cP=V(),dP=V(),dC=V();let vpOk=0,rT=0;export function render(){camera.updateMatrixWorld();vpC.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);camera.getWorldDirection(dC);/* a cut is not a movement */const cut=!vpOk||cP.distanceTo(camera.position)>9||dC.dot(dP)<.80;U.pvp.value.copy(cut?vpC:vpP);pipe.render();vpP.copy(vpC);cP.copy(camera.position);dP.copy(dC);vpOk=1}
/* a frame that comes a hair early or late is not the world moving faster: small stumbles are ironed out, and what was rounded off is paid back slowly */
let av=1/60,debt=0;const even=d=>{if(d>.25){debt=0;return av}av+=(Math.min(d,.06)-av)*.08;if(Math.abs(d-av)>av*.45){debt=0;return d}debt+=d-av;const p=Math.max(-av*.06,Math.min(av*.06,debt*.2));debt-=p;return av+p};
export function start(){last=performance.now();renderer.setAnimationLoop(()=>{const n=performance.now();const d=(n-last)/1000;last=n;if(G.manual)return;step(even(d));render();adapt(d)})}
/* resolution follows the machine. Every change costs a stumble of its own, so it is done seldom: down at once and far enough when frames are late, back up only after a good while, and not at all when it turns out that the picture was never what held things up */
const AD={acc:0,n:0,up:0,wait:20,was:null,lim:55,cold:3};function adapt(d){if(G.paused||document.hidden||Q.has('noadapt')||d>.25)return;AD.acc+=d;AD.n++;if(AD.acc<1.1)return;const fps=AD.n/AD.acc;AD.acc=AD.n=0;G.fps=fps;if(AD.cold>0){AD.cold--;return}const T=performance.now()/1000;const set=s=>{s=Math.max(.55,Math.min(G.q?1:.75,s));if(Math.abs(s-G.scale)<.02)return;G.scale=s;renderer.setPixelRatio(Math.min(devicePixelRatio||1,[1,1,1.5,2][G.q])*s);resize();AD.cold=1};
  if(AD.was){const w=AD.was;AD.was=null;if(fps<w.fps*1.05){/* it did not help: something else sets the pace here */AD.lim=Math.max(24,fps*.93);AD.up=T+60;set(w.s);return}}
  if(fps<AD.lim){if(T<AD.up0+6)AD.wait=Math.min(240,AD.wait*2);AD.was={fps,s:G.scale};AD.up=T+AD.wait;if(G.scale>.56)set(G.scale*Math.max(.80,Math.min(.94,Math.sqrt(fps/60))));else AD.was=null}else if(fps>AD.lim+2&&G.scale<(G.q?1:.75)&&T>AD.up){AD.up0=T;AD.up=T+6;set(G.scale+.07)}}
AD.up0=-99;
/* everything a scene is about to show is made ready while nobody is looking, so that nothing hangs the first time it appears */
export async function precompile(l){if(!renderer||!scenePass||!scenePass.compileAsync)return;const back=[];try{for(const r of l){if(!r)continue;for(let p=r;p;p=p.parent)if(!p.visible){p.visible=true;back.push(()=>p.visible=false)}r.traverse(o=>{if(!o.visible){o.visible=true;back.push(()=>o.visible=false)}if(o.frustumCulled){o.frustumCulled=false;back.push(()=>o.frustumCulled=true)}})}const p=scenePass.compileAsync(renderer);back.forEach(f=>f());back.length=0;await p}catch(e){console.warn('precompile',e&&e.message)}finally{back.forEach(f=>f())}}
export function flash(hex,a=.8,s=.4){U.flash.value.set(hex);U.flashA.value=a;const o={k:0};const off=onTick((dt,r)=>{o.k+=r/s;U.flashA.value=a*Math.max(0,1-o.k)**2;if(o.k>=1)off()})}
/* a blow that counts. The picture turns into its own negative and stays there for the length of a breath, everything runs away from the place where it landed, the eye is thrown back a little, and it all comes home softly.
   p where (world); hold how long the negative lasts (neg says how hard the blow was, when nobody says); punch how far the eye is thrown; lt how long it takes to settle */
let impOff=null;const _ip=V();export function impact(p,o={}){impOff&&impOff();const soft=+(localStorage.sorc2fl??1)===0;const N=soft?0:o.hold??((o.neg||0)>=.10?.80:(o.neg||0)>=.07?.45:0),lt=(o.lt??.42)+.25,B=(o.blur??(1.2+(o.lines??.75)*1.8))*(soft?.4:1);let t=0;U.negC.value.set(o.nc??0xffffff);
  const off=onTick((dt,r)=>{if(p){_ip.copy(p.isVector3?p:p()).project(camera);if(_ip.z<1)U.kinC.value.set(Math.max(.1,Math.min(.9,_ip.x*.5+.5)),Math.max(.1,Math.min(.9,.5-_ip.y*.5)))}else U.kinC.value.set(.5,.5);
    t+=r;const a=N>0?ease(clamp01(t/.05))*(1-ease(clamp01((t-N)/.32))):0;U.neg.value=a;const e=clamp01(t/lt);U.burst.value=B*Math.min(1,t/.03)*(1-e)**1.8;U.punch=-(o.punch??.12)*.55*Math.min(1,t/.06)*(1-ease(clamp01(t/(lt*1.3))));if(t>=N+.34&&t>=lt*1.3)impOff()});
  impOff=()=>{off();impOff=null;U.neg.value=U.burst.value=0;U.punch=0}}export const noImpact=()=>impOff&&impOff();export const impacting=()=>!!impOff;
const TW=new Set();export const clearClock=()=>{noImpact();TM.length=0;for(const o of TW)o();TW.clear();G.slow=1;G.slowT=0};
export function tween(s,f,done,realTime){let k=0;const off0=onTick((dt,r)=>{k=Math.min(1,k+(realTime?r:dt)/s);f(k);if(k>=1){off();done&&done()}});const off=()=>{off0();TW.delete(off)};TW.add(off);return off}
export const tweenP=(s,f,rt)=>new Promise(r=>tween(s,f,r,rt));
