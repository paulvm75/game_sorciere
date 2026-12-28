/* Materials for the built world: painted textures, relief, light baked in Blender (lamps + sky), live moon and spells on top. */
import {THREE,noiseTex,G,U} from './core.js';
import {attribute,texture,uniform,vec2,vec3,vec4,float,Fn,mix,smoothstep,saturate,max,min,pow,dot,normalize,uv,positionWorld,normalView,normalWorld,normalMap,cameraPosition,cameraViewMatrix,reflect,time,sin,cos,step,lights,normalGeometry,positionLocal,normalWorldGeometry,floor,fract,clamp,sqrt,length,hash,instanceIndex,exp,reflector,abs,select,faceDirection,smoothstep as ss,modelWorldMatrix,Discard,cameraNear,round,screenCoordinate} from 'three/tsl';
const TL=new THREE.TextureLoader(),TX={};
const GU=/^(bones|ice_|signs|rooms|iron|posters|pal|rug|dials|leaves|wallpaper|parquet|oak|stone|zinc)/;/* these follow the glTF convention: first row on top */
export function tex(n,srgb=true,rep=true,flip){const k=n+srgb+(flip||0);if(TX[k])return TX[k];const t=TX[k]=TL.load('a/'+n,()=>{t.loaded=1});t.flipY=flip??!GU.test(n);t.colorSpace=srgb?THREE.SRGBColorSpace:THREE.NoColorSpace;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t}
export const texReady=()=>Promise.all(Object.values(TX).map(t=>new Promise(r=>{const c=()=>t.loaded||t.image?r():setTimeout(c,40);c()})));
/* live switches of the baked light */
export const L={lamp:uniform(1.75),lampC:uniform(new THREE.Color(1,1,1)),sky:uniform(1),skyC:uniform(new THREE.Color(.105,.175,.34)),win:uniform(1),wet:uniform(1),fire:uniform(1),moonIn:uniform(1),moonInC:uniform(new THREE.Color(.42,.58,1)),refl:uniform(1),snow:uniform(0),eat:uniform(new THREE.Vector4(48,-17,999,0)),eatC:uniform(new THREE.Color(3,.25,.12))};
/* the abyss: everything beyond a ragged circle is gone */
const eatD=()=>{const p=positionWorld;const n=texture(noiseTex(),p.xz.mul(.045).add(p.y.mul(.03))).r,n2=texture(noiseTex(),p.xz.mul(.19).add(p.y.mul(.11))).g;return length(p.xz.sub(L.eat.xy)).add(n.sub(.5).mul(11)).add(n2.sub(.5).mul(3)).add(max(p.y.sub(5),0).mul(.35))};
export const STAT=new Set();let EO=false;export const eatOn=()=>EO;export function setEat(on){EO=on;for(const m of STAT){if(m._mask0===undefined)m._mask0=m.maskNode||null;const k=eatD().lessThan(L.eat.z);m.maskNode=on?(m._mask0?m._mask0.and(k):k):m._mask0;m.needsUpdate=true}L.eat.value.w=on?1:0}
const snowK=(up=normalWorldGeometry.y)=>{const n=texture(noiseTex(),positionWorld.xz.mul(.13)).r;return smoothstep(.45,.85,up.add(n.sub(.5).mul(.7))).mul(L.snow)};
const SNOW=vec3(.52,.62,.78);
export const staticLights=[];
let LN=null;export const staticLN=()=>LN||(LN=lights(staticLights));
/* the row of lamps nearest to a point: gives the baked light a direction, so the relief of stones and cobbles reads */
const lampDir=Fn(([P])=>{const xa=round(P.x.add(90).div(18)).mul(18).sub(90),xb=round(P.x.add(81).div(18)).mul(18).sub(81);const a=vec3(xa,4.1,-9.35).sub(P),b=vec3(xb,4.1,6).sub(P);const wa=float(1).div(dot(a,a)),wb=float(1).div(dot(b,b));return normalize(a.mul(wa).add(b.mul(wb)))});
const packed=(n,uvn)=>{const t=texture(n,uvn);const xy=t.rg.mul(2).sub(1);return{n:vec3(t.rg,sqrt(max(float(1).sub(dot(xy,xy)),0)).mul(.5).add(.5)),ao:t.b}};
export function stat(o){const m=new THREE.MeshStandardNodeMaterial();m.name=o.name||'';const uvn=o.uv||uv();let col=o.map?texture(tex(o.map),uvn).rgb:vec3(...(o.color||[1,1,1]));if(o.tint)col=col.mul(vec3(...o.tint));
  if(o.vary){const n=texture(noiseTex(),positionWorld.xz.add(positionWorld.y).mul(o.vary)).r;col=col.mul(n.mul(.55).add(.72))}
  let AO=float(1);if(o.nrm){const p=packed(tex(o.nrm,false),uvn);m.normalNode=normalMap(p.n,vec2(o.relief||1));AO=p.ao}
  if(o.grime){/* soot rising from the pavement, streaks under the ledges */const n=texture(noiseTex(),vec2(positionWorld.x.add(positionWorld.z).mul(.11),positionWorld.y.mul(.02))).r;col=col.mul(mix(vec3(.62,.58,.55),vec3(1),saturate(positionWorld.y.mul(.22).add(n.mul(.9)))))}
  if(!o.inside&&!o.nosnow)col=mix(col,SNOW,snowK());m.colorNode=col;m.roughnessNode=float(o.rough??.8);m.metalnessNode=float(o.metal||0);
  const c=o.lm||attribute('color','vec4');const K=o.K||{a:1,b:1};const a=c.rgb.mul(c.rgb).mul(K.a),s=c.a.mul(c.a).mul(K.b);
  let dir=float(1);if(o.nrm){const Ld=o.dir||lampDir(positionWorld);const Lv=cameraViewMatrix.mul(vec4(Ld,0)).xyz;const g=cameraViewMatrix.mul(vec4(normalWorldGeometry,0)).xyz;dir=mix(float(1),clamp(saturate(dot(normalView,Lv)).div(max(saturate(dot(g,Lv)),.22)),0,1.9),.8)}
  let lit;if(o.inside)lit=a.mul(L.fire).mul(L.lampC).add(L.moonInC.mul(s).mul(L.moonIn));else lit=a.mul(L.lamp).mul(L.lampC).mul(dir).add(L.skyC.mul(s).mul(L.sky));
  let em=col.mul(lit).mul(AO.mul(.75).add(.25));if(o.metal)em=em.mul(1.4);
  if(!o.inside)em=em.add(L.eatC.mul(smoothstep(1.6,0,L.eat.z.sub(eatD()))).mul(L.eat.w));STAT.add(m);
  m.emissiveNode=o.emit?em.add(o.emit):em;m.lightsNode=staticLN();if(o.side)m.side=o.side;if(o.extra)o.extra(m,{col,AO,lit,dir});return m}
/* cobbles and pavements after the rain: puddles in the low spots, the street upside down in them */
let RF=null;export function groundMats(lmTex,K){const lmuv=vec2(positionWorld.x.add(94).div(187),positionWorld.z.negate().add(15).div(44));const lm=texture(lmTex,lmuv);
  if(!RF){RF=reflector({resolutionScale:.5,generateMipmaps:true,bounces:false});RF.target.rotateX(-Math.PI/2);RF.target.position.y=.06;const b=RF.reflector,gv=b.getVirtualCamera.bind(b);b.getVirtualCamera=c=>{const v=gv(c);v.layers.mask=c.layers.mask;v.layers.disable(5);return v}/* the wet ground never looks at itself */}
  const mk=(map,nrm,tint,sc,relief,q={})=>{const P=positionWorld.xz.mul(sc);const uvn=vec2(P.x,P.y.negate());const big=texture(noiseTex(),positionWorld.xz.mul(.021)).r,fine=texture(noiseTex(),positionWorld.xz.mul(.11)).g;const pud=smoothstep(.50,.66,big.add(fine.mul(.22)).sub(.05)).mul(L.wet);
    return stat({name:map,map,nrm,tint,uv:uvn,lm:q.own?undefined:lm,K:q.K||K,dir:q.dir,nosnow:1,rough:.6,relief,extra:(m,{col,AO,lit,dir})=>{const p=packed(tex(nrm,false),uvn);const h=p.ao;const water=saturate(pud.mul(1.5).sub(h.sub(.55).mul(1.1)));const damp=max(water,L.wet.mul(.45));
      m.normalNode=normalMap(mix(p.n,vec3(.5,.5,1),water.mul(.93)),vec2(relief));m.roughnessNode=mix(float(.78).sub(L.wet.mul(.24)),float(.06),water);
      const sn=q.own?float(0):L.snow.mul(smoothstep(.34,.56,big.mul(.7).add(fine.mul(.3)).add(h.mul(.22)).sub(.04)));const dark=mix(col.mul(mix(float(1),float(.52),damp)),SNOW,sn);m.colorNode=dark;m.roughnessNode=mix(m.roughnessNode,float(.8),sn);
      /* the reflection, broken up by the stones where there is no standing water */
      const nd=p.n.xy.sub(.5);const rip=texture(noiseTex(),positionWorld.xz.mul(.35).add(time.mul(.02))).rg.sub(.5).mul(.012);const ruv=RF.uvNode;
      const V=normalize(cameraPosition.sub(positionWorld));const fr=pow(float(1).sub(saturate(V.y)),4).mul(.92).add(.035);
      const off=nd.mul(mix(float(.16),float(.006),water)).add(rip.mul(water));const refl=G.q>=2?RF.sample(ruv.add(off)).level(mix(float(3.4),float(.4),water)).rgb:vec3(.05,.08,.14);
      m.emissiveNode=dark.mul(lit).mul(AO.mul(.7).add(.3)).add(min(refl,vec3(6)).mul(fr).mul(mix(L.wet.mul(.34),float(1),water)).mul(L.refl).mul(float(1).sub(sn.mul(.9)))).add(q.own?vec3(0):L.eatC.mul(smoothstep(1.6,0,L.eat.z.sub(eatD()))).mul(L.eat.w))}})};groundMats.mk=mk;
  return{cobble:mk('cobble_d.webp','cobble_n.webp',[.92,.96,1.05],1/3,1.25),slab:mk('stone_d.webp','stone_n.webp',[.40,.43,.50],1/2.6,1),reflector:RF}}
export function setReflect(on){if(RF)RF.target.visible=on}
/* windows with someone behind them, dark panes that hold the sky */
export function litMat(k){const m=new THREE.MeshBasicNodeMaterial();const c=texture(tex('rooms.webp'),uv()).rgb;const id=floor(uv().mul(4));const fl=sin(time.mul(1.7).add(id.x.mul(9)).add(id.y.mul(23)).add(floor(positionWorld.x))).mul(.05).add(.97);const V=normalize(cameraPosition.sub(positionWorld));m.colorNode=mix(c,c.mul(c),.45).mul(vec3(1.3,1.0,.66)).mul(k).mul(fl).mul(L.win);STAT.add(m);return m}
export function glassMat(){const m=new THREE.MeshStandardNodeMaterial();m.colorNode=vec3(.012,.018,.03);m.roughnessNode=float(.12);const V=normalize(cameraPosition.sub(positionWorld));const R=reflect(V.negate(),normalWorld);const f=pow(float(1).sub(saturate(dot(V,normalWorld))),3).mul(.8).add(.12);m.emissiveNode=mix(vec3(.05,.075,.12),vec3(.10,.17,.30),saturate(R.y.mul(1.4).add(.2))).mul(f).mul(L.sky);m.lightsNode=staticLN();STAT.add(m);return m}
export function ironMat(){const m=new THREE.MeshStandardNodeMaterial({side:THREE.DoubleSide});const t=texture(tex('iron.webp'),uv());m.colorNode=vec3(.02,.022,.028);m.opacityNode=t.a;m.alphaTestNode=float(.42);m.roughnessNode=float(.4);m.metalnessNode=float(.5);m.emissiveNode=vec3(.006,.009,.016).add(vec3(.05,.028,.012).mul(L.lamp).mul(exp(positionWorld.y.sub(4).abs().mul(-.35))));m.lightsNode=staticLN();STAT.add(m);return m}
/* leaves: lit from inside by the lamps, silvered by the moon, always moving, and they fade when they get between you and her */
export const thinU=uniform(1)/* leaves make way for whoever flies */,windU=uniform(1),clearP=uniform(new THREE.Vector3()),camP=uniform(new THREE.Vector3());
export function leafMat(){const m=new THREE.MeshStandardNodeMaterial({side:THREE.DoubleSide});const t=texture(tex('leaves_d.webp'),uv());const wp=positionLocal;
  const ph=instanceIndex.toFloat().mul(1.7);const sw=sin(time.mul(1.3).add(wp.y.mul(.7)).add(ph)).mul(.05).add(sin(time.mul(3.7).add(wp.x.mul(3)).add(wp.z.mul(2))).mul(.028)).mul(windU).mul(saturate(wp.y.sub(2).mul(.3)));m.positionNode=positionLocal.add(vec3(sw,sw.mul(.35),sw.mul(.8)));
  const hp=positionLocal.sub(vec3(0,6.4,0));const deep=smoothstep(.6,3.0,length(hp.mul(vec3(1,1.15,1))));const col=t.rgb.mul(vec3(.50,.66,.56)).mul(deep.mul(.8).add(.2));m.colorNode=col;m.roughnessNode=float(.75);
  /* a cone from the eye to her is kept clear */
  const a=camP,b=clearP,ab=b.sub(a),k=clamp(dot(positionWorld.sub(a),ab).div(max(dot(ab,ab),.01)),0,1);const d=length(positionWorld.sub(a.add(ab.mul(k))));const near=smoothstep(.9,2.1,d.add(k.mul(.5)));const dith=fract(sin(dot(floor(positionWorld.mul(38)).xy.add(floor(positionWorld.mul(38)).z),vec2(12.9898,78.233))).mul(43758.5453));
  m.opacityNode=t.a.mul(step(dith,near));m.alphaTestNode=float(.38);
  const xb=round(positionWorld.x.add(81).div(18)).mul(18).sub(81);const q=vec3(xb,4.1,6).sub(positionWorld);const r2=dot(q,q);
  m.emissiveNode=col.mul(vec3(1.5,.80,.30).mul(4.2).div(r2.add(3)).mul(smoothstep(7.5,3.5,positionWorld.y).mul(.8).add(.2)).mul(L.lamp).add(L.skyC.mul(.75).mul(normalWorld.y.mul(.4).add(.6)).mul(L.sky))).add(SNOW.mul(L.snow).mul(smoothstep(.2,.8,normalWorld.y)).mul(.10));m.lightsNode=staticLN();STAT.add(m);return m}
const thin=()=>{const ign=fract(fract(dot(floor(screenCoordinate.xy),vec2(.06711056,.00583715))).mul(52.9829189));const bq=clearP.sub(camP),kq=clamp(dot(positionWorld.sub(camP),bq).div(max(dot(bq,bq),.01)),0,1.15);const dl=length(positionWorld.sub(camP.add(bq.mul(kq)))).sub(thinU.sub(1).mul(1.6));return min(smoothstep(2.2,4.8,length(positionWorld.sub(camP).mul(vec3(1,.35,1))).div(thinU)),max(smoothstep(.2,2.2,dl),step(thinU,1.01))).greaterThan(ign.mul(.96).add(.02))};
export function lampGlass(){const m=new THREE.MeshBasicNodeMaterial({side:THREE.DoubleSide});m.colorNode=mix(vec3(1.6,.72,.24),vec3(4.2,2.6,1.2),smoothstep(.75,.1,length(uv().sub(vec2(.5,.35))))).mul(L.lamp);m.maskNode=thin();STAT.add(m);return m}
export function paint(o={}){/* props without baked light */const m=new THREE.MeshStandardNodeMaterial();const col=texture(tex('pal.png'),uv()).rgb.mul(o.k||.62);m.colorNode=col;m.roughnessNode=float(o.rough??.45);m.metalnessNode=float(o.metal||0);const xa=round(positionWorld.x.add(90).div(18)).mul(18).sub(90),xb=round(positionWorld.x.add(81).div(18)).mul(18).sub(81);const f=z=>q=>{const d=q.sub(positionWorld);return saturate(dot(normalWorld,normalize(d))).mul(.8).add(.2).div(dot(d,d).add(1.5))};
  const e=f()(vec3(xa,4.1,-9.35)).add(f()(vec3(xb,4.1,6)));m.emissiveNode=col.mul(vec3(1.5,.86,.38).mul(12).mul(e).mul(L.lamp).add(L.skyC.mul(normalWorld.y.mul(.35).add(.55)).mul(.55).mul(L.sky)));m.lightsNode=staticLN();STAT.add(m);
  /* posts and trunks thin out when the eye slides past them */m.maskNode=thin();return m}
export function barkMat(){const m=paint();const n=texture(noiseTex(),vec2(uv().x.mul(.5),uv().y.mul(.16))).r;const col=mix(vec3(.07,.062,.05),vec3(.30,.29,.22),smoothstep(.42,.62,n));m.colorNode=col;m.roughnessNode=float(.9);const xb=round(positionWorld.x.add(81).div(18)).mul(18).sub(81);const d=vec3(xb,4.1,6).sub(positionWorld);m.emissiveNode=col.mul(vec3(1.5,.86,.38).mul(14).mul(saturate(dot(normalWorld,normalize(d))).mul(.8).add(.15)).div(dot(d,d).add(1.5)).mul(L.lamp).add(L.skyC.mul(.4).mul(L.sky)));return m}
