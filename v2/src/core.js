/* Renderer, clock, camera, picture. One scene, WebGPU first, WebGL2 when the browser has no WebGPU. */
import * as THREE from 'three/webgpu';
import {pass,uniform,uniformArray,vec2,vec3,vec4,float,Fn,Loop,screenUV,mix,smoothstep,saturate,max,min,abs,pow,exp,dot,length,normalize,atan,sin,cos,fract,texture,renderOutput,getViewPosition,cameraProjectionMatrixInverse,cameraWorldMatrix,cameraPosition,clamp,sqrt,floor,mx_noise_float,select,time as tslTime,screenSize,positionWorld} from 'three/tsl';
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
export const U={exposure:uniform(.92),bloom:uniform(.55),fog:uniform(.012),fogCol:uniform(new THREE.Color(0x16263f)),fogH:uniform(.12),lampFog:uniform(1),sat:uniform(1.12),contrast:uniform(1.06),lift:uniform(new THREE.Color(0,0,0)),
  shadowTint:uniform(new THREE.Color(.90,1.0,1.12)),highTint:uniform(new THREE.Color(1.07,1.0,.92)),vig:uniform(.55),grain:uniform(.028),ca:uniform(.0),flash:uniform(new THREE.Color(0,0,0)),flashA:uniform(0),sepia:uniform(0),blur:uniform(0),hurt:uniform(0),focus:uniform(8),aperture:uniform(0),purple:uniform(0),black:uniform(0),ao:uniform(1)};
/* the lamps that glow in the mist: xyz + strength, colour */
export const FOGL=8,fogLamp=uniformArray(Array.from({length:FOGL},()=>new THREE.Vector4(0,-999,0,0)),'vec4'),fogLampC=uniformArray(Array.from({length:FOGL},()=>new THREE.Color(1,.6,.3)),'color');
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
    const fog=float(1).sub(exp(hf.mul(U.fog).mul(n).negate())).toVar();const c=src.mul(float(1).sub(fog)).add(U.fogCol.mul(fog)).toVar();
    const s=vec3(0).toVar();Loop(FOGL,({i})=>{const l=fogLamp.element(i);const q=ro.sub(l.xyz);const b=dot(rd,q);const h=sqrt(max(dot(q,q).sub(b.mul(b)),.05));const a=atan(b.add(L),h).sub(atan(b,h)).div(h);s.addAssign(fogLampC.element(i).mul(a.max(0)).mul(l.w))});
    return c.add(s.mul(U.lampFog).mul(.075).mul(n))});
  let c=atmosphere(col.rgb);
  if(G.q>=3){const aoN=ao(dep,null,camera);aoN.resolutionScale=.5;aoN.radius.value=.5;aoN.distanceExponent.value=1.4;c=atmosphere(col.rgb.mul(mix(float(1),aoN.getTextureNode().r,U.ao)))}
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
    v.assign(mix(v,U.flash,U.flashA));return vec4(v.mul(float(1).sub(U.black)),1)});
  const dbg=Q.get("dbg");const out=dbg==="1"?col:dbg==="2"?c:dbg==="3"?o:tone(o);pipe.outputNode=G.q>=2?out:fxaa(out);pipe.needsUpdate=true}
/* ---------- frame ---------- */
let last=0;export function step(real){const dtR=Math.min(real,.05);if(G.slowT>0){G.slowT-=dtR;if(G.slowT<=0)G.slow=1}
  const dt=G.paused?0:dtR*G.slow;G.dt=dt;G.dtR=dtR;G.t+=dt;if(!G.paused)for(let i=TM.length-1;i>=0;i--){const o=TM[i];if(!o)continue;o.t-=dt;if(o.t<=0){TM.splice(TM.indexOf(o),1);try{o.f()}catch(e){console.error('after',e)}}}
  for(const f of G.ticks.slice())try{f(dt,dtR)}catch(e){if(!f._e){f._e=1;console.error('tick',e)}}for(const f of G.late)f(dt,dtR)}
export function render(){pipe.render()}
export function start(){last=performance.now();renderer.setAnimationLoop(()=>{const n=performance.now();const d=(n-last)/1000;last=n;if(G.manual)return;step(d);render();adapt(d)})}
/* resolution follows the machine: it drops a notch when frames are late, and climbs back when there is room */
let acc=0,cnt=0;function adapt(d){if(G.paused||document.hidden||Q.has('noadapt'))return;acc+=d;cnt++;if(acc<1.6)return;const fps=cnt/acc;acc=cnt=0;G.fps=fps;const base=Math.min(devicePixelRatio||1,[1,1,1.5,2][G.q]);let s=G.scale;if(fps<44)s=Math.max(.5,s-.1);else if(fps>57)s=Math.min(G.q?1:.75,s+.05);if(Math.abs(s-G.scale)>.02){G.scale=s;renderer.setPixelRatio(base*s);resize()}}
export function flash(hex,a=.8,s=.4){U.flash.value.set(hex);U.flashA.value=a;const o={k:0};const off=onTick((dt,r)=>{o.k+=r/s;U.flashA.value=a*Math.max(0,1-o.k)**2;if(o.k>=1)off()})}
const TW=new Set();export const clearClock=()=>{TM.length=0;for(const o of TW)o();TW.clear();G.slow=1;G.slowT=0};
export function tween(s,f,done,realTime){let k=0;const off0=onTick((dt,r)=>{k=Math.min(1,k+(realTime?r:dt)/s);f(k);if(k>=1){off();done&&done()}});const off=()=>{off0();TW.delete(off)};TW.add(off);return off}
export const tweenP=(s,f,rt)=>new Promise(r=>tween(s,f,r,rt));
