/* ================= a real loading screen instead of a black screen =================
   When the story starts and the flat is not ready yet (furniture, characters, textures still downloading - mostly on a first
   visit to the GitHub site), a quiet loading screen shows instead of black: the title, a soft moving bar, a line of lore.
   No music. It waits for the flat, then gives way to "Ten years ago". If everything is already there it never appears. */
const LD={el:null,done:0,prog:null};
/* the same screen as the boot one (assets/ui_load.webp, from the art template): rotating lines, a gold bar.
   The bar shows real progress when there is one (the film download), otherwise it eases toward the end while it waits. */
function ldUI(){if(LD.el)return LD.el;const st=document.createElement('style');st.textContent=`
#ldScr{z-index:100002;opacity:0;visibility:hidden;pointer-events:none;transition:opacity .6s ease,visibility .6s}
#ldScr.on{opacity:1;visibility:visible;pointer-events:auto}`;document.head.appendChild(st);
  const d=document.createElement('div');d.id='ldScr';d.className='ldv';d.innerHTML='<div class="ldBg"></div><p class="ldH"></p><p class="ldS"></p><p class="ldL">Loading <i>...</i></p><div class="ldBar"><i></i></div>';document.body.appendChild(d);LD.el=d;return d}
function ldShow(){const d=ldUI();try{LD.stop&&LD.stop()}catch(x){}LD.stop=ldLines(d,false);LD.t0=performance.now();LD.prog=null;const bar=d.querySelector('.ldBar i');bar.style.setProperty('--p',.02);
  clearInterval(LD.iv);LD.iv=setInterval(()=>{const k=LD.prog?Math.max(.02,Math.min(1,LD.prog())):.92*(1-Math.exp(-(performance.now()-LD.t0)/3500));bar.style.setProperty('--p',k)},200);requestAnimationFrame(()=>d.classList.add('on'))}
function ldHide(){if(!LD.el)return;clearInterval(LD.iv);LD.el.querySelector('.ldBar i').style.setProperty('--p',1);try{LD.stop&&LD.stop()}catch(x){}LD.stop=null;LD.prog=null;LD.el.classList.remove('on')}
/* the Crown's smoke figure rises at the window in the middle of the opening: built and drawn once here, behind the loading screen,
   so its shaders are compiled before then (compiling them on the spot froze the picture as it appeared) */
function ldPrewarmFig(){try{if(LD.fig)return;LD.fig=1;const F=buildCrownFig(3.2);scene.add(F.g);const c=camera.clone();F.g.position.copy(c.position).add(V3(0,0,-14).applyQuaternion(c.quaternion));c.updateMatrixWorld();renderer.compile(scene,c);renderer.render(scene,c);scene.remove(F.g)}catch(x){console.warn("prewarm fig",x)}}
function ldPrewarm(){ldPrewarmFig();try{const R=OPN.R;const seen=new Set();scene.traverse(o=>{const ms=o.material?(Array.isArray(o.material)?o.material:[o.material]):[];for(const m of ms)for(const k of ['map','normalMap','roughnessMap','metalnessMap','emissiveMap','aoMap','alphaMap'])if(m[k]&&!seen.has(m[k])){seen.add(m[k]);try{renderer.initTexture(m[k])}catch(x){}}});
  for(const [p,l] of [[R.L(.4,1.7,2.4),R.L(1.4,1.1,-.6)],[R.L(-3.4,4.3,22),R.L(.6,1.6,4)],[R.L(2.6,1.55,.9),R.L(-1.2,1,2.4)]]){const c=camera.clone();c.position.copy(p);c.lookAt(l);c.updateMatrixWorld();renderer.compile(scene,c);renderer.render(scene,c)}}catch(x){console.warn('prewarm',x)}}
function ldReady(){return(typeof ATC==='undefined'||ATC.done)&&!!OPN.R}
{const _c=opnCold;opnCold=function(next){const self=this;if(MODE==='open')return _c.apply(self,arguments);if(ldReady()){ldPrewarm();return _c.apply(self,arguments)}
  try{opnCSS();opnBlack(true,0)}catch(x){}LD.wait=1;ldShow();try{opnRoom();opnGran()}catch(x){}const t0=performance.now();
  const poll=()=>{if(ldReady()||performance.now()-t0>40000){/* behind the loading screen: compile every shader and upload every texture of the flat and of the
      view from the river (the first shot), so nothing stalls once the picture is up */ldPrewarm();
      setTimeout(()=>{_c.call(self,next);setTimeout(()=>{LD.wait=0;ldHide()},250)},120);return}setTimeout(poll,250)};poll()}}

/* ---------- the film: fetched in full before it plays, behind the same themed loading screen, with real progress ----------
   (playing it while it was still streaming from the server is what made it freeze between its parts) */
function fhqPrefetch(){if(FHQ.pf)return;FHQ.pf=1;FILM.pre=FILM.pre||{};const list=[FHQ.au].concat(FHQ.ch.map(c=>c[0]));FHQ.list=list;FHQ.got={};FHQ.size={};let i=0;
  const nx=()=>{if(i>=list.length)return;const s=list[i++];if(FILM.pre[s]&&FILM.pre[s].url)return nx();const P=FILM.pre[s]={url:null};
    fetch(s).then(async r=>{if(!r.ok)throw 0;FHQ.size[s]=+r.headers.get('content-length')||0;const rd=r.body.getReader();const parts=[];let got=0;
      for(;;){const {done,value}=await rd.read();if(done)break;parts.push(value);got+=value.length;FHQ.got[s]=got}
      P.url=URL.createObjectURL(new Blob(parts,{type:/\.mp3/.test(s)?'audio/mpeg':'video/mp4'}));nx()}).catch(()=>{P.failed=1;nx()})};nx()}
function fhqProgress(){if(!FHQ.list)return 0;let a=0,b=0;for(const s of FHQ.list){const z=FHQ.size[s]||12e6;b+=z;a+=FILM.pre&&FILM.pre[s]&&FILM.pre[s].url?z:Math.min(z,FHQ.got[s]||0)}return b?a/b:0}
function fhqReady(){return !!FHQ.list&&FHQ.list.every(s=>FILM.pre[s]&&(FILM.pre[s].url||FILM.pre[s].failed))}
{const _pf=playFilmHQ;playFilmHQ=function(done,opt){const self=this,args=arguments;if(opt&&opt.src)return _pf.apply(self,args);fhqPrefetch();if(fhqReady())return _pf.apply(self,args);
  ldShow();LD.prog=fhqProgress;LD.wait=1;const t0=performance.now();
  const iv=setInterval(()=>{if(fhqReady()||performance.now()-t0>120000){clearInterval(iv);_pf.apply(self,args);setTimeout(()=>{LD.wait=0;ldHide()},400)}},250)}}

/* ---------- the Hollow Crown, part II: its faces are prepared before the first change ----------
   Each new face (Hakuko, Gorgoloth, Azurmaw, ... Kaen) was built, and its shaders compiled, at the instant of the transformation,
   in the middle of the cutscene: a visible stall every time. The first time the Crown changes, every face is built once behind
   the loading screen (shaders compiled, textures uploaded), then thrown away, and the transformation plays smoothly. */
const XOPW={done:0};
{const _xm=xoMorph;xoMorph=function(i){const self=this,args=arguments;if(XOPW.done||CS.active)return _xm.apply(self,args);XOPW.done=1;
  LD.wait=1;ldShow();setTimeout(()=>{try{const g=new THREE.Group();g.position.copy(P.pos).add(V3(0,-40,0));scene.add(g);const built=[];
      for(const F of XOF){try{const m=ETYPES[F.t].build();m.g.position.set(built.length*3,0,0);g.add(m.g);built.push(m)}catch(x){}}
      g.updateMatrixWorld(true);const seen=new Set();g.traverse(o=>{const ms=o.material?(Array.isArray(o.material)?o.material:[o.material]):[];for(const mt of ms)for(const k of['map','normalMap','roughnessMap','emissiveMap'])if(mt[k]&&!seen.has(mt[k])){seen.add(mt[k]);try{renderer.initTexture(mt[k])}catch(x){}}});
      renderer.compile(scene,camera);scene.remove(g)}catch(x){console.warn('xo prewarm',x)}
    setTimeout(()=>{LD.wait=0;ldHide();_xm.apply(self,args)},300)},80)}}

/* ---------- chapter switches: the loading screen stays until the new chapter's world is ready ----------
   (it used to lift after a fixed 0.9 s, whatever was still loading behind it) */
{const _pk=pickChapter;pickChapter=function(id){const r=_pk.apply(this,arguments);LD.wait=1;const t0=performance.now();
  const ready=()=>{try{return(typeof ATC==='undefined'||ATC.done||!OPN.on)&&(!window.GS||!GS.pending||GS.pending<=0)}catch(x){return true}};
  const poll=()=>{if((ready()&&performance.now()-t0>1200)||performance.now()-t0>25000){try{renderer.compile(scene,camera)}catch(x){}LD.wait=0;setTimeout(ldHide,200);return}setTimeout(poll,200)};setTimeout(poll,300);return r}}
