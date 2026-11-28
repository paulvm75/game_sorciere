/* ================= POLISH: real street furniture from the asset pack, Paris café life, Métro entrances, London kit ================= */
/* ---------- Paris lamps: the cast-iron Polyhaven lamp, with the glow, cone and pool of light kept ---------- */
function pmLampFlush(lamps,parent){if(!lamps.length)return;const P0=parent||scene;
  asPlace('ph_street_lamp_01',lamps.map(l=>({x:l[0],y:0,z:l[1],ry:Math.random()*TAU})),P0,{h:5.3,env:.8});
  const lp=new Float32Array(lamps.length*3);lamps.forEach((l,i)=>{lp[i*3]=l[0];lp[i*3+1]=4.95;lp[i*3+2]=l[1]});const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.BufferAttribute(lp,3));
  P0.add(new THREE.Points(lg,new THREE.PointsMaterial({size:4.2,color:0xffb860,map:glowTex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending})));
  CITY_PARENT=P0;instanced(new THREE.PlaneGeometry(8,8),new THREE.MeshBasicMaterial({map:glowTex,color:0x4a2c12,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}),lamps,(o,l)=>{o.position.set(l[0],.3,l[1]);o.rotation.set(-Math.PI/2,0,0)});CITY_PARENT=null}
/* ---------- café terraces: marble bistro tables and woven chairs under the awnings ---------- */
function pmTerraces(P0){const T=(PM.terr||[]).filter(t=>t.P===P0&&!t.done);if(!T.length)return;const tables=[],chairs=[];
  for(const t of T){t.done=1;const n=Math.max(1,Math.floor(t.w/3.2));const c=Math.cos(t.r),s=Math.sin(t.r);for(let k=0;k<n;k++){const u=(k+.5)/n-.5;const x=t.x+c*u*t.w*.8,z=t.z-s*u*t.w*.8;tables.push([x,z]);
      for(const a of[-1,1])chairs.push([x+c*a*.62,z-s*a*.62,t.r+(a>0?-Math.PI/2:Math.PI/2)+rand(-.3,.3)])}}
  const M4=new THREE.Matrix4(),Q=new THREE.Quaternion(),Y=V3(0,1,0);const I=(g,m,a,f)=>{const im=new THREE.InstancedMesh(g,m,a.length);a.forEach((p,i)=>{im.setMatrixAt(i,f(p))});im.instanceMatrix.needsUpdate=true;im.castShadow=true;P0.add(im)};
  const marble=PM.marM||(PM.marM=std({color:0xe8e2d8,roughness:.3,metalness:.05})),iron=PM.ironM||(PM.ironM=std({color:0x1c2a22,roughness:.4,metalness:.7})),rattan=PM.ratM||(PM.ratM=std({color:0x9a6a34,roughness:.8}));
  I(new THREE.CylinderGeometry(.34,.34,.04,16),marble,tables,p=>M4.makeTranslation(p[0],.74,p[1]));I(new THREE.CylinderGeometry(.03,.05,.72,6),iron,tables,p=>M4.makeTranslation(p[0],.37,p[1]));I(new THREE.CylinderGeometry(.22,.22,.03,10),iron,tables,p=>M4.makeTranslation(p[0],.02,p[1]));
  const seat=new THREE.BoxGeometry(.42,.06,.42);seat.translate(0,.46,0);const back=new THREE.BoxGeometry(.42,.42,.05);back.translate(0,.7,-.2);const legs=new THREE.BoxGeometry(.38,.46,.38);legs.translate(0,.23,0);
  for(const [g,m] of[[seat,rattan],[back,rattan],[legs,iron]])I(g,m,chairs,p=>{Q.setFromAxisAngle(Y,p[2]);return M4.compose(V3(p[0],0,p[1]),Q,V3(1,g===legs?1:1,1))});
  /* a warm spill of light from each terrace */
  for(const t of T)if(Math.random()<.5){const g=glowSprite(0xffb060,5,.25);g.position.set(t.x,1.6,t.z);P0.add(g)}}
/* ---------- Guimard Métro entrances and green newspaper kiosks ---------- */
function pmMetro(P0,x,z,ry){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;P0.add(g);const grn=PM.guiM||(PM.guiM=std({color:0x2e5a3a,roughness:.35,metalness:.65})),amb=PM.ambM||(PM.ambM=new THREE.MeshBasicMaterial({color:0xffa040}));
  /* the stair opening and its railing */const hole=new THREE.Mesh(new THREE.PlaneGeometry(2.4,4.4),new THREE.MeshBasicMaterial({color:0x050404}));hole.rotation.x=-Math.PI/2;hole.position.y=.07;g.add(hole);
  for(let k=0;k<7;k++){const st=new THREE.Mesh(new THREE.BoxGeometry(2.3,.05,.5),std({color:0x3a3632,roughness:.9}));st.position.set(0,.06-k*.02,1.6-k*.55);g.add(st)}
  const rail=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0);const r=new THREE.Mesh(new THREE.BoxGeometry(.06,.06,L),grn);r.position.set((x0+x1)/2,1,(z0+z1)/2);r.rotation.y=Math.atan2(x1-x0,z1-z0);g.add(r);
    const n=Math.floor(L/.3);for(let k=0;k<=n;k++){const b=new THREE.Mesh(new THREE.CylinderGeometry(.02,.02,1,4),grn);b.position.set(lerp(x0,x1,k/n),.5,lerp(z0,z1,k/n));g.add(b)}};
  rail(-1.25,-2.2,-1.25,2.2);rail(1.25,-2.2,1.25,2.2);rail(-1.25,-2.2,1.25,-2.2);
  /* the two swan-neck stems with their orange lamps, and the METROPOLITAIN plate */
  for(const s of[-1,1]){const cu=new THREE.CatmullRomCurve3([V3(s*1.3,0,2.2),V3(s*1.3,1.6,2.25),V3(s*1.25,2.8,2.35),V3(s*.95,3.4,2.5),V3(s*.6,3.25,2.6)]);g.add(new THREE.Mesh(new THREE.TubeGeometry(cu,20,.07,8,false),grn));
    const b=new THREE.Mesh(new THREE.SphereGeometry(.17,12,10),amb);b.scale.y=1.5;b.position.set(s*.55,3.05,2.62);g.add(b);const gl=glowSprite(0xff9a30,2.2,.8);gl.position.copy(b.position);g.add(gl)}
  const sign=new THREE.Mesh(new THREE.PlaneGeometry(1.9,.32),new THREE.MeshBasicMaterial({map:PM.metroTex||(PM.metroTex=canvasTex(256,44,x=>{x.fillStyle='#e8d690';x.fillRect(0,0,256,44);x.strokeStyle='#2e5a3a';x.lineWidth=4;x.strokeRect(2,2,252,40);x.fillStyle='#2e5a3a';x.font='bold 26px Georgia,serif';x.textAlign='center';x.textBaseline='middle';x.fillText('METROPOLITAIN',128,24)})),side:THREE.DoubleSide}));
  sign.position.set(0,2.75,2.3);g.add(sign);const w=Math.abs(Math.cos(ry))>.5;boxes.push({x0:x-(w?1.4:2.4),x1:x+(w?1.4:2.4),z0:z-(w?2.4:1.4),z1:z+(w?2.4:1.4),h:1.1,pm:1})}
function pmKiosk(P0,x,z){const g=new THREE.Group();g.position.set(x,0,z);P0.add(g);const grn=PM.guiM;const body=new THREE.Mesh(new THREE.CylinderGeometry(1.4,1.4,2.6,6),grn);body.position.y=1.3;g.add(body);
  const paper=new THREE.Mesh(new THREE.CylinderGeometry(1.42,1.42,1.2,6,1,true),std({map:PM.newsTex||(PM.newsTex=canvasTex(256,64,x=>{for(let i=0;i<10;i++){x.fillStyle=['#f0e8d0','#d02030','#203a80','#f0c030','#e8e8e8'][i%5];x.fillRect(i*25.6,4,24,56);x.fillStyle='#222';x.fillRect(i*25.6+3,10,18,3)}})),roughness:.8,emissive:0x221810}));paper.position.y=1.5;g.add(paper);
  const dome=new THREE.Mesh(new THREE.ConeGeometry(1.75,1.2,6),grn);dome.position.y=3.2;g.add(dome);const top=new THREE.Mesh(new THREE.SphereGeometry(.18,8,6),PM.ambM);top.position.y=3.9;g.add(top);const gl=glowSprite(0xffc070,3,.4);gl.position.y=2.4;g.add(gl);
  boxes.push({x0:x-1.4,x1:x+1.4,z0:z-1.4,z1:z+1.4,h:3.8,pm:1})}
/* statues guarding the bridge ends, benches between the plane trees */
function pmDress(P0){pmTerraces(P0);PM.dressN=(PM.dressN||0)+1;const region=PM.dressN;
  const spots=region===1?[[-112,-128,0],[-92,272,Math.PI/2],[14,46,0],[-160,50,0],[-60,-44,0]]:[[-262,46,0],[-278,-46,Math.PI],[22,-58,Math.PI/2],[-136,-128,0],[300,-60,0],[-300,60,0]];
  for(const [x,z,ry] of spots){let ok=null;for(let k=0;k<20&&!ok;k++){const a=k*1.7,d=k*.9;const X=x+Math.cos(a)*d,Z=z+Math.sin(a)*d;if(validSpot(X,Z,3)&&!pmOnStreet(X,Z,null,.5)&&X>WB.x0+8&&X<WB.x1-8)ok=[X,Z]}
    if(!ok)continue;pmMetro(P0,ok[0],ok[1],ry);const kx=ok[0]+Math.cos(ry)*4.6,kz=ok[1]-Math.sin(ry)*4.6;if(validSpot(kx,kz,1.6))pmKiosk(P0,kx,kz)}
  const st=[];for(const bx of BRIDGES){if(bx===-126||bx===108||bx===-262||PM['st'+bx])continue;if(bx<WB.x0||bx>WB.x1)continue;PM['st'+bx]=1;for(const s of[-1,1])for(const t of[-1,1]){const x=bx+s*(BRW+1.6),z=t*(RIVER+3.2);st.push({x,y:2.2,z,ry:t>0?Math.PI:0});
      const p=new THREE.Mesh(new THREE.BoxGeometry(1.8,2.2,1.8),pmStoneM());p.position.set(x,1.1,z);P0.add(p);boxes.push({x0:x-.9,x1:x+.9,z0:z-.9,z1:z+.9,h:2.2,pm:1})}}
  if(st.length)asPlace('ph_gothic_statue',st,P0,{h:2.8,tint:0xd8d0c0});
  const bn=[];for(const s of PM.streets){if(s.w<9)continue;const P=s.p;for(let i=0;i<P.length-1;i++){const ax=P[i][0],az=P[i][1],bx=P[i+1][0],bz=P[i+1][1];const L=Math.hypot(bx-ax,bz-az),dx=(bx-ax)/L,dz=(bz-az)/L;
      for(let t=13.5;t<L-6;t+=27)for(const sd of[-1,1]){const x=ax+dx*t+dz*sd*(s.w/2+.9),z=az+dz*t-dx*sd*(s.w/2+.9);if(Math.abs(z)<40||pmOnStreet(x,z,s,.3)||!validSpot(x,z,.6))continue;if(PM.benchAt&&PM.benchAt.has((x|0)+','+(z|0)))continue;(PM.benchAt=PM.benchAt||new Set()).add((x|0)+','+(z|0));
        bn.push({x,y:0,z,ry:Math.atan2(dx,dz)+(sd>0?-Math.PI/2:Math.PI/2)})}}}
  if(bn.length)asPlace('ph_painted_wooden_bench',bn,P0,{h:.95})}

/* ================= LONDON KIT: K6 phone boxes, pillar boxes, black cabs, Tower wharf props, lanterns and gates ================= */
function lkK6(G,x,z,ry){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry||0;G.add(g);const red=NZ.k6M||(NZ.k6M=std({color:0xb01818,roughness:.35,metalness:.2}));
  const glass=NZ.k6G||(NZ.k6G=new THREE.MeshBasicMaterial({map:canvasTex(64,128,x=>{x.fillStyle='#b01818';x.fillRect(0,0,64,128);for(let r=0;r<8;r++)for(let c=0;c<3;c++){x.fillStyle='rgba(255,236,180,.85)';x.fillRect(6+c*18,8+r*14,14,11)}})}));
  const body=new THREE.Mesh(new THREE.BoxGeometry(1,2.4,1),red);body.position.y=1.3;g.add(body);for(let k=0;k<4;k++){const p=new THREE.Mesh(new THREE.PlaneGeometry(.72,1.7),glass);const a=k*Math.PI/2;p.position.set(Math.sin(a)*.505,1.25,Math.cos(a)*.505);p.rotation.y=a;g.add(p)}
  const base=new THREE.Mesh(new THREE.BoxGeometry(1.12,.16,1.12),red);base.position.y=.08;g.add(base);const top=new THREE.Mesh(new THREE.BoxGeometry(1.1,.3,1.1),red);top.position.y=2.62;g.add(top);
  const dome=new THREE.Mesh(new THREE.CylinderGeometry(.55,.55,1.1,16,1,false,0,Math.PI),red);dome.rotation.z=Math.PI/2;dome.rotation.y=Math.PI/2;dome.scale.set(.42,1,1);dome.position.y=2.77;g.add(dome);
  const sign=new THREE.Mesh(new THREE.BoxGeometry(1.06,.18,1.06),new THREE.MeshBasicMaterial({color:0xfff2d8}));sign.position.y=2.4;g.add(sign);boxes.push({x0:x-.6,x1:x+.6,z0:z-.6,z1:z+.6,h:3,nz:1})}
function lkPillar(G,x,z){const red=NZ.k6M;const c=new THREE.Mesh(new THREE.CylinderGeometry(.32,.34,1.3,16),red);c.position.set(x,.65,z);G.add(c);const cap=new THREE.Mesh(new THREE.SphereGeometry(.36,16,8,0,TAU,0,Math.PI/2),red);cap.scale.y=.6;cap.position.set(x,1.3,z);G.add(cap);
  const b=new THREE.Mesh(new THREE.CylinderGeometry(.36,.38,.12,16),std({color:0x111111,roughness:.5}));b.position.set(x,.06,z);G.add(b);const sl=new THREE.Mesh(new THREE.BoxGeometry(.3,.05,.05),std({color:0x111111}));sl.position.set(x,1.05,z+.33);G.add(sl);boxes.push({x0:x-.35,x1:x+.35,z0:z-.35,z1:z+.35,h:1.4,nz:1})}
function lkCab(G,x,z,ry){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;G.add(g);const blk=NZ.cabM||(NZ.cabM=std({color:0x0a0a0c,roughness:.15,metalness:.6,envMapIntensity:1.4})),win=NZ.cabW||(NZ.cabW=std({color:0x1a2a3a,roughness:.05,metalness:.8})),chr=NZ.cabC||(NZ.cabC=std({color:0xd0d4d8,roughness:.2,metalness:1}));
  const body=new THREE.Mesh(new THREE.BoxGeometry(1.75,.8,4.4),blk);body.position.y=.75;g.add(body);const hood=new THREE.Mesh(new THREE.BoxGeometry(1.6,.25,1.3),blk);hood.position.set(0,1.25,1.5);hood.rotation.x=.12;g.add(hood);
  const cab=new THREE.Mesh(new THREE.BoxGeometry(1.62,.85,2.6),win);cab.position.set(0,1.55,-.35);g.add(cab);const roof=new THREE.Mesh(new THREE.BoxGeometry(1.66,.1,2.5),blk);roof.position.set(0,2,-.35);g.add(roof);
  const taxi=new THREE.Mesh(new THREE.BoxGeometry(.6,.18,.25),new THREE.MeshBasicMaterial({color:0xffc020}));taxi.position.set(0,2.15,.6);g.add(taxi);const tg=glowSprite(0xffc020,1.4,.6);tg.position.set(0,2.2,.6);g.add(tg);
  const gr=new THREE.Mesh(new THREE.BoxGeometry(1.2,.4,.06),chr);gr.position.set(0,.85,2.22);g.add(gr);for(const s of[-1,1]){const hl=new THREE.Mesh(new THREE.CircleGeometry(.16,12),new THREE.MeshBasicMaterial({color:0xfff2d0}));hl.position.set(s*.62,.95,2.21);g.add(hl);
    for(const zz of[1.4,-1.4]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.36,.36,.24,14),std({color:0x111,roughness:.8}));w.rotation.z=Math.PI/2;w.position.set(s*.86,.36,zz);g.add(w)}}
  const c=Math.abs(Math.cos(ry))>.5;boxes.push({x0:x-(c?1:2.3),x1:x+(c?1:2.3),z0:z-(c?2.3:1),z1:z+(c?2.3:1),h:2.2,nz:1})}
{const _nl=nzLondon;nzLondon=function(G){const r=_nl.apply(this,arguments);try{
  /* the old plain red boxes give way to proper K6 kiosks with pillar boxes beside them */
  G.children.forEach(o=>{if(o.isInstancedMesh&&o.geometry.parameters&&((o.geometry.parameters.width===1.1&&o.geometry.parameters.height===2.6)||(o.geometry.parameters.width===.9&&o.geometry.parameters.height===.9)))o.visible=false});
  for(let x=-216;x<=216;x+=72)for(const z of[-9648,-9756,-9864,-9972]){const px=x+16.4,pz=z+4;if(validSpot(px,pz,.2)){lkK6(G,px,pz,0);if(validSpot(px+1.6,pz,.3))lkPillar(G,px+1.6,pz)}}
  /* black cabs along the streets and the Embankment */
  let n=0;for(let i=-2;i<=11&&n<26;i++)for(let j=0;j<8&&n<26;j++){const x=-162+i*36+18+(j%2?-1.6:1.6),z=-9600-j*42+rand(-8,8);if(Math.abs(z-TH_Z)<TH_W+4)continue;if(!validSpot(x,z,1.2))continue;lkCab(G,x,z,j%2?Math.PI:0);n++}
  for(const [x,z] of[[-140,-9824],[-60,-9826],[40,-9824],[110,-9826]])if(validSpot(x,z,1.2))lkCab(G,x,z,Math.PI/2);
  /* Tower wharf: barrels and crates by the cannons, lanterns on the inner walls, the Byward gate swung open */
  const cx=224,cz=-9870;const props=[];for(let k=0;k<10;k++)props.push({x:cx-22+k*3.4+rand(-.5,.5),y:0,z:cz+44+rand(-1,1),ry:rand(0,TAU)});asPlace('ph_barrel_01',props.slice(0,6),G,{h:1.1});asPlace('ph_wooden_crate_01',props.slice(6),G,{h:.8});
  const lan=[];for(const [x,z,ry] of[[cx-15,cz+24.8,0],[cx-3,cz+24.8,0],[cx+24.8,cz-6,Math.PI/2],[cx+24.8,cz+6,Math.PI/2],[cx-24.8,cz-10,-Math.PI/2],[cx+2,cz-24.8,Math.PI],[cx+12,cz-24.8,Math.PI]])lan.push({x,y:4.2,z,ry});asPlace('ph_street_lamp_02',lan,G,{h:1.4});for(const l of lan)nzGlow(G,0xffc070,3,.5,l.x,4.9,l.z);
  asPlace('ph_large_iron_gate',[{x:cx-33-2.2,y:0,z:cz+35.5,ry:1.2},{x:cx-24.8+1.8,y:0,z:cz+35.5,ry:-1.2}],G,{h:4.2,tint:0x404448})}catch(x){console.warn('london kit',x)}return r}}
