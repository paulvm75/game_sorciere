/* Cameras: the one you steer, and the ones that tell the story. */
import {THREE,V,G,U,camera,onTick,clamp01,lerp,damp,ease,rand,lerpAng,TAU,noiseTex,wait,after} from './core.js';
import {W,camClamp,groundY} from './world.js';import {I,wheel,took} from './input.js';import {R as AR,AT} from './attic.js';
export const C={yaw:0,pitch:.12,dist:4.4,want:4.4,shot:null,t:0,fov:54,mode:'play',kick:0,look:V(),sh:.45};
const p=V(),q=V(),a=V(),b=V(),nz=[...Array(6)].map(()=>rand(0,99));let hand=1;
/* a shot: f(k,t) gives {pos,look,fov,roll}; k runs 0..1 over dur, then holds */
export function shot(f,o={}){C.shot={f,dur:o.dur||6,t:0,fov:o.fov||40,blend:o.blend||0,hand:o.hand??1,sp:camera.position.clone(),sl:C.look.clone(),sf:camera.fov,lin:o.lin};C.mode='cine'}
export function freeCam(){C.shot=null;C.mode='play'}
export const sideOf=(f)=>V(-f.z,0,f.x);
/* ready-made framings. A and B are actors (or anything with pos, face, head()) */
/* her hat has a wide brim: her close shots look from just under it */
export const close=(A,o={})=>()=>{const f=dirOf(A),s=sideOf(f),h=A.head(V());if(A.key==='maelle'&&!o._u){o={...o,_u:1,y:(o.y??.02)-.13,ly:(o.ly??-.02)+.03}}return{pos:h.clone().addScaledVector(f,o.d??1.25).addScaledVector(s,o.s??.32).add(V(0,o.y??.02,0)),look:h.clone().addScaledVector(s,o.ls??0).add(V(0,o.ly??-.02,0))}};
export const over=(A,B,o={})=>()=>{const ha=A.head(V()),hb=B.head(V());const f=hb.clone().sub(ha).setY(0).normalize(),s=sideOf(f);return{pos:ha.clone().addScaledVector(f,-(o.d??.95)).addScaledVector(s,o.s??.42).add(V(0,o.y??.14,0)),look:hb.clone().add(V(0,o.ly??-.04,0))}};
export const two=(A,B,o={})=>()=>{const m=A.pos.clone().lerp(B.pos,o.m??.5),f=B.pos.clone().sub(A.pos).setY(0).normalize(),s=sideOf(f).multiplyScalar(o.flip?-1:1);return{pos:m.clone().addScaledVector(s,o.d??2.6).add(V(0,o.y??1.25,0)),look:m.clone().add(V(0,o.ly??1.1,0))}};
const dirOf=A=>V(Math.sin(A.face),0,Math.cos(A.face));
const n1=(i,t)=>Math.sin(t*1.1+nz[i])*.5+Math.sin(t*2.3+nz[i]*3)*.3+Math.sin(t*.47+nz[i]*7)*.6;
onTick((dt,r)=>{if(C.off)return;const T=G.t;
  if(C.shot){const s=C.shot;s.t+=dt;const k=clamp01(s.t/s.dur),e=s.lin?k:ease(k);const v=s.f(e,s.t);p.copy(v.pos);q.copy(v.look);let fov=v.fov||s.fov;if(s.blend){const m=ease(clamp01(s.t/s.blend));p.lerpVectors(s.sp,p,m);q.lerpVectors(s.sl,q,m);fov=lerp(s.sf,fov,m)}const h=s.hand*.010;p.x+=n1(0,T)*h;p.y+=n1(1,T)*h*.8;q.x+=n1(2,T)*h*1.2;q.y+=n1(3,T)*h;camera.position.copy(p);C.look.copy(q);camera.up.set(v.roll||0,1,0).normalize();setFov(fov)}
  else if(C.target){const A=C.target;C.yaw-=I.lx;C.pitch=Math.max(-.55,Math.min(1.05,C.pitch+I.ly));I.lx=I.ly=0;if(!G.paused&&P_())selfCam(A,r);if(wheel.d){C.want=Math.max(C.min||2.4,Math.min(C.max||8,C.want+wheel.d*.5));wheel.d=0}C.dist=damp(C.dist,C.want*(C.zoom||1)*(C.chz||1)*(C.lz||1),6,r);const hy=C.hy||1.45;C.tp=C.tp||A.pos.clone();const l=1-Math.exp(-14*r);C.tp.x+=(A.pos.x-C.tp.x)*l;C.tp.z+=(A.pos.z-C.tp.z)*l;C.tp.y+=(A.pos.y-C.tp.y)*(1-Math.exp(-8*r));if(C.tp.distanceTo(A.pos)>6)C.tp.copy(A.pos);
    const cp=Math.cos(C.pitch),fx=Math.sin(C.yaw),fz=Math.cos(C.yaw);const sx=-fz*C.sh,sz=fx*C.sh;q.set(C.tp.x+sx,C.tp.y+hy,C.tp.z+sz);p.set(q.x-fx*cp*C.dist,q.y+Math.sin(C.pitch)*C.dist+.12,q.z-fz*cp*C.dist);
    if(W.inside){const c=AR(0,0,0);p.x=Math.max(-3.9,Math.min(3.9,p.x));p.z=Math.max(-19.7,Math.min(-13.7,p.z));p.y=Math.max(AT.fz+.35,Math.min(AT.fz+2.5,p.y))}else{const y0=p.y;camClamp(p,A.pos);for(const o of W.col){if(o.r>.5||o.r<.2)continue;/* trunks and posts: slide the eye past them */const dx=p.x-o.x,dz=p.z-o.z,d=Math.hypot(dx,dz);if(d<o.r+.35&&p.y<4){const m=(o.r+.35)/Math.max(d,.01);p.x=o.x+dx*m;p.z=o.z+dz*m}}}
    a.copy(q).sub(p).normalize();C.look.copy(q).addScaledVector(a,10);camera.position.lerp(p,1-Math.exp(-(C.snap?999:26)*r));C.snap=0;camera.up.set(0,1,0);if(C.roll){camera.up.set(-Math.cos(C.yaw)*C.roll,1,Math.sin(C.yaw)*C.roll).normalize()}setFov(damp(camera.fov,(C.pf||56)+(C.run?6:0)+C.kick,8,r));C.kick=damp(C.kick,0,7,r)}
  else return;
  camera.lookAt(C.look);
  if(G.shake>.002){const k=G.shake*G.shake*(G.shakeK??1)*.055;camera.position.x+=n1(4,T*21)*k;camera.position.y+=n1(5,T*23)*k;camera.rotation.z+=n1(0,T*19)*k*.25;G.shake=Math.max(0,G.shake-r*1.55)}});
function setFov(f){/* on a tall screen the frame widens so faces stay in it */const w=camera.aspect<1.2?Math.min(1.75,1.2/camera.aspect):1;const v=Math.min(95,f*(1+(w-1)*.75));if(Math.abs(camera.fov-v)>.02){camera.fov=v;camera.updateProjectionMatrix()}}
/* ---------- nobody at the mouse: the eye looks after itself ---------- */
const P_=()=>I.on&&I.auto;const wrap=x=>Math.atan2(Math.sin(x),Math.cos(x));const lt=V();
function selfCam(A,r){const idle=G.t-I.lookT;const L=C.lock;C.lz=damp(C.lz||1,1,3,r);
  if(L&&idle>.8){L.aim?lt.copy(L.aim()):lt.set(L.pos.x,L.pos.y+L.h*.6,L.pos.z);const dx=lt.x-A.pos.x,dz=lt.z-A.pos.z,d=Math.hypot(dx,dz),e=wrap(Math.atan2(dx,dz)-C.yaw),dz0=.09;const ex=Math.abs(e)<dz0?0:e-Math.sign(e)*dz0;const near=clamp01((d-.6)/2.6);const v=ex*(1-Math.exp(-(2.2+4.2*near)*r));C.yaw+=Math.max(-5.5*r,Math.min(5.5*r,v));const el=Math.atan2(lt.y-(A.pos.y+(C.hy||1.45)),d+C.dist*.55);C.pitch=damp(C.pitch,Math.max(-.44,Math.min(C.fly?.85:.42,.17-el*.8)),2.8,r);C.lz=damp(C.lz,1+.16*clamp01((d-9)/12)+.10*clamp01((L.h-3)/3),2,r);return}
  if(C.recenter>0){C.recenter-=r;C.yaw=lerpAng(C.yaw,A.face,1-Math.exp(-9*r));C.pitch=damp(C.pitch,.13,6,r);return}
  if(idle<(I.scheme==='mouse'?3.5:1.2))return;const m=Math.hypot(I.mx,I.my);if(C.guide){const w=C.guide();if(w){const e=wrap(Math.atan2(w.x-A.pos.x,w.z-A.pos.z)-C.yaw);C.yaw+=e*(1-Math.exp(-2.2*r));const el=Math.atan2(w.y-A.pos.y-1,Math.hypot(w.x-A.pos.x,w.z-A.pos.z));C.pitch=damp(C.pitch,Math.max(-.4,Math.min(.6,.12-el*.7)),2,r);return}}
  if(m>.1){C.yaw-=I.mx*(I.my<-.3?.7:1.75)*r;C.pitch=damp(C.pitch,.13,1.4,r)}}
