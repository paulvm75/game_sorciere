/* ================= GRANDMOTHER'S ATTIC, REAL: Poly Haven props and plank textures, like the film =================
   Dark wooden planks, worn floorboards, a real grandfather clock, bookshelves, a day bed, a rocking chair,
   piles of books and plants. Loaded from assets/attic.wasm (same pack format as pack.wasm). */
const ATC={p:null,tex:{},done:0};
function atcPack(){if(ATC.p)return ATC.p;ATC.p=fetch('assets/attic.wasm').then(r=>r.ok?r.arrayBuffer():null).then(b=>{if(!b)return null;const hl=new DataView(b).getUint32(0,true);
    const idx=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,hl)));return{b,o:4+hl,idx}}).catch(e=>{console.warn('attic',e);return null});return ATC.p}
function atcTex(P,k,rep){if(ATC.tex[k])return ATC.tex[k];const e=P&&P.idx['t:'+k];if(!e)return null;const blob=new Blob([new Uint8Array(P.b,P.o+e[0],e[1])],{type:'image/jpeg'});const url=URL.createObjectURL(blob);
  const t=new THREE.TextureLoader().load(url);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;if(rep)t.repeat.set(rep[0],rep[1]);if(/_d$/.test(k))t.encoding=THREE.sRGBEncoding;ATC.tex[k]=t;return t}
function atcModel(P,n){const e=P&&P.idx['m:'+n];if(!e)return Promise.resolve(null);return new Promise(res=>{const L=new THREE.GLTFLoader();if(window.MeshoptDecoder)L.setMeshoptDecoder(MeshoptDecoder);
  L.parse(P.b.slice(P.o+e[0],P.o+e[0]+e[1]),'',g=>res(g.scene),err=>{console.warn('atc',n,err);res(null)})})}
/* surfaces: plank walls, floorboards, dark beams (each material gets its own texture copy for its own tiling) */
function atcSurf(R,P){const M=R.mats;if(!M)return;const tc=(k,rx,ry)=>{const b=atcTex(P,k);if(!b)return null;const t=b.clone();t.needsUpdate=true;t.repeat.set(rx,ry);return t};
  const wd=tc('dark_wooden_planks_d',3,1.4),wn=tc('dark_wooden_planks_n',3,1.4);if(wd){const m=M.wallM;m.map=wd;m.normalMap=wn;m.normalScale=new THREE.Vector2(.8,.8);m.color.setHex(0xe0c0a0);m.roughness=.8;delete m.userData.ph;m.needsUpdate=true}
  const fd=tc('brown_planks_05_d',4,3.5),fn=tc('brown_planks_05_n',4,3.5);if(fd){const m=M.floorM;m.map=fd;m.normalMap=fn;m.color.setHex(0xc8a888);m.roughness=.6;delete m.userData.ph;m.needsUpdate=true}
  const bd=tc('dark_wood_d',1,1),bn=tc('dark_wood_n',1,1);for(const m of[M.woodM,M.darkW])if(bd){m.map=bd;m.normalMap=bn;m.color.setHex(m===M.woodM?0xc09070:0x806050);m.needsUpdate=true}}
function atcPut(R,obj,x,y,z,ry,s,o){if(!obj)return null;const w=new THREE.Group();w.add(obj);w.position.set(x,y,z);w.rotation.y=ry||0;if(s)w.scale.setScalar(s);if(o&&o.rx)obj.rotation.x=o.rx;if(o&&o.rz)obj.rotation.z=o.rz;
  obj.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true;if(m.material){m.material.envMapIntensity=.6;if(m.material.map)m.material.map.anisotropy=4}}});R.g.add(w);(R.props=R.props||[]).push(w);return w}
async function atcBuild(R){if(R.atc)return;R.atc=1;const P=await atcPack();if(!P||OPN.R!==R)return;atcSurf(R,P);
  const names=['vintage_grandfather_clock_01','wooden_bookshelf_worn','book_encyclopedia_set_01','potted_plant_01','potted_plant_02','potted_plant_04','Rockingchair_01','round_wooden_table_01','tea_set_01','vintage_day_bed','mantel_clock_01','vintage_oil_lamp','wicker_basket_01','treasure_chest','fancy_picture_frame_01','wooden_broom','ornate_mirror_01','vintage_cabinet_01','wooden_candlestick'];
  const S={};await Promise.all(names.map(n=>atcModel(P,n).then(o=>{S[n]=o})));if(OPN.R!==R)return;
  const C=n=>S[n]?S[n].clone(true):null,hide=a=>{for(const o of a||[])if(o)o.visible=false};const W=R.W,D=R.D;
  /* replace the placeholder furniture */
  if(S.vintage_grandfather_clock_01){hide([R.gc]);atcPut(R,C('vintage_grandfather_clock_01'),-W+.3,0,D-.9,Math.PI/2,1.08)}
  if(S.wooden_bookshelf_worn){hide([R.shelf]);atcPut(R,C('wooden_bookshelf_worn'),-W+.32,0,-.3,Math.PI/2,1.05);atcPut(R,C('wooden_bookshelf_worn'),-W+.32,0,-1.75,Math.PI/2,1.05)}
  if(S.round_wooden_table_01){hide(R.tableP);atcPut(R,C('round_wooden_table_01'),1.4,0,-.2,0,.78)}
  if(S.tea_set_01){hide([R.pot]);atcPut(R,C('tea_set_01'),1.62,.78,-.45,.4,.55)}
  if(S.vintage_day_bed){hide(R.bedP);atcPut(R,C('vintage_day_bed'),W-.52,0,-2.55,-Math.PI/2,1.12)}
  if(S.Rockingchair_01){hide(R.chairP);atcPut(R,C('Rockingchair_01'),-2.35,0,2.45,2.4,1);atcPut(R,C('Rockingchair_01'),W-1.4,0,2.4,-2.5,1)}
  if(S.potted_plant_02){hide(R.wplants);atcPut(R,C('potted_plant_02'),-1.05,0,D-.45,.6,.95);atcPut(R,C('potted_plant_01'),2.45,0,D-.45,2.2,.85)}
  atcPut(R,C('potted_plant_04'),-W+.32,2.06,-.6,0,1.2);atcPut(R,C('potted_plant_04'),W-1.6,.62,-1.05,0,1);
  atcPut(R,C('vintage_cabinet_01'),-W+.4,0,1.55,Math.PI/2,.92);atcPut(R,C('mantel_clock_01'),-W+.42,2.06,1.55,Math.PI/2,1.1);
  atcPut(R,C('treasure_chest'),W-.55,0,-1.05,-Math.PI/2,.95);atcPut(R,C('vintage_oil_lamp'),W-.55,.59,-1.25,0,.55);atcPut(R,C('wicker_basket_01'),W-1.45,0,-3.45,.4,1.3);
  atcPut(R,C('fancy_picture_frame_01'),2.45,1.75,-D+.02,0,1.15);atcPut(R,C('fancy_picture_frame_01'),-1.55,1.55,-D+.02,0,.9);atcPut(R,C('ornate_mirror_01'),-4.35,1.75,-D+.02,0,1.2);
  atcPut(R,C('wooden_broom'),-.55,0,-D+.22,0,1.15,{rx:-.16});
  /* the piles of books from the film */
  for(const[x,z,n,r]of[[-4.55,-2.95,4,.3],[-4.1,-3.35,3,-.5],[-1.3,-3.05,2,1.1],[2.05,3.55,3,.2],[-3.6,2.85,2,-.3]])for(let i=0;i<n;i++)atcPut(R,C('book_encyclopedia_set_01'),x+rand(-.04,.04),i*.24,z+rand(-.04,.04),r+rand(-.25,.25),1);
  for(const[x,z]of[[1.12,-.5],[1.75,.1]])atcPut(R,C('wooden_candlestick'),x,.78,z,0,.9);
  /* new footprints for the furniture that moved */
  const ox=OPN_F.x,oz=OPN_F.z,fy=R.fy;const cb=(x0,x1,z0,z1,h)=>{const b={x0:ox+x0,x1:ox+x1,z0:oz+z0,z1:oz+z1,h:fy+h,opn:1};boxes.push(b);try{camWalls.push(b)}catch(x){}R.box.push(b)};
  cb(-W,-W+.75,.5,2.6,2.3);cb(-W,-W+.65,-2.5,.45,2.2);cb(W-1,W-.05,-3.6,-.5,1);cb(W-1.75,W-1.05,2,2.8,1.1);ATC.done=1}
{const _r=opnRoom;opnRoom=function(){const fresh=!OPN.R;const R=_r.apply(this,arguments);if(fresh&&R)atcBuild(R).catch(x=>console.warn('atc',x));return R}}
/* start fetching while the menu is up */
{const _pi=playIntro;playIntro=function(){atcPack();return _pi.apply(this,arguments)}}

/* ================= the cast of the cold open, in 3D like the film: Grandma (shawl, bun) and Maëlle at seven (cardigan, white dress) ================= */
GS.want.gran='chr_gran';GS.want.kid='chr_kid';
{const _k=gsKeyOf;gsKeyOf=function(sx,o){if(o&&o.gsKey)return o.gsKey;return _k.apply(this,arguments)}}
{const _og=opnGran;opnGran=function(){if(OPN.gran)return OPN.gran;let a=null;try{a=makeCHActor('f',{gsKey:'gran',skin:0xe8c8b0,hair:'hairBuns',hairCol:0xd4d0cc,brow:0x9a9490,wear:[]})}catch(x){console.warn('gran',x)}
  if(!a)return _og.apply(this,arguments);try{a.setBase('Idle_Loop',0)}catch(x){}a.g.scale.multiplyScalar(.92);scene.add(a.g);OPN.gran=a;return a}}
/* the swapped model hangs under the actor's skeleton node: keep that node shown once the new model is on */
{const _t=opnTick;opnTick=function(dt){const r=_t.apply(this,arguments);try{const e=OPN.gran&&OPN.gran.g.userData.gs;if(e&&!e.pending&&e.root&&e.root.visible===false)e.root.visible=true}catch(x){}return r}}
/* the child: the hero's rig drives the little Maëlle model, the grown-up comes back after */
{const _sc=opnSetChild;opnSetChild=function(on){const r=_sc.apply(this,arguments);try{gsReplace(W.g,on?'kid':'maelle')}catch(x){}try{W.g.traverse(o=>{if(!o.isMesh||o.userData.gsKeep)return;if(on&&o.visible&&!o.userData.kidHid){o.userData.kidHid=1;o.visible=false}else if(!on&&o.userData.kidHid){o.userData.kidHid=0;o.visible=true}})}catch(x){}return r}}
{const _pi=playIntro;playIntro=function(){try{gsLoad('gran');gsLoad('kid')}catch(x){}return _pi.apply(this,arguments)}}

/* ---------- the room reads like the film: warm candle light on wood, a real rug, books on every shelf, no paper bunting ---------- */
{const _l=opnLights;opnLights=function(dt){_l.apply(this,arguments);const R=OPN.R;if(!R||!OPN.lit)return;const f=OPN.dark?0:1;
  lampLights[0].intensity*=1.7;lampLights[0].distance=12;lampLights[2].position.copy(R.L(R.W-.8,1.1,-1.3));lampLights[2].intensity=1.25*f;lampLights[2].distance=8;if(!OPN.green){lampLights[1].intensity=.85}}}
function atcDress(R){const g=R.g;
  g.traverse(o=>{if(!o.isMesh)return;const gt=o.geometry&&o.geometry.type;
    if(gt==='ConeGeometry'&&o.rotation.x===Math.PI&&o.position.y>R.H-.7)o.visible=false;
    if(gt==='CircleGeometry'&&o.geometry.parameters.radius===1.6){const rug=canvasTex(256,384,x=>{x.fillStyle='#3a1a18';x.fillRect(0,0,256,384);const bd=(m,c)=>{x.strokeStyle=c;x.lineWidth=10;x.strokeRect(m,m,256-m*2,384-m*2)};bd(8,'#1c2236');bd(22,'#7a6038');bd(36,'#4a1c1c');
      for(let j=0;j<6;j++)for(let i=0;i<4;i++){const cx=58+i*47,cy=70+j*49;x.fillStyle=(i+j)%2?'#5a2424':'#22304a';x.beginPath();x.moveTo(cx,cy-18);x.lineTo(cx+16,cy);x.lineTo(cx,cy+18);x.lineTo(cx-16,cy);x.closePath();x.fill();x.fillStyle='#8a7040';x.fillRect(cx-3,cy-3,6,6)}
      const gr=x.createRadialGradient(128,192,20,128,192,200);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.35)');x.fillStyle=gr;x.fillRect(0,0,256,384)});
      o.geometry=new THREE.PlaneGeometry(2.4,3.3);o.material=std({map:rug,roughness:.97});o.rotation.z=Math.PI/2}});
  for(const c of R.curt||[]){c.material.color.setHex(0x8a5a64);c.material.needsUpdate=true}}
/* books on the real shelves: find each board by casting down through the case */
function atcShelfBooks(R,w,books){if(!books)return;const sc=w.scale.x;let n=0;
  for(const y of[.1,.4,.68,.96,1.28,1.66])for(const bx of[-.62,.06]){if(Math.random()<.12)continue;const b=books.clone(true);atcPut(R,b,w.position.x+rand(-.03,.03),y*sc,w.position.z-(bx+.0)*sc-.02,Math.PI/2+rand(-.04,.04),sc*rand(.92,1));n++}}
{const _b=atcBuild;atcBuild=async function(R){await _b.apply(this,arguments);if(OPN.R!==R)return;try{atcDress(R)}catch(x){console.warn(x)}
  try{const P=await atcPack();const bk=await atcModel(P,'book_encyclopedia_set_01');for(const w of R.props||[]){let isShelf=false;w.traverse(o=>{if(o.name&&/bookshelf/i.test(o.name))isShelf=true});if(isShelf)atcShelfBooks(R,w,bk)}}catch(x){console.warn(x)}}}
