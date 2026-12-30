/* Bodies put where they have to be: on one knee over a planted sword, low before a cut, bent over somebody. No clip does this well, so the bones are set by hand, over whatever clip is playing. */
import {THREE,V,G,clamp01,damp,ease} from './core.js';
const a=V(),b=V(),c=V(),F=V(),R=V(),Y=V(0,1,0),q0=new THREE.Quaternion(),q1=new THREE.Quaternion(),q2=new THREE.Quaternion(),I_=new THREE.Quaternion();
const wp=(o,v=V())=>v.setFromMatrixPosition(o.matrixWorld);
function turn(A,bn,q){(A.pv||(A.pv=new Map()));if(!A.pv.has(bn))A.pv.set(bn,bn.quaternion.clone());bn.parent.getWorldQuaternion(q1);q2.copy(q1).invert().multiply(q).multiply(q1);bn.quaternion.premultiply(q2);bn.updateMatrixWorld(true)}
function aim(A,n,ch,dir,k=1){const bn=A.bones[n],cn=A.bones[ch];if(!bn||!cn)return;wp(bn,a);wp(cn,b).sub(a).normalize();q0.setFromUnitVectors(b,c.copy(dir).normalize());if(k<1)q0.slerp(I_,1-k);turn(A,bn,q0)}
const dirv=(x,y,z,o=V())=>o.set(0,0,0).addScaledVector(R,x).addScaledVector(Y,y).addScaledVector(F,z);
/* shoulder, elbow, hand (or hip, knee, foot): the end goes to t, the joint bends towards pole */
function limb(A,n0,n1,n2,t,pole,k){const s=wp(A.bones[n0]),e=wp(A.bones[n1]),h=wp(A.bones[n2]);const l1=s.distanceTo(e),l2=e.distanceTo(h);const D=t.clone().sub(s);const L=Math.max(Math.abs(l1-l2)+.02,Math.min(D.length(),(l1+l2)*.992));D.normalize();const x=(l1*l1-l2*l2+L*L)/(2*L),r=Math.sqrt(Math.max(0,l1*l1-x*x));const p=pole.clone().addScaledVector(D,-pole.dot(D)).normalize();const el=s.clone().addScaledVector(D,x).addScaledVector(p,r);aim(A,n0,n1,el.clone().sub(s),k);const s2=wp(A.bones[n1]);aim(A,n1,n2,s.clone().addScaledVector(D,L).sub(k<1?s2:el),k)}
/* lengths are told in legs: 1 is the distance from hip to ankle. x to her right, z ahead */
export const POSE={
  /* KAEN. Nobody told him to wait: tall, side on, the blade hanging from an open hand, its point just off the stones */
  loom:{hip:1.012,hz:.0,lean:.02,hy:.24,hx:.02,sd:-.03,tw:-.18,L:[-.12,.11],Rf:[.14,-.09],hR:[.37,.90,.03],hL:[-.35,.87,.06],blade:[.36,-.66,.62],bow:.08},
  /* the point of it on her throat, both hands on the hilt, the back straight and the weight between his feet */
  garde:{hip:.955,hz:.02,lean:.07,hy:.20,hx:.0,sd:0,tw:-.10,L:[-.16,.30],Rf:[.17,-.30],hR:[.12,1.00,.44],hL:[.02,.90,.30],two:1,blade:[-.06,.40,1],bow:.06},
  /* the same two, on the arms only, while the legs are walking */
  carry:{up:1,hR:[.37,.90,.04],blade:[.36,-.60,.70]},
  gardu:{up:1,hR:[.13,1.02,.44],hL:[.02,.92,.30],two:1,blade:[-.06,.40,1]},
  /* ten years on his knees, held up by the wrists */
  hang:{hip:.58,hz:-.06,lean:.40,L:[-.17,.38],kneeR:[.16,-.12],hR:[.92,1.34,.20],hL:[-.92,1.34,.20],bow:.62,br:.35},
  /* no blade: arms where arms hang */
  bare:{hip:.975,hz:0,lean:.0,hy:.24,L:[-.11,.13],Rf:[.17,-.10],hR:[.35,.86,.04],hL:[-.35,.87,.08],bow:.08},
  /* it has cost him: bent double, hands on his knees, the whole back heaving */
  pant:{hip:.90,hz:-.16,lean:.80,hy:.14,hx:.02,sd:-.06,tw:.10,L:[-.25,.20],Rf:[.25,-.10],hR:[.42,.62,.24],hL:[-.27,.56,.34],blade:[.46,-.44,.78],bow:.50,br:1},
  /* nearly on one knee: the sword is in the stones and he hangs on to it, and nobody can see his face */
  spent:{hip:.70,hz:-.06,lean:.50,hy:.10,L:[-.20,.36],kneeR:[.17,-.20],hR:[.24,.92,.42],hL:[-.17,.70,.36],blade:[.02,-1,.10],bow:1.02,br:.9},
  /* half up again, the back of a hand across the mouth */
  wipe:{hip:.94,hz:-.04,lean:.20,hy:.30,hx:.04,sd:-.06,tw:-.12,L:[-.20,.18],Rf:[.23,-.12],hR:[.44,.90,.04],hL:[-.10,1.45,.30],blade:[.46,-.58,.66],bow:.18,br:.65},
  /* and there is nothing polite left: low, shoulders forward, arms off the body */
  snarl:{hip:.95,hz:.02,lean:.24,hy:.16,sd:0,tw:-.10,L:[-.22,.22],Rf:[.23,-.20],hR:[.48,.92,.10],hL:[-.48,.92,.12],blade:[.46,-.50,.74],bow:.04,br:.8},
  /* one knee down, one fist on the stones, the other hand on the wound */
  broken:{hip:.58,hz:-.04,lean:.50,sd:-.08,tw:.14,L:[-.17,.42],kneeR:[.16,-.12],hR:[.42,.34,.30],hL:[-.20,.62,.46],blade:[.50,-.20,.84],bow:.30},
  /* on his knees, looking up, one arm left and nothing to hold with it */
  undone:{hip:.58,hz:-.05,lean:.10,hy:.10,sd:-.10,tw:.12,L:[-.17,.40],kneeR:[.16,-.12],hR:[.46,.62,-.04],hL:[-.16,.72,.34],bow:-.10,br:.5},
  /* bent over somebody */
  mourn:{hip:.58,hz:-.02,lean:.52,L:[-.16,.40],kneeR:[.15,-.10],hR:[.18,.40,.70],hL:[-.12,.42,.70],bow:.55},
  /* something small and precious held against the heart */
  hold:{hip:.60,hz:-.04,lean:.20,L:[-.15,.40],kneeR:[.16,-.12],hR:[.07,.80,.42],hL:[-.07,.78,.42],bow:.24},
  /* low, wound up, the blade behind him */
  iai:{hip:.80,hz:.02,lean:.30,hy:.34,tw:.30,L:[-.20,.56],Rf:[.24,-.56],hR:[.46,.86,-.12],hL:[-.16,.98,.50],blade:[.70,-.22,-.62],bow:-.08,yaw:.16},
  /* thrown back, still standing: one hand on the ground, boots ploughing the stones */
  skid:{hip:.66,hz:-.10,lean:.66,L:[-.30,.46],Rf:[.34,-.40],hR:[.64,.88,-.06],hL:[-.24,.08,.66],blade:[.90,-.12,.42],bow:-.10},
  /* both feet planted, everything thrown forward into the arms */
  push:{hip:.86,hz:.04,lean:.30,L:[-.16,.42],Rf:[.20,-.50],hR:[.10,1.36,.70],hL:[-.06,1.30,.66],bow:-.06},
  /* the end of a cut that began behind his back: the whole body has followed the blade across */
  cut:{hip:.82,hz:.10,lean:.28,hy:-.18,tw:-.38,L:[-.18,.62],Rf:[.22,-.52],hR:[-.30,1.02,.62],hL:[-.52,.86,.30],blade:[-.86,.06,.50],bow:-.10,yaw:-.45},
  /* and back the other way, on the other foot: one cut is the beginning of the next */
  cutb:{hip:.84,hz:.09,lean:.24,hy:.20,tw:.38,L:[-.22,-.50],Rf:[.19,.60],hR:[.72,1.20,.36],hL:[-.50,1.00,-.10],blade:[.90,.18,.38],bow:-.10,yaw:.34},
  /* from the stones to the sky */
  rise:{hip:.98,hz:.06,lean:-.04,hy:.18,tw:.24,L:[-.14,.34],Rf:[.20,-.48],hR:[.42,1.90,.36],hL:[-.50,1.12,-.10],blade:[.28,.94,.12],bow:-.24,yaw:.10},
  /* in the way: arms wide, chest first */
  shield:{hip:.955,hz:.05,lean:-.06,L:[-.22,.20],Rf:[.22,-.18],hR:[.82,1.26,.16],hL:[-.82,1.26,.16],bow:-.10},
  /* straight through: both hands on the hilt, the whole of him behind the point */
  stab:{hip:.84,hz:.10,lean:.30,hy:-.10,tw:-.22,L:[-.18,.60],Rf:[.22,-.52],hR:[.10,1.06,.70],hL:[.0,.98,.55],two:1,blade:[0,.05,1],bow:-.06},
  /* folded round the wound */
  gut:{hip:.90,hz:-.06,lean:.40,L:[-.16,.22],Rf:[.18,-.16],hR:[.13,1.06,.30],hL:[-.13,1.00,.30],bow:.34},
  gutk:{hip:.58,hz:-.04,lean:.50,L:[-.17,.42],kneeR:[.16,-.12],hR:[.02,.72,.25],hL:[-.06,.66,.26],bow:.22},
  /* fists low, feet dug in: something is coming up through her */
  brace:{hip:.90,hz:0,lean:.20,hy:.12,tw:-.10,L:[-.25,.18],Rf:[.25,-.18],hR:[.44,.90,.20],hL:[-.44,.90,.20],bow:.30},
  /* and it is let out: chest up, fists thrown back and down */
  cry:{hip:.92,hz:.03,lean:.10,L:[-.30,.14],Rf:[.30,-.16],hR:[.52,.94,-.10],hL:[-.52,.94,-.10],bow:-.16},
  roar:{hip:.92,hz:.03,lean:-.14,L:[-.30,.14],Rf:[.30,-.16],hR:[.58,.98,-.16],hL:[-.58,.98,-.16],bow:-.40},
  /* a book held open in front of the heart */
  read:{hip:.985,hz:0,lean:.03,L:[-.13,.05],Rf:[.14,-.05],hR:[.228,1.12,.36],hL:[-.228,1.12,.36],bow:.42},
  /* something small held out to somebody */
  give:{hip:.98,hz:.02,lean:.10,L:[-.12,.10],Rf:[.14,-.10],hR:[.10,1.36,.62],hL:[-.22,.98,.10],bow:.06},
  /* a gargoyle on its ledge */
  perch:{hip:.46,hz:-.10,lean:.62,L:[-.34,.26],Rf:[.34,.22],hR:[.20,.10,.52],hL:[-.20,.10,.52],bow:-.20},
  /* as big as a house, and something small in its fist: held up to the light, swung round, let go */
  lift:{hip:.97,hz:0,lean:-.06,L:[-.24,.12],Rf:[.24,-.10],hR:[.34,2.02,.52],hL:[-.52,.98,.20],bow:-.45},
  /* held round the waist: legs hanging, both hands pushing at the fingers */
  caught:{hip:.985,hz:0,lean:.10,hy:0,L:[-.09,-.16],Rf:[.10,.12],hR:[.44,1.06,.40],hL:[-.44,1.06,.40],bow:-.22,br:.9},
  reach:{hip:.74,hz:.12,lean:.62,L:[-.28,.52],Rf:[.28,-.46],hR:[.16,.62,1.02],hL:[-.66,.86,-.10],bow:-.30},
  hoist:{hip:.96,hz:-.02,lean:-.10,L:[-.26,.16],Rf:[.26,-.14],hR:[.42,1.86,.62],hL:[-.62,1.02,.16],bow:-.35},
  wind:{hip:.88,hz:-.10,lean:-.20,L:[-.26,.44],Rf:[.30,-.40],hR:[.86,1.74,-.44],hL:[-.46,1.36,.62],bow:-.20,yaw:.55},
  snatch:{hip:.84,hz:.10,lean:.34,L:[-.26,.46],Rf:[.28,-.40],hR:[.10,1.62,1.02],hL:[-.62,1.10,-.16],bow:-.30},
  swing:{hip:.90,hz:.04,lean:.10,L:[-.30,.16],Rf:[.30,-.14],hR:[1.02,1.62,.22],hL:[-.62,1.18,.10],bow:-.05,yaw:-.30},
  hurl:{hip:.92,hz:.10,lean:.26,L:[-.24,.50],Rf:[.24,-.44],hR:[.10,1.72,.86],hL:[-.60,1.02,-.20],bow:-.35},
  /* the knee drawn up to the chest; and then the whole leg */
  cock:{lean:-.10,bow:.20,fl:{hip:.96,hz:-.04,lean:-.12,bow:.16,yaw:-.2,L:[-.10,-.10],R:[.10,.36],Rh:6.6,Rp:[.15,1,.6],Rt:[0,-.3,.9],hR:[.46,1.04,-.24],hL:[-.40,1.30,.26]}},
  kick:{lean:-.34,bow:.05,fl:{hip:.98,hz:.10,lean:-.40,bow:.04,yaw:-.35,L:[-.10,-.34],R:[.02,1.02],Rh:10.8,Rp:[.2,1,.3],Rt:[0,.8,.5],hR:[.62,1.06,-.40],hL:[-.62,1.24,-.10]}},
  /* the blade up behind his head, both hands on it, and all the time in the world */
  raise:{hip:1.12,hz:.0,lean:-.04,hy:.20,hx:.0,sd:.0,tw:.12,L:[-.15,.32],Rf:[.18,-.26],hR:[.10,2.12,.10],hL:[.04,2.02,.16],two:1,blade:[.10,.62,-.78],bow:.22},
  /* down on both feet from a great height, one fist in the stones, the blade flung out behind */
  crash:{hip:.60,hz:-.02,lean:.86,hy:.30,tw:-.30,L:[-.34,.42],Rf:[.36,-.30],hR:[.86,.98,-.34],hL:[-.14,.10,.56],blade:[.86,.34,-.42],bow:.30},
  /* falling on somebody, sword first */
  dive:{blade:[.38,.90,-.20],fl:{hip:1.06,hz:-.05,lean:.34,bow:.42,yaw:0,hy:.25,tw:.30,sd:0,hx:0,br:0,L:[-.18,.26],R:[.20,-.40],Rh:4.4,Rp:[.35,.1,1],Rt:[.1,-.9,-.35],hR:[.26,2.08,-.16],hL:[.12,1.98,-.06]}},
  /* arms open, chest to the sky */
  open:{hip:.985,hz:0,lean:-.22,L:[-.13,.05],Rf:[.14,-.06],hR:[.74,1.20,.02],hL:[-.74,1.20,.02],bow:-.42}};
/* the hips of somebody who stands straight are 1.16 legs up, not 1: everybody here had been standing with bent knees */
for(const n of['loom','garde','carry','gardu','bare','pant','wipe','spent','snarl','iai','skid','push','cut','cutb','rise','stab','shield','gut','brace','roar','cry','read','give','open','cock','kick']){const p=POSE[n],f=p.fl||p,h=f.hip??.97,d=h>.93?.150:h>.85?.128:h>.75?.095:.06;if(f.hip)f.hip+=d;for(const q of['hR','hL'])if(f[q]&&f[q][1]>.4)f[q]=[f[q][0],f[q][1]+d,f[q][2]]}
/* a pose as plain numbers, so that one can turn into another: the back knee is a foot far behind with the joint pushed down */
const flat=n=>n.fl||(n.fl={up:n.up,br:n.br||0,hy:n.hy||0,hip:n.hip,hz:n.hz,lean:n.lean,bow:n.bow,yaw:n.yaw||0,hx:n.hx||0,sd:n.sd||0,tw:n.tw||0,L:n.L,R:n.Rf||(n.kneeR?[n.kneeR[0]+.04,n.kneeR[1]-.50]:[0,0]),Rh:n.Rf?1:1.35,Rp:n.Rf?[n.Rf[0]*.5,.25,1]:[.12,-1,.42],Rt:n.Rf?[n.Rf[0]*.35,-.535,.9]:[0,-.86,-.2],hR:n.hR,hL:n.hL});
const mixN=(a,b,k)=>Array.isArray(a)?a.map((x,i)=>x+(b[i]-x)*k):a+(b-a)*k;const mixP=(a,b,k)=>{const o={};for(const q in b)o[q]=a[q]==null||b[q]==null?b[q]:mixN(a[q],b[q],k);return o};
export function pose(A,n,o={}){if(!n){if(A.ps)A.ps.out=o.t||.25;return}const pv=A.ps&&!A.ps.out&&A.ps.k>.5?A.ps.now:null;A.ps={n:POSE[n],to:flat(POSE[n]),fr:pv,k:pv?1:0,m:0,t:o.t??.45,o};if(o.t===0)A.ps.k=1;A.poseF=run;if(A.kat)A.kat.plant=null;return A.ps}
/* set down on one knee: the clip underneath only breathes */
export function kneel(A,t=.5,n){A.free();A.play(A.lay.Idle_Loop?'Idle_Loop':'Zombie_Idle_Loop',{force:true,fade:Math.max(.05,t*.6)});A.base='Idle_Loop';return pose(A,n||'broken',{t})}
/* what the body does when nobody has told it anything: A.stance={idle,walk}. Under every pose, over the clips that only stand or walk */
const STEP=/^(Walk|Jog)/;function under(dt,A){const S=A.stance;if(!S||!A.cur.lo||!A.cur.up)return;const l=A.cur.lo.n,u=A.cur.up.n;const g=f=>typeof f==='function'?f():f;const w=u!==l?null:l==='Idle_Loop'?g(S.idle):STEP.test(l)?g(S.walk):null;const nm=w&&A.noKat&&(w==='loom'||w==='garde')?'bare':w&&A.noKat?null:w;S.k=S.k??(nm?1:0);if(nm&&nm!==S.n){if(S.n&&S.k>.05&&!POSE[nm].up===!POSE[S.n].up){S.fr=S.now;S.m=0}else S.fr=null;if(!S.n||!POSE[nm].up===!POSE[S.n].up||S.k<.05)S.n=nm}const on=nm&&nm===S.n;S.k=Math.max(0,Math.min(1,S.k+(on?dt/.30:-dt/.16)));if(S.k<=0||!S.n){S.n=nm;return}if(A.ps&&!A.ps.out&&A.ps.k>=1)return;const src=POSE[S.n];let n=flat(src);if(S.fr){S.m=Math.min(1,S.m+dt/.35);n=mixP(S.fr,n,ease(S.m));if(S.m>=1)S.fr=null}S.now=n;solve(dt,A,src,n,ease(S.k),EO)}
const EO={};
function run(dt,A){if(A.lgN!=null&&!(A.ps&&!A.ps.out&&A.ps.k>=1))hips(dt,A);under(dt,A);const P=A.ps;if(!P){if(!A.stance)A.poseF=null;if(A.kat)A.kat.plant=null;return}if(P.out){P.k-=dt/P.out;if(P.k<=0){A.ps=null;if(!A.stance)A.poseF=null;if(A.kat)A.kat.plant=null;return}}else P.k=P.t?Math.min(1,P.k+dt/P.t):1;
  const src=P.n;let n=P.to;if(P.fr){P.m=P.t?Math.min(1,P.m+dt/P.t):1;n=mixP(P.fr,P.to,ease(P.m))}P.now=n;solve(dt,A,src,n,ease(clamp01(P.k)),P.o);P.o.on&&P.o.on(dt,A)}
/* feet go where the body goes, at the pace it goes, while the chest and the blade stay on whoever is in front. v: where he is going, metres per second */
export function loco(A,v,o={}){const sp=Math.hypot(v.x,v.z),fx=Math.sin(A.face),fz=Math.cos(A.face);let an=Math.atan2(-v.x*fz+v.z*fx,v.x*fx+v.z*fz),bk=0;if(Math.abs(an)>1.75){bk=1;an-=Math.sign(an)*Math.PI}A.lgT=Math.max(-1.25,Math.min(1.25,an))*(sp>.15?1:0);A.lgN=G.t;const run=sp>(A.lgR?1.9:2.3);A.lgR=run;A.loop(run?'Jog_Fwd_Loop':'Walk_Formal_Loop',{fade:o.fade||.28,ts:(bk?-1:1)*Math.max(.55,Math.min(2.1,sp/(run?2.6:1.02)))})}
function hips(dt,A){const w=G.t-(A.lgN??-9)<.12?A.lgT:0;A.lg=damp(A.lg||0,w,7,dt);const g=A.lg;if(Math.abs(g)<.02||!A.bones.Hips)return;const B=A.bones;A.g.updateMatrixWorld(true);q0.setFromAxisAngle(Y,-g);turn(A,B.Hips,q0);for(const[n,k]of[['Spine02',.40],['Spine01',.35],['Spine',.25]])if(B[n]){q0.setFromAxisAngle(Y,g*k);turn(A,B[n],q0)}}
/* he keeps a blade in his hand: from now on he also knows how to stand with it */
export function stance(A,o){A.stance=A.stance||{};Object.assign(A.stance,o);A.poseF=run}
/* a hand that holds something is not a ball joint. The forearm rolls until the thumb looks where the blade should go, as far as a forearm can; the wrist gives a little more; and what is still missing stays missing */
const fw=V(),pa=V(),pw=V(),nx=V();function wrist(A,B,g,w,k){const h=B.RightHand,e=B.RightForeArm;wp(e,b);wp(h,fw).sub(b).normalize();a.set(...g.d).transformDirection(h.matrixWorld);pa.copy(a).addScaledVector(fw,-a.dot(fw));pw.copy(w).addScaledVector(fw,-w.dot(fw));
  if(pa.lengthSq()>1e-5&&pw.lengthSq()>1e-5){pa.normalize();pw.normalize();let t=Math.atan2(nx.crossVectors(pa,pw).dot(fw),pa.dot(pw));t=Math.max(-1.45,Math.min(1.45,t))*k;/* the roll runs down the arm: part of it at the elbow, the rest at the hand */q0.setFromAxisAngle(fw,t*.55);turn(A,e,q0);q0.setFromAxisAngle(fw,t*.45);turn(A,h,q0);a.set(...g.d).transformDirection(h.matrixWorld)}
  const an=a.angleTo(w);if(an>.001){q0.setFromUnitVectors(a,w);const m=Math.min(an,1.12)/an*k;q0.slerp(I_,1-m);turn(A,h,q0)}}
function solve(dt,A,src,n,k,O){const B=A.bones;if(!B.Hips||!B.LeftUpLeg)return;A.g.updateMatrixWorld(true);A.g.getWorldQuaternion(q0);F.set(0,0,1).applyQuaternion(q0).setY(0).normalize();R.set(-F.z,0,F.x);
  const u=A._leg||(A._leg=(()=>{const h=wp(B.LeftUpLeg),e=wp(B.LeftLeg),f=wp(B.LeftFoot);return h.distanceTo(e)+e.distanceTo(f)})()/A.g.scale.y);const s=u*A.g.scale.y,ah=.075*s/.86*1.1;const o=A.pos;const at=(x,y,z)=>V(o.x,o.y+y*s,o.z).addScaledVector(R,x*s).addScaledVector(F,z*s);
  A.brP=(A.brP??(A.un?A.un.seed.value:0))+dt*(2.1+3.1*(n.br||0));const br=Math.sin(A.brP)*(.006+.017*(n.br||0));if(n.up){if(n.yawU)aim(A,'Spine01','Spine',dirv(0,1,.1),k*.3)}else{
  /* the hips come down first */const H=B.Hips,h0=wp(H),lf=A.brP*.23,t=at((n.hx||0)+Math.sin(lf)*.010,n.hip+br,n.hz+Math.sin(lf*.61+1)*.006);A.pp=A.pp||H.position.clone();const hw=h0.lerp(t,k);H.parent.worldToLocal(hw);H.position.copy(hw);H.updateMatrixWorld(true);const hy=(n.hy||0)*k;if(hy){q0.setFromAxisAngle(Y,-hy);turn(A,H,q0)}
  /* the back bends over them */const L=n.lean+br*2,yw=n.yaw||0;const sd=n.sd||0,tw=((n.tw||0)+Math.sin(lf*.83+2)*.022)*k;const d=(l,e=0,o_)=>dirv(Math.sin(yw)*.3+sd*e,Math.cos(l),Math.sin(l),o_);aim(A,'Hips','Spine02',d(L*.45,.6),k);aim(A,'Spine02','Spine01',d(L*.8,1),k);if(tw&&B.Spine01){q0.setFromAxisAngle(Y,-tw*.5);turn(A,B.Spine02,q0);q0.setFromAxisAngle(Y,-tw*.5);turn(A,B.Spine01,q0)}aim(A,'Spine01','Spine',d(L,.9),k);aim(A,'Spine','neck',d(L*1.05,.3),k);aim(A,'neck','Head',d(L*.75+Math.max(-.3,n.bow*.5),-.5),k);if(tw&&B.neck&&B.Head){q0.setFromAxisAngle(Y,tw*.45);turn(A,B.neck,q0);q0.setFromAxisAngle(Y,tw*.55);turn(A,B.Head,q0)}if(hy&&B.neck&&B.Head){q0.setFromAxisAngle(Y,hy*.45);turn(A,B.neck,q0);q0.setFromAxisAngle(Y,hy*.55);turn(A,B.Head,q0)}
  const hd=B.Head;if(hd){/* the face: up with bow<0, down with bow>0, unless somebody is being looked at */const lk=A.lookP?.25:1;q0.setFromAxisAngle(R,-0);hd.getWorldQuaternion(q0);b.set(0,0,1).applyQuaternion(q0);const el=Math.atan2(b.y,Math.hypot(b.x,b.z));const want=-(n.bow*lk);q0.setFromAxisAngle(a.crossVectors(F,Y).normalize(),want-el);q0.slerp(I_,1-k*(A.lookP?.55:.9));turn(A,hd,q0)}
  /* legs */const foot=(sd,x,z)=>{limb(A,sd+'UpLeg',sd+'Leg',sd+'Foot',at(x,0,z).setY(o.y+ah),dirv(x*.5,.25,1),k);aim(A,sd+'Foot',sd+'ToeBase',dirv(x*.35,-.535,.9),k)};foot('Left',...n.L);
  limb(A,'RightUpLeg','RightLeg','RightFoot',at(n.R[0],0,n.R[1]).setY(o.y+ah*n.Rh),dirv(...n.Rp),k);aim(A,'RightFoot','RightToeBase',dirv(...n.Rt),k);
  }/* arms */const hR=at(...n.hR),hL=n.hL?at(...n.hL):null;if(O.reach){hR.lerp(O.reach(1),O.rk??1);hL&&hL.lerp(O.reach(-1),O.rk??1)}
  limb(A,'RightArm','RightForeArm','RightHand',hR,dirv(.75,-.6,-.35),k);hL&&limb(A,'LeftArm','LeftForeArm','LeftHand',hL,dirv(-.75,-.6,-.35),k);
  const g=A.meta&&A.meta.grip;if(g&&(src.blade||O.blade)){const w=O.blade?O.blade():dirv(...src.blade).normalize();wrist(A,B,g,w,k);/* the other hand finds the hilt where it really is, a palm further down */if(src.two&&A.kat&&!A.noKat){const h=B.RightHand;b.set(...g.c).applyMatrix4(h.matrixWorld);a.set(...g.d).transformDirection(h.matrixWorld);const off=(A.palm||.075)*A.g.scale.y;const t=b.clone().addScaledVector(a,-.105);const el=wp(B.LeftForeArm);const back=t.clone().sub(el).normalize();limb(A,'LeftArm','LeftForeArm','LeftHand',t.addScaledVector(back,-off),dirv(-.6,-.8,-.1),k)}}
  if(A.kat)A.kat.plant=src.plant&&k>.35&&!A.noKat?{p:at(...src.plant),f:F.clone(),k:clamp01((k-.35)/.5)}:null}
