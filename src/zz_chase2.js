/* ================= THE PAGE HUNT, on the broom =================
   After the leap the broom flares and the chase goes up into the air above the quay, west toward the Trocadéro.
   Hakuko runs the parapets below, tearing scraps off the stolen page: fly through the glowing scraps to charge your light.
   Four scraps = one LIGHT BLAST (E): a comet that hunts her down. She throws fox-fire back at you; dodge it.
   Three blasts and she is caught. She waits if you fall behind; nothing resets. */
{const st=document.createElement('style');st.textContent=`
#ckHud{gap:12px!important;padding:7px 14px 7px 7px!important;border-radius:14px!important;background:rgba(12,8,16,.62)!important;border:1px solid rgba(255,255,255,.1)!important;box-shadow:0 8px 24px rgba(0,0,0,.35)!important}
#ckHud .mk{width:34px!important;height:34px!important;border-radius:50%!important}
#ckHud .ch{display:flex;gap:4px;margin-top:2px}#ckHud .ch i{width:16px;height:4px;border-radius:2px;background:rgba(255,255,255,.14);transition:background .25s,box-shadow .25s}#ckHud .ch i.on{background:#fff1c2;box-shadow:0 0 8px rgba(255,220,140,.9)}
#ckHud .st{display:none!important}
#ckMark{position:fixed;left:0;top:0;z-index:30;pointer-events:none;display:none;transform:translate(-50%,-100%);text-align:center;font:700 11px/1 Outfit,system-ui;letter-spacing:.14em;color:#fff;text-shadow:0 1px 3px #000}
#ckMark i{display:block;width:12px;height:12px;margin:0 auto 5px;transform:rotate(45deg);background:#ff8a5a;box-shadow:0 0 10px rgba(255,120,80,.9);border:2px solid #fff}
#ckMark.full i{background:#fff1c2;box-shadow:0 0 16px rgba(255,220,140,1)}
#ckRing{display:none!important}`;document.head.appendChild(st)}
function ck2Mark(){let m=$('ckMark');if(!m){m=document.createElement('div');m.id='ckMark';m.innerHTML='<i></i><b></b>';document.body.appendChild(m)}return m}
const CK2={paper:null};
function ck2Paper(){const g=new THREE.Group();if(!CK2.paper)CK2.paper=canvasTex(64,80,x=>{x.fillStyle='#f6e8c4';x.fillRect(0,0,64,80);x.strokeStyle='rgba(90,60,30,.6)';x.lineWidth=1.5;for(let y=12;y<74;y+=7){x.beginPath();x.moveTo(8,y);x.bezierCurveTo(24,y-2,40,y+2,56,y);x.stroke()}x.fillStyle='rgba(255,220,140,.35)';x.fillRect(0,0,64,80)});
  const pl=new THREE.Mesh(new THREE.PlaneGeometry(.42,.54),new THREE.MeshBasicMaterial({map:CK2.paper,side:THREE.DoubleSide,transparent:true}));g.add(pl);const gl=glowSprite(0xffd890,2.2,.75);g.add(gl);scene.add(g);g.userData.pl=pl;return g}
opnChase=function(next){if(OPN.ab)return;const K=opnFox();OPN.freeze=0;OPN.chase={i:1,t:0,dir:1,next,hits:0,stun:0,burst:0,tAll:0,charge:0,sc:[],scT:1.2,ff:[],ffT:3,dec:[],fire:[],cm:null};opnCSS();
  try{$('opnChase').classList.remove('on')}catch(x){}const u=ckUI();u.h.classList.add('on');u.pips.forEach(p=>p.classList.remove('on'));
  if(!u.h.querySelector('.ch')){const c=document.createElement('div');c.className='ch';c.innerHTML='<i></i><i></i><i></i><i></i>';u.h.querySelector('.tx').appendChild(c)}u.chs=[...u.h.querySelectorAll('.ch i')];u.chs.forEach(i=>i.classList.remove('on'));
  bossTimer=Math.max(bossTimer,9999);
  /* the broom flares under her: the chase is in the air */
  P.flying=true;P.glide=false;P.flyT=60;P.vy=Math.max(P.vy||0,9);try{sfx.fly()}catch(x){}try{runeFlash(P.pos,0xb58cff,3,.5)}catch(x){}
  try{sxLoop('opnRun','rush',.3,{fade:1})}catch(x){}ckPop('CATCH HAKUKO','Fly through the torn pages · charge your light');
  after(1.6,()=>{try{x5Hint(isTouch?'Chase her on the broom|fly through the glowing pages':'Chase her on the broom|fly through the glowing pages · Shift to go faster')}catch(x){}});
  OPN.tipT&&clearTimeout(OPN.tipT);OPN.tipT=setTimeout(()=>{try{if(OPN.chase&&OPN.chase.charge<4)x5Hint('')}catch(x){}},9000)};
opnChaseTick=function(dt){const C=OPN.chase,R=OPN.route,K=OPN.fox;if(!C||!K||CS.active||paused)return;C.tAll+=dt;const u=ckUI();
  if(!C.done){P.flying=true;P.flyT=Math.max(P.flyT||0,20)}
  const hp=headOf(P.pos,1);const fp=headOf(K.g.position,1.2);const d=hp.distanceTo(fp);
  let v=d>48?2.6:d>30?8.2:d>16?11.5:14.5;if(C.burst>0){C.burst-=dt;v=16}if(C.stun>0){C.stun-=dt;v=0}
  let b=R[C.i+C.dir];if(!b){C.dir*=-1;b=R[C.i+C.dir];try{sx('cackle',.6)}catch(x){}}const a=R[C.i];const L=Math.max(.5,a.distanceTo(b));C.t+=v*dt/L;
  if(C.t>=1){C.t=0;C.i+=C.dir;b=R[C.i+C.dir];if(!b){C.dir*=-1;b=R[C.i+C.dir]}}
  const A=R[C.i],B=R[C.i+C.dir]||A;const hop=Math.sin(C.t*Math.PI)*(.8+L*.08);K.g.position.set(lerp(A.x,B.x,C.t),lerp(A.y,B.y,C.t)+hop,lerp(A.z,B.z,C.t));
  if(C.stun>0){K.g.rotation.y+=dt*9*Math.max(0,C.stun-.3)}else K.g.rotation.y=lerpAngle(K.g.rotation.y,Math.atan2(B.x-A.x,B.z-A.z),Math.min(1,dt*8));
  if(K.anim){K.fe.t+=dt;try{K.anim(K.fe,dt,C.stun>0?0:Math.min(1.6,v/9),0)}catch(x){}}
  if(Math.random()<.6)SP.emit(headOf(K.g.position,1.5),{n:1,c0:0xffe0a0,c1:0xff6040,speed:.4,life:.5,s0:.3,s1:.02});
  /* torn scraps of the page drift up behind her */
  C.scT-=dt;if(C.scT<=0&&C.sc.length<6&&C.stun<=0){C.scT=rand(1.3,1.9);const s=ck2Paper();const p=K.g.position.clone().add(V3(rand(-1.5,1.5),rand(3.2,5.8),rand(-1.5,1.5)));s.position.copy(p);C.sc.push({s,p,t:16,ph:Math.random()*6})}
  for(let i=C.sc.length-1;i>=0;i--){const q=C.sc[i];q.t-=dt;q.ph+=dt;q.s.position.set(q.p.x+Math.sin(q.ph*1.3)*.4,q.p.y+Math.sin(q.ph*2)*.35,q.p.z+Math.cos(q.ph)*.4);q.s.userData.pl.rotation.set(Math.sin(q.ph*2)*.6,q.ph*2.2,Math.cos(q.ph*1.7)*.4);
    if(q.s.position.distanceTo(hp)<2.6&&C.charge<4){C.charge++;try{sx('ofsparkle',.55,null,{rate:1+C.charge*.08})}catch(x){}SP.emit(q.s.position.clone(),{n:30,c0:0xffffff,c1:0xffc060,speed:3,life:.6,s0:.25,s1:.02});scene.remove(q.s);C.sc.splice(i,1);
      if(C.charge>=4){ckPop('LIGHT CHARGED','');try{x5Hint(isTouch?'Tap · Light blast':'E · Light blast|or click',()=>ck2Blast())}catch(x){}}continue}
    if(q.t<=0){scene.remove(q.s);C.sc.splice(i,1)}}
  u.chs&&u.chs.forEach((c,i)=>c.classList.toggle('on',i<C.charge));
  /* fox-fire thrown back at you */
  C.ffT-=dt;if(C.ffT<=0&&d<34&&C.stun<=0){C.ffT=rand(2,2.8);const o=glowSprite(0xff7a30,1.4,1);o.add(glowSprite(0xffffff,.45,1));o.position.copy(headOf(K.g.position,1.6));scene.add(o);
    const lead=hp.clone().add(V3((P.vx||0)*.4,0,(P.vz||0)*.4));const vel=lead.sub(o.position).normalize().multiplyScalar(19);C.ff.push({o,vel,t:3});try{sx('fireball',.35,null,{rate:1.3})}catch(x){}}
  for(let i=C.ff.length-1;i>=0;i--){const f=C.ff[i];f.t-=dt;f.o.position.addScaledVector(f.vel,dt);FL.emit(f.o.position.clone(),{n:2,c0:0xffd080,c1:0xff3010,s0:.7,s1:.1,life:.3,speed:.6});
    if(f.o.position.distanceTo(hp)<1.25){try{damagePlayer(maxHP()*.07)}catch(x){}try{opnFlash(260,'#5a1808')}catch(x){}P.shake=Math.max(P.shake||0,.5);SP.emit(f.o.position.clone(),{n:30,c0:0xffd080,c1:0xff3010,speed:4,life:.5});scene.remove(f.o);C.ff.splice(i,1);continue}
    if(f.t<=0){scene.remove(f.o);C.ff.splice(i,1)}}
  /* HUD + marker over her head */
  u.d.textContent=Math.round(d)+' m';const m=ck2Mark();const sp=headOf(K.g.position,2.3).project(camera);if(sp.z<1&&Math.abs(sp.x)<1.05&&Math.abs(sp.y)<1.05){m.style.display='block';m.style.left=((sp.x+1)/2*innerWidth)+'px';m.style.top=((1-sp.y)/2*innerHeight)+'px';m.querySelector('b').textContent=Math.round(d)+' M';m.classList.toggle('full',C.charge>=4)}else m.style.display='none'};
/* the light blast: a comet that hunts her */
function ck2Blast(){const C=OPN.chase,K=OPN.fox;if(!C||!K||C.charge<4||C.cm)return;C.charge=0;x5Hint('');try{W.a.fire('Spell_Simple_Shoot',.6)}catch(x){}
  const g=new THREE.Group();const core=new THREE.Mesh(SPX_SPH(),SPX.orbMat(0xfff6dc,0xff8a20));core.scale.setScalar(.6);g.add(core);g.add(SPX.flare(0xffe0a0,5,.9));g.position.copy(headOf(P.pos,1.2));scene.add(g);let pos=g.position.clone();
  try{SPX.ribbon(()=>pos,{a:0xfff0c0,b:0xff6a00,w:.9,n:28,alive:()=>!!g.parent})}catch(x){}try{sx('oeblast',.6,null,{rate:1.3})}catch(x){}try{sx('fireball',.8)}catch(x){}C.cm=g;let lt=0;
  addFx(g,3,(f)=>{const dt=f.t-lt;lt=f.t;const tg=headOf(K.g.position,1.2);const dv=tg.clone().sub(pos);const dl=dv.length();pos.addScaledVector(dv.normalize(),Math.min(dl,(26+f.t*25)*dt));g.position.copy(pos);
    FL.emit(pos.clone(),{n:5,c0:0xfff0b0,c1:0xff4000,s0:1.2,s1:.2,life:.35,speed:2});if(dl<1.2&&!g.userData.hit){g.userData.hit=1;f.t=f.dur;ck2Hit()}},()=>{C.cm=null})}
function ck2Hit(){const C=OPN.chase,K=OPN.fox;if(!C||!K)return;const p=headOf(K.g.position,1.2);try{SPX.blast(p,4.5,0xff8a2a,0x2a1208)}catch(x){}try{SPX.shock(p,0xffffff,.4,8,.6)}catch(x){}
  SP.emit(p,{n:120,c0:0xffffff,c1:0xffa040,speed:9,life:.9,s0:.35,s1:.02});try{sx('impact',.9)}catch(x){}try{sx('cackle',.6,null,{rate:.8})}catch(x){}P.shake=Math.max(P.shake||0,.6);
  C.hits++;C.stun=1.5;C.burst=2.6;CK.ui.pips.forEach((q,i)=>q.classList.toggle('on',i<C.hits));
  if(C.hits>=3){ckPop('CAUGHT','');C.done=1;after(.9,()=>{P.flying=false;opnFaceoff()})}else ckPop('HIT!',C.hits===1?'She is slowing down':'One more')}
/* spells still sting: a cast in range makes her stumble (no hit counted) */
{const _ch=ckHit;ckHit=function(tg){const C=OPN.chase;if(C&&tg&&tg.real&&C.stun<=0){C.stun=.6;SP.emit(headOf(tg.g.position,1.3),{n:40,c0:0xffffff,c1:0xffa040,speed:5,life:.6});try{sx('impact',.6)}catch(x){}return}if(tg&&!tg.real)return _ch.apply(this,arguments)}}
{const _f=opnFaceoff;opnFaceoff=function(){const C=OPN.chase;if(C){for(const q of C.sc||[])scene.remove(q.s);for(const f of C.ff||[])scene.remove(f.o);C.sc=[];C.ff=[]}try{$('ckMark').style.display='none'}catch(x){}return _f.apply(this,arguments)}}
{const _a=opnAbort;opnAbort=function(){const C=OPN.chase;if(C){for(const q of C.sc||[])scene.remove(q.s);for(const f of C.ff||[])scene.remove(f.o)}try{$('ckMark').style.display='none'}catch(x){}return _a.apply(this,arguments)}}
