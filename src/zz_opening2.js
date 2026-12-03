/* ================= OPENING v4: a bigger, brighter flat, real clocks, a better first light,
   the escape from the black smoke (her first light, thrown for the first time) and a seamless jump into the film,
   now upscaled to 1080p with its own score and sound design (Maëlle's voice kept) ================= */

/* ---------- sound pack 3: the escape, the first light, the attic ---------- */
const SFX3={idx:{"sx_oesmoke_0": [0, 113050], "sx_oefizzle_0": [113050, 28935], "sx_oeblast_0": [141985, 42833], "sx_oeshriek_0": [184818, 42833], "sx_oesteps_0": [227651, 57095], "sx_oedoor_0": [284746, 28935], "sx_ofsparkle_0": [313681, 57095], "sx_ofattic_0": [370776, 280913], "sx_ofclockstop_0": [651689, 57095], "sx_ofglow_0": [708784, 84890], "sx_ofrise_0": [793674, 169004]}};
for(const k in SFX3.idx)SX.sets[k.slice(3,-2)]=1;
{const _cl=clipLoad;clipLoad=function(k){const ix=SFX3.idx[k];if(!ix||CLIP.req[k])return _cl.apply(this,arguments);if(!SFX3.p)SFX3.p=fetch('assets/sfx3.mp3').then(r=>r.ok?r.arrayBuffer():null).catch(()=>null);
  CLIP.req[k]=SFX3.p.then(b=>new Promise(res=>{if(!b)return res(null);const go=()=>{if(!AC){setTimeout(go,300);return}try{const p=AC.decodeAudioData(b.slice(ix[0],ix[0]+ix[1]),x=>{CLIP.buf[k]=x;res(x)},()=>res(null));if(p&&p.catch)p.catch(()=>{})}catch(e){res(null)}};go()}));return CLIP.req[k]}}
function sfx3Pre(){for(const k in SFX3.idx)try{clipLoad(k)}catch(x){}}

/* ================= the film in 1080p: six chunks (each under the hosting limit) chained on one audio clock ================= */
const FHQ={ch:[['assets/film_1.mp4?v=160',0,19.5],['assets/film_2.mp4?v=160',19.5,19.625],['assets/film_3.mp4?v=160',39.125,19.5],['assets/film_4.mp4?v=160',58.625,19.625],['assets/film_5.mp4?v=160',78.25,19.5],['assets/film_6.mp4?v=160',97.75,7.083]],au:'assets/film_audio.mp3?v=152',T:104.83,pf:0,subs:[[1.16, 5.9, "Paris, after midnight... when the whole city is asleep."], [10.18, 13.2, "Hi. I'm Maëlle. I'm a witch."], [13.5, 15.6, "Well... still learning."], [19.98, 24.5, "I grew up right here, under the rooftops,\nwith my grandparents."], [25.4, 26.62, "Grandma talked to the moon."], [26.66, 29.75, "Everyone thought she was just a sweet old lady..."], [29.9, 31.3, "...she was a witch."], [31.8, 34.6, "She put my very first light in my hands."], [34.8, 36.2, "I was seven."], [39.9, 44.4, "Then, ten years ago... something rose from the river."], [44.5, 46.6, "A crown, made of smoke."], [47.3, 50.3, "That night, every clock in the flat stopped."], [50.6, 52.6, "And in the morning... they were gone."], [52.65, 58.9, "All they left me was her book, her hat...\nand an old broom that wouldn't stop glowing."], [60.5, 65.5, "So I taught myself.\nNight after night, on the roofs of Paris."], [66.1, 69.8, "No coven. No master. A lot of falling."], [74.1, 76.5, "But one night... I flew."], [78.1, 81.4, "Tonight, Paris is far too quiet."], [81.7, 85.1, "And someone is running across my rooftops."], [85.3, 86.7, "There you are."], [88.7, 91.9, "Wherever you are, Grandma...\nI'm coming to find you."]]};
function fhqSrc(s){return(FILM.pre&&FILM.pre[s]&&FILM.pre[s].url)||s}
/* fetch the whole film in order while the opening plays */
function fhqPrefetch(){if(FHQ.pf)return;FHQ.pf=1;FILM.pre=FILM.pre||{};const list=[FHQ.au].concat(FHQ.ch.map(c=>c[0]));let i=0;
  const nx=()=>{if(i>=list.length)return;const s=list[i++];if(FILM.pre[s])return nx();const P=FILM.pre[s]={url:null};fetch(s).then(r=>r.ok?r.blob():null).then(b=>{if(b)P.url=URL.createObjectURL(b);nx()}).catch(()=>nx())};nx()}
function playFilmHQ(done,opt){const SUBS=opt.subs||FHQ.subs||FILM.subs;if(FILM.on){done&&done();return}FILM.on=true;
  const wasP=paused;paused=true;try{if(AC&&AC.state==='running')AC.suspend()}catch(e){}
  const o=document.createElement('div');o.id='filmO';FILM.el=o;const white=!!opt.white;
  o.style.cssText='position:fixed;inset:0;z-index:99999;overflow:hidden;background:'+(opt.soft?'transparent':white?'#fff4dc':'#000')+';opacity:'+(opt.soft?0:(white||opt.instant?1:0))+';transition:opacity .6s';
  o.innerHTML='<video class="fhq" muted playsinline preload="auto"></video><video class="fhq" muted playsinline preload="auto"></video>'+
    '<div id="filmW" style="position:absolute;inset:0;pointer-events:none;background:radial-gradient(circle at 50% 50%,#ffffff 0%,#fff3d6 45%,#ffd99a 100%);opacity:'+(white?1:0)+';transition:opacity 2.6s cubic-bezier(.3,.1,.2,1)"></div>'+
    '<div id="filmS" style="position:absolute;z-index:4;left:6%;right:6%;bottom:7%;text-align:center;font:600 clamp(16px,2.3vw,30px)/1.35 Outfit,system-ui,sans-serif;color:#fff4e6;letter-spacing:.01em;text-shadow:0 0 6px #000,0 2px 10px rgba(0,0,0,.95),0 0 22px rgba(20,8,16,.8);white-space:pre-line;opacity:0;transition:opacity .15s;pointer-events:none"></div>'+
    '<button id="filmSkip" style="position:absolute;right:22px;top:18px;font:700 14px/1 Outfit,system-ui,sans-serif;letter-spacing:.08em;color:#f3d79a;background:rgba(10,6,14,.55);border:1px solid rgba(243,215,154,.45);border-radius:999px;padding:10px 16px;cursor:pointer;opacity:.75;z-index:5">SKIP ›</button>'+
    '<button id="filmTap" style="display:none;position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:6;font:700 18px/1 Outfit,system-ui,sans-serif;color:#1a0f06;background:#f3c463;border:0;border-radius:999px;padding:16px 26px;cursor:pointer">▶ Play</button>';
  document.body.appendChild(o);if(opt.noSkip)o.querySelector('#filmSkip').style.display='none';if(!white&&!opt.instant&&!opt.soft)requestAnimationFrame(()=>o.style.opacity='1');
  const V=[...o.querySelectorAll('.fhq')];for(const v of V){v.style.cssText='position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:transparent;opacity:0;z-index:1';v._i=-1}
  const sub=o.querySelector('#filmS'),tap=o.querySelector('#filmTap'),wh=o.querySelector('#filmW');const A=new Audio();A.preload='auto';A.src=fhqSrc(FHQ.au);
  const cues=(opt.cues||[]).slice().sort((a,b)=>a[0]-b[0]);let ci=0,nearDone=false,ended=false,raf=0,started=false,useClock=false,c0=0,curSub=-1,shown=false;
  const from=opt.from||0,to=Math.min(opt.to||FHQ.T,FHQ.T);
  const chAt=t=>{for(let i=FHQ.ch.length-1;i>=0;i--)if(t>=FHQ.ch[i][1]-.001)return i;return 0};
  const load=(v,i)=>{if(v._i===i)return;v._i=i;v.src=fhqSrc(FHQ.ch[i][0]);try{v.load()}catch(e){}};
  let cur=chAt(from),vis=V[0];load(V[0],cur);if(cur+1<FHQ.ch.length)load(V[1],cur+1);
  V[0].addEventListener('loadedmetadata',()=>{try{V[0].currentTime=Math.max(0,from-FHQ.ch[cur][1])}catch(e){}},{once:true});
  const clock=()=>useClock?from+(performance.now()-c0)/1000:A.currentTime;
  const reveal=()=>{if(shown)return;shown=true;vis.style.opacity='1';if(!opt.soft)o.style.background='#000';if(white){wh.style.opacity='0'}
    if(opt.soft){/* the film surfaces slowly out of a blur, its sound rising with it */o.style.transition='opacity 2.6s ease-in-out';o.style.opacity='1';for(const v of V){v.style.transition='filter 3.4s cubic-bezier(.3,.1,.2,1),opacity .2s';v.style.filter='blur(18px) brightness(1.35) saturate(.8)'}
      requestAnimationFrame(()=>requestAnimationFrame(()=>{for(const v of V)v.style.filter='blur(0) brightness(1) saturate(1)'}));setTimeout(()=>{o.style.background='#000'},2700);
      A.volume=0;const t0=performance.now();const vi=setInterval(()=>{const k=Math.min(1,(performance.now()-t0)/3000);A.volume=k*k;if(k>=1||ended)clearInterval(vi)},50)}
    try{opt.onFirst&&opt.onFirst()}catch(x){}};
  const go=()=>{if(started||ended)return;started=true;try{if(from&&Math.abs(A.currentTime-from)>.2)A.currentTime=from}catch(e){}if(useClock)c0=performance.now();
    const p=A.play();if(p&&p.catch)p.catch(()=>{A.muted=true;const q=A.play();if(q&&q.catch)q.catch(()=>{useClock=true;c0=performance.now()})});
    const pv=vis.play();if(pv&&pv.catch)pv.catch(()=>{tap.style.display='block'});
    try{if(vis.requestVideoFrameCallback)vis.requestVideoFrameCallback(()=>reveal())}catch(e){}vis.addEventListener('playing',()=>setTimeout(reveal,60),{once:true});setTimeout(reveal,2500)};
  let rdy=0;V[0].addEventListener('canplay',()=>{rdy|=1;if(rdy===3)go()},{once:true});A.addEventListener('loadedmetadata',()=>{try{if(from)A.currentTime=from}catch(e){}},{once:true});A.addEventListener('canplay',()=>{rdy|=2;if(rdy===3)go()},{once:true});
  A.addEventListener('error',()=>{if(!useClock){useClock=true;c0=performance.now()-Math.max(0,(A.currentTime||from)-from)*1000}rdy|=2;if(rdy===3)go()},{once:true});setTimeout(go,4500);
  const tick=()=>{if(ended)return;const t=clock();
    if(started&&(t>=to-.03||(A.ended&&!useClock))){finish();return}
    if(started){const i=chAt(t);
      /* the next part waits, decoded and parked on its first frame, so the change is frame-exact */
      if(cur+1<FHQ.ch.length&&t>FHQ.ch[cur+1][1]-1.4){const nx=V.find(v=>v._i===cur+1);if(nx&&!nx._armed&&nx.readyState>=1){nx._armed=1;try{nx.pause();nx.currentTime=0}catch(e){}}}
      if(i!==cur){let nv=V.find(v=>v._i===i);if(!nv){nv=V.find(v=>v!==vis);load(nv,i)}
        const off=t-FHQ.ch[i][1];if(!(nv._armed&&off<.25)){try{nv.currentTime=Math.max(0,off)}catch(e){}}nv._armed=0;nv.playbackRate=1;const pp=nv.play();if(pp&&pp.catch)pp.catch(()=>{});
        const old=vis;vis=nv;cur=i;nv.style.zIndex='2';old.style.zIndex='1';let sw=false;
        const swap=()=>{if(sw)return;sw=true;nv.style.opacity='1';old.style.opacity='0';try{old.pause()}catch(e){}if(i+1<FHQ.ch.length)setTimeout(()=>{if(!ended)load(old,i+1)},400)};
        try{if(nv.requestVideoFrameCallback)nv.requestVideoFrameCallback(swap)}catch(e){}setTimeout(swap,420)}
      else if(vis.readyState>=2&&!vis.seeking){const want=t-FHQ.ch[cur][1],dr=vis.currentTime-want;/* drift is eased out with the playback rate, never by jumping */if(Math.abs(dr)>1.2){try{vis.currentTime=want}catch(e){}vis.playbackRate=1}else if(Math.abs(dr)>.06)vis.playbackRate=1-Math.max(-.12,Math.min(.12,dr*.6));else if(vis.playbackRate!==1)vis.playbackRate=1;if(vis.paused&&!vis.ended)vis.play().catch(()=>{})}}
    while(ci<cues.length&&t>=cues[ci][0]){try{cues[ci][1]()}catch(x){}ci++}
    if(opt.nearEnd&&!nearDone&&t>=to-opt.nearEnd[0]){nearDone=true;try{opt.nearEnd[1]()}catch(x){}}
    let k=-1;for(let i=0;i<SUBS.length;i++){const s=SUBS[i];if(t>=s[0]&&t<s[1]){k=i;break}}
    if(k!==curSub){curSub=k;if(k<0)sub.style.opacity='0';else{sub.textContent=SUBS[k][2];sub.style.opacity='1'}}raf=requestAnimationFrame(tick)};
  raf=requestAnimationFrame(tick);
  const finish=()=>{if(ended)return;ended=true;cancelAnimationFrame(raf);clearInterval(wd);removeEventListener('keydown',key,true);o.style.transition='opacity 1.1s ease';o.style.opacity='0';
    /* the sound fades with the picture, never cut */try{const v0=A.volume,t0=performance.now();const fi=setInterval(()=>{const k=Math.min(1,(performance.now()-t0)/1000);A.volume=v0*(1-k);if(k>=1){clearInterval(fi);try{A.pause()}catch(e){}}},40)}catch(e){try{A.pause()}catch(x){}}
    setTimeout(()=>{for(const v of V)try{v.pause()}catch(e){}o.remove();try{A.pause();A.removeAttribute('src');A.load()}catch(e){}FILM.el=null;FILM.on=false;paused=wasP;try{if(AC&&AC.state==='suspended')AC.resume()}catch(e){}done&&done()},1150)};
  const key=e=>{e.stopImmediatePropagation();e.preventDefault();if(!opt.noSkip&&!e.repeat&&(e.code==='Escape'||e.code==='Space'||e.code==='Enter'))finish()};addEventListener('keydown',key,true);
  o.querySelector('#filmSkip').addEventListener('click',finish);
  tap.addEventListener('click',()=>{tap.style.display='none';try{A.muted=false;A.play()}catch(e){}try{vis.play()}catch(e){}});
  /* a film that never starts must not freeze the game */
  let lt=-1,st=0;const wd=setInterval(()=>{if(ended)return clearInterval(wd);if(tap.style.display==='block'){st=0;return}const t=clock();if(t!==lt){lt=t;st=0;return}st++;if(st===3&&curSub<0){sub.textContent='Loading...';sub.style.opacity='.7'}if(st>=14)finish()},1000)}
{const _pf=playFilm;playFilm=function(done,opt){opt=opt||{};if(opt.src)return _pf.apply(this,arguments);return playFilmHQ(done,opt)}}

/* ================= the look: warm, bright and sharp while she is in the flat ================= */
const OLK={on:0,b:null};
function opnLook(on){try{if(on&&!OLK.on){OLK.on=1;OLK.b={pr:renderer.getPixelRatio(),hi:hemi.intensity,hc:hemi.color.getHex(),hg:hemi.groundColor.getHex(),moon:moonLight.intensity,bloom:bloomPass&&bloomPass.strength,
      lift:gradePass&&gradePass.uniforms.uLift.value,sat:gradePass&&gradePass.uniforms.uSat.value,sharp:gradePass&&gradePass.uniforms.uSharp.value};
      /* (no more forcing the pixel ratio up to 2 here: on a Retina laptop that is four times the pixels and the game chokes) */}
    else if(!on&&OLK.on){OLK.on=0;const b=OLK.b;hemi.intensity=b.hi;hemi.color.setHex(b.hc);hemi.groundColor.setHex(b.hg);moonLight.intensity=b.moon;if(bloomPass&&b.bloom!=null)bloomPass.strength=b.bloom;
      if(gradePass){const u=gradePass.uniforms;u.uLift.value=b.lift;u.uSat.value=b.sat;u.uSharp.value=b.sharp}if(renderer.getPixelRatio()!==b.pr){renderer.setPixelRatio(b.pr);resize()}}}catch(x){console.warn('opnLook',x)}}
{const _mt=muTick;muTick=function(dt){_mt(dt);const want=!!(OPN.look&&OPN.R&&MODE!=='open');if(want!==!!OLK.on)opnLook(want);
  if(OLK.on){const b=OLK.b,dk=OPN.dark&&!OPN.street?.55:1;hemi.color.setHex(OPN.street?0x9aa0d8:0xffd6ac);hemi.groundColor.setHex(OPN.street?0x302838:0x4a2c1c);hemi.intensity=(OPN.street?1.0:1.0)*dk;moonLight.intensity=b.moon*(OPN.street?1.25:.8);
    if(bloomPass)bloomPass.strength=Math.min(b.bloom||0,.35);if(gradePass){const u=gradePass.uniforms;u.uLift.value=(b.lift||0)+.02;u.uSat.value=Math.max(b.sat||1,1.14);u.uSharp.value=Math.max(b.sharp||0,.38)}}}}
/* warm light that travels with the little light, and a brighter room */
{const _l=opnLights;opnLights=function(dt){_l.apply(this,arguments);const R=OPN.R;if(!R||!OPN.lit)return;
  if(!OPN.dark){lampLights[0].intensity*=.9;lampLights[0].distance=14}
  if(OPN.light&&!(OPN.purple>0)){infernoLight.position.copy(OPN.light.position).add(V3(0,.15,0));infernoLight.color.setHex(0xffc27a);infernoLight.distance=7;infernoLight.intensity=(OPN.orbBoost||0)+(OPN.dark?1.6:.9)}}}

/* ================= real clocks: brass and walnut bezels, enamel dials, spade hands, two pendulums ================= */
function clkFace(style){return canvasTex(512,512,x=>{const c=256,bg={ivory:['#e9dcbc','#b99e6e'],black:['#2a2632','#0f0d14'],enamel:['#e6e0d2','#b4a88e'],gold:['#dcc48a','#9a7a3a']}[style]||['#e9dcbc','#b99e6e'];
  const g=x.createRadialGradient(c,c*.8,20,c,c,c);g.addColorStop(0,bg[0]);g.addColorStop(1,bg[1]);x.fillStyle=g;x.beginPath();x.arc(c,c,c-1,0,7);x.fill();
  const ink=style==='black'?'#e6c67a':'#1e150c';x.strokeStyle=ink;x.fillStyle=ink;x.lineWidth=3;x.beginPath();x.arc(c,c,c-30,0,7);x.stroke();x.lineWidth=1.6;x.beginPath();x.arc(c,c,c-56,0,7);x.stroke();x.beginPath();x.arc(c,c,c-120,0,7);x.stroke();
  for(let i=0;i<60;i++){const a=i/60*Math.PI*2,r0=c-30,r1=i%5?c-44:c-56;x.lineWidth=i%5?2:5;x.beginPath();x.moveTo(c+Math.sin(a)*r0,c-Math.cos(a)*r0);x.lineTo(c+Math.sin(a)*r1,c-Math.cos(a)*r1);x.stroke()}
  x.font='600 44px Georgia,"Times New Roman",serif';x.textAlign='center';x.textBaseline='middle';const RN=['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI'];
  for(let i=0;i<12;i++){const a=i/12*Math.PI*2;x.save();x.translate(c+Math.sin(a)*(c-88),c-Math.cos(a)*(c-88));x.rotate(a);x.fillText(RN[i],0,0);x.restore()}
  x.font='italic 24px Georgia,serif';x.fillText('Paris',c,c+74);x.font='14px Georgia,serif';x.fillText('Rue des Horlogers',c,c+100);
  for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4;x.beginPath();x.arc(c+Math.sin(a)*(c-120)*.55,c-Math.cos(a)*(c-120)*.55,3,0,7);x.fill()}
  const v=x.createRadialGradient(c,c,c*.5,c,c,c);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,style==='black'?'rgba(0,0,0,.4)':'rgba(70,40,10,.32)');x.fillStyle=v;x.beginPath();x.arc(c,c,c,0,7);x.fill();
  for(let i=0;i<500;i++){x.fillStyle=`rgba(90,60,20,${Math.random()*.07})`;x.fillRect(Math.random()*512,Math.random()*512,2,2)}})}
const CLKGLINT=canvasTex(128,128,x=>{const g=x.createLinearGradient(0,0,128,128);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.38,'rgba(255,255,255,0)');g.addColorStop(.46,'rgba(255,255,255,.32)');g.addColorStop(.52,'rgba(255,255,255,.08)');g.addColorStop(.6,'rgba(255,255,255,.18)');g.addColorStop(.66,'rgba(255,255,255,0)');x.fillStyle=g;x.beginPath();x.arc(64,64,63,0,7);x.fill()});
function clkHand(len,w,col,tip){const s=new THREE.Shape();s.moveTo(-w*.5,-len*.14);s.lineTo(w*.5,-len*.14);s.lineTo(w*.32,len*.7);if(tip){s.lineTo(w*1.25,len*.8);s.lineTo(0,len);s.lineTo(-w*1.25,len*.8)}else{s.lineTo(0,len)}s.lineTo(-w*.32,len*.7);s.closePath();
  return new THREE.Mesh(new THREE.ShapeGeometry(s),new THREE.MeshStandardMaterial({color:col,metalness:.6,roughness:.35}))}
function clkBuild(R,kind,r,style,frame){const cg=new THREE.Group();const brass=std({color:0xd8ae5e,metalness:.75,roughness:.3}),walnut=R.mats&&R.mats.woodM?R.mats.woodM:std({color:0x5a3a22,roughness:.55});
  const bez=frame==='wood'?walnut:brass;
  const prof=[[r-.012,0],[r+.03,0],[r+.055,.018],[r+.06,.042],[r+.045,.068],[r+.018,.08],[r-.004,.066]].map(([a,b])=>new THREE.Vector2(a,b));
  if(kind==='oct'){const o=new THREE.Mesh(new THREE.CylinderGeometry(r+.1,r+.1,.07,8),walnut);o.rotation.x=Math.PI/2;o.rotation.y=Math.PI/8;o.position.z=.035;cg.add(o);
    const drop=new THREE.Mesh(new THREE.BoxGeometry(r*1.3,r*2.1,.07),walnut);drop.position.set(0,-r*1.75,.035);cg.add(drop);
    const win=new THREE.Mesh(new THREE.PlaneGeometry(r*.8,r*1.3),std({color:0x1a120a,roughness:.9}));win.position.set(0,-r*1.85,.072);cg.add(win);
    const pv=new THREE.Group();pv.position.set(0,-r*1.15,.08);cg.add(pv);const rod=new THREE.Mesh(new THREE.BoxGeometry(.012,r*1.2,.006),brass);rod.position.y=-r*.6;pv.add(rod);
    const bob=new THREE.Mesh(new THREE.CylinderGeometry(r*.24,r*.24,.012,24),brass);bob.rotation.x=Math.PI/2;bob.position.y=-r*1.2;pv.add(bob);(R.hqP=R.hqP||[]).push({p:pv,amp:.2,rate:1})}
  if(kind==='sun'){for(let i=0;i<24;i++){const a=i/24*Math.PI*2,L=r*(i%2?.7:1.05);const ray=new THREE.Mesh(new THREE.ConeGeometry(.018,L,6),brass);ray.position.set(Math.sin(a)*(r+L/2+.02),Math.cos(a)*(r+L/2+.02),.03);ray.rotation.z=-a;cg.add(ray)}}
  if(kind==='reg'){const cw=r*2.9,ch=r*7.4;const box=new THREE.Mesh(new THREE.BoxGeometry(cw,ch,.16),walnut);box.position.set(0,-ch/2+r*1.45,.08);cg.add(box);
    const crest=new THREE.Mesh(new THREE.CylinderGeometry(cw*.55,cw*.55,.17,24,1,false,-Math.PI/2,Math.PI),walnut);crest.rotation.x=Math.PI/2;crest.rotation.z=Math.PI/2;crest.position.set(0,r*1.45,.085);cg.add(crest);
    const back=new THREE.Mesh(new THREE.PlaneGeometry(cw*.8,ch*.62),std({color:0x2a1608,roughness:.8}));back.position.set(0,-ch*.48+r*1.45,.165);cg.add(back);
    const pv=new THREE.Group();pv.position.set(0,-r*1.15,.18);cg.add(pv);const rod=new THREE.Mesh(new THREE.BoxGeometry(.014,ch*.5,.008),brass);rod.position.y=-ch*.25;pv.add(rod);
    const bob=new THREE.Mesh(new THREE.CylinderGeometry(r*.5,r*.5,.016,28),brass);bob.rotation.x=Math.PI/2;bob.position.y=-ch*.5;pv.add(bob);(R.hqP=R.hqP||[]).push({p:pv,amp:.09,rate:.5});
    const gl=new THREE.Mesh(new THREE.PlaneGeometry(cw*.82,ch*.66),new THREE.MeshStandardMaterial({color:0xddeeff,transparent:true,opacity:.1,roughness:.05,metalness:.3,depthWrite:false}));gl.position.set(0,-ch*.48+r*1.45,.2);cg.add(gl)}
  const zf=kind==='reg'?.17:0;const bz=new THREE.Mesh(new THREE.LatheGeometry(prof,48),bez);bz.rotation.x=Math.PI/2;bz.position.z=zf;cg.add(bz);
  const back=new THREE.Mesh(new THREE.CylinderGeometry(r+.02,r+.03,.04,40),bez);back.rotation.x=Math.PI/2;back.position.z=zf+.02;cg.add(back);
  const fc=new THREE.Mesh(new THREE.CircleGeometry(r,48),std({map:clkFace(style),roughness:.75,color:0xcfc2a8}));fc.position.z=zf+.045;cg.add(fc);
  const hc=style==='black'?0xe0be6a:0x141010;const hp=(len,w,tip,z)=>{const p=new THREE.Group();p.position.z=zf+z;p.add(clkHand(len,w,hc,tip));cg.add(p);return p};
  const hh=hp(r*.52,r*.07,1,.05),mm=hp(r*.8,r*.05,1,.055);const ss=new THREE.Group();ss.position.z=zf+.06;const sh=new THREE.Mesh(new THREE.BoxGeometry(r*.012+.002,r*.92,.002),std({color:0xa01818,roughness:.4}));sh.position.y=r*.32;ss.add(sh);
  const cw2=new THREE.Mesh(new THREE.CircleGeometry(r*.05,12),std({color:0xa01818}));cw2.position.y=-r*.12;ss.add(cw2);cg.add(ss);
  const cap=new THREE.Mesh(new THREE.CylinderGeometry(r*.045,r*.05,.02,16),brass);cap.rotation.x=Math.PI/2;cap.position.z=zf+.065;cg.add(cap);
  const gl=new THREE.Mesh(new THREE.SphereGeometry(r*2.2,32,8,0,Math.PI*2,0,.47),new THREE.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.05,roughness:.08,metalness:.2,depthWrite:false}));gl.rotation.x=Math.PI/2;gl.position.z=zf+.074-r*2.2*Math.cos(.47);cg.add(gl);
  const gt=new THREE.Mesh(new THREE.CircleGeometry(r*.98,32),new THREE.MeshBasicMaterial({map:CLKGLINT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.14}));gt.position.z=zf+.078;cg.add(gt);
  hh.rotation.z=-rand(0,6.28);mm.rotation.z=-rand(0,6.28);ss.rotation.z=-rand(0,6.28);
  cg.traverse(o=>{if(o.isMesh&&!o.material.transparent){o.castShadow=true;o.receiveShadow=true}});return{g:cg,h:hh,m:mm,s:ss}}
function opnClocksHQ(R){if(R.hqClk)return;R.hqClk=1;const W=R.W;
  for(const c of R.clocks){const cg=c.h&&c.h.parent;if(cg&&cg.parent)cg.parent.remove(cg)}R.clocks=[];R.hqP=[];
  const L=[['round',.3,'ivory','brass',.4,1.95],['oct',.23,'enamel','wood',-.95,2.38],['sun',.16,'black','brass',1.35,2.4],['reg',.17,'ivory','wood',2.6,2.3],['round',.2,'black','brass',-1.85,1.72],['round',.15,'enamel','brass',1.25,1.55],['round',.16,'gold','wood',-.35,2.88]];
  L.forEach(([k,r,st,fr,z,y],i)=>{const c=clkBuild(R,k,r,st,fr);c.g.position.set(W-.04,y,z);c.g.rotation.y=-Math.PI/2;R.g.add(c.g);R.clocks.push({h:c.h,m:c.m,s:c.s,rate:1+i*.013})})}
{const _t=opnTick;opnTick=function(dt){const r=_t.apply(this,arguments);const R=OPN.R;if(R&&R.hqP&&OPN.tick){const t=OPN.clk||0;for(const p of R.hqP)p.p.rotation.z=Math.sin(t*Math.PI*p.rate)*p.amp}return r}}

/* ================= the door to the stairs (north wall) ================= */
function opnDoor(R){if(R.door3)return;const D=R.D,g=R.g,x0=-2.9;const wood=R.mats&&R.mats.woodM||std({color:0x5a3a22}),dark=R.mats&&R.mats.darkW||std({color:0x2c1a10});
  const stair=canvasTex(128,256,x=>{const gr=x.createLinearGradient(0,0,0,256);gr.addColorStop(0,'#050304');gr.addColorStop(.7,'#120a06');gr.addColorStop(1,'#3a2210');x.fillStyle=gr;x.fillRect(0,0,128,256);
    for(let i=0;i<9;i++){const y=150+i*12,w=128-i*8;x.fillStyle=`rgba(255,170,90,${.05+i*.03})`;x.fillRect((128-w)/2,y,w,2)}});
  const hole=new THREE.Mesh(new THREE.PlaneGeometry(1.02,2.12),new THREE.MeshBasicMaterial({map:stair}));hole.position.set(x0,1.06,-D+.02);g.add(hole);
  const B=(w,h,d,m,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g.add(o);return o};
  B(.1,2.3,.12,wood,x0-.56,1.15,-D+.06);B(.1,2.3,.12,wood,x0+.56,1.15,-D+.06);B(1.24,.12,.13,wood,x0,2.26,-D+.06);
  const piv=new THREE.Group();piv.position.set(x0-.5,1.06,-D+.08);g.add(piv);const leaf=new THREE.Mesh(new THREE.BoxGeometry(1,2.1,.05),dark);leaf.position.x=.5;leaf.castShadow=true;piv.add(leaf);
  for(const y of[.48,-.42]){const pn=new THREE.Mesh(new THREE.BoxGeometry(.72,.72,.02),wood);pn.position.set(.5,y,.03);piv.add(pn)}
  const kn=new THREE.Mesh(new THREE.SphereGeometry(.04,10,8),std({color:0xc8a050,metalness:.9,roughness:.3}));kn.position.set(.88,0,.06);piv.add(kn);
  R.door3={piv,at:R.L(x0,0,-D+.7),open:0}}
{const _r=opnRoom;opnRoom=function(){const fresh=!OPN.R;const R=_r.apply(this,arguments);if(fresh&&R){try{opnClocksHQ(R)}catch(x){console.warn('clk',x)}try{opnDoor(R)}catch(x){console.warn('door',x)}}return R}}

/* ================= the first light, given properly: motes spiral off her finger and gather into a living flame ================= */
const RAYT=canvasTex(256,256,x=>{x.translate(128,128);for(let i=0;i<14;i++){x.rotate(Math.PI*2/14);const g=x.createLinearGradient(0,0,0,-128);g.addColorStop(0,'rgba(255,240,200,.55)');g.addColorStop(1,'rgba(255,200,120,0)');x.fillStyle=g;x.beginPath();x.moveTo(-4,0);x.lineTo(0,-128);x.lineTo(4,0);x.fill()}});
function opnOrbDress(L){if(!L||L.userData.hq)return;L.userData.hq=1;const halo=glowSprite(0xffc070,2.4,.45);L.add(halo);const core=glowSprite(0xffffff,.45,1);L.add(core);
  const rays=new THREE.Sprite(new THREE.SpriteMaterial({map:RAYT,color:0xffe2a8,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.5}));rays.scale.setScalar(2.2);L.add(rays);L.userData.rays=rays;L.userData.halo=halo}
{const _t=opnTick;opnTick=function(dt){const r=_t.apply(this,arguments);const L=OPN.light;
  if(L&&L!==OPN.lastL){OPN.lastL=L;opnOrbDress(L);if(OPN.gran&&!OPN.esc){OPN.giftT=1.4;}}
  if(L&&L.userData.rays){const t=OPN.clk||0;L.userData.rays.material.rotation=t*.35;L.userData.rays.material.opacity=(.35+Math.sin(t*2.3)*.1)*(OPN.lightFlick?.5:1)*(1+(OPN.orbBoost||0)*.3);
    L.userData.halo.material.opacity=.4+(OPN.orbBoost||0)*.25;if(Math.random()<.35)SP.emit(L.position.clone().add(V3(rand(-.2,.2),rand(-.1,.2),rand(-.2,.2))),{n:1,c0:0xffffff,c1:0xffb060,speed:.25,up:.35,life:1,s0:.07,s1:.01})}
  if(OPN.giftT>0&&L&&OPN.gran){OPN.giftT-=dt;const k=1-OPN.giftT/1.4;let hp=null;try{hp=V3();OPN.gran.handR.getWorldPosition(hp)}catch(x){hp=headOf(OPN.gran.g.position,1.1)}
    for(let i=0;i<3;i++){const a=(OPN.clk||0)*7+i*2.1,rr=.35*(1-k);const p=hp.clone().lerp(L.position,k).add(V3(Math.cos(a)*rr,Math.sin(a*1.3)*rr*.5,Math.sin(a)*rr));
      SP.emit(p,{n:1,c0:0xfff4d0,c1:0xffa040,speed:.05,life:.5,s0:.12,s1:.01})}}
  return r}}

/* ================= the black smoke: a living shadow left behind by the Crown, it changes shape as it hunts ================= */
const SMKT=canvasTex(128,128,x=>{const g=x.createRadialGradient(64,64,3,64,64,64);g.addColorStop(0,'rgba(6,3,10,1)');g.addColorStop(.4,'rgba(10,5,16,.9)');g.addColorStop(.72,'rgba(16,8,26,.4)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,128,128)});
const SMK={S:null};
function shdTarget(shape,i,N){const u=(i+.5)/N,gs=i*2.399963;switch(shape){
  case'wraith':{const y=u*2.5;const r=y>2.05?.32:.75*(1-y/2.9)+.12;return V3(Math.cos(gs)*r,y+.1,Math.sin(gs)*r*.8)}
  case'maw':{if(u<.38){const t=u/.38,y=1-2*t,rr=Math.sqrt(1-y*y);return V3(Math.cos(gs)*rr*.75,1.5+y*.7,-.35+Math.sin(gs)*rr*.75)}
    if(u<.69){const t=(u-.38)/.31;return V3(Math.sin(gs)*.45*(1-t*.6),1.85+Math.sin(t*3.1)*.15,.1+t*1.6)}const t=(u-.69)/.31;return V3(Math.sin(gs)*.35*(1-t*.5),.95-Math.sin(t*3.1)*.1,.1+t*1.35)}
  case'claw':{if(u<.3){const t=u/.3,y=1-2*t,rr=Math.sqrt(1-y*y);return V3(Math.cos(gs)*rr*.55,1.3+y*.45,Math.sin(gs)*rr*.45)}const f=Math.floor((u-.3)/.7*5),t=((u-.3)/.7*5)%1,a=(f-2)*.38;
    return V3(Math.sin(a)*(.4+t*.9),1.45+Math.sin(t*2.6)*.55-t*.2,.25+Math.cos(a)*t*1.5)}
  case'crown':{if(u<.45){return V3(Math.cos(gs)*.95,1.3+Math.sin(gs*3)*.08,Math.sin(gs)*.95)}const f=Math.floor((u-.45)/.55*7),t=((u-.45)/.55*7)%1,a=f/7*Math.PI*2;return V3(Math.cos(a)*.95*(1-t*.15),1.35+t*1.3,Math.sin(a)*.95*(1-t*.15))}
  default:{const y=1-2*u,rr=Math.sqrt(1-y*y);return V3(Math.cos(gs)*rr,1.2+y*.9,Math.sin(gs)*rr)}}}
const SMK_EYE={wraith:[.12,2.32,.28],maw:[.25,1.95,.32],claw:[.18,1.5,.42],crown:[.22,1.45,.85],mass:[.22,1.45,.85]};
function shdMake(sc){shdOff();const g=new THREE.Group();const N=64,P=[];for(let i=0;i<N;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:SMKT,transparent:true,depthWrite:false,opacity:0,fog:true}));g.add(s);P.push({s,ph:Math.random()*6.28,sz:rand(.5,1.05),t:V3()})}
  const eyes=[-1,1].map(sx=>{const e=glowSprite(0xff2a60,.26,1,false);const c=glowSprite(0xffffff,.08,1,false);e.add(c);e.userData.sx=sx;g.add(e);return e});
  scene.add(g);const S={g,P,eyes,shape:'',t:0,sc:sc||1,a:0,aT:1,mt:0,auto:1,fly:null,dead:0};SMK.S=S;shdShape(S,'wraith');for(const p of P)p.s.position.copy(p.t).add(V3(rand(-.6,.6),rand(-.6,.6),rand(-.6,.6)));return S}
function shdShape(S,n){if(S.shape===n)return;S.shape=n;const N=S.P.length;S.P.forEach((p,i)=>p.t.copy(shdTarget(n,i,N)))}
function shdOff(){const S=SMK.S;if(!S)return;scene.remove(S.g);SMK.S=null;try{sxStop('opnShd',.6)}catch(x){}}
function shdTick(S,dt){if(!S)return;S.t+=dt;S.a=lerp(S.a,S.aT,Math.min(1,dt*1.6));const sc=S.sc;
  if(S.auto&&!S.dead){S.mt-=dt;if(S.mt<=0){S.mt=rand(1.8,2.8);const L=['wraith','maw','claw','crown'];shdShape(S,L[(L.indexOf(S.shape)+1+((Math.random()*2)|0))%4])}}
  if(S.fly){const f=S.fly;S.g.position.addScaledVector(f.v,dt);f.v.y+=dt*4;S.sc*=Math.pow(.55,dt);S.aT=0}
  for(const p of S.P){const w=V3(Math.sin(S.t*1.7+p.ph)*.13,Math.sin(S.t*2.3+p.ph*1.3)*.1,Math.cos(S.t*1.5+p.ph)*.13);
    if(S.dead){p.s.position.addScaledVector(p.v,dt);p.v.multiplyScalar(1-dt*1.2)}else p.s.position.lerp(p.t.clone().add(w),Math.min(1,dt*3.2));
    p.s.scale.setScalar(p.sz*(1+Math.sin(S.t*2.4+p.ph)*.16)*(S.dead?1+S.t*.2:1));p.s.material.opacity=S.a*.88*(S.dead?Math.max(0,1-S.dt2):1)}
  if(S.dead)S.dt2=(S.dt2||0)+dt*.9;
  const ey=SMK_EYE[S.shape]||SMK_EYE.mass;for(const e of S.eyes){e.position.lerp(V3(ey[0]*e.userData.sx,ey[1],ey[2]),Math.min(1,dt*4));const fl=.85+Math.random()*.3;e.material.opacity=S.a*fl*(S.dead?0:1);e.scale.setScalar(.26*fl)}
  S.g.scale.setScalar(S.sc);
  if(!S.dead&&S.a>.2&&Math.random()<(OPN.street?.7:.22)){const p=S.P[(Math.random()*S.P.length)|0];const wp=p.s.position.clone().multiplyScalar(S.sc).applyQuaternion(S.g.quaternion).add(S.g.position);
    SM.emit(wp,{c0:0x0c0814,c1:0x020104,s0:.4*S.sc,s1:(OPN.street?1.6:.9)*S.sc,life:OPN.street?1.3:.8,a:(OPN.street?.55:.3)*S.a,up:.6,speed:.4});if(Math.random()<.15)SP.emit(wp,{n:1,c0:0xa060ff,c1:0x300860,speed:.4,life:.6,s0:.08,s1:.01})}}
function shdFace(S,p){const d=V3(p.x-S.g.position.x,0,p.z-S.g.position.z);if(d.lengthSq()>.01)S.g.rotation.y=lerpAngle(S.g.rotation.y,Math.atan2(d.x,d.z),.15)}
function shdBurst(S){S.dead=1;S.t=0;S.dt2=0;for(const p of S.P){p.v=p.s.position.clone().sub(V3(0,1.3,0)).normalize().multiplyScalar(rand(2,5)).add(V3(0,rand(0,2),0))}}
{const _mt=muTick;muTick=function(dt){_mt(dt);if(SMK.S)try{shdTick(SMK.S,dt)}catch(x){console.warn('shd',x);shdOff()}}}

/* ================= the escape: out of the wardrobe, out of the flat, into the street, and the light thrown for the first time ================= */
function opnKnock(from,str){const d=V3(P.pos.x-from.x,0,P.pos.z-from.z);if(d.lengthSq()<.01)d.set(0,0,1);d.normalize();OPN.kb={v:d.multiplyScalar(str||5),t:.32};P.shake=Math.max(P.shake||0,.7);
  try{opnFlash(380,'#3a0418')}catch(x){}try{sx('oeshriek',.35,null,{rate:.75})}catch(x){}try{vib&&vib([60,40,90])}catch(x){}}
function opnEscTick(dt){const S=SMK.S;if(!OPN.esc||!S||S.dead)return;
  if(OPN.kb){const k=OPN.kb;k.t-=dt;P.pos.addScaledVector(k.v,dt);k.v.multiplyScalar(1-dt*6);if(k.t<=0)OPN.kb=null}
  if(CS.active)return;/* while she is frozen (Grandma's words, the last throw) the smoke holds back and cannot touch her */if(OPN.lockMove||OHP.thought){OPN.escCD=Math.max(OPN.escCD||0,2.2);shdFace(S,P.pos.clone());return}const tp=P.pos.clone();shdFace(S,tp);const d=Math.hypot(tp.x-S.g.position.x,tp.z-S.g.position.z);OPN.escCD=(OPN.escCD||0)-dt;
  const sp=OPN.street?(d>9?3.4:1.9):1.1,keep=OPN.street?2.8:2.3;if(d>keep){const v=V3(tp.x-S.g.position.x,0,tp.z-S.g.position.z).normalize();S.g.position.addScaledVector(v,sp*dt*Math.min(1,(d-keep)))}
  if(OPN.street){const gy=groundAt(S.g.position.x,S.g.position.z,S.g.position.y+3);S.g.position.y=lerp(S.g.position.y,gy+Math.sin(S.t*1.3)*.15,Math.min(1,dt*3))}
  if(d<keep+.35&&OPN.escCD<=0){OPN.escCD=2.6;shdShape(S,'claw');S.mt=1.2;opnKnock(S.g.position,OPN.street?6:4.5)}}
{const _mt=muTick;muTick=function(dt){_mt(dt);try{opnEscTick(dt)}catch(x){console.warn('esc',x)}}}

/* a small sun thrown from her hands: it gutters out the first times, then it does not */
function opnThrow(strong,done){const S=SMK.S,L=OPN.light;if(!S||!L){done&&done();return}try{W.a.fire('Spell_Simple_Shoot',.6)}catch(x){}
  const p0=L.position.clone(),tgt=S.g.position.clone().add(V3(0,1.4*S.sc,0)),orb=glowSprite(0xffe2a0,strong?.9:.45,1);const core=glowSprite(0xffffff,strong?.35:.18,1);orb.add(core);orb.position.copy(p0);scene.add(orb);
  L.visible=false;try{sx(strong?'oeblast':'ofglow',strong?.25:.5,null,{rate:strong?1.2:1.4})}catch(x){}const dur=strong?.42:.7,stop=strong?1:.38;let t=0;
  addFx(orb,dur+(strong?0:.5),(f,k)=>{t=f.t;const e=Math.min(1,t/dur);const q=Math.min(e,stop);const p=p0.clone().lerp(tgt,q);p.y+=Math.sin(q*Math.PI)*.6;
    if(!strong&&e>stop){const fz=(t-dur*stop)/(.5+dur*(1-stop));p.y-=fz*.8;orb.material.opacity=Math.max(0,1-fz)*(Math.random()<.4?.3:1);orb.scale.setScalar(.45*(1-fz*.8))}
    orb.position.copy(p);SP.emit(p.clone(),{n:strong?4:1,c0:0xffffff,c1:strong?0xffb040:0xffa060,speed:strong?.8:.3,life:strong?.5:.35,s0:strong?.3:.15,s1:.01})},
  ()=>{scene.remove(orb);if(strong){done&&done()}else{SP.emit(orb.position.clone(),{n:14,c0:0x999999,c1:0x222222,speed:.6,life:.6,s0:.15,s1:.02});SM.emit(orb.position.clone(),{c0:0x333333,c1:0x0a0a0a,s0:.2,s1:.7,life:.9,a:.5,up:.4});
    try{sx('oefizzle',.8)}catch(x){}OPN.lightFlick=1;L.visible=true;L.scale.setScalar(.2);setTimeout(()=>{OPN.lightFlick=0},1400);done&&done()}})}

function opnEscape(next){if(OPN.ab)return;const R=OPN.R;if(!R){opnMemoryOld(next);return}OPN.esc=1;OPN.tries=0;
  try{sxStop('opnRumble',.4)}catch(x){}
  const S=shdMake(1.25);S.g.position.copy(R.L(.78,0,1.6));S.a=0;S.aT=1;S.auto=0;shdShape(S,'wraith');try{sxLoop('opnShd','oesmoke',.55,{fade:2})}catch(x){}
  const eye=R.L(.6,1.05,-3.45);OPN.lightAt=R.L(.6,.78,-3.12);if(!OPN.light){const L=glowSprite(0xfff0c8,.1,1);L.position.copy(OPN.lightAt);scene.add(L);OPN.light=L}
  playCutscene([
    /* through the crack: the smoke does not leave with the Crown. It gathers, and two eyes open */
    {dur:3.4,fov:40,cut:true,cam:k=>({pos:eye.clone(),look:R.L(.77,1.3,3.6).lerp(S.g.position.clone().add(V3(0,1.6*S.sc,0)),Math.min(1,k*1.4))}),onStart:()=>{try{sx('heart',.5)}catch(x){}},update:(dt,k)=>{shdFace(S,eye);if(k>.55)shdShape(S,'maw')}},
    /* the doors burst open and she tumbles out with her light */
    {dur:1.9,fov:46,cut:true,cam:k=>({pos:R.L(1.9,1.25,-1.2+k*.2),look:R.L(.6,.8,-2.9)}),onStart:()=>{OPN.door=1.45;OPN.doorL=1.45;try{sx('oedoor',.9)}catch(x){}P.shake=.6;
        W.g.visible=true;opnSetChild(true);P.pos.copy(R.L(.3,0,-2.5));P.face=-Math.PI/2;yaw=P.face+Math.PI;OPN.lightAt=null;S.auto=1;S.mt=.6;try{W.a.fire('Idle_No_Loop',.8)}catch(x){}}},
    {who:'@',text:'Go away! Leave me alone!',cam:()=>({pos:headOf(P.pos,.95).add(V3(1.2,.05,1.1)),look:headOf(P.pos,.5)}),update:()=>shdFace(S,P.pos)}
  ],()=>{if(OPN.ab)return;opnHint('Run to the stairs',()=>P.pos.distanceTo(R.door3?R.door3.at:R.L(-2.9,0,-3.3))<1.35,()=>opnStairs(next));
    try{x5Hint(isTouch?'Run to the stairs':'Run to the stairs|WASD or arrows · the door left of the wardrobe')}catch(x){}})}

function opnStreetSpot(){let b=null;try{for(const o of PM.bld)if(Math.abs(o.x-OPN_F.x)<.05&&Math.abs(o.z-OPN_F.z)<.05){b=o;break}}catch(x){}
  const fz=b?b.z+b.d/2:OPN_F.z+5.5;const z=Math.min(fz+3.4,-(RIVER+1.2));const p=V3(OPN_F.x+1.2,0,z);p.y=groundAt(p.x,p.z,999);return{p,fz,bw:b?b.w:9}}
function opnStairs(next){if(OPN.ab)return;const R=OPN.R,S=SMK.S,dr=R.door3;
  playCutscene([
    {dur:1.6,fov:50,cut:true,cam:k=>({pos:R.L(-1.2,1.6,-.6),look:R.L(-2.9,1.1,-3.9)}),onStart:()=>{if(dr)OPN.d3=1;try{sx('oedoor',.8)}catch(x){}try{sx('oesteps',.9)}catch(x){}P.face=Math.PI;
        const a=P.pos.clone(),b=R.L(-2.9,0,-3.6);OPN.walk={a,b,t:0}},update:(dt,k)=>{if(OPN.walk){P.pos.copy(OPN.walk.a.clone().lerp(OPN.walk.b,Math.min(1,k*1.2)))}if(k>.62)opnBlack(true,.35)}}
  ],()=>{if(OPN.ab)return;OPN.walk=null;opnStreet(next)})}
function opnStreet(next){const R=OPN.R,S=SMK.S;const sp=opnStreetSpot();const st=sp.p;OPN.street=1;OPN.lit=0;try{opnLightsOff()}catch(x){}OPN.look=1;OPN.lit=0;
  P.pos.copy(st);P.vy=0;P.onGround=true;P.face=Math.PI/2;yaw=P.face+Math.PI;camDist=5.4;OPN.door=0;OPN.doorL=null;try{sxStop('ofatticL',.5)}catch(x){}
  const win=V3(OPN_F.x+.6,R?R.fy+1.6:st.y+12,R?OPN_F.z+R.D:sp.fz);S.g.position.copy(win);S.sc=.6;S.auto=0;shdShape(S,'mass');
  const from=V3(st.x-2.2,st.y+1.2,st.z+5.4);
  playCutscene([
    /* the street door bangs open, she runs out, the smoke pours down the facade after her */
    {dur:3.6,fov:52,cut:true,snap:true,cam:k=>({pos:from.clone().add(V3(-k*.8,k*.3,0)),look:lerpV(st.clone().add(V3(0,1,0)),S.g.position.clone().add(V3(0,1.2*S.sc,0)),Math.min(1,k*.9))}),
      onStart:()=>{opnBlack(false,.35);try{sx('oedoor',1)}catch(x){}try{sx('ofrise',.7)}catch(x){}OPN.flee={a:st.clone().add(V3(-.4,0,-1.6)),b:st.clone()}},
      update:(dt,k)=>{if(OPN.flee)P.pos.copy(OPN.flee.a.clone().lerp(OPN.flee.b,Math.min(1,k*1.6)));const tg=st.clone().add(V3(5.2,0,.6));tg.y=groundAt(tg.x,tg.z,tg.y+5);
        S.g.position.lerp(tg,Math.min(1,dt*1.5*k));S.sc=lerp(S.sc,1.9,Math.min(1,dt*1.2));shdFace(S,P.pos);if(k>.5)shdShape(S,'maw');
        for(let i=0;i<2;i++)SM.emit(win.clone().add(V3(rand(-1,1),-k*R.fy*.6,rand(-.3,.5))),{c0:0x0a0612,c1:0x010102,s0:.8,s1:2.4,life:1.6,a:.6*(1-k),speed:.6})}},
  ],()=>{if(OPN.ab)return;OPN.flee=null;S.auto=1;opnThrowHint(next)})}
function opnThrowHint(next){const lab=OPN.tries>=2?'Throw it with everything you have':'Throw your light';
  opnHint(lab,()=>true,()=>{if(OPN.ab)return;const n=++OPN.tries;
    if(n<3){opnThrow(false,()=>{const S=SMK.S;if(S){shdShape(S,'claw');S.mt=1.4}
        if(n===1){after(.5,()=>{try{epSay('@','Why won\'t it work?!',1)}catch(x){}});after(1.6,()=>opnThrowHint(next))}
        else{after(.4,()=>{if(SMK.S){OPN.escCD=0}});after(2.2,()=>opnGrandmaEcho(next))}})}
    else opnFinalThrow(next)})}
/* she is knocked down; her grandmother's voice comes back to her, and the light answers */
function opnGrandmaEcho(next){if(OPN.ab)return;const S=SMK.S;
  playCutscene([
    {who:'Grandma',text:'It always finds its way home. Just like you.',cam:k=>({pos:headOf(P.pos,.75).addScaledVector(V3(Math.sin(P.face),0,Math.cos(P.face)),.95).add(V3(.25,0,0)),look:headOf(P.pos,.55)}),
      onStart:()=>{OPN.orbBoost=0;try{renderer.domElement.style.transition='filter 1.2s';renderer.domElement.style.filter='saturate(.55) brightness(.9)'}catch(x){}if(S){S.aT=.75}},update:(dt,k)=>{OPN.orbBoost=k*2.2;if(OPN.light)OPN.light.scale.setScalar(.55+k*.5)}},
    {who:'@',text:'Please... please work.',cam:k=>({pos:headOf(P.pos,.85).addScaledVector(V3(Math.sin(P.face),0,Math.cos(P.face)),.7),look:OPN.light?OPN.light.position.clone():headOf(P.pos,.6)}),
      onStart:()=>{try{renderer.domElement.style.filter=''}catch(x){}try{sx('ofsparkle',.9,null,{rate:.85})}catch(x){}if(S)S.aT=1;if(OPN.light)SP.emit(OPN.light.position.clone(),{n:40,c0:0xffffff,c1:0xffb040,speed:1.6,life:.9,s0:.2,s1:.02})},update:(dt,k)=>{OPN.orbBoost=2.2+k*.8}}
  ],()=>{if(OPN.ab)return;opnThrowHint(next)})}
function opnFinalThrow(next){const S=SMK.S;if(!S){opnToFilm(next);return}S.auto=0;
  const bk=()=>headOf(P.pos,.85).addScaledVector(V3(Math.sin(P.face),0,Math.cos(P.face)),-1.4).add(V3(Math.cos(P.face)*.5,0,-Math.sin(P.face)*.5));
  playCutscene([
    {dur:1.25,fov:46,cut:true,cam:k=>({pos:bk(),look:S.g.position.clone().add(V3(0,1.2*S.sc,0))}),onStart:()=>{shdShape(S,'crown');opnThrow(true,()=>{
        try{sx('oeblast',1)}catch(x){}try{sx('oeshriek',.9)}catch(x){}P.shake=1.2;opnFlash(500,'#fff1cc');shdBurst(S);
        const c=S.g.position.clone().add(V3(0,1.3*S.sc,0));SP.emit(c,{n:240,c0:0xffffff,c1:0xffb040,speed:9,life:1.2,s0:.35,s1:.02});SP.emit(c,{n:80,c0:0xc080ff,c1:0x301060,speed:5,life:.9,s0:.25,s1:.02});
        S.fly={v:V3(rand(-2,2),9,-6)}})}},
    /* the smoke flees over the rooftops; the light comes home to her hands, and keeps growing */
    {dur:2.8,fov:50,cam:k=>{const e=k*k*(3-2*k);return{pos:headOf(P.pos,.7).addScaledVector(V3(Math.sin(P.face),0,Math.cos(P.face)),-2.2+e*.6),look:lerpV(S.g.position.clone().add(V3(0,1,0)),headOf(P.pos,1.6).addScaledVector(V3(Math.sin(P.face),0,Math.cos(P.face)),2),e)}},
      onStart:()=>{if(OPN.light){OPN.light.visible=true;OPN.light.scale.setScalar(.3)}try{sx('ofsparkle',1,null,{rate:.7})}catch(x){}},update:(dt,k)=>{OPN.orbBoost=1+k*3;if(OPN.light)OPN.light.scale.setScalar(.3+k*k*4.5)}}
  ],()=>{if(OPN.ab)return;opnToFilm(next)})}
/* boom: the light fills the screen and the film opens out of it */
function opnToFilm(next){if(OPN.ab)return;const cv=renderer.domElement;opnFlash(1,'#fff4dc');const f=$('opnFlash');f.style.transition='opacity .35s ease-in';f.style.opacity='1';try{sx('oeblast',.6,null,{rate:.7})}catch(x){}
  setTimeout(()=>{opnEscClean();const R=OPN.R;if(R)P.pos.copy(R.L(0,-40,0));W.g.visible=false;
    playFilm(()=>{cv.style.transition='none';cv.style.filter='';opnBlack(true,0);try{opnCardShow('','<span style="font-size:.34em;letter-spacing:.5em">Tonight</span>','',2.2)}catch(x){}after(2.4,()=>opnRoof(next))},
      {white:true,onFirst:()=>{f.style.transition='none';f.style.opacity='0';opnBlack(true,0)}})},380)}
function opnEscClean(){OPN.esc=0;OPN.street=0;OPN.kb=null;OPN.hint=null;OPN.orbBoost=0;OPN.look=0;try{x5Hint('')}catch(x){}shdOff();try{sxStop('opnShd',.4)}catch(x){}try{sxStop('ofatticL',.3)}catch(x){}
  OPN.tick=0;OPN.door=0;OPN.doorL=null;if(OPN.light){scene.remove(OPN.light);OPN.light=null}try{opnGranOff()}catch(x){}try{opnLightsOff()}catch(x){}try{opnSetChild(false)}catch(x){}OPN.child=0}
/* the wardrobe now leads to the escape (the old memory push stays as a fallback) */
const opnMemoryOld=opnMemory;opnMemory=function(next){try{opnEscape(next)}catch(x){console.warn('escape',x);opnMemoryOld(next)}};
{const _a=opnAbort;opnAbort=function(){try{opnEscClean()}catch(x){}return _a.apply(this,arguments)}}
/* the door to the stairs swings open */
{const _t=opnTick;opnTick=function(dt){const r=_t.apply(this,arguments);const R=OPN.R;if(R&&R.door3){R.door3.open=lerp(R.door3.open,OPN.d3?1.35:0,Math.min(1,dt*5));R.door3.piv.rotation.y=-R.door3.open}return r}}
/* she can look further in the street */

/* the attic hums with its clock and its fire; preload everything from the menu */
{const _c=opnCold;opnCold=function(next){OPN.look=1;OPN.d3=0;try{sxLoop('ofatticL','ofattic',.32,{fade:2.5})}catch(x){}/* the film (70 MB) is fetched later, once the flat is loaded and playing, not while the game is still loading */return _c.apply(this,arguments)}}
{const _g=opnGift;opnGift=function(){setTimeout(()=>{try{fhqPrefetch()}catch(x){}},1500);return _g.apply(this,arguments)}}
{const _s=opnStop;opnStop=function(next){try{sxStop('ofatticL',2.5)}catch(x){}return _s.apply(this,arguments)}}
{const _pi=playIntro;playIntro=function(){sfx3Pre();return _pi.apply(this,arguments)}}

/* the wood reads warm, not black: a faint bounce glow on walls, floor and beams, and the cream outfits do not blow out */
{const _s=atcSurf;atcSurf=function(R,P){const r=_s.apply(this,arguments);try{const M=R.mats;for(const[m,c,e]of[[M.wallM,0xfff0dc,0x24140a],[M.floorM,0xf0d4b4,0x1a0e06],[M.woodM,0xd8a880,0x140a04],[M.darkW,0x9a7058,0x0e0703]]){if(!m)continue;m.color.setHex(c);m.emissive=new THREE.Color(e);m.needsUpdate=true}}catch(x){}return r}}
{const _t=opnTick;opnTick=function(dt){const r=_t.apply(this,arguments);for(const a of[OPN.gran&&OPN.gran.g,OPN.child?W.g:null]){if(!a)continue;
  a.traverse(o=>{if(o.isMesh&&o.visible&&o.material&&o.material.map&&!o.userData.tamed){o.userData.tamed=1;const m=o.material;if(m.color)m.color.multiplyScalar(.8);if('roughness'in m)m.roughness=Math.max(m.roughness,.7);if('metalness'in m)m.metalness=0}})}return r}}
/* no blown-out props: matte the shelves and frames, a darker felt hat, a softer moon through the window */
{const _p=atcPut;atcPut=function(R,obj){const w=_p.apply(this,arguments);try{if(w)w.traverse(m=>{if(m.isMesh&&m.material){const mm=m.material;if(mm.metalness>.35&&!/brass|gold|metal|clock|lamp|candle/i.test((m.name||'')+(mm.name||'')))mm.metalness=.1;if(mm.emissive&&!/lamp|candle|flame/i.test((m.name||'')+(mm.name||'')))mm.emissive.setHex(0);if(mm.envMapIntensity>.3)mm.envMapIntensity=.3}})}catch(x){}return w}}
{const _r=opnRoom;opnRoom=function(){const fresh=!OPN.R;const R=_r.apply(this,arguments);if(fresh&&R&&R.hat){R.hat.traverse(o=>{if(o.isMesh&&o.material&&o.material.color.getHex()===0x2a1838){o.material=o.material.clone();o.material.color.setHex(0x1a1020);o.material.roughness=.95}});R.hat.scale.setScalar(.78);R.hat.rotation.x=-.5}return R}}
{const _l=opnLights;opnLights=function(dt){_l.apply(this,arguments);if(OPN.R&&OPN.lit&&!OPN.green){lampLights[1].color.setHex(0x9fb0ff);lampLights[1].intensity=.45}}}
/* the little one is always drawn (the swapped model hangs under the rig node, which a swap can leave hidden) */
{const _t=opnTick;opnTick=function(dt){const r=_t.apply(this,arguments);try{if(OPN.child&&W.g.visible){const e=W.g.userData.gs;if(e&&!e.pending&&e.root&&e.root.visible===false)e.root.visible=true}}catch(x){}return r}}
