/* ================= the flat in brick and wood, from the user's own texture packs =================
   castle_brick_02_red (walls, with its normal map) above a wainscot of timber planks, a timber plank floor and ceiling
   (modular_street_seating_timber). The canvases are built from those photos only; UVs are rewritten in metres
   so every wall piece lines up and bricks keep their real size. */
const BRK={img:{}};
function brkImg(n){if(BRK.img[n])return BRK.img[n];BRK.img[n]=new Promise(res=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>res(null);i.src='assets/'+n});return BRK.img[n]}
/* a 2 m wide x full-height wall tile: brick above, planks below, a dark chair rail between */
function brkWallTex(br,tb,H){const PX=256,w=2*PX,h=Math.round(H*PX);const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');
  const wain=1.05*PX;for(let yy=0;yy<h-wain+PX;yy+=PX)for(let xx=0;xx<w;xx+=PX)x.drawImage(br,xx,yy,PX,PX);
  x.fillStyle='rgba(30,12,6,.18)';x.fillRect(0,0,w,h-wain);
  /* vertical planks cut from the timber photo */
  const pw=Math.round(.15*PX);for(let i=0;i*pw<w;i++){x.save();x.beginPath();x.rect(i*pw,h-wain,pw,wain);x.clip();x.translate(i*pw+pw/2,h-wain/2);x.rotate(Math.PI/2);
    const sx=(i*137)%Math.max(1,tb.width-wain),sy=(i*71)%Math.max(1,tb.height-pw);x.drawImage(tb,sx,sy,wain,pw,-wain/2,-pw/2,wain,pw);x.restore();
    x.fillStyle=`rgba(${i%3?20:40},10,4,${.08+(i%4)*.04})`;x.fillRect(i*pw,h-wain,pw,wain);x.fillStyle='rgba(20,8,3,.6)';x.fillRect(i*pw,h-wain,2,wain)}
  x.fillStyle='#3a1c0c';x.fillRect(0,h-wain-10,w,12);x.fillStyle='rgba(255,210,150,.25)';x.fillRect(0,h-wain-10,w,2);
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t}
/* the brick normal map laid out exactly like the colour tile (flat on the wainscot) */
function brkWallNorm(bn,H){const PX=256,w=2*PX,h=Math.round(H*PX);const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');const wain=1.05*PX;
  x.fillStyle='rgb(128,128,255)';x.fillRect(0,0,w,h);for(let yy=0;yy<h-wain+PX;yy+=PX)for(let xx=0;xx<w;xx+=PX)x.drawImage(bn,xx,yy,PX,PX);x.fillStyle='rgb(128,128,255)';x.fillRect(0,h-wain-10,w,wain+10);
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t}
/* plank floor: 16 cm boards, staggered ends, each a different slice of the timber photo */
function brkFloorTex(tb,dark){const S=1024,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d');const pw=S/12.5;let k=0;
  for(let r=0;r*pw<S;r++){let xx=-((r*173)%300);while(xx<S){const L=260+((k*97)%240);x.save();x.beginPath();x.rect(xx,r*pw,L,pw);x.clip();const sx=(k*211)%Math.max(1,tb.width-L),sy=(k*59)%Math.max(1,tb.height-pw);
      x.drawImage(tb,sx,sy,Math.min(L,tb.width),pw,xx,r*pw,L,pw);x.fillStyle=`rgba(${dark?10:40},${dark?5:22},${dark?2:8},${.05+(k%5)*.035})`;x.fillRect(xx,r*pw,L,pw);x.restore();
      x.fillStyle='rgba(15,6,2,.7)';x.fillRect(xx,r*pw,2,pw);xx+=L;k++}x.fillStyle='rgba(15,6,2,.75)';x.fillRect(0,r*pw,S,2)}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t}
/* plane UVs in metres: u along the wall, v from the floor up (so pieces around the window line up) */
function brkMetreUV(o,tileW,H){const p=o.geometry.parameters||{};const w=p.width,h=p.height;if(!w||!h)return;const g=o.geometry.clone();const pos=g.attributes.position,uv=g.attributes.uv;
  const base=o.position.y-h/2;const along=Math.abs(Math.cos(o.rotation.y))>.5?o.position.x:o.position.z;const sgn=(o.rotation.y>1||o.rotation.y<-1)?-1:1;
  for(let i=0;i<pos.count;i++){const lx=pos.getX(i),ly=pos.getY(i);uv.setXY(i,(along*sgn+lx)/tileW,(base+ly+h/2)/H)}uv.needsUpdate=true;o.geometry=g}
async function brickApply(R){if(R.brick)return;R.brick=1;const[br,bn,tb,tn]=await Promise.all(['tx_brick.jpg','tx_brick_n.jpg','tx_timber.jpg','tx_timber_n.jpg'].map(brkImg));if(!br||!tb||OPN.R!==R)return;
  const H=R.H;const wt=brkWallTex(br,tb,H);const nt=bn?brkWallNorm(bn,H):null;
  const wallB=std({map:wt,color:0xd8c4b4,emissive:0x0c0603,roughness:.86,normalMap:nt||null});if(nt)wallB.normalScale=new THREE.Vector2(.7,.7);
  const ft=brkFloorTex(tb,false);ft.repeat.set(R.W*2/2.2,R.D*2/2.2);const tnt=tn?new THREE.Texture(tn):null;if(tnt){tnt.wrapS=tnt.wrapT=THREE.RepeatWrapping;tnt.repeat.set(R.W*2/1.2,R.D*2/1.2);tnt.needsUpdate=true}
  const floorB=std({map:ft,color:0xc8b49a,roughness:.62});
  const ct=brkFloorTex(tb,true);ct.repeat.set(R.W*2/2.6,R.D*2/2.6);const ceilB=std({map:ct,color:0x9a7a5e,roughness:.85});
  R.g.traverse(o=>{if(!o.isMesh)return;if(o.material===R.fstWall||o.material===R.mats.wallM){brkMetreUV(o,2,H);o.material=wallB}else if(o.material===R.fstFloor||o.material===R.mats.floorM)o.material=floorB;else if(o.userData.ceil)o.material=ceilB});
  R.brickM={wallB,floorB,ceilB}}
