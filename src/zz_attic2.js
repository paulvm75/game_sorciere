/* ================= the flat, furnished like a home: more Poly Haven pieces, a crafted wardrobe, a chandelier =================
   assets/attic2.wasm: chandelier, armchair, ottoman, commode, console, lantern, chess set, cushions, frames, suitcase,
   vase, display shelves, alarm clock, basket. Each piece is fitted to a real-world height and set on the floor. */
const ATC2={p:null};
function atc2Pack(){if(ATC2.p)return ATC2.p;ATC2.p=fetch('assets/attic2.wasm').then(r=>r.ok?r.arrayBuffer():null).then(b=>{if(!b)return null;const hl=new DataView(b).getUint32(0,true);
  return{b,o:4+hl,idx:JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,hl)))}}).catch(()=>null);return ATC2.p}
function atc2Put(R,P,n,x,y,z,ry,h,o){return atcModel(P,n).then(m=>{if(!m||OPN.R!==R)return null;m.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(m);const hh=bb.max.y-bb.min.y||1;const s=h?h/hh:1;
  const w=atcPut(R,m,x,y,z,ry,s);if(w){m.position.y-=bb.min.y;}if(o&&o.fn)o.fn(w,m);return w})}
/* the wardrobe, crafted: crown moulding, a carved arch, pilasters, bun feet, raised panels and brass on the doors */
function opnWardrobeHQ(R){if(R.wardHQ)return;R.wardHQ=1;const g=R.g,D=R.D,x0=.6,wz=-D+.2+.38;const wood=R.mats.woodM,dark=R.mats.darkW,brass=std({color:0xd4a64e,metalness:.85,roughness:.3,emissive:0x2a1a04});
  const B=(w,h,d,m,x,y,z,par)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;(par||g).add(o);return o};
  for(const[w,h,d,y]of[[2.02,.08,.92,2.72],[2.1,.06,.98,2.79],[1.98,.05,.9,2.66]])B(w,h,d,wood,x0,y,wz);
  const arch=new THREE.Mesh(new THREE.CylinderGeometry(.62,.62,.07,32,1,false,-Math.PI/2,Math.PI),wood);arch.rotation.x=Math.PI/2;arch.rotation.z=Math.PI/2;arch.scale.set(1,1,.42);arch.position.set(x0,2.82,wz+.4);g.add(arch);
  const fin=new THREE.Mesh(new THREE.SphereGeometry(.06,12,10),brass);fin.position.set(x0,3.1,wz+.4);g.add(fin);
  for(const sx of[-1,1]){B(.1,2.4,.1,wood,x0+sx*.93,1.3,wz+.36);B(.14,.1,.14,wood,x0+sx*.93,2.55,wz+.36);B(.14,.1,.14,wood,x0+sx*.93,.12,wz+.36);
    for(const dz of[-.3,.3]){const ft=new THREE.Mesh(new THREE.SphereGeometry(.07,12,8),dark);ft.scale.y=.7;ft.position.set(x0+sx*.82,.04,wz+dz);g.add(ft)}}
  for(const pv of R.doors||[]){const sx=pv.userData.sx;const L=-sx*.42;
    for(const[py,ph]of[[.42,1.05],[-.62,.6]]){const fr=(w,h,x,y)=>B(w,h,.025,wood,x,y,.045,pv);fr(.66,.04,L,py+ph/2);fr(.66,.04,L,py-ph/2);fr(.04,ph,L-.31,py);fr(.04,ph,L+.31,py);
      const rp=B(.5,ph-.18,.03,dark,L,py,.04,pv);rp.scale.z=1}
    for(const hy of[-.85,0,.85]){const hg=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,.12,10),brass);hg.position.set(sx*0-0,hy,.04);hg.position.x=0;pv.add(hg)}
    const esc=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,.01,14),brass);esc.rotation.x=Math.PI/2;esc.position.set(-sx*.76,-.12,.06);pv.add(esc)}}
async function atc2Build(R){if(R.atc2)return;R.atc2=1;const P=await atc2Pack();if(!P||OPN.R!==R)return;const W=R.W,D=R.D,H=R.H;
  const jobs=[
    atc2Put(R,P,'Chandelier_01',1.4,H-1.02,-.2,0,1,{fn:(w)=>{if(!w)return;for(const a of[0,2.09,4.19]){const s=glowSprite(0xffc070,.7,.75);s.position.set(1.4+Math.cos(a)*.32,H-.78,-.2+Math.sin(a)*.32);R.g.add(s);(R.chGlow=R.chGlow||[]).push(s)}}}),
    atc2Put(R,P,'ArmChair_01',-2.4,0,1.25,2.35,1.0),atc2Put(R,P,'Ottoman_01',-1.55,0,.55,.3,.42),
    atc2Put(R,P,'GothicCommode_01',W-.32,0,.45,-Math.PI/2,.92,{fn:()=>{atc2Put(R,P,'standing_picture_frame_01',W-.32,.92,-.1,-Math.PI/2-.3,.26);atc2Put(R,P,'alarm_clock_01',W-.3,.92,.95,-Math.PI/2+.4,.16);atc2Put(R,P,'antique_ceramic_vase_01',W-.32,.92,.45,0,.36)}}),
    atc2Put(R,P,'ClassicConsole_01',2.7,0,-D+.3,0,.82,{fn:()=>{atc2Put(R,P,'Lantern_01',2.25,.82,-D+.3,0,.42);atc2Put(R,P,'chess_set',3.05,.82,-D+.32,.2,.12)}}),
    atc2Put(R,P,'throw_pillows_01',W-.55,.48,-2.55,-Math.PI/2,.34),
    atc2Put(R,P,'hanging_picture_frame_01',-W+.04,2.45,-1.05,Math.PI/2,.62),atc2Put(R,P,'hanging_picture_frame_02',-W+.04,2.35,1.6,Math.PI/2,.5),
    atc2Put(R,P,'vintage_suitcase',.6,2.83,-D+.55,.1,.3),atc2Put(R,P,'wooden_display_shelves_01',-3.5,0,D-.32,Math.PI,1.7),
    atc2Put(R,P,'wicker_basket_02',-.15,0,-D+.45,.6,.3)];
  await Promise.all(jobs);
  /* a footprint for the new armchair and commode */
  const ox=OPN_F.x,oz=OPN_F.z,fy=R.fy;const cb=(x0,x1,z0,z1,h)=>{const b={x0:ox+x0,x1:ox+x1,z0:oz+z0,z1:oz+z1,h:fy+h,opn:1};boxes.push(b);try{camWalls.push(b)}catch(x){}R.box.push(b)};
  cb(-2.9,-1.9,.8,1.75,1);cb(W-.6,W,-.4,1.3,.95);cb(2.1,3.3,-D,-D+.55,.85);try{PM.hashN=-1}catch(x){}}
{const _r=opnRoom;opnRoom=function(){const fresh=!OPN.R;const R=_r.apply(this,arguments);if(fresh&&R){try{opnWardrobeHQ(R)}catch(x){console.warn('ward',x)}atc2Build(R).catch(x=>console.warn('atc2',x))}return R}}
{const _pi=playIntro;playIntro=function(){atc2Pack();return _pi.apply(this,arguments)}}
/* the chandelier flickers with the candles and goes out with them */
{const _t=opnTick;opnTick=function(dt){const r=_t.apply(this,arguments);const R=OPN.R;if(R&&R.chGlow){const t=OPN.clk||0;for(const s of R.chGlow){s.visible=!OPN.dark;s.material.opacity=.6+Math.sin(t*11+s.position.x*7)*.08}}return r}}
