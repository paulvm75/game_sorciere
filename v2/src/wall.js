/* Where a fight ends, and why. A curtain stands on the border: low when she is far, tall and bright where she comes close. No rings, no signs: fire, mist or frost. */
import {THREE,V,G,rand,damp,clamp01,scene,camera,onTick,noiseTex} from './core.js';
import {texture,uniform,uv,vec2,vec3,vec4,float,mix,smoothstep,exp,length,positionWorld,cameraPosition,time,Fn,max} from 'three/tsl';
import {W,groundY,BX} from './world.js';import {puff,T,sparks,embers} from './vfx.js';import {sfx} from './audio.js';import * as UI from './ui.js';import {P} from './play.js';import {ICE} from './zones.js';
const H=3.6;const KIND={
  fire:{a:[2.5,1.15,.34],b:[1.25,.16,.02],i:1,p:[0xffa040,0xe02a06],why:'A wall of fire closes the square until the fight is over'},
  mist:{a:[.62,.40,1.35],b:[.17,.06,.60],i:.55,p:[0xa080ff,0x2a0a80],why:'The mist closes the street until the fight is over'},
  frost:{a:[.8,1.25,1.7],b:[.09,.28,.65],i:1.0,p:[0xe0f2ff,0x6ab8ff],why:'A curtain of frost closes the ice until the fight is over'},
  blood:{a:[2.0,.42,.50],b:[.75,.02,.08],i:.8,p:[0xff6070,0x800018],why:'A red tide closes the way until the fight is over'}};
const line=(pts,closed)=>{const o=[];const n=pts.length;for(let i=0;i<(closed?n:n-1);i++){const a=pts[i],b=pts[(i+1)%n];const l=Math.hypot(b[0]-a[0],b[1]-a[1]),m=Math.max(1,Math.ceil(l/1.1));for(let k=0;k<m;k++)o.push([a[0]+(b[0]-a[0])*k/m,a[1]+(b[1]-a[1])*k/m])}o.push(closed?pts[0]:pts[n-1]);return o};
const outline=R=>{if(R.lines)return R.lines.map(l=>line(l,false));if(R.r){const q=[];for(let i=0;i<72;i++){const a=i/72*Math.PI*2;q.push([R.x+Math.cos(a)*R.r,R.z+Math.sin(a)*R.r])}return[line(q,true)]}const x0=R.x-R.rx,x1=R.x+R.rx,z0=R.z-R.rz,z1=R.z+R.rz;return[line([[x0,z0],[x1,z0],[x1,z1],[x0,z1]],true)]};
function curtain(R,far=1){const K=KIND[R.k]||KIND.mist;const ps=[],us=[],ix=[];for(const L of outline(R)){let s=0;const o=ps.length/3;L.forEach((q,i)=>{if(i)s+=Math.hypot(q[0]-L[i-1][0],q[1]-L[i-1][1]);const y=R.y??groundY(q[0],q[1]);ps.push(q[0],y-.15,q[1],q[0],y+H,q[1]);us.push(s,0,s,1);if(i)ix.push(o+i*2-2,o+i*2,o+i*2-1,o+i*2-1,o+i*2,o+i*2+1)})}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(ps,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(us,2));g.setIndex(ix);
  const un={up:uniform(0),cd:uniform(5),p:uniform(new THREE.Vector3()),g:uniform(0),far:uniform(far)};const m=new THREE.MeshBasicNodeMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide});m.blending=THREE.CustomBlending;m.blendSrc=THREE.OneFactor;m.blendDst=THREE.OneMinusSrcAlphaFactor;m.blendSrcAlpha=THREE.OneFactor;m.blendDstAlpha=THREE.OneMinusSrcAlphaFactor;
  m.fragmentNode=Fn(()=>{const k=uv(),NT=noiseTex();const y=k.y.mul(H+.15);const d=length(positionWorld.xz.sub(un.p.xz));const nr=max(smoothstep(8.5,1.2,d),un.up).toVar();/* never a screen between the eye and her */const ce=length(positionWorld.sub(cameraPosition));const see=smoothstep(un.cd.mul(.95),un.cd.mul(1.35).add(.8),ce).mul(.94).add(.06);const s=max(nr,un.far.mul(.58)).mul(un.g).mul(see).toVar();
    const n1=texture(NT,vec2(k.x.mul(.052),y.mul(.085).sub(time.mul(.17)))).r,n2=texture(NT,vec2(k.x.mul(.17).add(time.mul(.015)),y.mul(.20).sub(time.mul(.46)))).g;const n=n1.mul(.62).add(n2.mul(.50));
    const top=mix(float(1.5),float(H*.92),nr.mul(nr)).mul(un.g).add(.05);const f=smoothstep(0,.42,n.add(.10).sub(y.div(top).mul(.86)));const hot=smoothstep(.35,1.0,f.mul(n.add(.45)));
    const foot=exp(y.mul(-5.5)).mul(n2.mul(.8).add(.5));const c=mix(vec3(...K.b),vec3(...K.a),hot).mul(f).add(vec3(...K.a).mul(foot).mul(.55)).mul(K.i);const e=smoothstep(1,.86,k.y);return vec4(c.mul(s).mul(e),f.mul(.34).mul(s).mul(e))})();
  const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.renderOrder=12;scene.add(o);return{o,un,R,K,g:0,to:1,drop(){this.to=0},kill(){scene.remove(o);g.dispose();m.dispose()}}}
let cur=null,old=[],edge=null,ek='',hitT=0,told=new WeakSet();export const Wall={force:0,cur:()=>cur};
export function wallAt(R){if(cur){cur.drop();old.push(cur);cur=null}if(R){cur=curtain(R)}}
/* she has just leaned on it */
export function lean(x,z,R){const K=(R&&KIND[R.k])||KIND.mist;const t=G.t;const y=(R&&R.y)??groundY(x,z);if(Math.random()<.5)puff({t:K===KIND.fire?T.FLAME:T.PUFF,p:V(x+rand(-.5,.5),y+rand(.3,1.7),z+rand(-.5,.5)),v:V(0,.8,0),s0:.6,s1:1.1,l:.5,c:K.p[0],c2:K.p[1],a:.8,f0:rand(0,20),f1:62,fi:.1});
  if(t-hitT>2.4){hitT=t;sfx(K===KIND.fire?'hkfire':K===KIND.frost?'g_frost':'osmoke',{v:.35,p:V(x,y+1,z)});sparks(V(x,y+1.1,z),12,{c:K.p[0],c2:K.p[1],v:4,s:.035,g:2});UI.note(R&&R.why||K.why,2.6)}}
onTick((dt,r)=>{const A=P.A;const R=P.arena;if((cur?cur.R:null)!==R){wallAt(R);}
  /* said once, and not over a title */if(R&&!told.has(R)&&P.on&&!UI.busy()){told.add(R);if(R.say!==0)UI.note(R.why||(KIND[R.k]||KIND.mist).why,3.8)}
  if(A)for(const c of cur?[cur,...old]:old){c.g=damp(c.g,c.to*(P.on||Wall.force||!c.to?1:.0),c.to?2.6:3.5,r);c.un.g.value=c.g;c.un.up.value=damp(c.un.up.value,Wall.force?.9:0,1.6,r);c.un.p.value.copy(A.pos);c.un.cd.value=Math.min(14,camera.position.distanceTo(A.pos));c.o.visible=c.g>.01}
  for(let i=old.length-1;i>=0;i--)if(old[i].g<.015){old[i].kill();old.splice(i,1)}
  if(cur&&cur.K===KIND.fire&&cur.g>.3&&A&&Math.random()<dt*16){const p=cur.o.geometry.attributes.position,i=(Math.random()*p.count/2|0)*2;embers(V(p.getX(i),p.getY(i)+.2,p.getZ(i)),1,{r:.6,h:1})}
  /* the ends of the open street, only when she walks up to them */
  const z=W.zone?W.zone.n:W.inside?'in':'q';if(z!==ek){ek=z;if(edge){edge.kill();edge=null}const why='The Crown has closed Paris here. There is nothing beyond';if(z==='q')edge=curtain({k:'mist',lines:[[[BX.x0-.4,-12.4],[BX.x0-.4,8.6]],[[BX.x1+.4,-12.4],[BX.x1+.4,8.6]]]},0);else if(z==='ice')edge=curtain({k:'frost',x:ICE.x,z:ICE.z,r:ICE.r},0);if(edge)edge.why=why}
  if(edge&&A){edge.g=damp(edge.g,P.on&&!R&&!P.fly?1:0,3,r);edge.un.g.value=edge.g;edge.un.p.value.copy(A.pos);edge.un.cd.value=Math.min(14,camera.position.distanceTo(A.pos));edge.o.visible=edge.g>.01;if(P.on&&!R&&ek==='q'&&P.mode==='fight'&&(A.pos.x<BX.x0+.06||A.pos.x>BX.x1-.06))lean(A.pos.x,A.pos.z,{k:'mist',why:edge.why})}});
