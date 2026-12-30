/* The shield: a thin shell of moonlight that goes where she goes. It takes some blows, never all of them, and never for long.
   Learned on the last quay before Morwen; once the queen has fallen it is a little longer and a little thicker. Raised at the very last moment, the first blow costs it nothing. */
import {THREE,V,G,onTick,clamp01,damp,slowmo,rand} from './core.js';import {scene} from './core.js';import {noiseTex} from './core.js';
import {uniform,texture,vec2,vec3,float,mix,smoothstep,pow,dot,abs,normalize,normalLocal,normalView,positionViewDirection,time,atan} from 'three/tsl';
import {puff,T,shell,sparks,sph} from './vfx.js';import {glow} from './world.js';import {sfx} from './audio.js';import * as UI from './ui.js';import {P} from './play.js';
export const TIER=[null,{t:4.5,n:26},{t:5.2,n:40}],COST=20,WAIT=16;
export const SH={t:0,n:0,max:1,age:9};let M=null,LG=null;
function mesh(){if(M)return M;const u={k:uniform(0),h:uniform(0),n:uniform(1)};const m=new THREE.MeshBasicNodeMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending});const q=normalLocal;
  const n=texture(noiseTex(),vec2(atan(q.z,q.x).mul(.318).add(time.mul(.03)),q.y.mul(.5).sub(time.mul(.06)))).r;const f=pow(float(1).sub(abs(dot(normalize(normalView),normalize(positionViewDirection)))),2.6);
  const rim=f.mul(.62).add(smoothstep(.52,.78,n).mul(f.mul(.35).add(.035))).add(.008);const c=mix(vec3(.24,.42,1.0),vec3(.78,.92,1.0),f);/* it thins as it wears out, and lights up where it is struck */
  m.colorNode=mix(c,vec3(1.0,.86,1.0),u.h.mul(.6)).mul(rim.mul(u.n.mul(.55).add(.45)).add(u.h.mul(f.mul(1.6).add(.12)))).mul(u.k);
  const o=new THREE.Mesh(new THREE.IcosahedronGeometry(1,5),m);o.renderOrder=17;o.frustumCulled=false;o.visible=false;scene.add(o);M={o,u};LG=glow(V(),0x9cc4ff,0,0,7);return M}
export const drop=()=>{SH.t=SH.n=0};
export function raise(){const t=TIER[P.shieldLv];if(!t)return;P.mp-=COST;P.cd.shield=WAIT;SH.t=t.t;SH.n=SH.max=t.n;SH.age=0;SH.k=0;mesh();UI.spellGo('shield');const p=mid();shell(p,2.0,0xbfe0ff,0x3050ff,.45,1.1);sfx('ofsparkle',{v:.55,rate:.8});sfx('g_frost',{v:.25,rate:1.5});for(let i=0;i<12;i++)puff({t:T.GLOW,p:p.clone().add(sph(1.1)),v:sph(.5),s0:.14,s1:.02,l:.7,c:0xaed4ff,c2:0xffffff,i:3})}
const mid=()=>{const A=P.A;return V(A.pos.x,A.pos.y+.98,A.pos.z)};
/* how much of a blow still reaches her */
export function soak(dm,from){if(SH.t<=0||SH.n<=0)return dm;const p=mid(),d=from?V(from.x-p.x,0,from.z-p.z).normalize():V(0,0,1),x=p.clone().addScaledVector(d,1.05);const just=SH.age<.4;M&&(M.u.h.value=1.4);sparks(x,just?30:16,{c:0xe8f4ff,c2:0x5a7cff,v:just?10:6,s:.045,l:.45});puff({t:T.FLARE,p:x,s0:just?4:2.4,s1:.5,l:.16,c:0xcfe4ff,i:2.2,r:rand(-.5,.5),fi:.01});sfx('hitice',{v:.55,p:x,rate:just?1.5:1.15});
  if(just){P.mp=Math.min(100,P.mp+15);UI.call('Perfect shield');slowmo(.3,.22);sfx('g_sparkle',{v:.5,rate:1.4});SH.age=9;return 0}
  const a=Math.min(SH.n,dm);SH.n-=a;UI.dmg(x,Math.round(a)+' absorbed','ice');if(SH.n<=.01){SH.t=0;shell(p,2.4,0xd8ecff,0x3a48ff,.4,1.5);for(let i=0;i<16;i++)puff({t:T.ICE,p:p.clone().add(sph(1)),v:sph(3),s0:.22,s1:.06,l:.6,c:0xe8f4ff,c2:0x7a90ff,i:1.6,g:4,fi:.02});sfx('g_frost',{v:.6,rate:1.2,p})}return dm-a}
onTick((dt,r)=>{if(!M)return;if(SH.t>0){SH.t-=dt;SH.age+=dt;if(!P.alive||!P.on&&P.mode==='cine')SH.t=0;if(SH.t<=0){SH.n=0;sfx('ofsparkle',{v:.25,rate:.6})}}
  const on=SH.t>0,u=M.u;u.k.value=damp(u.k.value,on?(SH.t<1?.55+.45*Math.sin(SH.t*22):1):0,on?14:9,r);u.h.value=damp(u.h.value,0,7,r);u.n.value=damp(u.n.value,on?SH.n/SH.max:0,8,r);M.o.visible=u.k.value>.01;UI.shield(on?SH.n/P.max:0);LG.power=7*u.k.value*(1+u.h.value);
  if(M.o.visible&&P.A){M.o.position.copy(mid());LG.pos&&LG.pos.copy(M.o.position);const s=1+.018*Math.sin(G.t*3.1)+u.h.value*.05,g=.6+.4*clamp01(u.k.value);M.o.scale.set(.90*s*g,1.16*s*g,.90*s*g);M.o.rotation.y+=dt*.25}});
