/* ================= GRANDMOTHER'S HOUSE, a real building =================
   The flat used to be a grey slate box dropped on top of whatever roofs were there, with neighbours' mansards poking
   through the room. Now it is its own Haussmann building on the quay: cream stone, five floors, a clockmaker's shop on the
   ground floor ("Horlogerie"), a stone balcony along the top floor, and a zinc mansard roof that actually contains the flat.
   The two small buildings that stood there are removed (facade, roof, balconies, shops, colliders). */
const HOUSE={x:-55.7,front:-39.1,hf:15.6,on:0};
function houseHide(x0,x1,z0,z1){/* every building whose footprint touches the house goes, whole: facade vertices, roof pieces, colliders */
  const hits=[];for(const o of PM.bld||[]){const c=Math.cos(o.r||0),s=Math.sin(o.r||0),ex=Math.abs(c)*o.w/2+Math.abs(s)*o.d/2,ez=Math.abs(s)*o.w/2+Math.abs(c)*o.d/2;if(o.x+ex>x0&&o.x-ex<x1&&o.z+ez>z0&&o.z-ez<z1)hits.push(o)}
  const inside=(x,z,m)=>{for(const o of hits){const dx=x-o.x,dz=z-o.z,c=Math.cos(o.r||0),s=Math.sin(o.r||0);const u=dx*c-dz*s,w=dx*s+dz*c;if(Math.abs(u)<o.w/2+m&&Math.abs(w)<o.d/2+m)return o}return null};
  const fm=new Set(facadeMats||[]);scene.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||!fm.has(o.material))return;const p=o.geometry.attributes.position;if(!p)return;let ch=0;
    for(let i=0;i<p.count;i++){const b=inside(p.getX(i),p.getZ(i),.45);if(b){p.setXYZ(i,b.x,-60,b.z);ch=1}}if(ch){p.needsUpdate=true;o.geometry.computeBoundingSphere()}});
  const m4=new THREE.Matrix4(),pp=V3(),q=new THREE.Quaternion(),sc=V3(),Z=new THREE.Matrix4().makeScale(0,0,0);
  scene.traverse(o=>{if(!o.isInstancedMesh)return;let ch=0;for(let i=0;i<o.count;i++){o.getMatrixAt(i,m4);m4.decompose(pp,q,sc);if(sc.x===0&&sc.y===0)continue;o.localToWorld(pp);if(pp.y<-1)continue;
    const inRect=pp.x>x0-.3&&pp.x<x1+.3&&pp.z>z0-.3&&(pp.z<z1+.4||(pp.z<z1+1.7&&pp.y>2&&pp.y<6));if(inRect||inside(pp.x,pp.z,1.3)){o.setMatrixAt(i,Z);ch=1}}if(ch)o.instanceMatrix.needsUpdate=true});
  for(let i=boxes.length-1;i>=0;i--){const b=boxes[i];if(b.opn||b.house)continue;const cx=(b.x0+b.x1)/2,cz=(b.z0+b.z1)/2;if(b.h>3&&((b.x1>x0+.2&&b.x0<x1-.2&&b.z1>z0+.2&&b.z0<z1-.2)||inside(cx,cz,.3))){boxes.splice(i,1);try{const j=camWalls.indexOf(b);if(j>=0)camWalls.splice(j,1)}catch(x){}}}
  try{PM.hashN=-1}catch(x){}HOUSE.hidden=hits.length}
/* facade textures, painted once */
function houseFacadeTex(w,h,front){const W2=front?1024:768,H2=1024;return canvasTex(W2,H2,x=>{const sx=W2/w,sy=H2/h;
  const g=x.createLinearGradient(0,0,0,H2);g.addColorStop(0,'#e4d6b8');g.addColorStop(1,'#cdbb98');x.fillStyle=g;x.fillRect(0,0,W2,H2);
  x.strokeStyle='rgba(120,100,70,.28)';x.lineWidth=1.5;for(let y=0;y<H2;y+=sy*.45){x.beginPath();x.moveTo(0,y);x.lineTo(W2,y);x.stroke()}
  for(let r=0;r*sy*.45<H2;r++){const y=r*sy*.45;for(let xx=(r%2)*sx*.6;xx<W2;xx+=sx*1.2){x.beginPath();x.moveTo(xx,y);x.lineTo(xx,y+sy*.45);x.stroke()}}
  const gf=4.25,fl=2.85;/* ground floor: rusticated stone */x.fillStyle='rgba(150,130,95,.25)';x.fillRect(0,H2-gf*sy,W2,gf*sy);
  x.fillStyle='rgba(90,70,45,.5)';for(let y=H2-gf*sy;y<H2;y+=sy*.55)x.fillRect(0,y,W2,3);
  const nw=Math.max(2,Math.round(w/3.1));const win=(cx,cy,ww,hh,lit)=>{x.fillStyle='#bba98a';x.fillRect(cx-ww/2-6,cy-hh/2-10,ww+12,hh+16);
    const gl=x.createLinearGradient(0,cy-hh/2,0,cy+hh/2);if(lit){gl.addColorStop(0,'#ffd99a');gl.addColorStop(1,'#e0a050')}else{gl.addColorStop(0,'#3a4660');gl.addColorStop(1,'#1c2232')}x.fillStyle=gl;x.fillRect(cx-ww/2,cy-hh/2,ww,hh);
    x.strokeStyle='#efe6d2';x.lineWidth=4;x.strokeRect(cx-ww/2,cy-hh/2,ww,hh);x.beginPath();x.moveTo(cx,cy-hh/2);x.lineTo(cx,cy+hh/2);x.moveTo(cx-ww/2,cy-hh/6);x.lineTo(cx+ww/2,cy-hh/6);x.moveTo(cx-ww/2,cy+hh/6);x.lineTo(cx+ww/2,cy+hh/6);x.stroke();
    x.fillStyle='#d8c8a4';x.fillRect(cx-ww/2-14,cy-hh/2-22,ww+28,10);/* pediment */x.fillStyle='rgba(60,45,30,.35)';x.fillRect(cx-ww/2-8,cy+hh/2+4,ww+16,5)};
  for(let f=0;f<4;f++){const cy=H2-(gf+fl*f+fl*.52)*sy;for(let i=0;i<nw;i++){const cx=(i+.5)/nw*W2;win(cx,cy,sx*1.15,sy*1.95,Math.random()<.28)}
    if(f===0||f===3){x.fillStyle='#1a1816';const by=cy+sy*.98;x.fillRect(sx*.3,by,W2-sx*.6,4);for(let xx=sx*.3;xx<W2-sx*.3;xx+=7)x.fillRect(xx,by-sy*.85,2,sy*.85);x.fillRect(sx*.3,by-sy*.85,W2-sx*.6,4)}}
  /* string courses */x.fillStyle='#efe4cc';for(const yy of[gf,gf+fl,gf+fl*4])x.fillRect(0,H2-yy*sy-6,W2,9);
  if(front){/* the clockmaker's shop and the carriage door */const sy0=H2-gf*sy;x.fillStyle='#1f3a2e';x.fillRect(sx*.4,sy0+sy*.35,sx*7.2,sy*3.7);
    const sg=x.createLinearGradient(0,sy0+sy*1.3,0,H2);sg.addColorStop(0,'#ffe0a0');sg.addColorStop(1,'#c98840');x.fillStyle=sg;for(let k=0;k<3;k++)x.fillRect(sx*(.75+k*2.3),sy0+sy*1.25,sx*1.95,sy*2.6);
    x.strokeStyle='#d9b25a';x.lineWidth=3;for(let k=0;k<3;k++)x.strokeRect(sx*(.75+k*2.3),sy0+sy*1.25,sx*1.95,sy*2.6);
    x.fillStyle='#e8c46a';x.font=`600 ${Math.round(sy*.5)}px Georgia,serif`;x.textAlign='center';x.textBaseline='middle';x.fillText('HORLOGERIE',sx*4,sy0+sy*.8);
    /* carriage door, right of centre */const dx=W2/2+sx*1.2,dw=sx*2.2;x.fillStyle='#2a1a10';x.beginPath();x.moveTo(dx-dw/2,H2);x.lineTo(dx-dw/2,sy0+sy*1.4);x.arc(dx,sy0+sy*1.4,dw/2,Math.PI,0);x.lineTo(dx+dw/2,H2);x.fill();
    x.strokeStyle='#4a3020';x.lineWidth=5;x.stroke();x.fillStyle='#d9b25a';x.beginPath();x.arc(dx+dw*.32,sy0+sy*2.9,5,0,7);x.fill();
    x.fillStyle='#ffd27a';x.beginPath();x.arc(dx,sy0+sy*1.05,10,0,7);x.fill()}
  const v=x.createLinearGradient(0,0,0,H2);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(40,25,10,.18)');x.fillStyle=v;x.fillRect(0,0,W2,H2)})}
function houseBuild(R){if(R.house)return;const g=R.g,W=R.W,D=R.D,fy=R.fy,ow=W+.75,bz=-(D+.75),fz=D+.9;const grp=new THREE.Group();g.add(grp);R.house=grp;
  const box=(w,h,d,m,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;grp.add(o);return o};
  const stone=std({color:0xe9dcc0,roughness:.9}),corn=std({color:0xe6d9bc,roughness:.85}),zinc=std({color:0x56637a,roughness:.42,metalness:.55});try{phTag(zinc,'grey_roof_tiles',{c:.05})}catch(x){}
  const iron=std({color:0x15141a,roughness:.4,metalness:.7}),brick=std({color:0x9a4a36,roughness:.85});
  /* facades: front (river), sides, back */
  const fw=ow*2,fd=fz-bz;const fr=new THREE.Mesh(new THREE.PlaneGeometry(fw,fy),std({map:houseFacadeTex(fw,fy,true),roughness:.88}));fr.position.set(0,-fy/2,fz);grp.add(fr);
  const bk=new THREE.Mesh(new THREE.PlaneGeometry(fw,fy),std({map:houseFacadeTex(fw,fy,false),roughness:.9}));bk.position.set(0,-fy/2,bz);bk.rotation.y=Math.PI;grp.add(bk);
  for(const sx of[-1,1]){const sd=new THREE.Mesh(new THREE.PlaneGeometry(fd,fy),std({map:houseFacadeTex(fd,fy,false),roughness:.9}));sd.position.set(sx*ow,-fy/2,(fz+bz)/2);sd.rotation.y=sx*Math.PI/2;grp.add(sd)}
  const inner=box(fw-.06,fy-.2,fd-.06,std({color:0x2a2420,roughness:1}),0,-fy/2-.1,(fz+bz)/2);inner.castShadow=false;
  /* cornice and the stone balcony along the top floor */
  box(fw+.5,.32,fd+.5,corn,0,-.16,(fz+bz)/2);box(fw+.3,.14,fd+.3,corn,0,-.5,(fz+bz)/2);
  for(let i=0;i<=Math.round(fw/.16);i++)box(.035,.95,.035,iron,-fw/2+.08+i*.16*(fw-.16)/fw,.5,fz-.08);box(fw-.1,.05,.06,iron,0,.98,fz-.08);box(fw-.1,.04,.05,iron,0,.12,fz-.08);
  for(const sx of[-1,1]){for(let i=0;i<=Math.round((fz-D)/.16);i++)box(.035,.95,.035,iron,sx*(ow-.08),.5,D+.08+i*.16);box(.06,.05,fz-D,iron,sx*(ow-.08),.98,(fz+D)/2)}
  /* the zinc mansard: steep slopes on three sides, the front is the big window wall, a shallow top */
  const slope=(len,h,inset)=>{const s=new THREE.Shape();s.moveTo(-len/2,0);s.lineTo(len/2,0);s.lineTo(len/2-inset,h);s.lineTo(-len/2+inset,h);s.closePath();return new THREE.ShapeGeometry(s)};
  const H=R.H+.05,ins=.45;const mk=(geo,x,z,ry,tilt)=>{const m=new THREE.Mesh(geo,zinc);m.position.set(x,0,z);m.rotation.order='YXZ';m.rotation.y=ry;m.rotation.x=-tilt;m.castShadow=true;m.receiveShadow=true;grp.add(m);
    const b2=new THREE.Mesh(geo,std({color:0x2a2420,roughness:1,side:THREE.BackSide}));b2.position.copy(m.position);b2.rotation.copy(m.rotation);grp.add(b2);return m};
  const tilt=Math.atan2(ins,H),sl=Math.hypot(ins,H);
  mk(slope(fw,sl,ins*0),0,bz,Math.PI,tilt);for(const sx of[-1,1])mk(slope(fd-.9,sl,0),sx*ow,(D+bz)/2,sx*Math.PI/2,tilt);
  /* front wall (zinc) around the French window */
  {const wx=.6,ww=1.2,s0=.45,s1=2.85,zf=D+.14;const pane=(x0,x1,y0,y1)=>box(x1-x0,y1-y0,.16,zinc,(x0+x1)/2,(y0+y1)/2,zf);pane(-ow+ins,wx-ww-.06,0,H);pane(wx+ww+.06,ow-ins,0,H);pane(wx-ww-.06,wx+ww+.06,0,s0-.02);pane(wx-ww-.06,wx+ww+.06,s1+.04,H);
    /* a carved stone surround and a little pediment over the window */box(ww*2+.5,.16,.3,corn,wx,s1+.2,zf+.08);const pd=new THREE.Mesh(new THREE.CylinderGeometry(ww+.3,ww+.3,.25,24,1,false,-Math.PI/2,Math.PI),corn);pd.rotation.x=Math.PI/2;pd.rotation.z=Math.PI/2;pd.scale.set(1,1,.35);pd.position.set(wx,s1+.3,zf+.1);grp.add(pd)}
  /* shallow upper roof (terrasson) */
  {const top=new THREE.Mesh(new THREE.BoxGeometry(fw-ins*2+.1,.22,fd-.9-ins+.1),zinc);top.position.set(0,H+.1,(D+bz)/2+ins/2-.0);top.castShadow=true;grp.add(top);
    const ridge=new THREE.Mesh(new THREE.BoxGeometry(fw-ins*2-.3,.12,.18),std({color:0x8a97aa,metalness:.7,roughness:.3}));ridge.position.set(0,H+.26,(D+bz)/2);grp.add(ridge)}
  /* chimney stacks with pots */
  for(const cx of[-ow+1.6,ow-1.9]){box(1.1,1.8,.6,brick,cx,H+.9,bz+1.2);box(1.25,.14,.75,corn,cx,H+1.85,bz+1.2);for(const dx of[-.3,0,.3]){const pt=new THREE.Mesh(new THREE.CylinderGeometry(.09,.11,.38,10),std({color:0xb0603a,roughness:.8}));pt.position.set(cx+dx,H+2.1,bz+1.2);grp.add(pt)}}
  /* a lantern by the carriage door, a warm shop glow on the pavement */
  const lp=glowSprite(0xffc070,1.6,.7);lp.position.set(1.2,-fy+3.4,fz+.25);grp.add(lp);const sh=glowSprite(0xffb050,6,.25);sh.position.set(-2.5,-fy+1.8,fz+.6);grp.add(sh);
  /* colliders: the building below the flat, the balcony rail */
  const ox=OPN_F.x,oz=OPN_F.z;const cb=(x0,x1,z0,z1,h)=>{const b={x0:ox+x0,x1:ox+x1,z0:oz+z0,z1:oz+z1,h,opn:1,house:1};boxes.push(b);R.box.push(b)};
  cb(-ow,ow,bz,fz,fy-.15);cb(-ow,ow,fz-.14,fz+.02,fy+1);cb(-ow-.02,-ow+.12,D,fz,fy+1);cb(ow-.12,ow+.02,D,fz,fy+1);try{PM.hashN=-1}catch(x){}
  HOUSE.on=1}
/* where the house stands: the room sits inside its mansard, the front window over a top-floor balcony on the quay */
opnPickHome=function(){OPN_F.x=HOUSE.x;OPN_F.z=HOUSE.front-.9-4;return null};
{const _r=opnRoom;opnRoom=function(){const fresh=!OPN.R;if(fresh){OPN_F.x=HOUSE.x;OPN_F.z=HOUSE.front-.9-4;}const R=_r.apply(this,arguments);if(!fresh||!R)return R;
  try{const W=R.W,D=R.D;houseHide(OPN_F.x-W-1.2,OPN_F.x+W+1.2,OPN_F.z-D-2.2,OPN_F.z+D+1.5);
    /* the flat's floor is the top of the facade */
    const nf=HOUSE.hf+.05,d=nf-R.fy;R.g.position.y=nf;R.fy=nf;R.L=(x,y,z)=>V3(OPN_F.x+x,nf+y,OPN_F.z+z);for(const b of R.box)b.h+=d;
    R.wardrobe=R.L(.6,0,-D+.58);R.wardFront=R.L(.6,0,-D+.58+1.1);
    /* the old slate box, hip roof, chimney and iron balcony go: the house replaces them */
    R.g.traverse(o=>{if(!o.isMesh||!o.material||!o.material.color)return;const c=o.material.color.getHex();const gt=o.geometry.type;
      if(c===0x3a3e48||c===0x8a4a3a||c===0xa0603a||c===0x15161a||(gt==='ConeGeometry'&&o.geometry.parameters.radialSegments===4))o.visible=false});
    houseBuild(R)}catch(x){console.warn('house',x)}return R}}
/* the street door is the carriage door of the house */
opnStreetSpot=function(){const p=V3(HOUSE.x+1.2,0,HOUSE.front+3.2);p.y=groundAt(p.x,p.z,4);return{p,fz:HOUSE.front,bw:13}};
/* anything else that pokes into the house (a mansard from the row behind, a neighbour's dormer): hide every instance whose box overlaps the mansard */
function houseHideOverlap(R){const ow=R.W+.75,x0=OPN_F.x-ow+.3,x1=OPN_F.x+ow-.3,z0=OPN_F.z-(R.D+.75)+.3,z1=OPN_F.z+R.D+.9-.3,y0=R.fy-1.5,y1=R.fy+R.H+3;
  const m4=new THREE.Matrix4(),bb=new THREE.Box3(),Z=new THREE.Matrix4().makeScale(0,0,0);let n=0;
  scene.traverse(o=>{if(!o.isInstancedMesh||o.parent===R.g||(R.house&&o.parent===R.house))return;if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();let ch=0;
    for(let i=0;i<o.count;i++){o.getMatrixAt(i,m4);if(m4.elements[0]===0&&m4.elements[5]===0)continue;bb.copy(o.geometry.boundingBox).applyMatrix4(m4).applyMatrix4(o.matrixWorld);
      if(bb.max.x>x0&&bb.min.x<x1&&bb.max.z>z0&&bb.min.z<z1&&bb.max.y>y0&&bb.min.y<y1){o.setMatrixAt(i,Z);ch=1;n++}}if(ch)o.instanceMatrix.needsUpdate=true});return n}
{const _r=opnRoom;opnRoom=function(){const fresh=!OPN.R;const R=_r.apply(this,arguments);if(fresh&&R&&R.house){try{houseHideOverlap(R)}catch(x){console.warn('hide',x)}}return R}}
