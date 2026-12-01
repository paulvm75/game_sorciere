/* ================= SWIMMING: in the Seine, not on top of it =================
   The story river was lowered to y -2.3 for the stone embankments, but the swim floor stayed at -0.85,
   so she paddled two metres above the water. Now the water line sits at her shoulders, she bobs with
   the current, strokes splash, a wake opens behind her and rings spread on the surface. */
const SWM={wy:null,wyT:0,t:0,on:0,cur:0,ring:0,stroke:0,side:1,pool:[],tex:null};
function swmWaterY(){SWM.wyT-=1;if(SWM.wyT>0&&SWM.wy!==null)return SWM.wy;SWM.wyT=120;const rw=scene.getObjectByName('riverWater');if(!rw)return SWM.wy;let y=null;
  scene.traverse(o=>{if(y===null&&o.isMesh&&o.material===rw.material&&Math.abs(o.position.z)<1)y=o.position.y});if(y!==null)SWM.wy=y;return SWM.wy}
function swmStory(x,z){return MODE!=='open'&&(typeof CH2==='undefined'||!CH2.zone||CH2.zone==='paris')&&x>WB.x0-80&&x<WB.x1+80&&stWater(x,z)}
/* the river floor the swimmer floats over: shoulders at the surface */
const SWM_DEPTH=1.58;
{const _ga=groundAt;groundAt=function(x,z,y){const g=_ga.apply(this,arguments);if(g>-.86&&g<-.84&&swmStory(x,z)){const wy=swmWaterY();if(wy!==null&&wy<-1)return wy-SWM_DEPTH}return g}}

function swmRingMesh(){let m=SWM.pool.find(o=>!o.visible);if(m)return m;
  if(!SWM.tex)SWM.tex=canvasTex(128,128,x=>{const g=x.createRadialGradient(64,64,30,64,64,64);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.7,'rgba(220,235,255,.0)');g.addColorStop(.86,'rgba(235,245,255,.75)');g.addColorStop(.93,'rgba(200,220,240,.35)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)});
  m=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.MeshBasicMaterial({map:SWM.tex,transparent:true,depthWrite:false,opacity:0,fog:true}));m.rotation.x=-Math.PI/2;m.renderOrder=3;m.visible=false;m.userData={t:0,life:1.6,s0:.5,s1:3};scene.add(m);SWM.pool.push(m);return m}
function swmRing(x,y,z,s0,s1,life,a){const m=swmRingMesh();m.position.set(x,y+.035,z);m.userData={t:0,life,s0,s1,a};m.scale.setScalar(s0);m.material.opacity=a;m.visible=true}
function swmRingTick(dt){for(const m of SWM.pool){if(!m.visible)continue;const u=m.userData;u.t+=dt;const k=u.t/u.life;if(k>=1){m.visible=false;continue}const e=1-Math.pow(1-k,2.2);m.scale.setScalar(u.s0+(u.s1-u.s0)*e);m.material.opacity=u.a*(1-k)*(1-k)}}

function swmTick(dt){swmRingTick(dt);
  if(!P.alive||!P.swim||P.flying||P.climb||!swmStory(P.pos.x,P.pos.z)){SWM.on=0;return}
  const wy=swmWaterY();if(wy===null||wy>-1){SWM.on=0;return}
  const mv=clamp(P.moveAmt||0,0,1.4);SWM.t+=dt;
  /* float: a slow swell, plus the lift and dip of each stroke */
  const bob=Math.sin(SWM.t*1.9)*.055+(mv>.12?Math.sin(SWM.t*6.4)*.035*mv:0);SWM.mv=lerp(SWM.mv||0,clamp(mv,0,1),Math.min(1,dt*2.5));const tgt=wy-SWM_DEPTH+SWM.mv*.09+bob;
  if(!SWM.on){SWM.on=1;SWM.cur=P.pos.y;SWM.ring=0;SWM.stroke=.2;
    /* the plunge */const sp=V3(P.pos.x,wy+.1,P.pos.z);SP.emit(sp,{n:46,c0:0xffffff,c1:0x9ab8d0,s0:.55,s1:.06,life:1.1,up:5.5,speed:3.5,grav:9,jitter:.6});swmRing(sp.x,wy,sp.z,.6,4.2,1.5,.7);swmRing(sp.x,wy,sp.z,.3,2.4,1,.5);
    try{sx('oplunge',.85,()=>{noise(.55,.16,700,'lowpass');thud(.22,60)})}catch(x){}}
  SWM.cur=lerp(SWM.cur,tgt,Math.min(1,dt*(SWM.cur>tgt+.5?3.2:5)));P.pos.y=SWM.cur;P.vy=0;W.g.position.y=P.pos.y;
  const fx=Math.sin(P.face),fz=Math.cos(P.face),sx=Math.cos(P.face),sz=-Math.sin(P.face);
  /* rings on the surface around her shoulders */
  SWM.ring-=dt;if(SWM.ring<=0){SWM.ring=mv>.12?.42:1.15;swmRing(P.pos.x-fx*.25*mv,wy,P.pos.z-fz*.25*mv,.55,mv>.12?2.4:1.9,mv>.12?1.3:1.9,mv>.12?.42:.32)}
  if(mv>.12){
    /* the wake: two foam lines peeling off behind her */
    if(Math.random()<dt*30*mv)for(const s of[-1,1])SP.emit(V3(P.pos.x-fx*.7+sx*s*.3,wy+.04,P.pos.z-fz*.7+sz*s*.3),{n:1,c0:0xf4f8ff,c1:0x7f9ab8,s0:.32,s1:.05,life:1.2,speed:.5,flat:true,dir:V3(sx*s*.6-fx*.4,0,sz*s*.6-fz*.4),dirJ:.6});
    /* strokes: one hand then the other cuts the water */
    SWM.stroke-=dt*(.8+mv*.6);if(SWM.stroke<=0){SWM.stroke=.5;SWM.side*=-1;const hx=P.pos.x+fx*.75+sx*SWM.side*.38,hz=P.pos.z+fz*.75+sz*SWM.side*.38;
      SP.emit(V3(hx,wy+.08,hz),{n:12,c0:0xffffff,c1:0xa8c4dc,s0:.32,s1:.04,life:.7,up:2.2,speed:1.6,grav:7,jitter:.12});swmRing(hx,wy,hz,.25,1.1,.8,.45);
      try{sx('ostroke',.4,null,{rate:rand(.9,1.12)})}catch(x){}}}
  else if(Math.random()<dt*2)SP.emit(V3(P.pos.x+rand(-.5,.5),wy+.04,P.pos.z+rand(-.5,.5)),{n:1,c0:0xeaf2ff,c1:0x7f9ab8,s0:.22,s1:.04,life:1,speed:.2,flat:true})}
{const _up=updatePlayer;updatePlayer=function(dt){const r=_up.apply(this,arguments);try{swmTick(dt)}catch(x){}return r}}

/* a jump from deep water is a real kick up out of the river, so a second jump can call the broom */
{const _dj=doJump;doJump=function(){const sw=P.swim&&swmStory(P.pos.x,P.pos.z),wy=swmWaterY();const r=_dj.apply(this,arguments);
  if(sw&&!P.swim&&!P.climb&&wy!==null&&wy<-1){P.pos.y=Math.max(P.pos.y,wy-.55);P.vy=Math.max(P.vy,9.2);SWM.on=0;
    SP.emit(V3(P.pos.x,wy+.1,P.pos.z),{n:30,c0:0xffffff,c1:0x9ab8d0,s0:.45,s1:.05,life:.9,up:4.5,speed:2.6,grav:9,jitter:.4});swmRing(P.pos.x,wy,P.pos.z,.5,3,1.2,.6)}
  else if(P.climb&&wy!==null&&wy<-1&&swmStory(P.climb.x0,P.climb.z0))SP.emit(V3(P.pos.x,wy+.1,P.pos.z),{n:26,c0:0xffffff,c1:0x9ab8d0,s0:.45,s1:.05,life:.9,up:4,speed:2.4,grav:9,jitter:.4});return r}}

/* the camera never dips under the surface */
{const _uc=updateCamera;updateCamera=function(dt){const r=_uc.apply(this,arguments);try{const c=camera.position;if(swmStory(c.x,c.z)){const wy=swmWaterY();if(wy!==null&&c.y<wy+.5){c.y=wy+.5;camera.lookAt(P.pos.x,P.pos.y+(P.swim?1.7:1.5),P.pos.z)}}}catch(x){}return r}}
/* ripples keep fading during cutscenes too */
{const _mt=muTick;muTick=function(dt){_mt(dt);if(CS.active)try{swmRingTick(dt)}catch(x){}}}

/* ---------- no more glyph circles: every rune flash becomes a soft pool of light and a lift of sparks ---------- */
const SOFTFL=canvasTex(256,256,x=>{const g=x.createRadialGradient(128,128,4,128,128,128);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.25,'rgba(255,255,255,.45)');g.addColorStop(.6,'rgba(255,255,255,.12)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,256,256)});
runeFlash=function(pos,color,size,dur){const d=decal(SOFTFL,color,size*.9);d.position.set(pos.x,(pos.y||0)+.12,pos.z);
  addFx(d,dur,(f,k)=>{const s=k<.25?k/.25:1;d.scale.setScalar(.5+.6*s);d.material.opacity=(k<.25?k/.25:1-(k-.25)/.75)*.8});
  try{SP.emit(V3(pos.x,(pos.y||0)+.3,pos.z),{n:Math.round(10+size*3),c0:0xffffff,c1:color,s0:.28,s1:.03,life:.8,up:2.2,speed:1.4,jitter:size*.25})}catch(x){}}
/* ---------- short landscape phones: chapter cards and toasts sit above the thumb buttons, never under them ---------- */
{const st=document.createElement('style');st.textContent='@media (max-height:440px){#toast{top:calc(74px + env(safe-area-inset-top,0px))!important;z-index:25;pointer-events:none}}';document.head.appendChild(st)}
