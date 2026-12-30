/* A swallow made of light. It knows the way, flies a little ahead of her and waits when she stops. Nothing else has to stand in the picture to say where to go.
   Why a swallow: the page in Kaen's journal answers that. */
import {THREE,V,G,rand,lerp,damp,clamp01,scene,camera,onTick} from './core.js';import {P,E} from './play.js';import {puff,T,ribbon} from './vfx.js';import * as UI from './ui.js';import {W} from './world.js';import {C} from './cam.js';import {sfx} from './audio.js';
import {vec3,float,positionGeometry,smoothstep,normalView,positionViewDirection,time,sin} from 'three/tsl';
/* a swallow with a broken wing: a body, a forked tail, and two wings that remember how it goes */
export function swallow(col){const m=new THREE.MeshBasicNodeMaterial({side:THREE.DoubleSide,fog:false});m.colorNode=col||vec3(.020,.017,.015);const g=new THREE.Group(),b=new THREE.Mesh(new THREE.SphereGeometry(1,18,12),m);b.scale.set(.030,.026,.072);const h=new THREE.Mesh(new THREE.SphereGeometry(.021,14,10),m);h.position.set(0,.017,.066);const k=new THREE.Mesh(new THREE.ConeGeometry(.0065,.024,6),m);k.rotation.x=Math.PI/2;k.position.set(0,.015,.093);const tri=p=>{const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(p.flat(),3));q.computeVertexNormals();return q};const tail=new THREE.Mesh(tri([[-.012,0,-.055],[.012,0,-.055],[.030,.002,-.150],[-.012,0,-.055],[.012,0,-.055],[-.030,.002,-.150]]),m);g.add(b,h,k,tail);
  const W=[1,-1].map(s=>{const a=new THREE.Group(),c=new THREE.Group();a.position.set(s*.018,.012,.022);a.add(new THREE.Mesh(tri([[0,0,.022],[0,0,-.042],[s*.085,0,.026],[0,0,-.042],[s*.085,0,.026],[s*.075,0,-.030]]),m));c.position.set(s*.080,0,0);c.add(new THREE.Mesh(tri([[0,0,.026],[-s*.004,0,-.030],[s*.125,0,-.062]]),m));a.add(c);g.add(a);return{a,c,s}});scene.add(g);
  return{g,/* 0: folded against the side, 1: spread; f: where the beat is */wing(open,f=0,limp=0){for(const w of W){const o=w.s<0?open:open*(1-limp);w.a.rotation.set(0,w.s*(1-o)*1.25,w.s*(f*.85*o-(1-o)*.42-(w.s>0?limp*.55:0)));w.c.rotation.set(0,w.s*(1-o)*.95,w.s*f*.55*o)}},remove(){scene.remove(g);m.dispose()}}}

let B=null,rb=null,k=0,ph=0,q=0,S_=1,yw=0,bk=0,pt=0;const p=V(),g=V(),o=V(),a0=V(),v=V();
const tail_=()=>ribbon(()=>p,{c:0xffb84a,c2:0x9a4a08,w:.05,life:.5,i:1.0});const near=()=>E.some(e=>e.alive&&!e.still&&(e.boss||e.ag||!e.wild)&&e.pos.distanceTo(P.A.pos)<16);
onTick((dt,r)=>{const A=P.A;if(!A)return;const t=UI.wy.p,on=t&&P.on&&P.mode!=='kid'&&!C.lock&&!P.hunt&&!P.noLead&&!W.inside;UI.wy.A=A;UI.wy.bird=on;let w=on?1:0;if(w&&near())w=0;if(r<=0||G.paused)return;
  if(!w&&k<.01){if(B&&B.g.visible){B.g.visible=false;rb&&rb.stop();rb=null}return}
  if(!B){B=swallow(vec3(1.9,.98,.24).mul(float(1).sub(normalView.dot(positionViewDirection).abs()).mul(.9).add(.42)));B.g.frustumCulled=false}
  const fly=P.fly,sp=fly?Math.hypot(P.fvx||0,P.fvz||0):P.sp;
  if(!B.g.visible){B.g.visible=true;const f=C.yaw;p.set(A.pos.x-Math.sin(f)*1.2+Math.cos(f)*1.6,A.pos.y+4.2,A.pos.z-Math.cos(f)*1.2-Math.sin(f)*1.6);a0.copy(A.pos);k=.02;sfx('wings',{v:.16,rate:1.8});rb=tail_();if(!localStorage.sorc2bird){localStorage.sorc2bird=1;UI.note('A swallow of light. It knows the way',4)}}
  k=damp(k,w,w?3:4,r);if(!w&&k<.02)k=0;
  /* the whole world may have been moved under her: the bird comes along */o.copy(A.pos).sub(a0);a0.copy(A.pos);const far=o.length()>8;if(far&&rb){rb.stop();rb=tail_()}p.add(far?o:o.multiplyScalar(fly?1:.86));q+=r;const x0=p.x,y0=p.y,z0=p.z;
  if(t){const dx=t.x-A.pos.x,dz=t.z-A.pos.z,L=Math.hypot(dx,dz)||1,ux=dx/L,uz=dz/L,R=fly?3.4:1.15;
    if(L<(fly?16:8))g.set(t.x+Math.cos(q*2.1)*R,t.y+.55+Math.sin(q*1.3)*.25,t.z+Math.sin(q*2.1)*R);
    else{/* what lies behind the eye it shows from the side: it never comes between her and the picture */let ux_=ux,uz_=uz;{const an=Math.atan2(ux,uz)-C.yaw,e=Math.atan2(Math.sin(an),Math.cos(an));if(Math.abs(e)>1.15){const y=C.yaw+Math.sign(e)*1.15;ux_=Math.sin(y);uz_=Math.cos(y)}}const h=Math.min(L-2,fly?10+Math.min(9,sp*.12):4.4+sp*.40),s=Math.sin(q*1.15)*(fly?2.6:.8),c=clamp01(1-sp/1.6)*R;g.set(A.pos.x+ux_*h-uz_*s+Math.cos(q*2.1)*c,A.pos.y+(fly?2.3+Math.max(-9,Math.min(9,(t.y-A.pos.y)*h/L)):2.0)+Math.sin(q*1.7)*.3,A.pos.z+uz_*h+ux_*s+Math.sin(q*2.1)*c)}
    if(W.under)g.y=Math.max(g.y,W.under(g.x,g.z)+1.5)}
  if(!w)g.set(p.x+Math.sin(yw)*5,p.y+7,p.z+Math.cos(yw)*5);
  p.lerp(g,1-Math.exp(-2.6*r));
  /* it looks where it flies, leans into the bend, beats and glides */v.set((p.x-x0)/r+o.x/r*(far?0:1),(p.y-y0)/r,(p.z-z0)/r+o.z/r*(far?0:1));const l=Math.hypot(v.x,v.z);if(l>.4){const to=Math.atan2(v.x,v.z),e=Math.atan2(Math.sin(to-yw),Math.cos(to-yw)),d=e*(1-Math.exp(-7*r));yw+=d;bk=damp(bk,Math.max(-.9,Math.min(.9,-d/r*.32)),6,r)}pt=damp(pt,-Math.atan2(v.y,Math.max(l,2))*.7,6,r);
  const gl=clamp01(Math.sin(q*1.9+Math.sin(q*.7))*2.2);ph+=r*lerp(19,7,gl);S_=damp(S_,fly?4.4:2.2,2,r);B.g.position.copy(p);B.g.rotation.set(pt,yw,bk,'YXZ');B.g.scale.setScalar(S_*k*clamp01((camera.position.distanceTo(p)-1.6)/1.6)+.001);B.wing(1,Math.sin(ph)*lerp(1,.12,gl)+gl*.12,0);
  if(Math.random()<dt*15*k)puff({t:T.GLOW,p:p.clone(),v:V(rand(-.2,.2),rand(-.5,.05),rand(-.2,.2)),s0:rand(.018,.04)*(fly?2.6:1),s1:.004,l:rand(.6,1.3),c:0xffb040,c2:0xffe8b8,i:3.2,g:.25,wob:.5})});
