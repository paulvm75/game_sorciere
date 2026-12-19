/* ================= loading that waits for the game to really be ready =================
   1. It knows what is still downloading: every texture / model / file going through three.js loaders or fetch is counted.
   2. It only lifts when the picture is smooth: behind the screen the game keeps drawing (frozen in time, so shaders compile
      and textures upload) and the screen waits for a run of steady frames, not a fixed delay.
   3. In play, if the game stalls hard (something still loading, or the GPU drowning), the loading screen comes back by itself,
      the game is frozen behind it, and on a GPU that keeps struggling the graphics drop one step.
   4. The bar is driven every frame from real progress (downloads, then warm-up), eased, never goes backwards, with a light sheen. */
function ld2Pending(){let g=0;try{g=window.GS&&GS.pending>0?GS.pending:0}catch(x){}return LD2.pend+LD2.fp+g}
/* ---------- frame timing, unclamped (the game clamps dt to 50 ms, which hides stalls) ---------- */
{let lt=0;const tick=t=>{if(lt&&!document.hidden&&t-LD2.lastVis>800){LD2.iv.push([t,t-lt]);if(LD2.iv.length>90)LD2.iv.shift()}lt=t;requestAnimationFrame(tick)};requestAnimationFrame(tick);
  const vis=()=>{LD2.lastVis=performance.now();LD2.iv.length=0};document.addEventListener('visibilitychange',vis);addEventListener('focus',vis);addEventListener('blur',vis)}
function ld2Med(){const a=LD2.iv.slice(-45).map(x=>x[1]).sort((p,q)=>p-q);return a.length?a[a.length>>1]:16.7}
/* steady = the last n frames are all quick for this machine (a slow GPU is steady at its own pace; a stall is not) */
function ld2Steady(n){const a=LD2.iv.slice(-n);if(a.length<n)return false;const lim=Math.max(70,Math.min(160,ld2Med()*1.8));return a.every(x=>x[1]<lim)}
function ld2Film(){return !!document.getElementById('filmO')}
function ld2On(){return !!(LD2.shown||(LD.el&&LD.el.classList.contains('on')))}

/* ---------- 2. the game is frozen in time while the screen is up and settling (it still draws, which is the warm-up) ---------- */
{const _fr=frame;frame=function(now){if(LD2.hold&&!ld2Film())last=now-.1;return _fr.apply(this,arguments)}}
{const _sh=ldShow;ldShow=function(){LD2.settle=0;clearTimeout(LD2.st);const r=_sh.apply(this,arguments);clearInterval(LD.iv);LD2.hold=1;LD2.shown=1;LD2.base={t:performance.now(),d:LD2.done,tot:LD2.tot};LD2.v=0;
    if(LD.el){const b=LD.el.querySelector('.ldBar');if(b)b.classList.add('ld2')}ld2Bar();return r}}
{const _hd=ldHide;ldHide=function(){if(!LD.el)return _hd.apply(this,arguments);
    /* a film is on top: nothing behind needs to settle */
    if(ld2Film()||!ld2On()){LD2.hold=0;LD2.settle=0;LD2.shown=0;return _hd.apply(this,arguments)}
    if(LD2.settle)return;LD2.settle=1;const t0=performance.now(),self=this,args=arguments;
    const poll=()=>{if(!LD2.settle)return;const el=performance.now()-t0,shown=performance.now()-LD2.base.t;
      const assetsOk=ld2Pending()===0||el>15000;
      if((assetsOk&&ld2Steady(10)&&el>250&&shown>(LD2.auto?900:0))||el>9000||ld2Film()){LD2.settle=2;LD2.hold=0;
        /* fill the bar, a breath, then fade */
        setTimeout(()=>{if(LD2.settle!==2)return;LD2.settle=0;LD2.auto=0;LD2.shown=0;_hd.apply(self,args);if(LD.el)LD.el.style.transition=''},260);return}
      LD2.st=setTimeout(poll,60)};poll()}}

/* ---------- 4. the bar: real progress, eased every frame, never backwards ---------- */
function ld2Target(){const now=performance.now(),b=LD2.base;
  if(LD.prog){try{return Math.min(.97,Math.max(0,LD.prog())*.97)}catch(x){}}
  const tot=LD2.tot-(b.tot||0),dn=LD2.done-(b.d||0),p=ld2Pending();
  const time=1-Math.exp(-(now-b.t)/2600);                    /* something always moves */
  const files=tot>0?dn/Math.max(tot,dn+p):1;
  let k=p>0?Math.max(time*.45,files*.8):Math.max(.8,time*.8);
  if(LD2.settle===1){const a=LD2.iv.slice(-10),lim=Math.max(70,Math.min(160,ld2Med()*1.8));let s=0;for(let i=a.length-1;i>=0&&a[i][1]<lim;i--)s++;k=Math.max(k,.82+.14*Math.min(1,s/10))}
  if(LD2.settle===2)k=1;return Math.min(1,k)}
function ld2Bar(){cancelAnimationFrame(LD2.raf);let lt=performance.now();const bar=LD.el&&LD.el.querySelector('.ldBar i');if(!bar)return;
  const step=t=>{const dt=Math.max(0,Math.min(.1,(t-lt)/1000));lt=Math.max(lt,t);if(!ld2On()&&!LD2.settle){bar.style.setProperty('--p',1);return}
    const tg=ld2Target();if(tg>LD2.v)LD2.v+=(tg-LD2.v)*Math.min(1,dt*(LD2.settle===2?9:3.2));bar.style.setProperty('--p',Math.max(.02,LD2.v));LD2.raf=requestAnimationFrame(step)};LD2.raf=requestAnimationFrame(step)}
{const st=document.createElement('style');st.textContent=`
.ldv .ldBar.ld2 i{transition:none;will-change:width}
.ldv .ldBar.ld2 i::after{content:'';position:absolute;inset:0;border-radius:inherit;background:linear-gradient(100deg,transparent 0%,transparent 35%,rgba(255,250,225,.75) 50%,transparent 65%,transparent 100%);background-size:220% 100%;animation:ld2Sheen 1.6s linear infinite;mix-blend-mode:screen}
.ldv .ldBar.ld2 i::before{content:'';position:absolute;right:calc(-4*var(--u));top:50%;width:calc(22*var(--u));height:calc(22*var(--u));transform:translateY(-50%);border-radius:50%;background:radial-gradient(circle,rgba(255,240,180,.95) 0%,rgba(255,200,80,.45) 40%,transparent 70%);animation:ld2Pulse 1.1s ease-in-out infinite;pointer-events:none}
@keyframes ld2Sheen{from{background-position:120% 0}to{background-position:-100% 0}}
@keyframes ld2Pulse{0%,100%{opacity:.65}50%{opacity:1}}
#ldScr.ld2quick{transition:opacity .28s ease,visibility .28s!important}`;document.head.appendChild(st)}

/* ---------- 3. in play: a hard stall brings the loading screen back ---------- */
function ld2StallCheck(){if(LD2.off||!started||paused||ld2On()||LD2.settle||ld2Film())return;const now=performance.now();if(now-LD2.lastVis<1500||now-LD2.autoT<20000)return;
  const w=LD2.iv.filter(x=>now-x[0]<2200);if(w.length<3)return;const med=ld2Med(),big=Math.max(260,med*4);
  const spikes=w.filter(x=>x[1]>big).length,worst=Math.max(...w.map(x=>x[1])),avg=w.reduce((s,x)=>s+x[1],0)/w.length;
  const loading=ld2Pending()>0;
  const stall=(loading&&(worst>450||spikes>=2))||spikes>=3||(avg>130&&w.length>=8);
  if(!stall)return;
  LD2.autoT=now;LD2.autoN=LD2.autoN.filter(t=>now-t<120000);LD2.autoN.push(now);
  /* the GPU keeps drowning with nothing left to download: one step down in graphics (unless the player set them by hand) */
  if(!loading&&LD2.autoN.length>=2&&typeof userGfx!=='undefined'&&!userGfx&&quality>1){try{setQuality(quality-1)}catch(x){}}
  /* nothing to wait for and it keeps happening: stop interrupting, the lower graphics will have to do */
  if(!loading&&LD2.autoN.length>=4)return;
  try{const d=ldUI();d.classList.add('ld2quick');LD2.auto=1;ldShow();setTimeout(()=>{ldHide();setTimeout(()=>d.classList.remove('ld2quick'),1200)},120)}catch(x){}}
setInterval(ld2StallCheck,250);

/* ---------- the very first screen (boot): it also waits for the files and a steady picture before it lets go ---------- */
if(window.BOOT){const _d=BOOT.done;BOOT.done=function(){const self=this,t0=performance.now();
  const w=()=>{const el=performance.now()-t0;if((ld2Pending()===0&&ld2Steady(8))||el>12000)return _d.call(self);if(el>600)try{BOOT.msg('Waking the city')}catch(x){}setTimeout(w,80)};w()}}

/* ---------- sound waits with the picture: while the loading screen holds the game frozen, the audio is paused too, so a voice line
   never plays out behind the screen and is lost (cutscenes that start under it begin speaking when the screen lifts) ---------- */
function ld2Audio(on){try{if(typeof AC==='undefined'||!AC)return;if(!on&&AC.state==='running'&&!ld2Film()){AC.suspend();LD2.acs=1}else if(on&&LD2.acs){LD2.acs=0;AC.resume()}}catch(x){}}
setInterval(()=>{const hold=LD2.hold&&LD2.shown&&!ld2Film();ld2Audio(!hold)},50);
