/* The Crown as the night wears it: a hood with nobody inside, two long arms, a cloak that ends in smoke. Built and moved here, no file to load. */
import {THREE,V,G,TAU,rand,lerp,clamp01,lerpAng,damp,scene,onTick,noiseTex} from './core.js';
import {texture,uniform,vec2,vec3,float,smoothstep,saturate,pow,dot,normalView,positionViewDirection,positionLocal,time,abs,attribute,mix,sin} from 'three/tsl';
import {puff,T,kill,sparks,embers} from './vfx.js';import {crownMesh} from './actors.js';
const NU=60,NV=34;
/* [height, half width, half depth] from the hem to the neck */
const BODY=[[0,.92,.84],[.30,.70,.60],[.66,.47,.40],[1.0,.335,.285],[1.22,.375,.285],[1.42,.445,.265],[1.54,.415,.235],[1.64,.25,.19],[1.72,.15,.15]];
const CAPE=[[1.00,.66,.47],[1.18,.60,.42],[1.38,.525,.345],[1.53,.455,.29],[1.63,.29,.235],[1.70,.19,.19],[1.74,.17,.17]];
const at=(P,k)=>{const x=k*(P.length-1),i=Math.min(P.length-2,x|0),f=x-i,g=f*f*(3-2*f)*.35+f*.65;const a=P[i],b=P[i+1];return[lerp(a[0],b[0],g),lerp(a[1],b[1],g),lerp(a[2],b[2],g)]};
/* how it stands: wrists (side, up, forward) left and right, lean, height of the body, how wide the cloak opens, how the hood hangs, curl of the claws */
const POSE={
  wraith:{L:[.50,.96,.42],R:[.50,1.06,.50],lean:.14,h:1,w:1,hood:.10,curl:.55,sp:1},
  king:{L:[.96,1.06,.34],R:[.96,1.10,.34],lean:-.04,h:1.05,w:1.1,hood:.04,curl:.18,sp:1.5},
  maw:{L:[1.02,2.02,.66],R:[1.02,1.96,.70],lean:.44,h:1.04,w:1.28,hood:.26,curl:.42,sp:1.6},
  claw:{L:[.62,.92,.62],R:[.60,2.22,.42],lean:.22,h:1,w:1.1,hood:.16,curl:.70,sp:1.5},
  cast:{L:[.36,1.42,.98],R:[.36,1.46,1.0],lean:.10,h:1,w:1.05,hood:.12,curl:.20,sp:1.6},
  slam:{L:[.34,.26,1.05],R:[.34,.24,1.08],lean:.72,h:.86,w:1.2,hood:.30,curl:.30,sp:1.5},
  hurt:{L:[.72,1.62,.20],R:[.66,1.34,.36],lean:-.34,h:.95,w:1.25,hood:-.30,curl:.85,sp:1.2},
  mass:{L:[.42,.62,.46],R:[.42,.60,.50],lean:.50,h:.62,w:1.22,hood:.34,curl:.6,sp:1}};
const KEYS=['lean','h','w','hood','curl','sp'];
const grid=(nu,nv,wrap)=>{const ix=[];for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+nu+1;ix.push(a,a+1,b,b,a+1,b+1)}return ix};
const geo=(nu,nv,copies=1)=>{const n=(nu+1)*(nv+1)*copies,g=new THREE.BufferGeometry();const p=new Float32Array(n*3),k=new Float32Array(n*2),ix=[];for(let c=0;c<copies;c++){const o=(nu+1)*(nv+1)*c;for(const i of grid(nu,nv))ix.push(i+o);for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const q=(o+j*(nu+1)+i)*2;k[q]=i/nu;k[q+1]=j/nv}}g.setAttribute('position',new THREE.BufferAttribute(p,3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(n*3),3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('k',new THREE.BufferAttribute(k,2));g.setIndex(ix);g.nu=nu;g.nv=nv;g.cp=copies;return g};
/* the two edges of a tube share their light */
const weld=g=>{g.computeVertexNormals();const N=g.attributes.normal,w=g.nu+1;for(let c=0;c<g.cp;c++)for(let j=0;j<=g.nv;j++){const a=c*w*(g.nv+1)+j*w,b=a+g.nu;const x=N.getX(a)+N.getX(b),y=N.getY(a)+N.getY(b),z=N.getZ(a)+N.getZ(b),l=Math.hypot(x,y,z)||1;N.setXYZ(a,x/l,y/l,z/l);N.setXYZ(b,x/l,y/l,z/l)}g.attributes.position.needsUpdate=N.needsUpdate=true};
const a=V(),b=V(),c=V(),d=V(),e=V(),s=V(),n=V(),u=V(),w=V(),q=V(),up=V(0,1,0);
function clothMat(un,o={}){const m=new THREE.MeshStandardNodeMaterial({side:THREE.DoubleSide});const k=attribute('k','vec2'),NT=noiseTex();const P=positionLocal;
  const fr=pow(float(1).sub(saturate(abs(dot(normalView,positionViewDirection)))),2.6);
  const n1=texture(NT,vec2(k.x.mul(2),k.y.mul(1.4).add(time.mul(.035)))).r,n2=texture(NT,vec2(k.x.mul(5),k.y.mul(2.2).add(time.mul(.09)))).g;const weave=texture(NT,vec2(k.x.mul(9),k.y.mul(9))).r;
  m.colorNode=mix(vec3(.012,.011,.018),vec3(.036,.031,.050),weave.mul(.7).add(fr.mul(.3)));m.roughnessNode=float(.93);
  /* the hem is eaten by the air; what is left of it glows a little */
  const torn=n1.mul(.62).add(n2.mul(.38));const edge=k.y.mul(o.t||4.2).sub(o.b??.30).add(torn.sub(.5).mul(1.25));const dis=torn.sub(un.dis.mul(1.15).sub(.05));m.maskNode=edge.greaterThan(0).and(dis.greaterThan(0));
  const rim=smoothstep(.16,0,edge);const cr=abs(texture(NT,vec2(k.x.mul(3),k.y.mul(1.7))).r.sub(texture(NT,vec2(k.x.mul(3).add(.37),k.y.mul(2.1).add(.2))).g));
  m.emissiveNode=un.eye.mul(fr.mul(.15).add(rim.mul(.42))).add(vec3(3.0,1.05,.18).mul(smoothstep(.026,.0,cr).add(smoothstep(.09,0,cr).mul(.10))).mul(un.burn).mul(sin(time.mul(5).add(k.y.mul(12))).mul(.25).add(.8))).add(vec3(1.5,.72,.26).mul(un.hit).mul(fr.add(.07))).add(vec3(3.5,1.3,.3).mul(smoothstep(.10,0,dis)).mul(un.dis.greaterThan(.01).select(1,0)));return m}
export class Smoke{constructor(o={}){this.pos=o.pos?o.pos.clone():V();this.s=o.s||1;this.face=0;this.a=0;this.aT=1;this.t=rand(0,20);this.shape=o.shape||'wraith';this.eyeC=new THREE.Color(o.eye||0xc080ff);this.head_=V();
  const E=this.eyeC;const un=this.un={eye:uniform(new THREE.Color(E.r*.55,E.g*.55,E.b*.55)),dis:uniform(1),burn:uniform(0),hit:uniform(0)};
  const g=this.g=new THREE.Group();g.rotation.order='YXZ';const M=clothMat(un),M2=clothMat(un,{t:3.0,b:.26}),M3=clothMat(un,{t:5.5,b:.34});
  const mk=(ge,m)=>{const x=new THREE.Mesh(ge,m);x.castShadow=true;x.frustumCulled=false;g.add(x);return x};
  this.body=geo(NU,NV);this.cape=geo(NU,14);this.hood=geo(44,20);this.arm=geo(20,16,2);this.hand=geo(6,8,10);this.mats=[M,M2,M3];
  mk(this.body,M);mk(this.cape,M2);const hm=clothMat(un,{t:0,b:-1});this.mats.push(hm);mk(this.hood,hm);mk(this.arm,M3);
  const cl=new THREE.MeshStandardNodeMaterial();cl.colorNode=vec3(.030,.024,.034);cl.roughnessNode=float(.22);const fr=pow(float(1).sub(saturate(dot(normalView,positionViewDirection))),2.2);cl.emissiveNode=un.eye.mul(fr.mul(.75).add(attribute('k','vec2').y.pow(3).mul(.55))).add(vec3(2.6,1.3,.5).mul(un.hit).mul(fr));cl.maskNode=un.dis.lessThan(.55);this.mats.push(cl);mk(this.hand,cl);
  /* the dark where a face should be */
  const vm=new THREE.MeshBasicNodeMaterial();vm.colorNode=vec3(.0015,.001,.003).add(un.eye.mul(smoothstep(.10,.30,positionLocal.z).mul(.006)));vm.maskNode=un.dis.lessThan(.6);this.mats.push(vm);const vg=new THREE.SphereGeometry(1,20,16);this.void=new THREE.Mesh(vg,vm);this.void.scale.set(.172,.222,.115);this.void.frustumCulled=false;g.add(this.void);scene.add(g);
  this.crown=o.crown?crownMesh():null;if(this.crown){this.crown.castShadow=true;g.add(this.crown)}
  this.E=[-1,1].map(k=>({s:k,q:puff({t:T.GLOW,p:this.pos,s0:.1,ar:1.5,l:9,keep:1,c:this.eyeC,c2:0xffffff,i:4,a:0,r:0}),h:puff({t:T.GLOW,p:this.pos,s0:.3,l:9,keep:1,c:this.eyeC,c2:this.eyeC,i:.6,a:0,r:0})}));
  this.p={};const P=POSE[this.shape];for(const k of KEYS)this.p[k]=P[k];this.p.L=V(...P.L);this.p.R=V(...P.R);this.vx=this.vz=0;this.lp=this.pos.clone();this.talk=0;g.visible=false;this.off=onTick(dt=>this.tick(dt))}
  local(v){const c=Math.cos(this.face),s=Math.sin(this.face);return V(this.pos.x+(v.x*c+v.z*s)*this.s,this.pos.y+v.y*this.s,this.pos.z+(-v.x*s+v.z*c)*this.s)}
  eye(){return this.local(V(this.head_.x,this.head_.y,this.head_.z+.1))}head(v=V()){return v.copy(this.eye())}chest(){return this.local(V(0,1.25*this.p.h,.1+this.p.lean*.5))}
  claw(k){return this.local(k==='L'?this.p.L:V(-this.p.R.x,this.p.R.y,this.p.R.z))}
  faceTo(p,k=1){this.face=lerpAng(this.face,Math.atan2(p.x-this.pos.x,p.z-this.pos.z),k)}
  tick(dt){this.t+=dt;const t=this.t,un=this.un,p=this.p;this.a=damp(this.a,this.aT,2.4,dt);if(this.dead){this.dT=(this.dT||0)+dt/1.3;un.dis.value=Math.min(1,this.dT)}else un.dis.value=damp(un.dis.value,clamp01(1-this.a*1.25),6,dt);un.hit.value=Math.max(0,un.hit.value-dt*4);
    this.g.visible=un.dis.value<.985;const l=1-Math.exp(-(this.k||6.5)*dt),Q=POSE[this.shape]||POSE.wraith;for(const k of KEYS)p[k]+=(Q[k]-p[k])*l;p.L.lerp(a.set(...Q.L),l);p.R.lerp(a.set(...Q.R),l);
    /* the cloak hangs behind whoever moves */
    if(dt>0){const ix=(this.pos.x-this.lp.x)/dt/this.s,iz=(this.pos.z-this.lp.z)/dt/this.s;this.lp.copy(this.pos);const c=Math.cos(this.face),s=Math.sin(this.face);const lx=ix*c-iz*s,lz=ix*s+iz*c;this.vx=damp(this.vx,Math.max(-5,Math.min(5,lx)),5,dt);this.vz=damp(this.vz,Math.max(-7,Math.min(7,lz)),5,dt)}
    this.g.position.copy(this.pos);this.g.position.y+=Math.sin(t*1.35)*.035*this.s;this.g.rotation.y=this.face;this.g.scale.setScalar(this.s);if(!this.g.visible){for(const o of this.E)o.q.a=o.h.a=0;return}
    this.shapeIt(t)}
  bend(v,y){/* leaning forward from the waist up */const k=clamp01((y-.75)/1.1);v.z+=this.p.lean*k*k*1.15;v.y-=Math.abs(this.p.lean)*k*k*.42;return v}
  shapeIt(t){const p=this.p,H=p.h;const tube=(g,P,nv,am,wd,off)=>{const A=g.attributes.position.array;let o=0;for(let j=0;j<=nv;j++){const k=j/nv,[y0,rx,rz]=at(P,k);const dn=1-k,f=am*Math.pow(dn,1.25)+.010;const sw=dn*dn;for(let i=0;i<=NU;i++){const an=i/NU*TAU,cs=Math.sin(an),cc=Math.cos(an);const fo=1+f*(Math.cos(an*9+Math.sin(t*.8+k*3+off)*.7)+.55*Math.cos(an*16-t*.6+k*4+off)+.4*Math.sin(an*5+t*.45));const ww=lerp(1,wd,dn);let y=y0*H;const v=e.set(cs*rx*fo*ww+Math.sin(t*1.25-k*2.4+off)*.07*sw-this.vx*.075*sw,y+(1-k)*(1-k)*.03*Math.sin(an*3+t),cc*rz*fo*ww+Math.cos(t*1.05-k*2+off)*.05*sw-this.vz*.085*sw);this.bend(v,y0);A[o++]=v.x;A[o++]=v.y;A[o++]=v.z}}weld(g)};
    tube(this.body,BODY,NV,.115,p.w,0);tube(this.cape,CAPE,14,.075,lerp(1,p.w,.6),2);
    /* hood: an egg open at the front, its rim rolled inwards, pulled back to a point */
    const hc=this.bend(b.set(0,1.90*H,.05),1.85);const pit=p.hood+Math.sin(t*.9)*.025+p.lean*.35,cp=Math.cos(pit),sp=Math.sin(pit);const HP=(x,y,z)=>{const y1=y*cp-z*sp,z1=y*sp+z*cp;return e.set(hc.x+x,hc.y+y1,hc.z+z1)};
    {const g=this.hood,A=g.attributes.position.array,nu=g.nu,nv=g.nv;let o=0;for(let j=0;j<=nv;j++){const k=j/nv;const th=j<2?lerp(.84,.92,j/2):lerp(.92,Math.PI,(j-2)/(nv-2)),in_=j===0?.86:j===1?.95:1;const st=Math.sin(th),ct=Math.cos(th);for(let i=0;i<=nu;i++){const ph=i/nu*TAU,cx=Math.cos(ph),cy=Math.sin(ph);let x=st*cx*.238,y=st*cy*(cy>0?.300:.330),z=ct*.265;/* the brow comes forward, the point falls behind */z+=(cy>0?.060:-.055)*Math.abs(cy)*st*(th<1.7?1:.3);const bk=clamp01((th-1.6)/1.5);z-=bk*bk*.10;y+=bk*st*.05+bk*bk*.035;if(cy<0&&th>1.0){x*=1+(-cy)*.16;z*=1-.12*-cy}const wr=1+.018*Math.sin(ph*7+th*5)*(1-bk);HP(x*in_*wr,y*in_*wr,z);A[o++]=e.x;A[o++]=e.y;A[o++]=e.z}}weld(g)}
    HP(0,-.005,.035);this.void.position.copy(e);this.void.rotation.x=pit;this.head_.copy(HP(0,.030,.20));
    if(this.crown){HP(0,.205,-.035);this.crown.position.copy(e);this.crown.rotation.set(pit-.10+.02*Math.sin(t*1.1),.2,.05);this.crown.scale.setScalar(1.02);this.crown.visible=this.un.dis.value<.4}
    for(const o of this.E){const w=this.local(HP(o.s*.074,.036+(this.talk||0)*.004,.168).clone());const fl=(.86+.14*Math.sin(t*15+o.s*2))*(1+(this.talk||0)*.5);const al=this.dead?0:Math.max(0,this.a-.3)*1.4;for(const q of[o.q,o.h]){q.x=w.x;q.y=w.y;q.z=w.z;q.bias=.35*this.s}o.q.s0=o.q.s1=.092*this.s*fl;o.q.r=o.s*-.30;o.q.a=al;o.h.s0=o.h.s1=.27*this.s*fl;o.h.a=al*.4}
    /* arms: shoulder, elbow kept outside, wrist; the sleeve widens and frays */
    const AA=this.arm.attributes.position.array,HA=this.hand.attributes.position.array;let ho=0;const w_=this.arm.nu+1,nv=this.arm.nv;for(let k=0;k<2;k++){const sd=k?-1:1,W=k?p.R:p.L;const sh=this.bend(a.set(sd*.345,1.47*H,.02),1.47).clone();const wr=c.set(sd*W.x,W.y*H+Math.sin(t*1.7+k*2)*.03,W.z+Math.cos(t*1.3+k)*.025).clone();const mid=sh.clone().lerp(wr,.5);const L=sh.distanceTo(wr);mid.x+=sd*(.16+.10*Math.max(0,.9-L));mid.y-=.20*Math.max(.3,1.1-L);mid.z-=.10;let o=k*w_*(nv+1)*3;
      const cu=(u_,out)=>{const i=1-u_;return out.set(0,0,0).addScaledVector(sh,i*i).addScaledVector(mid,2*u_*i).addScaledVector(wr,u_*u_)};for(let j=0;j<=nv;j++){const v=1-j/nv/* the frayed end is row 0 */;cu(v*.94,q);cu(Math.min(1,v*.94+.04),d).sub(q).normalize();s.crossVectors(d,up);if(s.lengthSq()<1e-4)s.set(1,0,0);s.normalize();n.crossVectors(s,d);const r=lerp(.135,.085,Math.min(1,v*2))+Math.pow(v,2.6)*.155;for(let i=0;i<=20;i++){const an=i/20*TAU;const fo=1+.10*v*Math.cos(an*5+t+k)+.05*Math.cos(an*9);const hang=Math.sin(an)<0?1+v*v*.75:1;e.copy(q).addScaledVector(s,Math.cos(an)*r*fo).addScaledVector(n,Math.sin(an)*r*fo*hang);AA[o++]=e.x;AA[o++]=e.y;AA[o++]=e.z}}
      cu(.93,d);const fd=wr.clone().sub(d).normalize();s.crossVectors(fd,up);if(s.lengthSq()<1e-4)s.set(1,0,0);s.normalize();n.crossVectors(s,fd).normalize();/* n points up from the back of the hand */
      for(let f=0;f<5;f++){const th=f===4;const x=th?sd*-1:0;const off=th?(-.045*sd):(f-1.5)*.036;const fan=(th?-.62*sd:(f-1.5)*.13)*p.sp;const L_=(th?.20:[.34,.40,.385,.31][f]);q.copy(wr).addScaledVector(fd,th?-.02:.05).addScaledVector(s,off);u.copy(fd).addScaledVector(s,fan).normalize();const cb=(p.curl+.10*Math.sin(t*2.1+f*.9+k))*(th?.5:1);for(let j=0;j<=8;j++){const v=j/8;const r=lerp(.0255,.0015,Math.pow(v,1.35))*(1+.20*Math.sin(v*Math.PI*3)*(1-v));w.crossVectors(u,n).normalize();for(let i=0;i<=6;i++){const an=i/6*TAU;e.copy(q).addScaledVector(w,Math.cos(an)*r).addScaledVector(n,Math.sin(an)*r);HA[ho++]=e.x;HA[ho++]=e.y;HA[ho++]=e.z}q.addScaledVector(u,L_/8);const bn=-cb*(j%3===2?.42:.10);u.addScaledVector(n,bn).normalize();/* keep the back of the finger square to it */n.addScaledVector(u,-n.dot(u)).normalize()}n.crossVectors(s,fd).normalize()}}
    weld(this.arm);weld(this.hand);
    if(!this.dead&&Math.random()<.30*this.a){const an=rand(0,TAU),r=rand(.3,.75);const v=this.local(e.set(Math.cos(an)*r,rand(.02,.25),Math.sin(an)*r).clone());puff({t:T.PUFF,p:v,v:V(rand(-.2,.2),rand(.1,.45)*this.s,rand(-.2,.2)),s0:.45*this.s,s1:1.1*this.s,l:1.5,c:0x141022,c2:0x030206,a:.30*this.a,f0:20,f1:62,fi:.25})}}
  burst(){if(this.dead)return;this.dead=1;const c=this.chest();sparks(c,40,{c:0xffe0b0,c2:0xff6a10,v:9*Math.sqrt(this.s),s:.06});embers(c,46,{r:.8*this.s,h:1.6*this.s});for(let i=0;i<18;i++){const an=rand(0,TAU);puff({t:T.PUFF,p:c,v:V(Math.cos(an)*rand(2,6),rand(0,3),Math.sin(an)*rand(2,6)),s0:.8*this.s,s1:2*this.s,l:1.4,c:0x1a1428,c2:0x040308,a:.6,dr:1.4,f0:10,f1:62})}const off=onTick(()=>{if(this.un.dis.value>=1){off();this.remove()}})}
  remove(){if(this.gone)return;this.gone=1;this.off();for(const o of this.E){kill(o.q);kill(o.h)}scene.remove(this.g);for(const x of[this.body,this.cape,this.hood,this.arm,this.hand])x.dispose();for(const m of this.mats)m.dispose()}}
