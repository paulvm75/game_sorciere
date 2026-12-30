/* Above the roofs the street is only a street again: the whole city lies around it, and she flies out over it without a cut.
   Down between the houses the painted skyline does the work; as she climbs, the real one comes through it, grain by grain. */
import {THREE,V,G,U,lerp,damp,clamp01,scene,camera,onTick} from './core.js';
import {W,groundY,skyU,inSquare} from './world.js';import {P} from './play.js';import {Land} from './land.js';import {cityG,skU,cityP,bound,floorAt,topAt,overRiver,GY,TR,pace} from './sky.js';import {I} from './input.js';
import {T,sparks,embers} from './vfx.js';import {SPOTS,watchMesh,RN,air} from './flight.js';import {sfx} from './audio.js';import * as UI from './ui.js';import {flash} from './core.js';
W.hold=()=>WD.on||WD.out;export const WD={k:0,on:0,out:0};const QX=271,ROOF=22.9;
/* the strip of the story: cobbles, square, pavement, up to the river wall */
const street=(x,z)=>Math.abs(x)<QX&&z<8.4&&(z>-12.75||z>-27.6&&inSquare(x,z));
/* what is under her: stones, tiles, or the water */
const under=(x,z)=>{if(!WD.on)return groundY(x,z);if(street(x,z))return groundY(x,z);if(Math.abs(x)<QX&&z>=8.4&&z<82)return z<10.4?1.45:-5.5;/* along the river she may skim the water, and dive into the wide streets */if(TR.on&&TR.on(x,z))return TR.y(x,z);return!P.fly||I.down.sink?walkAt(x,z):floorAt(x,z)};
/* roofs and streets are ground to stand on */
const walkAt=(x,z)=>{const h=topAt(x,z);return overRiver(x,z)?(h>9?h:-4):Math.max(h,GY(x,z))};
W.under=(x,z)=>W.zone?W.zone.y(x,z):under(x,z);
const free=()=>!P.arena&&!W.zone&&!W.inside&&Land.on&&!!cityG()&&(P.fly?!!P.flyFree:!!P.A&&WD.on&&!street(P.A.pos.x,P.A.pos.z));
W.fly={
  out:()=>WD.out,drop:()=>{if(WD.on||WD.k)drop()},
  /* on foot over the roofs: what is higher than a step is a wall. Returns true when she has fallen in the river */
  foot(p,ox,oz){if(P.fly||!free())return false;const up=(x,z)=>under(x,z)-p.y>.8;if(up(p.x,p.z)){if(!up(p.x,oz))p.z=oz;else if(!up(ox,p.z))p.x=ox;else{p.x=ox;p.z=oz}}return under(p.x,p.z)<-3&&p.y<-3.2},
  /* true: the houses of the quay do not hold her here */
  solve(p,r){if(!free())return false;if(p.y<ROOF-.4&&p.z>-26&&p.z<8.4&&Math.abs(p.x)<QX)return false;bound(p);if(TR.solve)TR.solve(p,r,0,0);return true},
  cam(c,t){if(!WD.on||!free())return false;if(street(t.x,t.z)&&t.y<ROOF-1)return false;if(TR.cam&&TR.cam(c,0,0))return true;if(!P.fly){const x=t.x,y=t.y+1.5,z=t.z,dx=c.x-x,dy=c.y-y,dz=c.z-z;let k=1;for(let i=1;i<=10;i++){const q=i/10;if(under(x+dx*q,z+dz*q)+.3>y+dy*q){k=Math.max(.1,q-.12);break}}c.set(x+dx*k,Math.max(y+dy*k,under(x+dx*k,z+dz*k)+.3),z+dz*k);return true}c.y=Math.max(c.y,under(c.x,c.z)+1.1);return true},
  lift(p,vx,vz){if(!WD.on)return-99;let h=-99;for(const t of[0,.16,.36,.62,.95]){const x=p.x+vx*t,z=p.z+vz*t;if(p.y<ROOF-2&&street(p.x,p.z)&&!street(x,z)&&z<0)continue;/* a facade is a wall, not a hill */h=Math.max(h,under(x,z)-t*3)}return h},
  top:()=>WD.on?400:null};
/* ---------- in and out ---------- */
let far0=null,wind=null;
function show(on){WD.on=on;const g=cityG();g.visible=!!on;skU.low.value=on?1.5:0;if(on){far0={n:camera.near,f:camera.far};camera.near=.3;camera.far=9000;hours(1);wind=air()}else{if(far0){camera.near=far0.n;camera.far=far0.f;far0=null}hours(0);wind&&wind.remove();wind=null;P.noLand=0;P.flyK=1}camera.updateProjectionMatrix()}
/* she is already up there: all of it at once, nothing to fade */export function whole(){if(!WD.on)show(1);WD.k=1;WD.out=1;skU.app.value=1;skyU.line.value=0;U.fogK.value=.18}
export function drop(){WD.k=0;if(WD.on)show(0);if(!W.zone||W.zone.n!=='sky'){skU.app.value=0;skyU.line.value=1}U.fogK.value=1;WD.out=0}
onTick((dt,r)=>{if(W.zone||W.inside||!cityG()){if(WD.on||WD.k)drop();return}const A=P.A;const f=A&&free();if(!f&&!WD.on)return;
  const p=A.pos,here=street(p.x,p.z);WD.out=f&&!here?1:0;const want=f&&(P.on||WD.on)&&(p.y>11.5||WD.out)?1:0;if(want&&!WD.on)show(1);if(!WD.on)return;
  WD.k=clamp01(WD.k+(want?1:-1)*r/(want?1.0:.8));skU.app.value=WD.k;skyU.line.value=1-WD.k;U.fogK.value=1-.82*WD.k;if(WD.k<=0){drop();return}
  /* she may come down on any roof and in any street, but not on the water. Higher up it runs */
  P.noLand=P.hunt?1:WD.out&&P.fly&&under(p.x,p.z)<-3?2:0;if(P.fly)P.flyK=damp(P.flyK,P.hunt?P.hunt:WD.out?pace(p.x,p.y,p.z)*(P.quick||1):lerp(1,2.2,clamp01((p.y-ROOF)/24)),1.6,dt)});
/* ---------- the twelve lost hours hang over the city, for whoever goes up to look ---------- */
const HK='sorc2hrs';const count=()=>{let m=+(localStorage[HK]||0),n=0;for(;m;m>>=1)n+=m&1;return n};let H=null,off=null;
function hours(on){if(!on){off&&off();off=null;if(H)for(const q of H)scene.remove(q.o);H=null;return}const m=+(localStorage[HK]||0);H=SPOTS().map((s,i)=>{if(m>>i&1)return null;const o=watchMesh(i);o.position.copy(cityP(...s));o.traverse(q=>q.layers.set(5));scene.add(o);return{o,i}}).filter(Boolean);
  off=onTick(dt=>{if(!H)return;for(let j=H.length-1;j>=0;j--){const q=H[j],p=q.o.position;q.o.visible=WD.k>.6;q.o.w.rotation.y+=dt*1.1;const d=camera.position.distanceTo(p);/* a column to be found by from afar; close by, only the dial itself */q.o.b.scale.x=q.o.b.scale.z=(1+Math.max(0,d-120)*.012)*Math.max(.001,Math.min(1,(d-70)/110));if(d<500&&Math.random()<dt*4)embers(p,1,{r:2.4,h:3,s:5,c:0xffb040,c2:0xfff0c0,i:4});
    if(Math.hypot(p.x-P.A.pos.x,p.y-P.A.pos.y-1,p.z-P.A.pos.z)<8){localStorage[HK]=+(localStorage[HK]||0)|1<<q.i;scene.remove(q.o);H.splice(j,1);const n=count();UI.call(RN[q.i]);sfx('toll',{v:.6});sfx('g_sparkle',{v:.6});flash(0xffd890,.18,.5);sparks(p,40,{c:0xfff0c0,c2:0xff9020,v:16,s:.12,l:1.2});UI.note(`Lost hours ${n} of 12`+(n%3===0?'. One more vial to carry':''),3)}}})}
