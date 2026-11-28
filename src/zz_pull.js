/* ================= THE TIDE DOOR v2: a whirlpool of water and magic swallows them, a water tunnel turns into a magic one, they burst out over the ocean, a bloody landing ================= */
var VXP;
function vxNoise(){return 'float vh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(vh(i),vh(i+vec2(1,0)),f.x),mix(vh(i+vec2(0,1)),vh(i+vec2(1,1)),f.x),f.y);}'}
function vxMat(tunnel){return new THREE.ShaderMaterial({uniforms:{uT:{value:0},uMix:{value:0},uA:{value:0},uSp:{value:1}},transparent:true,depthWrite:false,side:tunnel?THREE.BackSide:THREE.DoubleSide,
  vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform float uT,uMix,uA,uSp;varying vec2 vU;'+vxNoise()+`void main(){float d=vU.y;float u=vU.x;
    ${tunnel?'float sw=u*3.+d*40.-uT*uSp*2.2;float along=d*160.-uT*uSp*9.;':'float sw=u*5.+d*7.-uT*(1.2+d*5.);float along=d*30.-uT*(2.+d*6.);'}
    float bands=sin(sw*6.2832)*.5+.5;float n=vn(vec2(u*48.+along*.4,along));float n2=vn(vec2(u*20.-uT*.7,along*.5+3.));
    vec3 water=mix(vec3(.01,.07,.1),vec3(.05,.3,.36),bands*.8+n2*.3)+vec3(.75,.92,1.)*smoothstep(.7,.95,n*(.55+bands*.6))*.85;
    vec3 magic=vec3(.15,1.,.78)*pow(bands,5.)*1.5+vec3(.55,.42,1.)*smoothstep(.82,1.,n)*1.1+vec3(.1,.5,.45)*n2*.4;
    vec3 col=mix(water+magic*.22,water*.25+magic*1.3,uMix);
    ${tunnel?'float a=uA*(.82+.18*bands);col+=vec3(.9,1.,.95)*smoothstep(.985,1.,d)*3.;':'float a=uA*smoothstep(0.,.1,d)*(1.-smoothstep(.95,1.,d)*.4);col+=mix(vec3(.05,.6,.5),vec3(.4,1.,.85),uMix)*pow(d,5.)*2.2;'}
    gl_FragColor=vec4(col,a);}`})}
function vxBuild(at){if(!VXP)VXP={};const F=VXP;if(F.fun){F.fun.parent&&F.fun.parent.remove(F.fun)}
  /* the whirlpool: a lathe funnel dropping into a glowing eye, spiral ribbons of light along its wall */
  const pts=[];for(let i=0;i<=40;i++){const s=i/40;pts.push(new THREE.Vector2(.35+5.6*Math.pow(1-s,2.1),-9.5*Math.pow(s,1.25)))}
  const g=new THREE.Group();g.position.copy(at);g.userData.mtK=1;scene.add(g);F.fun=g;F.fm=vxMat(false);const lathe=new THREE.Mesh(new THREE.LatheGeometry(pts,64),F.fm);lathe.renderOrder=3;g.add(lathe);
  F.rib=[];for(let j=0;j<3;j++){const cp=[];for(let i=0;i<=80;i++){const s=i/80,a=j*TAU/3+s*TAU*2.2;const r=.35+5.6*Math.pow(1-s,2.1)-.06,y=-9.5*Math.pow(s,1.25)+.05;cp.push(V3(Math.cos(a)*r,y,Math.sin(a)*r))}
    const m=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cp),160,.06,5,false),new THREE.MeshBasicMaterial({color:j===1?0xb08cff:0x50ffd8,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));m.renderOrder=4;g.add(m);F.rib.push(m)}
  F.eye=glowSprite(0x60ffd8,6,0);F.eye.position.y=-8;g.add(F.eye);F.halo=glowSprite(0x40c0ff,16,0);F.halo.position.y=.3;g.add(F.halo);
  F.pl=new THREE.PointLight(0x50ffd0,0,22,2);F.pl.position.y=1.5;g.add(F.pl);g.scale.setScalar(.2);
  /* the tunnel, far off the map: water first, then magic, a light at its end */
  if(!F.tg){const T=F.tg=new THREE.Group();T.position.set(26000,60,0);T.visible=false;scene.add(T);F.tm=vxMat(true);const cyl=new THREE.CylinderGeometry(8,8,700,48,1,true);cyl.rotateX(Math.PI/2);
    const tu=new THREE.Mesh(cyl,F.tm);tu.position.z=-300;T.add(tu);F.tu=tu;F.end=glowSprite(0xe8fff4,10,.0);F.end.position.z=-640;T.add(F.end);
    F.tl=new THREE.PointLight(0x40e0ff,2.2,40,1.6);F.tl.position.set(0,3,4);T.add(F.tl);F.tl2=new THREE.PointLight(0x9a7cff,1.2,30,1.6);F.tl2.position.set(0,-3,-8);T.add(F.tl2)}
  return F}
function vxBodies(){return[{g:()=>W.g,p:()=>P.pos,me:1},{g:()=>KFW.a&&KFW.a.g},{g:()=>LYR.a&&LYR.a.g},{g:()=>MW.a&&MW.a.g}].filter(b=>b.me||b.g())}
function vxAnim(a,n){try{a&&a.setBase(n,.25)}catch(x){}}
/* the whirlpool: one controller shared by the playable drag and the cinematic that follows, so nothing jumps between them */
function vxRing(){return new THREE.ShaderMaterial({uniforms:{uT:{value:0},uA:{value:0}},transparent:true,depthWrite:false,side:THREE.DoubleSide,
  vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform float uT,uA;varying vec2 vU;'+vxNoise()+'void main(){vec2 p=vU-.5;float r=length(p)*2.;float a=atan(p.y,p.x);float sp=sin(a*7.+r*14.-uT*4.5)*.5+.5;float n=vn(vec2(a*8.+uT,r*20.-uT*3.));float f=smoothstep(.55,.95,sp*.7+n*.5)*(1.-smoothstep(.55,1.,r))*smoothstep(.3,.42,r);vec3 c=mix(vec3(.05,.2,.24),vec3(.85,.97,1.),f);gl_FragColor=vec4(c,uA*(.25+f*.75)*(1.-smoothstep(.75,1.,r)));}'})}
function vxCtl(pg){const pc=V3(MTK.x,MT.cwl,MTK.z-1.5);const C={pc,pg,F:null,B:[],st:[],T:0,K0:0};
  C.init=()=>{if(C.F)return;const F=C.F=vxBuild(pc.clone().add(V3(0,.04,0)));try{vxHole(pc)}catch(x){console.warn(x)}const rg=new THREE.Mesh(new THREE.RingGeometry(2,16,96,6),vxRing());rg.rotation.x=-Math.PI/2;rg.position.copy(pc).add(V3(0,.06,0));rg.userData.mtK=1;scene.add(rg);F.ring=rg;
    C.B=vxBodies();C.st=C.B.map((b,i)=>C.seat(b,i,i*.06));for(const a of[KFW.a,LYR.a,MW.a])vxAnim(a,'Jump_Loop')};
  C.seat=(b,i,lag)=>{const p=b.me?P.pos:b.g().position;const dx=p.x-pc.x,dz=p.z-pc.z;return{a:Math.atan2(dz,dx),r:Math.max(2.2,Math.hypot(dx,dz)),y:p.y,lag,T0:C.T}};
  C.place=(K,dt,skipMe)=>{const F=C.F;C.T+=dt;const T=C.T;F.fm.uniforms.uT.value=T;F.fun.rotation.y-=dt*(1.2+K*4.5);F.fun.scale.setScalar(.2+Math.min(1,K*3)*.8);VXH.r.value=F.fun.scale.x*5.75;F.fm.uniforms.uA.value=Math.min(1,K*4)*.95;F.fm.uniforms.uMix.value=.1+K*.55;
    F.ring.material.uniforms.uT.value=T;F.ring.material.uniforms.uA.value=Math.min(.9,K*4);F.ring.rotation.z-=dt*(.6+K*2);
    F.rib.forEach((r,i)=>r.material.opacity=Math.min(1,K*2.2)*(.25+.45*K+.25*Math.sin(T*4+i)));F.eye.material.opacity=Math.min(1,K*2)*.9;F.eye.scale.setScalar(5+K*6+Math.sin(T*9)*.6);F.halo.material.opacity=Math.min(.55,K*1.5);F.pl.intensity=K*3.2;
    {const portal=pg&&pg();if(portal){portal.visible=K<.3;portal.scale.setScalar(1+K*2)}}
    C.B.forEach((b,i)=>{if(b.me&&skipMe)return;const s=C.st[i];const k=clamp((K-s.lag)/(1-s.lag),0,1);const tt=T-s.T0;
      const lift=Math.sin(Math.min(1,k*2.2)*Math.PI*.5)*1.6*(1-smoothK(k,.45,.8));const r=lerp(s.r,5.2,smoothK(k,0,.35))*(1-smoothK(k,.4,1))+.3*smoothK(k,.4,1);
      const yWall=-9.5*Math.pow(Math.max(0,1-Math.sqrt(Math.max(0,(r-.35)/5.6))),1.25);const y=lerp(s.y,pc.y+lift+(k>.42?yWall:0),smoothK(k,0,.18));
      const a=s.a+tt*(.6+k*6)*Math.min(1,tt*.8)+k*k*9;const x=pc.x+Math.cos(a)*r,z=pc.z+Math.sin(a)*r;const tw=Math.min(1,k*3);
      if(b.me){P.pos.set(x,y,z);P.face=-a;W.g.rotation.z=(Math.sin(T*3+i)*.4*k+k*1.1)*tw;W.g.rotation.x=-k*.9*tw}else{const g=b.g();g.position.set(x,y,z);g.rotation.set(-(.45+k*.6)*tw,-a+Math.PI*.5,(Math.sin(T*3+i)*.5+k*1.1)*tw);g.visible=y>pc.y-8.5}
      if(Math.random()<.4)SP.emit(V3(x,y+.6,z),{n:2,c0:0xffffff,c1:0x60d8ff,speed:3,life:.5,s0:.35,s1:.03,up:1})});
    if(Math.random()<.9)for(let q=0;q<3;q++){const a=Math.random()*TAU,r=F.fun.scale.x*5.4;SP.emit(V3(pc.x+Math.cos(a)*r,pc.y+.2,pc.z+Math.sin(a)*r),{n:2,c0:0xffffff,c1:0x7ad0e0,speed:4,up:5,grav:10,life:.8,s0:.5,s1:.05})}
    if(Math.random()<.25)SM.emit(V3(pc.x+rand(-6,6),pc.y+.4,pc.z+rand(-6,6)),{n:1,c0:0xa8d8e0,c1:0x204048,s0:1.5,s1:4,life:1.6,a:.25,up:1.2});
    P.shake=Math.max(P.shake||0,.15+K*.8)};
  return C}
/* a few playable seconds: the others are already gone round the rim, Maëlle can run against the pull, then it wins */
function vxDrag(pg,fin){const C=vxCtl(pg);C.init();const D={t:0,on:1};VXP.drag=D;P.heroAnim=null;sx('portal',1,null,{rate:.5});sx('whale',.7,null,{rate:.8,wet:1});sxLoop('vxRush','rush',.5,{fade:1});
  try{x5Hint('The water is pulling you in. RUN!')}catch(x){}
  const go=()=>{if(!D.on)return;D.on=0;VXP.drag=null;try{x5Hint('')}catch(x){}try{sxStop('vxRush',.8)}catch(x){}const me=C.B.findIndex(b=>b.me);if(me>=0){C.K0=.3;C.st[me]=C.seat(C.B[me],me,0)}P.heroAnim='Jump_Loop';
    playCutscene(vxShots(C),fin)};
  D.tick=dt=>{if(!D.on||CS.active)return;D.t+=dt;const K=.3*smoothK(D.t,0,4.6);C.place(K,dt,true);
    const dx=C.pc.x-P.pos.x,dz=C.pc.z-P.pos.z,d=Math.hypot(dx,dz)||1;const pull=lerp(2.2,13,smoothK(D.t,.4,4.6));
    try{const wy=Math.atan2(-dx,-dz);yaw=lerpAngle(yaw,wy+.35,Math.min(1,dt*1.6))}catch(x){}P.pos.x+=(dx/d*pull+(-dz/d)*pull*.45)*dt;P.pos.z+=(dz/d*pull+(dx/d)*pull*.45)*dt;P.shake=Math.max(P.shake||0,.2+D.t*.12);
    if(Math.random()<.6)SP.emit(V3(P.pos.x,P.pos.y+.2,P.pos.z),{n:2,c0:0xffffff,c1:0x7ad0e0,speed:2.5,up:2,life:.5,s0:.35,s1:.04});
    if(d<2.4||D.t>5.2)go()}}
{const _mt=muTick;muTick=function(dt){_mt(dt);try{if(VXP&&VXP.drag)VXP.drag.tick(Math.min(dt,.05))}catch(x){console.warn(x)}}}
function vxShots(C){if(C&&!C.place){C=null}if(!C){C=vxCtl(null)}const pc=C.pc;let F=null;const K0=C.K0||0;
  const init=()=>{C.init();F=C.F};const ph=(k0,k1)=>(dt,k)=>{init();C.place(lerp(k0,k1,k),dt)};
  const TC=()=>F.tg.position;const form=[[0,0,0],[2.2,.9,2.4],[-2.4,.4,3.4],[.6,-1.6,5]];
  const tunnel=(m0,m1,sp0,sp1)=>(dt,k)=>{init();if(!F.tg.visible){F.tg.visible=true;F.fun.visible=false;F.ring.visible=false;{const portal=C.pg&&C.pg();if(portal)portal.visible=false}sx('rush',.9,null,{rate:.7});sx('whale',.5,null,{rate:.7,wet:1})}
    C.T+=dt;const T=C.T;const u=F.tm.uniforms;u.uT.value=T;u.uMix.value=lerp(m0,m1,k*k*(3-2*k));u.uA.value=1;u.uSp.value=lerp(sp0,sp1,k);F.end.material.opacity=m1>.9?k*k:0;F.end.scale.setScalar(10+k*k*60);
    F.tl.color.setRGB(lerp(.25,.3,u.uMix.value),lerp(.75,1,u.uMix.value),lerp(1,.8,u.uMix.value));
    C.B.forEach((b,i)=>{const o=form[i]||[0,0,i*2];const w=T*(1.1+i*.3);const x=TC().x+o[0]+Math.sin(w)*.7,y=TC().y+o[1]+Math.cos(w*1.3)*.6,z=TC().z+o[2];
      if(b.me){P.pos.set(x,y,z);P.face=Math.PI;W.g.rotation.x=-1.1+Math.sin(T*1.7)*.25;W.g.rotation.z=T*(1.6+u.uMix.value)}else{const g=b.g();g.visible=true;g.position.set(x,y,z);g.rotation.set(-1.1+Math.sin(w)*.3,Math.PI,T*(1.3+i*.4)*(i%2?-1:1))}});
    for(let q=0;q<(m1<.5?4:2);q++){const a=Math.random()*TAU,r=rand(1,7);SP.emit(V3(TC().x+Math.cos(a)*r,TC().y+Math.sin(a)*r,TC().z-rand(5,30)),m1<.5?{n:1,c0:0xffffff,c1:0x7ad8ff,speed:2,life:.7,s0:.3,s1:.12}:{n:1,c0:0xffffff,c1:0x60ffd0,speed:1,life:.4,s0:.5,s1:.02})}
    P.shake=Math.max(P.shake||0,.45)};
  const tcam=(ox,oy,oz,lx,ly,lz)=>k=>({pos:V3(TC().x+ox(k),TC().y+oy(k),TC().z+oz(k)),look:V3(TC().x+lx,TC().y+ly,TC().z+lz)});
  const kA=Math.max(K0,0),kB=lerp(kA,1,.45);
  return[
    /* no cut: the camera lifts off Maëlle's shoulder and swings round the whirlpool as she is torn off her feet */
    {dur:3,fov:50,cam:k=>{const p=P.pos;const a=C.T*.45+.6;return{pos:V3(pc.x+Math.cos(a)*(11-k*2),pc.y+4.6+k*1.2,pc.z+Math.sin(a)*(11-k*2)),look:V3(p.x*.55+pc.x*.45,p.y,p.z*.55+pc.z*.45)}},onStart:()=>{x4Talk('');sx('sonic',.6,null,{rate:.7});P.heroAnim='Jump_Loop'},update:ph(kA,kB)},
    /* rising over the eye, then looking straight down its throat as they spiral in */
    {dur:3.2,fov:60,cam:k=>({pos:V3(pc.x+.5,pc.y+12-k*2.5,pc.z+.8+(1-k)*3),look:V3(pc.x,pc.y-9,pc.z)}),onStart:()=>{sx('portal',1,null,{rate:1.2})},update:(dt,k)=>{ph(kB,1)(dt,k);if(k>.9&&!F.fl){F.fl=1;flash(V3(pc.x,pc.y-6,pc.z),0x60ffd8,34)}}},
    /* the water tunnel: a hard cut hidden in the flash */
    {dur:3.4,fov:70,cam:tcam(k=>Math.sin(k*3)*1.2,k=>1.4,k=>11-k*2,0,0,-30),onStart:()=>{CS.snapNext=true},update:tunnel(0,.35,1,1.6)},
    /* it turns to magic and the light at the end rushes up */
    {dur:3,fov:78,cam:tcam(k=>Math.sin(k*4)*.8,k=>1+Math.sin(k*6)*.4,k=>9-k*3,0,.5,-40),onStart:()=>{sx('sonic',1,null,{rate:.8});sx('portal',.8,null,{rate:1.8})},update:(dt,k)=>{tunnel(.35,1,1.6,4.5)(dt,k);if(k>.85&&!F.fl2){F.fl2=1;flash(V3(TC().x,TC().y,TC().z-20),0xffffff,60)}}}]}
function smoothK(k,a,b){const t=clamp((k-a)/(b-a),0,1);return t*t*(3-2*t)}
function vxClear(){VXH.r.value=0;const F=VXP;if(!F)return;F.drag=null;try{sxStop('vxRush',.5)}catch(x){}if(F.ring){F.ring.parent&&F.ring.parent.remove(F.ring);F.ring=null}if(F.fun){F.fun.parent&&F.fun.parent.remove(F.fun);F.fun=null}if(F.tg)F.tg.visible=false;F.fl=F.fl2=0;W.g.rotation.set(0,W.g.rotation.y,0);for(const a of[KFW.a,LYR.a,MW.a])if(a)a.g.rotation.set(0,a.g.rotation.y,0)}

/* ---------- bursting out of the magic tunnel over the open ocean; the pull starts slow and builds ---------- */
function plIntroShots(){const mouth=new THREE.Group();mouth.position.copy(plW(0,9,22));PL.g.parent.add(mouth);mouth.userData.mtK=1;
  const pm=c=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
  for(let i=0;i<5;i++){const t=new THREE.Mesh(new THREE.TorusGeometry(6+i*1.3,.12+.05*i,8,96),pm(i%2?0x60ffd0:0x9a8cff));mouth.add(t)}
  const disk=new THREE.Mesh(new THREE.CircleGeometry(6,64),vxMat(false));disk.material.uniforms.uA.value=.9;disk.material.uniforms.uMix.value=1;mouth.add(disk);const gl=glowSprite(0x80ffe0,18,.6);mouth.add(gl);
  let T=0;const tick=(dt,fade)=>{T+=dt;mouth.position.copy(plW(0,9,22+T*(2+T*8)));mouth.rotation.z+=dt*2;disk.material.uniforms.uT.value=T;const a=Math.max(0,1-fade);mouth.children.forEach(c=>{if(c.material&&c.material.opacity!==undefined&&c!==disk)c.material.opacity=.9*a});disk.material.uniforms.uA.value=.9*a;gl.material.opacity=.6*a;if(a<=0&&mouth.parent)mouth.parent.remove(mouth)};
  PL.vK=.12;
  return[
    /* out of the tunnel mouth, into the night over the sea */
    {dur:2.6,fov:62,cut:true,snap:true,cam:k=>({pos:plW(6-k*2,5+k,-16+k*4),look:plW(0,9,12)}),onStart:()=>{sx('sonic',1);sx('portal',.8,null,{rate:1.4});P.shake=1.2;flash(plW(0,9,18),0x80ffe0,40);PL.ts=.45;PL.coneK=1},update:(dt,k)=>{tick(dt,0);PL.vK=.12}},
    /* the wide view: four bodies dragged above the ocean, the Mont falling away behind */
    {dur:3.4,fov:44,cut:true,cam:k=>({pos:plW(-26+k*10,15-k*3,20-k*10),look:plW(0,6,-14)}),onStart:()=>{PL.ts=1;sx('rush',.6,null,{rate:.8})},update:(dt,k)=>{tick(dt,k*1.4);PL.vK=.12+k*.18}},
    {dur:1.8,fov:66,cut:true,cam:k=>{const a=lerp(-1.2,0,k*k*(3-2*k));return{pos:plW(Math.sin(a)*11,11+k*.6,Math.cos(a)*11),look:plW(0,9.5,-24)}},update:(dt,k)=>{tick(dt,1);PL.vK=.3}}]}
/* speed builds over the first seconds of the flight instead of starting flat out */
{const _mt=muTick;muTick=function(dt){_mt(dt);try{if(!PL.on)return;if(PL.v0==null)PL.v0=PL.v;if(PL.vK==null)PL.vK=1;if(!CS.active&&!PL.end)PL.vK=Math.min(1,PL.vK+dt*(PL.vK<.6?.09:.14));PL.v=PL.v0*PL.vK}catch(x){}}}
{const _ps=plStart;plStart=function(){try{vxClear()}catch(x){}return _ps.apply(this,arguments)}}

/* ---------- the landing: blood at the edges, the heart pounding, then she comes back to herself ---------- */
function bloodLanding(){let d=document.getElementById('bloodV');if(!d){const st=document.createElement('style');st.textContent=`
#bloodV{position:fixed;inset:0;z-index:45;pointer-events:none;opacity:0;transition:opacity .25s;
  background:radial-gradient(ellipse 75% 65% at 50% 50%,transparent 38%,rgba(110,0,6,.5) 64%,rgba(70,0,2,.92) 88%,rgba(30,0,0,.98) 100%),
   radial-gradient(circle at 4% 12%,rgba(120,0,8,.85) 0 7%,transparent 16%),radial-gradient(circle at 96% 86%,rgba(110,0,6,.85) 0 8%,transparent 18%),
   radial-gradient(circle at 92% 8%,rgba(90,0,4,.7) 0 5%,transparent 12%),radial-gradient(circle at 7% 92%,rgba(100,0,6,.8) 0 6%,transparent 14%)}
#bloodV.beat{animation:bloodBeat .9s infinite}@keyframes bloodBeat{0%,100%{transform:scale(1)}12%{transform:scale(1.04)}24%{transform:scale(1)}36%{transform:scale(1.025)}}`;document.head.appendChild(st);
    d=document.createElement('div');d.id='bloodV';document.body.appendChild(d)}
  const cv=renderer.domElement;P.hp=Math.max(1,Math.round(maxHP()*.1));const target=Math.round(maxHP()*.72);d.classList.add('beat');d.style.transition='opacity .15s';d.style.opacity='1';
  let t=0,beat=0;const beatTone=()=>{try{tone(52,.14,'sine',.32);setTimeout(()=>tone(46,.16,'sine',.24),190)}catch(x){}};
  addFx(null,11,(F,k)=>{const dt=1/60;t+=dt;const hold=t<3.6;const rec=hold?0:Math.min(1,(t-3.6)/6.5);
    beat-=dt;const per=lerp(.62,1.2,rec);if(beat<=0&&rec<.9){beat=per;beatTone();if(typeof vib==='function')vib(30)}
    d.style.opacity=String(hold?.95+Math.sin(t*7)*.05:Math.max(0,1-rec*1.15));
    const bl=hold?2.6:2.6*(1-rec);cv.style.filter=bl>.05?`blur(${bl.toFixed(2)}px) saturate(${(.45+.55*rec).toFixed(2)}) brightness(${(.8+.2*rec).toFixed(2)})`:'';
    if(!hold&&P.hp<target)P.hp=Math.min(target,P.hp+maxHP()*.62*dt/6.5)},
  ()=>{d.style.transition='opacity 1s';d.style.opacity='0';d.classList.remove('beat');cv.style.filter='';if(P.hp<target)P.hp=target})}
{const _ne=nlEnter;nlEnter=function(crash){const r=_ne.apply(this,arguments);if(crash)try{bloodLanding()}catch(x){console.warn(x)}return r}}

/* ---------- Mont-Saint-Michel: real cobbles on the Grande Rue, granite blocks on the walls ---------- */
function mtTag(m,tex){try{const T=MTX;if(!m||!T)return m;
  if(tex===T.cobble){if(!mtTag.w){mtTag.w=new THREE.DataTexture(new Uint8Array([255,255,255,255]),1,1);mtTag.w.needsUpdate=true}m.map=mtTag.w.clone();m.map.needsUpdate=true;m.color.setHex(0x6c6458);m.roughness=.7;phTag(m,'cobblestone_floor_04',{m:2.4,s:1,c:.35,n:1.1})}
  else if(tex===T.granite){phTag(m,'castle_brick_02_red',{m:3.2,s:.75,c:.06,n:.9})}
  else if(tex===T.rock){phTag(m,'aerial_grass_rock',{m:6,s:.55,c:.15,n:.8})}}catch(x){}return m}
/* a cutscene title given as a plain string used to show its first two letters ("M", "o"): always a [name, subtitle] pair */
{const _pc=playCutscene;playCutscene=function(shots){try{for(const s of shots||[])if(s&&typeof s.title==='string')s.title=[s.title,'']}catch(x){}return _pc.apply(this,arguments)}}

/* Lyra faints in Saint-Pierre: she turns and steps clear of the pew behind her, then falls into the aisle */
function mtLyraFaint(){const a=LYR.a;if(!a)return;const g=a.g;const z0=g.position.z,x0=g.position.x,ry0=g.rotation.y;const tz=Math.min(z0,MTE.z-5.25),tx=Math.min(x0,MTE.x+3.3);
  addFx(null,.5,(F,k)=>{const e=k*k*(3-2*k);g.rotation.y=lerpAngle(ry0,Math.PI/2,e);g.position.z=lerp(z0,tz,e);g.position.x=lerp(x0,tx,e)},()=>{try{a.once('Death01',1.4)}catch(x){}})}

/* the crypt floor and its pool open where the whirlpool is, so you look down a real throat of water */
var VXH={r:{value:0},c:{value:new THREE.Vector2()},done:new Set()};
function vxHole(pc){VXH.c.value.set(pc.x,pc.z);const root=MT.crypt||MT.g;if(!root)return;root.updateMatrixWorld(true);const bb=new THREE.Box3();
  root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||Array.isArray(o.material)||VXH.done.has(o))return;bb.setFromObject(o);if(bb.max.y>MT.cwl+.35||bb.min.y<-3)return;if(pc.x<bb.min.x||pc.x>bb.max.x||pc.z<bb.min.z||pc.z>bb.max.z)return;
    VXH.done.add(o);const m=o.material.clone();const prev=m.onBeforeCompile;m.onBeforeCompile=function(sh,r){if(prev&&prev!==THREE.Material.prototype.onBeforeCompile)prev.call(this,sh,r);sh.uniforms.vxR=VXH.r;sh.uniforms.vxC=VXH.c;
      sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vVxW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvVxW=(modelMatrix*vec4(transformed,1.)).xyz;');
      sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vVxW;uniform float vxR;uniform vec2 vxC;').replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(vxR>.01&&distance(vVxW.xz,vxC)<vxR)discard;')};
    const pk=m.customProgramCacheKey;m.customProgramCacheKey=function(){return 'vxhole'+(pk?pk.call(this):'')};o.material=m})}
/* the fall itself happens on a cut: set her where a backward fall lands in the clear strip between the lectern and the first pew, toward the aisle */
function mtLyraSafe(){const a=LYR.a;if(!a)return;const g=a.g;g.position.x=MTE.x+3.3;g.position.z=MTE.z-5.3;g.rotation.y=Math.PI/2}
