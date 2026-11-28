/* ================= TOWER OF LONDON v2: the concentric castle as it stands, and the Warden's head rebuilt ================= */
function tolMats(){if(NZ.TM)return NZ.TM;const M=nzM();
  const rag=mkCanvas(256,256,x=>{x.fillStyle='#8c8476';x.fillRect(0,0,256,256);for(let r=0;r<16;r++)for(let c=0;c<8;c++){const w=rand(22,40),l=rand(110,160)|0;x.fillStyle=`rgb(${l},${l-6|0},${l-18|0})`;x.fillRect(c*32+(r%2)*14+rand(-3,3),r*16+1,w,14)}
    x.strokeStyle='rgba(30,26,20,.55)';x.lineWidth=1.5;for(let r=0;r<=16;r++){x.beginPath();x.moveTo(0,r*16);x.lineTo(256,r*16);x.stroke()}});
  const rT=rep(new THREE.CanvasTexture(rag),3,1);
  const tud=mkCanvas(256,256,x=>{x.fillStyle='#e8e0cc';x.fillRect(0,0,256,256);x.fillStyle='#1a1410';for(let i=0;i<=8;i++)x.fillRect(i*32-4,0,8,256);for(let j=0;j<=4;j++)x.fillRect(0,j*64-4,256,8);
    for(let i=0;i<8;i++)for(let j=0;j<4;j++){if((i+j)%2){x.beginPath();x.moveTo(i*32,j*64);x.lineTo(i*32+32,j*64+64);x.lineWidth=5;x.strokeStyle='#1a1410';x.stroke()}}x.fillStyle='rgba(255,200,120,.85)';for(let i=1;i<8;i+=2)x.fillRect(i*32+6,72,20,28)});
  NZ.TM={rag:phTag(std({map:rT,color:0xffffff,roughness:.92,envMapIntensity:.3,emissive:0x0a0806}),'castle_brick_02_red',{c:.05}),white:M.white,lead:M.lead,slate:M.slate,lawn:M.lawn,gold:M.gold,
    tudor:std({map:rep(new THREE.CanvasTexture(tud),1,1),roughness:.85,emissive:0x0e0a06}),wood:std({color:0x3a2616,roughness:.8}),gravel:M.gravel||std({color:0x6a6052,roughness:1}),iron:std({color:0x1a1a1e,roughness:.5,metalness:.7}),
    moat:std({color:0x31502c,roughness:1,envMapIntensity:.2}),red:std({color:0x7a1c1c,roughness:.7})};return NZ.TM}
/* crenellated walk on top of a wall segment */
function tolCren(G,list,x0,z0,x1,z1,y,t){const L=Math.hypot(x1-x0,z1-z0),n=Math.floor(L/1.3);for(let i=0;i<n;i++){const k=(i+.5)/n;list.push({x:lerp(x0,x1,k),z:lerp(z0,z1,k),y,r:Math.atan2(x1-x0,z1-z0),t:t||.9})}}
function tolWall(G,T,cr,x0,z0,x1,z1,h,th,col){const cx=(x0+x1)/2,cz=(z0+z1)/2,L=Math.hypot(x1-x0,z1-z0);const ax=Math.abs(x1-x0)>Math.abs(z1-z0);
  const w=ax?L:th,d=ax?th:L;const m=nzBox(G,w,h,d,cx,0,cz,T.rag,col!==false);tolCren(G,cr,x0,z0,x1,z1,h,th);return m}
function tolRound(G,T,cr,x,z,r,h,cap){nzCyl(G,r,r*1.06,h,x,0,z,T.rag,18);boxes.push({x0:x-r*.8,x1:x+r*.8,z0:z-r*.8,z1:z+r*.8,h:h,nz:1});nzLot(x-r*.7,x+r*.7,z-r*.7,z+r*.7,h,0);
  for(let k=0;k<12;k++){const a=k/12*TAU;cr.push({x:x+Math.cos(a)*(r-.2),z:z+Math.sin(a)*(r-.2),y:h,r:-a,t:.7})}if(cap)nzCone(G,r*.95,r*1.6,x,h,z,T.lead,16,0)}
function tolSquare(G,T,cr,x,z,w,d,h){nzBox(G,w,h,d,x,0,z,T.rag,true);tolCren(G,cr,x-w/2,z-d/2,x+w/2,z-d/2,h);tolCren(G,cr,x-w/2,z+d/2,x+w/2,z+d/2,h);tolCren(G,cr,x-w/2,z-d/2,x-w/2,z+d/2,h);tolCren(G,cr,x+w/2,z-d/2,x+w/2,z+d/2,h)}
function nzTower(G){const M=nzM(),T=tolMats();const cx=224,cz=-9870;NZ.green=V3(206,0,-9852);const cr=[],win=[],slits=[];
  /* the moat: a sunken lawn all round, and Tower Wharf on the Thames side */
  c2plane(G,84,84,cx,.02,cz,T.moat);c2plane(G,68,68,cx,.035,cz,T.gravel);
  /* outer curtain wall with its bastions; the south side opens at St Thomas's Tower (Traitors' Gate) and the Byward gate */
  const O=33;tolWall(G,T,cr,cx-O,cz-O,cx+O,cz-O,6.5,2);tolWall(G,T,cr,cx-O,cz-O,cx-O,cz+O-8,6.5,2);tolWall(G,T,cr,cx+O,cz-O,cx+O,cz+O,6.5,2);
  tolWall(G,T,cr,cx-O+8,cz+O,cx-8,cz+O,6.5,2);tolWall(G,T,cr,cx+6,cz+O,cx+O,cz+O,6.5,2);
  tolRound(G,T,cr,cx-O,cz-O,4.2,8);tolRound(G,T,cr,cx+O,cz-O,4.2,8);tolRound(G,T,cr,cx+O,cz+O,3.4,8);/* Legge's Mount, Brass Mount, Develin */
  /* Byward Tower: twin drum gatehouse at the south-west corner */
  for(const s of[-1,1])tolRound(G,T,cr,cx-O+4+s*4.2,cz+O,2.4,11,true);c2box(G,8,3,4,cx-O+4,8,cz+O,T.rag,false);
  /* St Thomas's Tower over Traitors' Gate, with its timber-framed upper floor and the black water arch */
  nzBox(G,14,6,5,cx-1,0,cz+O+1,T.rag,true);c2box(G,14,4,5,cx-1,6,cz+O+1,T.tudor,false);nzCone(G,8.5,3,cx-1,10,cz+O+1,T.slate,4,0);
  {const a=new THREE.Mesh(new THREE.CircleGeometry(3.4,24,0,Math.PI),new THREE.MeshBasicMaterial({color:0x06080a}));a.position.set(cx-1,0.05,cz+O+3.55);G.add(a);
    const gt=new THREE.Mesh(new THREE.PlaneGeometry(6.6,3.3),new THREE.MeshBasicMaterial({map:canvasTex(64,32,x=>{x.fillStyle='rgba(0,0,0,0)';x.clearRect(0,0,64,32);x.fillStyle='#202428';for(let i=0;i<8;i++)x.fillRect(i*8+3,0,2,32);for(let j=0;j<4;j++)x.fillRect(0,j*8+3,64,2)}),transparent:true}));gt.position.set(cx-1,1.65,cz+O+3.6);G.add(gt)}
  /* inner curtain wall and its towers */
  const I=26;tolWall(G,T,cr,cx-I,cz-I,cx+I,cz-I,10,2.2);tolWall(G,T,cr,cx-I,cz-I,cx-I,cz+I,10,2.2);tolWall(G,T,cr,cx+I,cz-I,cx+I,cz+I,10,2.2);
  tolWall(G,T,cr,cx-I,cz+I,cx-13,cz+I,10,2.2);tolWall(G,T,cr,cx-5,cz+I,cx+I,cz+I,10,2.2);
  /* Bloody Tower: the gate into the inner ward, portcullis raised */
  nzBox(G,3,13,7,cx-14.5,0,cz+I,T.rag,true);nzBox(G,3,13,7,cx-3.5,0,cz+I,T.rag,true);c2box(G,8,5.5,7,cx-9,7.5,cz+I,T.rag,false);tolCren(G,cr,cx-16,cz+I-3.5,cx-2,cz+I-3.5,13);tolCren(G,cr,cx-16,cz+I+3.5,cx-2,cz+I+3.5,13);
  {const pc=new THREE.Mesh(new THREE.PlaneGeometry(7.4,1.6),new THREE.MeshBasicMaterial({map:canvasTex(64,16,x=>{x.clearRect(0,0,64,16);x.fillStyle='#1c1e22';for(let i=0;i<10;i++)x.fillRect(i*6.4+2,0,2,16);x.fillRect(0,5,64,2)}),transparent:true,side:THREE.DoubleSide}));pc.position.set(cx-9,6.6,cz+I+3.55);G.add(pc)}
  tolRound(G,T,cr,cx-I,cz+I,2.8,13,true);/* Bell Tower */tolRound(G,T,cr,cx+4,cz+I,4,12);/* Wakefield */tolRound(G,T,cr,cx+I,cz+I,3.4,12);/* Salt */
  tolRound(G,T,cr,cx+I,cz-I,3.6,12);/* Martin */tolRound(G,T,cr,cx-I,cz-I,3.6,12);/* Devereux */tolSquare(G,T,cr,cx-I,cz-10,5,9,12);/* Beauchamp */
  tolSquare(G,T,cr,cx+I,cz-6,5,6,11.5);tolSquare(G,T,cr,cx+I,cz+6,5,6,11.5);/* Constable, Broad Arrow */tolSquare(G,T,cr,cx-6,cz-I,5,5,11.5);tolSquare(G,T,cr,cx+6,cz-I,5,5,11.5);/* Flint, Bowyer, Brick */
  /* Tower Green and the scaffold memorial, the chapel of St Peter ad Vincula, the Queen's House */
  c2plane(G,16,15,cx-12,.045,cz+6,T.lawn);
  {const ring=new THREE.Mesh(new THREE.CylinderGeometry(1.8,1.8,.15,24),std({color:0x9ab4c0,roughness:.05,metalness:.2,transparent:true,opacity:.7}));ring.position.set(cx-12,.2,cz+6);G.add(ring);
    const cu=new THREE.Mesh(new THREE.TorusGeometry(1.1,.08,8,24),std({color:0xd8e4f0,roughness:.1,metalness:.3}));cu.rotation.x=Math.PI/2;cu.position.set(cx-12,.6,cz+6);G.add(cu)}
  nzBox(G,12,6.5,6,cx-11,0,cz-12,T.rag,true);{const r=new THREE.Mesh(new THREE.CylinderGeometry(0,4.6,3.2,4,1),T.slate);r.rotation.y=Math.PI/4;r.scale.set(1.45,1,.72);r.position.set(cx-11,8.1,cz-12);G.add(r)}
  nzBox(G,3,10.5,3,cx-17.5,0,cz-12,T.rag,true);nzCone(G,1.3,2.6,cx-17.5,10.5,cz-12,T.lead,6,0);
  nzBox(G,6,7,10,cx-21,0,cz-2,T.tudor,true);{const r=new THREE.Mesh(new THREE.CylinderGeometry(0,4.2,3.4,4,1),T.slate);r.rotation.y=Math.PI/4;r.scale.set(.85,1,1.4);r.position.set(cx-21,8.7,cz-2);G.add(r)}
  /* Waterloo Block, home of the Jewel House: a long gothic range with battlements */
  nzBox(G,26,9,6,cx+3,0,cz-21,T.rag,true);tolCren(G,cr,cx-10,cz-24,cx+16,cz-24,9);tolCren(G,cr,cx-10,cz-18,cx+16,cz-18,9);for(let k=0;k<6;k++)nzCone(G,.5,2.2,cx-9+k*4.8,9,cz-17.9,T.rag,6,0);
  {const jh=new THREE.Mesh(new THREE.PlaneGeometry(3,3.6),new THREE.MeshBasicMaterial({color:0xffd890}));jh.position.set(cx+3,1.8,cz-17.96);G.add(jh);nzGlow(G,0xffd070,6,.35,cx+3,2.2,cz-17.5)}
  /* the White Tower: Caen stone, pilaster buttresses, Norman windows, three square turrets and one round, lead cupolas with gilded vanes */
  const wx=cx+8,wz=cz-6,WW=19,WD=16,WH=21;nzBox(G,WW,WH,WD,wx,0,wz,T.white,true);
  for(const s of[-1,1]){for(let k=-2;k<=2;k++){c2box(G,.8,WH,.6,wx+k*WW/5,0,wz+s*(WD/2+.3),T.white,false)}for(let k=-1;k<=1;k++)c2box(G,.6,WH,.8,wx+s*(WW/2+.3),0,wz+k*WD/4,T.white,false)}
  tolCren(G,cr,wx-WW/2,wz-WD/2,wx+WW/2,wz-WD/2,WH,1.2);tolCren(G,cr,wx-WW/2,wz+WD/2,wx+WW/2,wz+WD/2,WH,1.2);tolCren(G,cr,wx-WW/2,wz-WD/2,wx-WW/2,wz+WD/2,WH,1.2);tolCren(G,cr,wx+WW/2,wz-WD/2,wx+WW/2,wz+WD/2,WH,1.2);
  for(const [a,b,round] of[[-1,-1,0],[1,-1,1],[-1,1,0],[1,1,0]]){const tx=wx+a*WW/2,tz=wz+b*WD/2;if(round){nzCyl(G,2.3,2.3,WH+5,tx,0,tz,T.white,16)}else nzBox(G,3.8,WH+5,3.8,tx,0,tz,T.white,false);
    const cup=new THREE.Mesh(new THREE.SphereGeometry(2.1,16,10,0,TAU,0,Math.PI/2),T.lead);cup.scale.y=1.35;cup.position.set(tx,WH+5,tz);G.add(cup);const sp=new THREE.Mesh(new THREE.ConeGeometry(.35,2.8,8),T.lead);sp.position.set(tx,WH+8.8,tz);G.add(sp);
    const vane=new THREE.Mesh(new THREE.PlaneGeometry(1.1,.7),std({color:0xd8a840,metalness:.9,roughness:.3,side:THREE.DoubleSide}));vane.position.set(tx+.5,WH+10.4,tz);G.add(vane);const ball=new THREE.Mesh(new THREE.SphereGeometry(.22,8,6),T.gold);ball.position.set(tx,WH+10.2,tz);G.add(ball)}
  for(const [fx,fz,ry] of[[0,1,0],[0,-1,Math.PI],[1,0,Math.PI/2],[-1,0,-Math.PI/2]]){const len=fx?WD:WW;for(const y of[7.5,13.5])for(let k=0;k<4;k++){const t=(k+.5)/4-.5;win.push({x:wx+fx*(WW/2+.02)+(fx?0:t*len*.8),z:wz+fz*(WD/2+.02)+(fz?0:t*len*.8),y,ry})}}
  /* the timber stair up to the first-floor door, as built in the 11th century */
  {const st=new THREE.Group();st.position.set(wx-4,0,wz+WD/2+3.5);G.add(st);for(let k=0;k<10;k++){const s=new THREE.Mesh(new THREE.BoxGeometry(2.4,.25,.7),T.wood);s.position.set(k*.6,k*.55+.2,0);st.add(s)}
    const roof=new THREE.Mesh(new THREE.BoxGeometry(7,.2,2.8),T.wood);roof.position.set(2.8,6.4,0);roof.rotation.z=-.55;st.add(roof)}
  /* windows, arrow slits, battlements, all instanced */
  const winTex=canvasTex(32,48,x=>{x.fillStyle='#0c0a10';x.beginPath();x.moveTo(4,48);x.lineTo(4,16);x.arc(16,16,12,Math.PI,0);x.lineTo(28,48);x.fill();x.fillStyle='rgba(255,190,110,.75)';x.fillRect(10,22,4,22);x.fillRect(18,22,4,22)});
  const wm=new THREE.InstancedMesh(new THREE.PlaneGeometry(1.6,2.4),new THREE.MeshBasicMaterial({map:winTex,alphaTest:.5}),win.length);const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),Y=V3(0,1,0);
  win.forEach((w,i)=>{q.setFromAxisAngle(Y,w.ry);m4.compose(V3(w.x,w.y,w.z),q,V3(1,1,1));wm.setMatrixAt(i,m4)});wm.instanceMatrix.needsUpdate=true;G.add(wm);
  const ci=new THREE.InstancedMesh(new THREE.BoxGeometry(.75,1,1),T.rag,cr.length);cr.forEach((c,i)=>{q.setFromAxisAngle(Y,c.r);m4.compose(V3(c.x,c.y+.5,c.z),q,V3(1,1,c.t||.9));ci.setMatrixAt(i,m4)});ci.instanceMatrix.needsUpdate=true;ci.castShadow=true;G.add(ci);
  /* cannons on the wharf and a pair of Yeoman sentry boxes */
  for(let k=0;k<5;k++){const c=new THREE.Group();c.position.set(cx-18+k*9,0,cz+O+7);G.add(c);const b=new THREE.Mesh(new THREE.CylinderGeometry(.22,.32,2.4,10),T.iron);b.rotation.x=Math.PI/2-.15;b.position.y=.8;c.add(b);for(const s of[-1,1]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.5,.5,.12,12),T.wood);w.rotation.z=Math.PI/2;w.position.set(s*.4,.5,-.3);c.add(w)}}
  for(const s of[-1,1]){nzBox(G,1.4,2.8,1.4,cx-O+4+s*6.5,0,cz+O+4,T.red,true);nzCone(G,1.2,1,cx-O+4+s*6.5,2.8,cz+O+4,T.slate,4)}
  /* lamps along the ward */
  for(const [x,z] of[[cx-6,cz+10],[cx-18,cz-4],[cx+2,cz+12],[cx+18,cz+12],[cx-4,cz-8]])nzGlow(G,0xffc070,4,.45,x,3.2,z);
  /* the ravens, as before */
  const rv=std({color:0x0c0c10,roughness:.6});for(let k=0;k<7;k++){const r=new THREE.Group();const b=new THREE.Mesh(new THREE.SphereGeometry(.3,6,5),rv);b.scale.set(.7,.6,1.4);r.add(b);for(const s of[-1,1]){const w=new THREE.Mesh(new THREE.PlaneGeometry(.9,.4),std({color:0x0c0c10,side:THREE.DoubleSide}));w.position.x=s*.5;w.rotation.x=-Math.PI/2;r.add(w);r.userData['w'+s]=w}
    r.userData.a=k/7*TAU;r.userData.r=rand(9,16);r.userData.y=rand(24,34);r.userData.s=rand(.4,.7);G.add(r);NZ.ravens.push(r)}
  NZ.anim.push(dt=>{const t=performance.now()*.001;for(const r of NZ.ravens){const u=r.userData;u.a+=dt*u.s*(NZ.scatter?3:1);if(NZ.scatter)u.r=Math.min(60,u.r+dt*8);r.position.set(wx+Math.cos(u.a)*u.r,u.y+Math.sin(t*2+u.a)*1.5,wz+Math.sin(u.a)*u.r);r.rotation.y=-u.a;const f=Math.sin(t*14+u.a*5)*.6;u['w-1'].rotation.z=f;u['w1'].rotation.z=-f}});
  NZ.mapP.push([cx,cz])}

/* ================= the Warden's head: a spectral Yeoman Warder, Tudor bonnet, ruff, beard, a jaw that speaks ================= */
function wdMat(col,alpha){return new THREE.ShaderMaterial({uniforms:{uT:{value:0},uC:{value:new THREE.Color(col)},uA:{value:alpha==null?.62:alpha},uK:{value:0}},transparent:true,depthWrite:true,side:THREE.FrontSide,
  vertexShader:'varying vec3 vN;varying vec3 vV;varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);vV=cameraPosition-w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:'uniform float uT;uniform vec3 uC;uniform float uA;uniform float uK;varying vec3 vN;varying vec3 vV;varying vec3 vW;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}'+
    'void main(){vec3 N=normalize(vN),V=normalize(vV);float fr=pow(1.-abs(dot(N,V)),2.2);float lam=.35+.65*max(dot(N,normalize(vec3(.3,.8,.6))),0.);float band=smoothstep(.9,1.,fract(vW.y*.35-uT*.5));float fl=.92+.08*h(vec2(floor(uT*14.),floor(vW.y*6.)));'+
    'vec3 c=uC*lam*fl+uC*fr*1.4+vec3(.75,1.,.85)*fr*fr*.6+uC*band*.35+vec3(1.)*uK*fr;gl_FragColor=vec4(c,min(1.,uA*(.82+fr*.18)+band*.05));}'})}
function wdSculpt(R){const g=new THREE.SphereGeometry(R,72,56);const P=g.attributes.position,v=V3();const gs=(x,c,w)=>Math.exp(-((x-c)*(x-c))/(w*w));
  for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i);const n=v.clone().normalize();const x=n.x,y=n.y,z=n.z;let d=0;const fz=Math.max(0,z);
    d+=.16*gs(y,.32,.07)*Math.max(0,1-Math.abs(x)/.75)*fz;/* brow ridge */
    for(const s of[-1,1])d-=.26*gs(x,s*.33,.15)*gs(y,.13,.12)*fz;/* eye sockets */
    d+=.42*gs(x,0,.085)*Math.max(0,Math.min(1,(.18-y)/.35))*(y>-.33?1:gs(y,-.33,.05))*fz;/* nose */
    for(const s of[-1,1])d+=.1*gs(x,s*.5,.14)*gs(y,-.03,.1)*fz;/* cheekbones */
    for(const s of[-1,1])d-=.08*gs(x,s*.45,.12)*gs(y,-.35,.1)*fz;/* hollow cheeks */
    d-=.09*gs(y,-.47,.025)*Math.max(0,1-Math.abs(x)/.32)*fz;/* mouth line */
    d+=.12*gs(x,0,.25)*gs(y,-.74,.1)*fz;/* chin */
    let sx=.9,sy=1.22;v.set(n.x*R*sx*(1+d),n.y*R*sy*(1+d*.4),n.z*R*(1+d));if(y<-.45)v.x*=1-(-.45-y)*.35;P.setXYZ(i,v.x,v.y,v.z)}
  g.computeVertexNormals();return g}
function epTowerSpirit(){if(NZQ.spirit)return NZQ.spirit;const g=new THREE.Group();g.position.set(226,-12,-9864);NZ.g.add(g);
  const skin=wdMat(0x2ee07c,.9),dark=wdMat(0x0a3a1c,.95),hat=wdMat(0x1a6a3a,.92),ruffM=wdMat(0x9affc8,.7),beardM=wdMat(0x40c070,.88);for(const m of[skin,dark,hat,beardM]){m.transparent=false}const R=3;
  const head=new THREE.Mesh(wdSculpt(R),skin);g.add(head);
  /* ears */for(const s of[-1,1]){const e=new THREE.Mesh(new THREE.SphereGeometry(.7,12,10),skin);e.scale.set(.35,1,.6);e.position.set(s*R*.92,.1,-.1);g.add(e)}
  /* eyes: dark sockets, burning irises */const eyes=[];for(const s of[-1,1]){const h=new THREE.Mesh(new THREE.SphereGeometry(.42,14,10),dark);h.position.set(s*.95,.42,2.45);h.scale.z=.6;g.add(h);
    const ir=new THREE.Mesh(new THREE.SphereGeometry(.2,10,8),new THREE.MeshBasicMaterial({color:0xc8ffd8}));ir.position.set(s*.95,.42,2.7);g.add(ir);const e=glowSprite(0x9affb0,2.2,.95,false);e.position.set(s*.95,.42,2.95);g.add(e);eyes.push(e)}
  /* a furrowed brow over the eyes */for(const s of[-1,1]){const cu=new THREE.CatmullRomCurve3([V3(s*.3,.95,2.75),V3(s*.9,1.12,2.62),V3(s*1.5,.98,2.3)]);g.add(new THREE.Mesh(new THREE.TubeGeometry(cu,10,.13,6,false),beardM))}
  /* moustache and full beard */const beard=new THREE.Group();g.add(beard);
  for(const s of[-1,1]){const cu=new THREE.CatmullRomCurve3([V3(0,-.82,2.95),V3(s*.6,-.9,2.9),V3(s*1.15,-1.05,2.6),V3(s*1.45,-.8,2.25)]);const m=new THREE.Mesh(new THREE.TubeGeometry(cu,16,.17,8,false),beardM);beard.add(m);const tip=new THREE.Mesh(new THREE.ConeGeometry(.17,.5,8),beardM);tip.position.set(s*1.5,-.62,2.2);tip.rotation.z=-s*.6;beard.add(tip)}
  for(let k=0;k<70;k++){const a=(k/69-.5)*2.5;const l=rand(1.6,2.8)*(1-Math.abs(a)*.25);const c=new THREE.Mesh(new THREE.ConeGeometry(rand(.22,.4),l,6),beardM);c.rotation.x=Math.PI+rand(-.2,.25);c.rotation.z=a*.3+rand(-.1,.1);const rr=rand(1.85,2.2);c.position.set(Math.sin(a)*rr,-1.7-l*.35+Math.cos(a)*.35+rand(-.15,.15),Math.cos(a)*rr+.15);beard.add(c)}
  /* the jaw: a dark mouth that opens when the Tower speaks */const mouth=new THREE.Mesh(new THREE.SphereGeometry(.6,14,8),dark);mouth.scale.set(1.15,.28,.4);mouth.position.set(0,-1.38,2.72);g.add(mouth);
  /* Tudor bonnet: flat crown, broad brim, ribbon of rosettes */const bon=new THREE.Group();bon.position.y=R*1.22*.62;bon.rotation.x=-.08;g.add(bon);
  const crown=new THREE.Mesh(new THREE.CylinderGeometry(3.05,2.75,1.6,40),hat);crown.position.y=1;bon.add(crown);const top=new THREE.Mesh(new THREE.CylinderGeometry(3.15,3.05,.35,40),hat);top.position.y=1.9;bon.add(top);
  const brim=new THREE.Mesh(new THREE.CylinderGeometry(4.1,4.25,.22,48),hat);brim.position.y=.15;bon.add(brim);const band=new THREE.Mesh(new THREE.TorusGeometry(2.85,.16,8,40),ruffM);band.rotation.x=Math.PI/2;band.position.y=.42;bon.add(band);
  for(let k=0;k<12;k++){const a=k/12*TAU;const r=new THREE.Mesh(new THREE.SphereGeometry(.24,8,6),k%3===0?wdMat(0xc8ffd8,.8):ruffM);r.position.set(Math.cos(a)*2.95,.45,Math.sin(a)*2.95);bon.add(r)}
  /* Tudor ruff: a pleated collar */{const N=96,seg=6,pos=[],idx=[];for(let i=0;i<=N;i++){const a=i/N*TAU;const w=Math.sin(a*24)*.28;for(let j=0;j<=seg;j++){const t=j/seg;const r=1.9+t*2.4;const y=-4.15+w*(t)+Math.sin(t*Math.PI)*.2;pos.push(Math.cos(a)*r,y,Math.sin(a)*r)}}
    for(let i=0;i<N;i++)for(let j=0;j<seg;j++){const a=i*(seg+1)+j,b=a+seg+1;idx.push(a,b,a+1,b,b+1,a+1)}const rg=new THREE.BufferGeometry();rg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));rg.setIndex(idx);rg.computeVertexNormals();
    const rm=ruffM.clone();rm.side=THREE.DoubleSide;g.add(new THREE.Mesh(rg,rm))}
  g.traverse(o=>{if(o.isMesh)o.renderOrder=7});const aura=glowSprite(0x60ff90,18,.25,false);g.add(aura);const mats=[skin,dark,hat,ruffM,beardM];
  const sp={g,eyes,mouth,aura,y:-12,ty:-12,charge:0};NZ.anim.push(dt=>{sp.y+=(sp.ty-sp.y)*Math.min(1,dt*1.2);const t=performance.now()*.001;g.position.y=sp.y+Math.sin(t*1.1)*.5;g.visible=sp.y>-11;if(!g.visible)return;
    g.rotation.y=Math.atan2(P.pos.x-g.position.x,P.pos.z-g.position.z)*.6;for(const m of mats){m.uniforms.uT.value=t;m.uniforms.uK.value=sp.charge}
    const talk=(typeof VO!=='undefined'&&VO.src)||NZQ.quiz?Math.max(0,Math.sin(t*9))*(.6+.4*Math.sin(t*3.7)):0;mouth.scale.y=.28+talk*.9;beard.position.y=-talk*.35;
    for(const e of eyes){e.scale.setScalar(2.2+sp.charge*5+Math.sin(t*20)*sp.charge*.6)}aura.material.opacity=.2+sp.charge*.3;
    if(Math.random()<.35)SM.emit(V3(g.position.x+rand(-3,3),g.position.y-4,g.position.z+rand(-2,2)),{c0:0x60ff90,c1:0x02140a,s0:1.5,s1:4,life:1.4,a:.25,up:-1,speed:.6})});
  NZQ.spirit=sp;return sp}
