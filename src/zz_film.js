/* ================= the film, played as ONE video =================
   Why it froze: the film was six separate videos plus a separate soundtrack, kept in sync by code. On a laptop, every
   switch between parts, every drift between picture and sound (corrected by jumping the video), and the animated 18 px blur
   on a 1080p video during its fade-in, each made the picture stall. And the whole 3D game kept rendering behind it.
   Now: one MP4 with its sound inside (assets/film_full.mp4), downloaded in full behind the loading screen, played by a single
   <video> (no sync code at all), a plain fade in and out, and the 3D scene is not drawn at all while the film covers it.
   If the single file cannot be fetched (the Claude artifact, which caps file size), the old six-part player is used. */
const FONE={src:'assets/film_full.mp4?v=161',url:null,failed:0,got:0,size:0,busy:0};
const _fhqPrefetchParts=fhqPrefetch;
fhqPrefetch=function(){if(FONE.busy||FONE.url)return;FONE.busy=1;
  fetch(FONE.src).then(async r=>{if(!r.ok)throw 0;FONE.size=+r.headers.get('content-length')||47e6;const rd=r.body.getReader();const parts=[];
    for(;;){const {done,value}=await rd.read();if(done)break;parts.push(value);FONE.got+=value.length}FONE.url=URL.createObjectURL(new Blob(parts,{type:'video/mp4'}))})
  .catch(()=>{FONE.failed=1;try{_fhqPrefetchParts()}catch(x){}})};
fhqProgress=function(){if(FONE.url)return 1;if(FONE.failed){try{let a=0,b=0;for(const s of FHQ.list||[]){const z=FHQ.size[s]||12e6;b+=z;a+=FILM.pre[s]&&FILM.pre[s].url?z:Math.min(z,FHQ.got[s]||0)}return b?a/b:0}catch(x){return 0}}return FONE.size?FONE.got/FONE.size:0};
fhqReady=function(){if(FONE.url)return true;if(!FONE.failed)return false;return !!FHQ.list&&FHQ.list.every(s=>FILM.pre[s]&&(FILM.pre[s].url||FILM.pre[s].failed))};

/* nothing 3D is drawn while the film fully covers the screen */
{const _r=renderer.render.bind(renderer);renderer.render=function(){if(FILM.on&&FILM.opaque)return;return _r.apply(null,arguments)}}

function playFilmOne(done,opt){const SUBS=opt.subs||FHQ.subs||FILM.subs||[];if(FILM.on){done&&done();return}FILM.on=true;FILM.opaque=false;
  const wasP=paused;paused=true;try{if(AC&&AC.state==='running')AC.suspend()}catch(e){}
  const white=!!opt.white,soft=!!opt.soft;
  const o=document.createElement('div');o.id='filmO';FILM.el=o;o.style.cssText='position:fixed;inset:0;z-index:99999;overflow:hidden;background:#000;opacity:0;transition:opacity '+(soft?'2.2s ease-in-out':white||opt.instant?'0s':'.6s')+';';
  o.innerHTML='<video playsinline preload="auto" style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#000"></video>'+
    '<div id="filmW" style="position:absolute;inset:0;pointer-events:none;background:radial-gradient(circle at 50% 50%,#ffffff 0%,#fff3d6 45%,#ffd99a 100%);opacity:'+(white?1:0)+';transition:opacity 2.6s cubic-bezier(.3,.1,.2,1)"></div>'+
    '<div id="filmS" style="position:absolute;z-index:4;left:6%;right:6%;bottom:7%;text-align:center;font:600 clamp(16px,2.3vw,30px)/1.35 Outfit,system-ui,sans-serif;color:#fff4e6;text-shadow:0 0 6px #000,0 2px 10px rgba(0,0,0,.95),0 0 22px rgba(20,8,16,.8);white-space:pre-line;opacity:0;transition:opacity .15s;pointer-events:none"></div>'+
    '<button id="filmSkip" style="position:absolute;right:22px;top:18px;font:700 14px/1 Outfit,system-ui,sans-serif;letter-spacing:.08em;color:#f3d79a;background:rgba(10,6,14,.55);border:1px solid rgba(243,215,154,.45);border-radius:999px;padding:10px 16px;cursor:pointer;opacity:.75;z-index:5">SKIP ›</button>'+
    '<button id="filmTap" style="display:none;position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);z-index:6;font:700 18px/1 Outfit,system-ui,sans-serif;color:#1a0f06;background:#f3c463;border:0;border-radius:999px;padding:16px 26px;cursor:pointer">▶ Play</button>';
  document.body.appendChild(o);if(opt.noSkip)o.querySelector('#filmSkip').style.display='none';
  const v=o.querySelector('video'),sub=o.querySelector('#filmS'),tap=o.querySelector('#filmTap'),wh=o.querySelector('#filmW');
  const from=opt.from||0,to=Math.min(opt.to||FHQ.T,FHQ.T);const cues=(opt.cues||[]).slice().sort((a,b)=>a[0]-b[0]);
  let ci=0,ended=false,started=false,raf=0,curSub=-1,nearDone=false,shown=false;
  v.src=FONE.url;v.volume=soft?0:1;
  const reveal=()=>{if(shown)return;shown=true;o.style.opacity='1';if(white)wh.style.opacity='0';
    setTimeout(()=>{if(!ended)FILM.opaque=true},soft?2300:700);
    if(soft){const t0=performance.now();const vi=setInterval(()=>{const k=Math.min(1,(performance.now()-t0)/3000);v.volume=k*k;if(k>=1||ended)clearInterval(vi)},50)}
    try{opt.onFirst&&opt.onFirst()}catch(x){}};
  const go=()=>{if(started||ended)return;started=true;try{if(from)v.currentTime=from}catch(e){}
    const p=v.play();if(p&&p.catch)p.catch(()=>{v.muted=true;v.play().catch(()=>{tap.style.display='block'})});
    try{if(v.requestVideoFrameCallback)v.requestVideoFrameCallback(()=>reveal())}catch(e){}v.addEventListener('playing',()=>setTimeout(reveal,30),{once:true});setTimeout(reveal,1500)};
  tap.addEventListener('click',()=>{tap.style.display='none';v.muted=false;v.play().catch(()=>{})});
  if(v.readyState>=3)go();else{v.addEventListener('canplaythrough',go,{once:true});v.addEventListener('canplay',()=>setTimeout(go,200),{once:true});setTimeout(go,3000)}
  const tick=()=>{if(ended)return;const t=v.currentTime;
    if(started&&(t>=to-.03||v.ended)){finish();return}
    while(ci<cues.length&&t>=cues[ci][0]){try{cues[ci][1]()}catch(x){}ci++}
    if(opt.nearEnd&&!nearDone&&t>=to-opt.nearEnd[0]){nearDone=true;try{opt.nearEnd[1]()}catch(x){}}
    let k=-1;for(let i=0;i<SUBS.length;i++){const s=SUBS[i];if(t>=s[0]&&t<s[1]){k=i;break}}
    if(k!==curSub){curSub=k;if(k<0)sub.style.opacity='0';else{sub.textContent=SUBS[k][2];sub.style.opacity='1'}}raf=requestAnimationFrame(tick)};
  raf=requestAnimationFrame(tick);
  const finish=()=>{if(ended)return;ended=true;cancelAnimationFrame(raf);removeEventListener('keydown',key,true);FILM.opaque=false;
    o.style.transition='opacity 1.1s ease';o.style.opacity='0';const v0=v.volume,t0=performance.now();const fi=setInterval(()=>{const k=Math.min(1,(performance.now()-t0)/1000);v.volume=v0*(1-k);if(k>=1)clearInterval(fi)},40);
    setTimeout(()=>{try{v.pause();v.removeAttribute('src');v.load()}catch(e){}o.remove();FILM.el=null;FILM.on=false;paused=wasP;try{if(AC&&AC.state==='suspended')AC.resume()}catch(e){}done&&done()},1150)};
  const key=e=>{e.stopImmediatePropagation();e.preventDefault();if(!opt.noSkip&&!e.repeat&&(e.code==='Escape'||e.code==='Space'||e.code==='Enter'))finish()};addEventListener('keydown',key,true);
  o.querySelector('#filmSkip').addEventListener('click',finish)}
{const _pf=playFilmHQ;playFilmHQ=function(done,opt){if(FONE.url&&!(opt&&opt.src))return playFilmOne(done,opt||{});return _pf.apply(this,arguments)}}
