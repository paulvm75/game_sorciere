/* ================= chapter select: a Prologue (Maëlle at seven), Chapter I starts "Tonight", and clean switches =================
   - "Prologue · Ten years ago" plays the opening from the black card: the flat, Grandma, the wardrobe, the escape, the film.
   - "Chapter I · The Masked Fox" now starts at "Tonight", on the roof, straight into the Hakuko chase.
   - Every chapter switch goes through black at once (no frame of the old scene or of another chapter shows) and clears
     anything an opening or a finale may have left behind (blur, cries, slow motion, prison walls, child UI, held music). */
function chapVeil(ms){let v=$('chapVeil');if(!v){v=document.createElement('div');v.id='chapVeil';v.style.cssText='position:fixed;inset:0;z-index:100001;background:#000;pointer-events:none;opacity:0';document.body.appendChild(v)}
  v.style.transition='none';v.style.opacity='1';clearTimeout(v._h);v._h=setTimeout(()=>{v.style.transition='opacity .6s ease';v.style.opacity='0'},ms||900)}
function chapClean(){try{ftCryStop()}catch(x){}try{const cv=renderer.domElement;cv.getAnimations().forEach(a=>a.cancel());cv.style.transition='none';cv.style.filter='';cv.style.transform=''}catch(x){}
  try{ftVig(false)}catch(x){}try{const k=$('ftKin');if(k){k.getAnimations().forEach(a=>a.cancel());k.style.opacity='0'}}catch(x){}
  try{OPN.pwShow=0}catch(x){}try{ksShow(false)}catch(x){}try{ohpStop(true);OHP.dead=0;ohpUI().dn.classList.remove('on')}catch(x){}try{x5Hint('')}catch(x){}
  try{CK3.slow=0}catch(x){}try{FT.on=0;FT.cam=null;OPN.lockMove=0}catch(x){}try{XF2.keep=null;XF2.rel=0}catch(x){}try{const t=$('opnTh');if(t)t.classList.remove('on')}catch(x){}
  try{if(FT.mg!=null&&AC){master.gain.cancelScheduledValues(AC.currentTime);master.gain.value=FT.mg}}catch(x){}
  try{CS.noSkip=0;document.body.classList.remove('csNoSkip')}catch(x){}try{ohpColdTint(false);OHP.thought=0}catch(x){}try{ck3Tint(false);ck3Streak(false);ftVig(false)}catch(x){}}
{const _pk=pickChapter;pickChapter=function(id){chapVeil(id==='prologue'||id==='kitsune'?1400:900);chapClean();
  if(id==='prologue'){OPN.fromRoof=0;return _pk.call(this,'kitsune')}if(id==='kitsune')OPN.fromRoof=1;return _pk.apply(this,arguments)}}
/* Chapter I from the list: "Tonight" on black, then the roof and the chase */
{const _r=opnReplay;opnReplay=function(){if(!OPN.fromRoof||MODE==='open'||OPN.on)return _r.apply(this,arguments);OPN.fromRoof=0;
  opnCSS();const b=$('opnLtr');b.style.transition='none';b.style.opacity='1';document.body.classList.add('opnHide');try{titleCard.classList.remove('show')}catch(x){}
  after(.35,()=>{for(const e of enemies.slice())removeEnemy(e);OPN.ab=0;OPN.on=1;OPN.freeze=1;OPN.tick=0;OPN.lit=0;OPN.dark=0;try{opnRoom()}catch(x){}try{opnCardShow('','<span style="font-size:.34em;letter-spacing:.5em">Tonight</span>','',2.2)}catch(x){}
    after(2.4,()=>{if(!OPN.ab)opnRoof(()=>{})})})}}
/* the list: a Prologue card above Chapter I */
{const _rc=renderChapters;renderChapters=function(){_rc.apply(this,arguments);const list=$('chapList');if(!list||list.querySelector('.chap.pro'))return;
  const el=document.createElement('button');el.className='chap pro';el.innerHTML='<span class="th" style="background:radial-gradient(circle at 50% 38%,rgba(255,211,138,.35),rgb(58,36,16) 72%);color:#ffd38a"><svg viewBox="0 0 40 40" fill="#ffd38a"><circle cx="20" cy="20" r="6.5"/><g stroke="#ffd38a" stroke-width="2" stroke-linecap="round"><path d="M20 6v5M20 29v5M6 20h5M29 20h5M10 10l3.5 3.5M26.5 26.5L30 30M30 10l-3.5 3.5M13.5 26.5L10 30"/></g></svg><i>0</i></span><span class="tx"><span class="cn">Prologue · Ten years ago</span><b>The Night the Clocks Stopped</b><span class="cd">Maëlle is seven. Her grandmother, the Crown, a light in her hands.</span><span class="cs">Story</span></span>';
  el.addEventListener('click',()=>pickChapter('prologue'));list.insertBefore(el,list.firstChild)}}
