/* ================= the flat, painted like the reference: honey wood panelling, a pale painted floor, a warm ceiling,
   dark brown curtains under a pelmet, portraits in gilt frames, a red cloth on the table with a vase of white flowers ================= */
const FST={};
function fstPanelTex(){return canvasTex(1024,512,x=>{const pw=64;for(let i=0;i<1024/pw;i++){const g=x.createLinearGradient(i*pw,0,(i+1)*pw,0);const b=180+((i*37)%23)-10;
    g.addColorStop(0,`rgb(${b},${Math.round(b*.62)},${Math.round(b*.3)})`);g.addColorStop(.5,`rgb(${b+14},${Math.round((b+14)*.64)},${Math.round((b+14)*.32)})`);g.addColorStop(1,`rgb(${b-8},${Math.round((b-8)*.6)},${Math.round((b-8)*.29)})`);x.fillStyle=g;x.fillRect(i*pw,0,pw,512);
    x.strokeStyle='rgba(90,45,15,.18)';x.lineWidth=1;for(let k=0;k<6;k++){const xx=i*pw+8+Math.random()*(pw-16);x.beginPath();x.moveTo(xx,0);for(let y=0;y<=512;y+=32)x.lineTo(xx+Math.sin(y*.02+k)*3,y);x.stroke()}
    x.fillStyle='rgba(70,32,10,.55)';x.fillRect(i*pw,0,3,512)}
  x.fillStyle='rgba(255,220,160,.06)';x.fillRect(0,0,1024,512)})}
function fstFloorTex(){return canvasTex(512,512,x=>{x.fillStyle='#d7cca6';x.fillRect(0,0,512,512);for(let i=0;i<8;i++){x.fillStyle=`rgba(${120+i%3*10},${110+i%2*8},80,.08)`;x.fillRect(i*64,0,64,512);x.fillStyle='rgba(90,80,55,.35)';x.fillRect(i*64,0,2,512);
    for(let k=0;k<3;k++){const y=(i*97+k*170)%512;x.fillRect(i*64,y,64,2)}}for(let k=0;k<900;k++){x.fillStyle=`rgba(120,105,70,${Math.random()*.08})`;x.fillRect(Math.random()*512,Math.random()*512,3,1)}})}
function fstCeilTex(){return canvasTex(512,256,x=>{x.fillStyle='#c99a62';x.fillRect(0,0,512,256);for(let i=0;i<16;i++){x.fillStyle='rgba(110,60,25,.3)';x.fillRect(0,i*16,512,1.5);x.fillStyle=`rgba(255,230,180,${(i%3)*.03})`;x.fillRect(0,i*16+2,512,13)}})}
function fstPortrait(seed){return canvasTex(256,320,x=>{const g=x.createRadialGradient(128,140,20,128,160,200);g.addColorStop(0,['#5a6a52','#6a5e44','#4e5a60'][seed%3]);g.addColorStop(1,'#1e2218');x.fillStyle=g;x.fillRect(0,0,256,320);
  x.fillStyle='#14161e';x.beginPath();x.moveTo(60,320);x.bezierCurveTo(60,210,90,170,128,165);x.bezierCurveTo(166,170,196,210,196,320);x.fill();
  x.fillStyle=seed%2?'#d8b898':'#caa688';x.beginPath();x.ellipse(128,128,30,38,0,0,7);x.fill();x.fillStyle='#101218';x.beginPath();x.ellipse(128,104,38,30,0,Math.PI,0);x.fill();x.fillRect(90,100,14,60);x.fillRect(152,100,14,60);
  x.fillStyle='rgba(255,240,210,.08)';for(let k=0;k<300;k++)x.fillRect(Math.random()*256,Math.random()*320,2,2)})}
function fstApply(R){if(R.fst)return;R.fst=1;const M=R.mats,g=R.g,W=R.W,D=R.D,H=R.H;
  const pt=fstPanelTex();pt.wrapS=pt.wrapT=THREE.RepeatWrapping;pt.repeat.set(4,1);pt.anisotropy=8;const wallN=std({map:pt,color:0xb49c86,emissive:0x0a0603,roughness:.66});
  const ft=fstFloorTex();ft.wrapS=ft.wrapT=THREE.RepeatWrapping;ft.repeat.set(3,2);const floorN=std({map:ft,color:0x9c8a6c,emissive:0x000000,roughness:.78});g.traverse(o=>{if(!o.isMesh)return;if(o.material===M.wallM)o.material=wallN;else if(o.material===M.floorM)o.material=floorN});R.fstWall=wallN;R.fstFloor=floorN;
  /* ceiling boards instead of dark beams */
  g.traverse(o=>{if(!o.isMesh)return;const p=o.geometry.parameters||{};if(o.geometry.type==='BoxGeometry'&&Math.abs(p.width-.18)<.001&&Math.abs(p.height-.22)<.001&&o.position.y>H-.3)o.visible=false;
    if(o.geometry.type==='PlaneGeometry'&&Math.abs(o.position.y-(H-.01))<.02&&o.rotation.x>1.5){const ct=fstCeilTex();ct.wrapS=ct.wrapT=THREE.RepeatWrapping;ct.repeat.set(3,2);o.material=std({map:ct,color:0x9a7656,roughness:.85,emissive:0x050201});o.userData.ceil=1}});
  /* crown moulding and skirting all round */
  const dk=std({color:0x5a2e14,roughness:.55}),dk2=std({color:0x7a4220,roughness:.6});const B=(w,h,d,m,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.receiveShadow=true;g.add(o);return o};
  for(const[sx,sz,w,d]of[[0,-D+.06,W*2,.12],[0,D-.06,W*2,.12],[-W+.06,0,.12,D*2],[W-.06,0,.12,D*2]]){B(w,.24,d,dk,sx,H-.13,sz);B(w+(d<.2&&w>2?0:0),.1,d+.04,dk2,sx,H-.3,sz);B(w,.16,d,dk,sx,.08,sz)}
  /* dark brown curtains under a pelmet */
  const cuN=std({color:0x2e160c,roughness:.95,side:THREE.DoubleSide});R.cuN=cuN;for(const c of R.curt||[]){c.material=cuN;c.scale.y=1.08}B(3.4,.34,.22,std({color:0x5a2c14,roughness:.8}),.6,3.0,D-.14);
  /* portraits in gilt frames */
  const gold=std({color:0xc89a40,metalness:.75,roughness:.35,emissive:0x1a1004});const port=(x,y,z,ry,w,h,seed)=>{const fr=new THREE.Group();fr.position.set(x,y,z);fr.rotation.y=ry;g.add(fr);
    const pic=new THREE.Mesh(new THREE.PlaneGeometry(w,h),std({map:fstPortrait(seed),roughness:.7}));pic.position.z=.03;fr.add(pic);
    for(const[fw,fh,fx,fy]of[[w+.16,.08,0,h/2+.04],[w+.16,.08,0,-h/2-.04],[.08,h,-w/2-.04,0],[.08,h,w/2+.04,0]]){const b=new THREE.Mesh(new THREE.BoxGeometry(fw,fh,.06),gold);b.position.set(fx,fy,.03);fr.add(b)}};
  port(4.55,1.85,-D+.02,0,.62,.8,0);port(-W+.02,2.45,-.4,Math.PI/2,.5,.62,1);port(-1.55,2.4,-D+.02,0,.42,.54,2);
  /* the round table under a red cloth, white flowers in a vase */
  const cloth=new THREE.Mesh(new THREE.CylinderGeometry(.8,.92,.5,40,1,true),std({color:0xa8302a,roughness:.9,side:THREE.DoubleSide}));cloth.position.set(1.4,.56,-.2);g.add(cloth);
  const top=new THREE.Mesh(new THREE.CircleGeometry(.8,40),std({color:0xa8302a,roughness:.9}));top.rotation.x=-Math.PI/2;top.position.set(1.4,.815,-.2);g.add(top);
  const vase=new THREE.Mesh(new THREE.LatheGeometry([[0,0],[.07,.0],[.1,.08],[.09,.16],[.05,.22],[.06,.26],[0,.26]].map(([a,b])=>new THREE.Vector2(a,b)),20),std({color:0xe8eef2,roughness:.2,metalness:.05}));vase.position.set(1.15,.82,-.05);g.add(vase);
  for(let i=0;i<14;i++){const f=new THREE.Mesh(new THREE.IcosahedronGeometry(rand(.04,.065),1),std({color:i%5?0xf6f1ea:0xf0c8c8,roughness:.8}));f.position.set(1.15+rand(-.12,.12),1.12+rand(-.06,.1),-.05+rand(-.12,.12));g.add(f)}
  for(let i=0;i<6;i++){const l=new THREE.Mesh(new THREE.ConeGeometry(.02,.16,4),std({color:0x3a6a2a}));l.position.set(1.15+rand(-.1,.1),1.04,-.05+rand(-.1,.1));l.rotation.z=rand(-.8,.8);g.add(l)}
  /* the old hat hangs flat against the wall */
  if(R.hat){/* the old hat rests on the ottoman, upright: on the peg it stuck out of the wall */R.hat.position.set(-1.55,.44,.55);R.hat.rotation.set(0,.6,.12);R.hat.scale.setScalar(.6)}}
{const _r=opnRoom;opnRoom=function(){const fresh=!OPN.R;const R=_r.apply(this,arguments);if(fresh&&R){const go=()=>{try{fstApply(R)}catch(x){console.warn('fst',x)}try{brickApply(R)}catch(x){console.warn('brick',x)}};
  /* the plank textures land asynchronously (attic pack): wait for them, then paint over */
  const t0=performance.now();const wait=()=>{if(OPN.R!==R)return;if(ATC.done&&R.atcOK)setTimeout(go,400);else if(performance.now()-t0>9000)go();else setTimeout(wait,200)};wait()}return R}}
/* the wardrobe moulding and the light panelling look right with a warmer, brighter room */
{const _l=opnLights;opnLights=function(dt){_l.apply(this,arguments);const R=OPN.R;if(!R||!OPN.lit||OPN.dark)return;lampLights[0].position.copy(R.L(1.4,2.25,-.2));lampLights[0].intensity=Math.max(lampLights[0].intensity,1.3);lampLights[0].distance=11}}
/* tidy: the orange cubby shelf and the white book piles read as clutter */
{const _p=atc2Put;atc2Put=function(R,P,n){if(n==='wooden_display_shelves_01')return Promise.resolve(null);return _p.apply(this,arguments)}}
{const _t=opnTick;opnTick=function(dt){const r=_t.apply(this,arguments);const R=OPN.R;if(R&&R.cuN){/* the attic dressing recolours whatever curtain material it finds: keep ours brown */if(R.cuN.color.getHex()!==0x2e160c)R.cuN.color.setHex(0x2e160c);for(const c of R.curt||[])if(c.material!==R.cuN)c.material=R.cuN}if(R&&R.props&&ATC.done&&!R.pilesGone){R.pilesGone=1;for(const w of R.props){if(w.position.y>1)continue;for(const[px,pz]of[[-4.55,-2.95],[-4.1,-3.35],[-1.3,-3.05],[2.05,3.55],[-3.6,2.85]])if(Math.abs(w.position.x-px)<.2&&Math.abs(w.position.z-pz)<.2)w.visible=false}}return r}}

{const _d=atcDress;atcDress=function(R){const r=_d.apply(this,arguments);try{R.atcOK=1}catch(x){}return r}}
