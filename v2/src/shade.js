/* The Crown has no body. It is smoke that remembers shapes: a column that leans, a storm with arms, a pair of jaws, a hand as tall as a door, a serpent. Two eyes are all that stays the same. It wears no crown: only, when it stands still, five threads of smoke rise where one would be. */
import {THREE,V,G,TAU,rand,lerp,clamp01,lerpAng,damp,scene,onTick} from './core.js';
import {uniform,vec3,float,saturate,pow,dot,abs,normalView,positionViewDirection,positionGeometry,smoothstep} from 'three/tsl';
import {puff,T,kill,sparks,embers} from './vfx.js';import {sfx} from './audio.js';
const S=Math.sin,Cc=Math.cos,PI=Math.PI;
/* every form: where grain o stands at time t, written into v as x, y, z and w its size. o.k 0..1 along the body, o.a its angle, o.r how deep inside, o.q o.p two more dice */
const FORM={
  /* a plume that leans over whoever it follows */
  wraith(o,t,v){if(o.q<.80){const k=Math.pow(o.k,.82),y=k*2.12;const R=.15+.50*Math.pow(k,1.25)*(1-.42*Math.pow(clamp01((k-.72)/.28),2));const a=o.a+t*(1.7-k*1.1);const sw=.20*(1-k*.45);v.set(S(y*2.3-t*1.7)*sw+Cc(a)*o.r*R,y,S(y*1.9-t*1.3)*sw*.6+S(a)*o.r*R+k*k*.42,lerp(.50,.92,k))}
    else{/* rags of it trail behind */const j=(o.p*5|0),u=o.k;const an=PI+(j-2)*.42;v.set(S(an+S(t*1.4+j)*.18)*(.25+u*1.35)+S(u*6-t*3.2+j)*.13,1.65-j*.16-u*.85+S(u*5-t*2.6+j*2)*.16,Cc(an)*(.2+u*1.25)+.15,lerp(.58,.16,u))}},
  /* a storm that has opened its arms */
  king(o,t,v){if(o.q<.20){const k=o.k,R=.60-.36*S(Math.min(1,k*1.1)*PI*.9);const a=o.a-t*1.4;v.set(Cc(a)*R*(.6+.5*o.r)+S(t*1.2+k*4)*.05,k*1.5,S(a)*R*(.6+.5*o.r),.66)}
    else if(o.q<.50){const a=o.a+t*.7,p=(o.k-.5)*PI;v.set(Cc(a)*Cc(p)*.72*(.55+.5*o.r),1.82+S(p)*.42+S(t*1.5+o.a)*.04,S(a)*Cc(p)*.58*(.55+.5*o.r)+.05,.86)}
    else{const j=o.p*6|0,u=o.k,sd=j%2?1:-1,h=j>>1;const L=[1.62,1.42,1.15][h];const w=S(t*1.8+j*1.7);v.set(sd*(.32+u*L*(.92+.10*w)),1.72-h*.36+S(u*PI*.95)*(.72-h*.30)-u*u*(.15+h*.35)+S(u*7-t*3+j)*.07,.10+u*(.55-h*.32)+S(u*5-t*2.2+j)*.10,lerp(.70,.20,u))}},
  /* jaws */
  maw(o,t,v){const op=.5+.10*S(t*2.4);if(o.q<.36){const u=(o.k*2-1),a=u*1.42;const in_=.72+.34*o.r;v.set(S(a)*.86*in_,1.98+op*.42+.20*Cc(a)+(1-o.r)*.26+S(o.a)*.12,-.05+Cc(a)*1.02*in_,.80)}
    else if(o.q<.60){const u=(o.k*2-1),a=u*1.32;const in_=.74+.30*o.r;v.set(S(a)*.74*in_,.86-op*.34-.12*Cc(a)+S(o.a)*.08,.02+Cc(a)*.92*in_,.58)}
    else if(o.q<.88){const a=o.a+t*.5,p=(o.k-.5)*PI;v.set(Cc(a)*Cc(p)*.80,1.55+S(p)*.92,-.42+S(a)*Cc(p)*.42,1.0)}
    else{const u=o.k,a=o.a+t*2;v.set(Cc(a)*(.5-u*.2)+S(u*5-t*2)*.1,u*.9,-.55+S(a)*.3-u*.05,.6)}},
  /* one hand */
  claw(o,t,v){if(o.q<.18){const k=o.k,a=o.a+t*1.8;v.set(Cc(a)*(.44-.16*k)*o.r+S(k*4-t*2)*.07,k*1.55,S(a)*(.40-.14*k)*o.r-k*.05,.60)}
    else if(o.q<.38){const a=o.a,p=(o.k-.5)*PI;v.set(Cc(a)*Cc(p)*.56,1.92+S(p)*.40,S(a)*Cc(p)*.24+.04,.60)}
    else{const f=o.p*5|0,u=o.k,[x,y,z]=finger(f,u,t);const w=(1-u)*.075;v.set(x+Cc(o.a)*w,y+S(o.a)*w,z+S(o.a*2)*w,lerp(.52,.26,u))}},
  /* an eye of wind */
  cast(o,t,v){if(o.q<.72){const a=o.a+t*4.2*(1+.3*o.p),R=.84+.10*S(a*3-t*3)+(o.r-.6)*.34;v.set(Cc(a)*R,1.55+S(a)*R*.92,.10+S(a*2+t)*.12+(o.p-.5)*.26,.56)}
    else{const k=o.k,a=o.a+t*3;v.set(Cc(a)*.30*o.r*(1.4-k),k*.85,S(a)*.30*o.r-.05,.55)}},
  /* a wave that breaks */
  slam(o,t,v){const u=o.k,x=(o.p*2-1);const an=u*PI*.98;v.set(x*(1.55-.25*u),.10+S(an)*1.12*(1-.25*x*x)+S(x*6+t*5)*.06,-.75+u*2.25+(1-Cc(an))*.10+(o.r-.5)*.25,lerp(.78,.52,u))},
  /* blown open */
  hurt(o,t,v){const p=(o.k-.5)*PI,R=.62+.62*o.r+.18*S(t*9+o.a*3);const a=o.a+t*2.6;v.set(Cc(a)*Cc(p)*R*1.15+S(t*21+o.a*7)*.05,1.25+S(p)*R*.95,S(a)*Cc(p)*R-.25,.50+.2*o.q)},
  /* a heap that breathes */
  mass(o,t,v){const a=o.a+t*.8,p=o.k*PI*.5,R=.92*(.55+.5*o.r)*(1+.05*S(t*2));v.set(Cc(a)*Cc(p)*R,S(p)*.92*(.7+.3*o.r)+.06,S(a)*Cc(p)*R,.84)},
  /* a serpent, all of it moving */
  drake(o,t,v){if(o.q<.30){const u=(o.k*2-1),up=o.p<.55;const a=u*1.35;v.set(S(a)*.44,(up?1.62:1.02)+(up?.12:-.05)*Cc(a),.95+Cc(a)*.68*(.7+.35*o.r),.50)}
    else{const u=o.k,R=.42*(1-u*.72)*(.5+.6*o.r),a=o.a+t*2;v.set(S(u*6.2-t*7)*.55*u+Cc(a)*R,1.30+S(u*5-t*6)*.34*u-u*.45+S(a)*R,.95-u*3.7,lerp(.80,.26,u))}}};
const finger=(f,u,t)=>{const th=f===4,sp=th?-1.25:(f-1.5)*.33;const L=th?1.05:[1.25,1.48,1.42,1.15][f];const c=u*u*(.95+.12*S(t*3+f));const b=[th?-.34:(f-1.5)*.24,th?1.80:2.18,.05];return[b[0]+S(sp)*u*L*.85,b[1]+Cc(sp)*u*L*.80-c*.35,b[2]+c*.95+u*.10]};
/* eyes: half the distance, height, forward, size. Then the crown: height, forward, tilt */
const FACE={wraith:[.150,1.80,.86,1,2.13,.44,.16],king:[.185,1.94,.62,1.15,2.34,.10,-.02],maw:[.32,2.46,.80,1.25,2.86,.16,.10],claw:[.13,1.55,.36,.85,1.62,-.34,-.35],cast:[.17,1.56,.30,1.3,2.62,.10,0],slam:[.17,1.02,1.62,1,1.42,1.05,.55],hurt:[.17,1.36,.62,.7,2.02,-.30,-.55],mass:[.16,.86,.80,1,1.16,.18,.22],drake:[.21,1.64,1.42,1.1,1.88,.86,.12]};
/* teeth and nails, black glass: position, direction, length; null when that form has none */
const FANG={maw(i,t){const op=.5+.10*S(t*2.4);if(i<11){const u=(i/10*2-1),a=u*1.28;return[S(a)*.70,1.92+op*.42+.12*Cc(a),-.02+Cc(a)*.92,S(a)*.10,-1,.10,(.34+.24*Math.abs(S(i*2.4+.8)))*(1-.25*Math.abs(u))]}if(i<20){const u=((i-11)/8*2-1),a=u*1.18;return[S(a)*.60,.86-op*.34-.10*Cc(a),.04+Cc(a)*.84,S(a)*.12,1,.06,.26+.20*Math.abs(S(i*1.9))]}return null},
  drake(i,t){if(i<8){const a=(i/7*2-1)*1.15;return[S(a)*.42,1.55,.98+Cc(a)*.66,0,-1,.15,.24+.10*(i%2)]}if(i<14){const a=((i-8)/5*2-1)*1.0;return[S(a)*.38,1.08,.98+Cc(a)*.60,0,1,.1,.18]}return null},
  claw(i,t){if(i>4)return null;const a=finger(i,.96,t),b=finger(i,.80,t);const d=[a[0]-b[0],a[1]-b[1]-.03,a[2]-b[2]];const l=Math.hypot(...d);return[a[0],a[1],a[2],d[0]/l,d[1]/l,d[2]/l,.46]}};
const NF=20;let fG=null;const fang=()=>{if(fG)return fG;const g=new THREE.ConeGeometry(.12,1,8,8);g.translate(0,.5,0);const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);p.setZ(i,p.getZ(i)+y*y*.26-y*.06)}g.computeVertexNormals();return fG=g};
const a=V(),b=V(),v4=new THREE.Vector4(),Y=V(0,1,0),q_=new THREE.Quaternion(),m_=new THREE.Matrix4(),s_=V();
export class Smoke{constructor(o={}){this.pos=o.pos?o.pos.clone():V();this.s=o.s||1;this.face=0;this.a=0;this.aT=1;this.t=rand(0,20);this.eyeC=new THREE.Color(o.eye||0xc080ff);this.head_=V();this.talk=0;this.k=6.5;
  const green=(o.eye||0)===0x7dffb0;this.c1=new THREE.Color(o.c&&green?0x263d35:0x38305a);this.c0=this.c1.clone();this.c2=new THREE.Color(green?0x010302:0x020104);this.cD=new THREE.Color(green?0x050c0a:0x08060f);this.cD0=this.cD.clone();this.gl=this.eyeC.clone();
  this.un={hit:{value:0},burn:{value:0},dis:{value:1},eye:uniform(new THREE.Color(this.eyeC.r*.55,this.eyeC.g*.55,this.eyeC.b*.55))};
  const n=this.n=Math.round((o.n?Math.max(200,o.n*3.0):250)*(G.q>=2?1:G.q>=1?.8:.6));this.P=[];for(let i=0;i<n;i++){const dk=i%5<2,rr=Math.sqrt(rand(.05,1));const q=puff({t:T.PUFF,p:this.pos,s0:.01,l:9,keep:1,c:dk?this.cD:this.c1,c2:this.c2,a:0,r:rand(0,TAU)});if(!q)break;q.f0=q.f1=rr>.72?rand(30,50):rand(12,32);this.P.push({q,k:(i*.61803)%1,a:rand(0,TAU),r:rr,p:rand(),z:rand(.8,1.28),e:rand(.7,1.5),sp:rand(-1,1)})}this.P.forEach((o,i)=>o.q2=((i*.7548777)%1));
  /* light caught inside: it shows where the storm is thickest */this.L=Array.from({length:12},(_,i)=>({q:puff({t:T.GLOW,p:this.pos,s0:.1,l:9,keep:1,c:this.gl,c2:this.gl,i:.5,a:0,r:0}),i:(i*11+5)%Math.max(1,this.P.length),t:rand(0,1),f:0}));
  const fm=this.fm=new THREE.MeshStandardNodeMaterial({roughness:.18});fm.colorNode=vec3(.012,.009,.018);const fr=pow(float(1).sub(saturate(abs(dot(normalView,positionViewDirection)))),2.2);fm.emissiveNode=this.un.eye.mul(fr.mul(.55).add(smoothstep(.6,1,positionGeometry.y).mul(.28)).add(.015));this.F=new THREE.InstancedMesh(fang(),fm,NF);this.F.frustumCulled=false;this.F.castShadow=true;this.fw=0;this.th=puff({t:T.GLOW,p:this.pos,s0:.1,l:9,keep:1,c:this.gl,c2:0xffffff,i:.9,a:0,r:0});this.g=new THREE.Group();this.g.rotation.order='YXZ';this.g.add(this.F);scene.add(this.g);
  this.thr=o.crown?1:0;this.ey=[V(),V()];
  this.E=[-1,1].map(k=>({s:k,q:puff({t:T.GLOW,p:this.pos,s0:.1,ar:2.3,l:9,keep:1,c:this.eyeC,c2:0xffffff,i:3.4,a:0,r:0}),h:puff({t:T.GLOW,p:this.pos,s0:.3,l:9,keep:1,c:this.eyeC,c2:this.eyeC,i:.7,a:0,r:0})}));this.fa=[...FACE[o.shape||'wraith']];
  this._sh=this.shape=o.shape||'wraith';this.fs=this._sh;this.m=1;this.off=onTick(dt=>this.tick(dt));}
  local(v){const c=Cc(this.face),s=S(this.face);return V(this.pos.x+(v.x*c+v.z*s)*this.s,this.pos.y+v.y*this.s,this.pos.z+(-v.x*s+v.z*c)*this.s)}
  eye(){return this.local(a.set(0,this.fa[1],this.fa[2]))}head(v=V()){return v.copy(this.eye())}chest(){return this.local(a.set(0,Math.min(1.45,this.fa[1]*.8),.12))}
  faceTo(p,k=1){this.face=lerpAng(this.face,Math.atan2(p.x-this.pos.x,p.z-this.pos.z),k)}
  /* it lets go of one form and falls into the next */
  turn(){this._sh=this.shape;this.m=0;if(this.a<.35||this.dead)return;if(G.t-(this.mS||-9)>.7){this.mS=G.t;sfx('crmorph',{v:Math.min(.75,.42+.08*this.s),p:this.pos,rate:this.s>4?.6:1})}for(const o of this.P){o.w=rand(.3,1)*(Math.random()<.5?-1:1)}const c=this.chest();for(let i=0;i<9;i++){const an=rand(0,TAU);puff({t:T.PUFF,p:c,v:V(Cc(an)*rand(1.5,4)*this.s,rand(-.3,1.8)*this.s,S(an)*rand(1.5,4)*this.s),s0:.5*this.s,s1:1.3*this.s,l:.8,dr:2.6,c:this.c1,c2:this.c2,a:.42*this.a,f0:16,f1:62,fi:.1})}for(const l of this.L)l.f=1.6}
  tick(dt){this.t+=dt;const t=this.t,un=this.un,sz=this.s;if(this.shape!==this._sh)this.turn();this.m=Math.min(1,this.m+dt/.55);this.a=damp(this.a,this.aT,2.4,dt);un.hit.value=Math.max(0,un.hit.value-dt*4);const f=FORM[this.shape]||FORM.wraith,al=this.dead?0:this.a;
    const h=Math.min(1,un.hit.value),bu=un.burn.value;this.c1.copy(this.c0).lerp(_h.setRGB(1.0,.62,.30),h*.55);this.cD.copy(this.cD0).lerp(_h,h*.35);
    const mk=S(Math.min(1,this.m)*PI),c=Cc(this.face),s=S(this.face),kk=this.k/6.5;
    for(const o of this.P){const q=o.q;if(this.dead){const e=Math.exp(-1.5*dt);o.vx*=e;o.vy=o.vy*e+dt*.4;o.vz*=e;q.x+=o.vx*dt;q.y+=o.vy*dt;q.z+=o.vz*dt;q.s0=q.s1=q.s1+dt*.9*sz*.6;q.a=Math.max(0,q.a-dt*.62);continue}
      D.k=o.k;D.a=o.a;D.r=o.r;D.q=o.q2;D.p=o.p;f(D,t,v4);let x=v4.x+S(t*1.9+o.a*5)*.035,y=v4.y+S(t*2.3+o.a*9)*.035,z=v4.z+Cc(t*1.7+o.a*4)*.035;
      if(mk>.001){/* in between it is only weather: everything turns round the axis and swells */const an=(o.w||.5)*mk*2.2,ca=Cc(an),sa=S(an),R=1+mk*.45;const x1=(x*ca-z*sa)*R,z1=(x*sa+z*ca)*R;x=x1;z=z1;y=y+(o.w||0)*mk*.35}
      const X=this.pos.x+(x*c+z*s)*sz,Yy=this.pos.y+Math.max(.03,y)*sz,Z=this.pos.z+(-x*s+z*c)*sz;if(!o.init){o.init=1;q.x=X;q.y=Yy;q.z=Z}else if(dt>0){const e=1-Math.exp(-dt*(4.6+o.e*4.2)*kk);q.x+=(X-q.x)*e;q.y+=(Yy-q.y)*e;q.z+=(Z-q.z)*e}
      const w=v4.w*(o.r>.72?1.42:1.12)*o.z*sz*(1+.10*S(t*2.1+o.a*3)+mk*.25);q.s0=q.s1=damp(q.s1,w,7,dt||.016);q.vr=.35*o.sp;q.a=al*(o.r>.72?.50:.86)}
    /* the light inside */const G_=this.gl;G_.copy(this.eyeC).lerp(_h.setRGB(1,.42,.08),clamp01(bu*1.1+h));for(const l of this.L){l.t-=dt;l.f=Math.max(0,l.f-dt*5);if(l.t<0){l.t=rand(.15,.9);l.i=(Math.random()*this.P.length)|0;if(Math.random()<.45)l.f=rand(.6,1.5)}const o=this.P[l.i];if(!o)continue;l.q.x=o.q.x;l.q.y=o.q.y;l.q.z=o.q.z;l.q.s0=l.q.s1=(.42+.16*l.f)*sz;l.q.i=.03+l.f*.15+bu*.28+h*.9;l.q.a=al;l.q.bias=-.10*sz}
    /* face and crown */const Fa=FACE[this.shape]||FACE.wraith,le=1-Math.exp(-8*dt);for(let i=0;i<7;i++)this.fa[i]+=(Fa[i]-this.fa[i])*le;const fa=this.fa;this.head_.set(0,fa[1],fa[2]);const nod=S(t*1.35)*.03;
    for(const e of this.E){const w=this.local(a.set(fa[0]*e.s,fa[1]+nod,fa[2]));const fl=(.86+.14*S(t*15+e.s*2))*(1+this.talk*.5)*(1-mk*.55);const A=this.dead?0:Math.max(0,this.a-.3)*1.4;for(const q of[e.q,e.h]){q.x=w.x;q.y=w.y;q.z=w.z;q.bias=1.0*sz}e.q.s0=e.q.s1=.150*sz*fa[3]*fl;e.q.r=e.s*.46;e.q.a=A;e.h.s0=e.h.s1=.74*sz*fa[3]*fl;e.h.a=A*.34}
    /* what the eyes leave behind them in the dark */if(dt>0&&!this.dead&&this.a>.4)this.E.forEach((e,i)=>{const w=V(e.q.x,e.q.y,e.q.z),l=this.ey[i];const d=l.distanceTo(w);if(d>.05*sz&&d<4*sz)for(let j=0;j<Math.min(3,d/(.07*sz));j++)puff({t:T.GLOW,p:l.clone().lerp(w,rand()),v:V(0,rand(.05,.25)*sz,0),s0:.17*sz,s1:.02,l:rand(.25,.5),c:this.eyeC,c2:this.eyeC,i:1.1,a:.8,fi:.01});l.copy(w)});
    /* five threads, and only when it stands still */if(this.thr&&dt>0&&!this.dead&&this.a>.5&&mk<.05&&/wraith|king|mass/.test(this.shape)&&Math.random()<dt*34){const j=Math.random()*5|0,an=j/5*TAU+.31+t*.12;const w=this.local(a.set(Cc(an)*.21,fa[4]+.02,fa[5]+S(an)*.21));puff({t:T.PUFF,p:w,v:V(rand(-.05,.05)*sz,rand(.55,.95)*sz,rand(-.05,.05)*sz),s0:.15*sz,s1:.05*sz,l:rand(.45,.8),c:this.c1,c2:this.c2,a:.62*this.a,f0:rand(8,20),f1:58,fi:.12})}
    /* and it runs along the ground, looking */if(dt>0&&!this.dead&&this.a>.5&&Math.random()<dt*9){const an=rand(0,TAU),r=rand(.3,1)*sz;puff({t:T.PUFF,p:V(this.pos.x+Cc(an)*r,this.pos.y+.12*sz,this.pos.z+S(an)*r),v:V(Cc(an)*rand(.4,1.1)*sz,rand(0,.12)*sz,S(an)*rand(.4,1.1)*sz),s0:.5*sz,s1:1.7*sz,l:rand(1.2,2),c:this.cD,c2:this.c2,a:.4*this.a,f0:10,f1:62,fi:.2})}
    {const mw=this.shape==='maw'||this.shape==='drake';this.tw=damp(this.tw||0,mw&&!this.dead?1:0,mw?5:14,dt);const w=this.local(a.set(0,this.shape==='drake'?1.32:1.42,this.shape==='drake'?1.0:.15)),q=this.th;q.x=w.x;q.y=w.y;q.z=w.z;q.s0=q.s1=sz*(1.5+.18*S(t*9))*this.tw;q.a=al*this.tw*(.30+.14*S(t*13));q.bias=.5*sz}
    /* teeth come out of it when it has a use for them */const ff=FANG[this.shape];this.fw=damp(this.fw,ff&&!this.dead&&this.a>.4?1:0,ff?9:16,dt);if(ff)this.ff=ff;this.g.visible=false;if(this.g.visible){this.g.position.copy(this.pos);this.g.rotation.y=this.face;this.g.scale.setScalar(sz);for(let i=0;i<NF;i++){const r=this.ff(i,t);if(!r){m_.makeScale(0,0,0)}else{b.set(r[3],r[4],r[5]).normalize();q_.setFromUnitVectors(Y,b);const L=r[6]*this.fw;s_.set(L*1.5,L,L*1.5);m_.compose(a.set(r[0],r[1],r[2]),q_,s_)}this.F.setMatrixAt(i,m_)}this.F.instanceMatrix.needsUpdate=true}
    if(!this.dead&&dt>0&&Math.random()<dt*26*this.a){const o=this.P[(Math.random()*this.P.length)|0];puff({t:T.PUFF,p:V(o.q.x,o.q.y,o.q.z),v:V(rand(-.5,.5)*sz,rand(.3,1.1)*sz,rand(-.5,.5)*sz),s0:.42*sz,s1:1.15*sz,l:1.3,c:this.cD,c2:this.c2,a:.34*this.a,f0:18,f1:62,fi:.2})}if(bu>.05&&Math.random()<bu*.5){const o=this.P[(Math.random()*this.P.length)|0];embers(V(o.q.x,o.q.y,o.q.z),1,{r:.2,h:.3})}}
  burst(){if(this.dead)return;this.dead=1;this.un.dis.value=0;const c=this.chest();for(const o of this.P){const q=o.q,d=a.set(q.x-c.x,q.y-c.y+.3,q.z-c.z);const l=d.length()||1;const sp=rand(3,10)*Math.sqrt(this.s);o.vx=d.x/l*sp;o.vy=d.y/l*sp*.8;o.vz=d.z/l*sp}this.th.a=0;for(const l of this.L)l.q.a=0;sparks(c,50,{c:0xffe0b0,c2:0xff6a10,v:10*Math.sqrt(this.s),s:.06});embers(c,46,{r:.9*this.s,h:1.6*this.s});const off=onTick(()=>{if(this.P.every(o=>o.q.a<=0)){off();this.remove()}})}
  remove(){if(this.gone)return;this.gone=1;this.off();for(const o of this.P)kill(o.q);for(const l of this.L)kill(l.q);kill(this.th);for(const o of this.E){kill(o.q);kill(o.h)}scene.remove(this.g);this.F.dispose();this.fm.dispose()}}
const _h=new THREE.Color(),D={};
