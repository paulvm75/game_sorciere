/* ================= on-screen prompts, redesigned =================
   Two kinds: an objective line centred low on screen (no box, a small gold diamond), and an action prompt bottom right
   (a white key cap with a ping, the label in caps). "Label|controls" adds a small second line;
   "E · Label" / "Tap · Label" / "PRESS E · Label" become a key cap. */
/* the original green manga prompt is kept; only the "label|controls" form is turned into one line */
{const _h=x5Hint;x5Hint=function(text,fn){if(text&&String(text).indexOf('|')>=0)text=String(text).replace('|','  ·  ');return _h.call(this,text,fn)}}

/* ================= no glitch between back-to-back cutscenes: the letterbox and the dialogue box do not slide out and back in ================= */
{const st=document.createElement('style');st.textContent='#cine.chain,#cine.chain *,#dlg.chain{transition:none!important;animation:none!important}';document.head.appendChild(st)}
{const _ec=endCutscene;endCutscene=function(){const was=CS.active;CS.chainEnd=was?1:0;try{return _ec.apply(this,arguments)}finally{CS.chainEnd=0}}}
{const _pc=playCutscene;playCutscene=function(){if(CS.chainEnd){cineEl.classList.add('chain');dlg.classList.add('chain');cineEl.classList.add('on');
    const r=_pc.apply(this,arguments);requestAnimationFrame(()=>requestAnimationFrame(()=>{cineEl.classList.remove('chain');dlg.classList.remove('chain')}));return r}return _pc.apply(this,arguments)}}

/* ================= Chapter I from the chapter list: straight to black, no frame of the old world, no stray toast ================= */
opnReplay=function(){if(MODE==='open'||OPN.on)return;opnCSS();const b=$('opnLtr');b.style.transition='none';b.style.opacity='1';document.body.classList.add('opnHide');
  try{titleCard.classList.remove('show')}catch(x){}try{toastT=0;toastEl.classList.remove('show')}catch(x){}
  after(.35,()=>{for(const e of enemies.slice())removeEnemy(e);opnCold(()=>{})})};
/* prompts never sit on top of a cutscene */
{const _mt=muTick;muTick=function(dt){_mt(dt);try{const h=X5UI&&X5UI.hint;if(h){const v=CS.active||(typeof FILM!=='undefined'&&FILM.on)?'hidden':'';if(h.style.visibility!==v)h.style.visibility=v}}catch(x){}}}

/* ================= soft handovers between cutscenes and play =================
   Every time a cutscene starts from gameplay, or gameplay resumes after one, the picture comes up out of black (half a second)
   and the sound dips a little and swells back, so nothing lands like a slap. Back-to-back cutscenes are not touched. */
const CSF={el:null};
function csfEl(){if(CSF.el)return CSF.el;const d=document.createElement('div');d.id='csFade';d.style.cssText='position:fixed;inset:0;background:#000;pointer-events:none;z-index:9990;opacity:0';document.body.appendChild(d);return CSF.el=d}
function csfIn(ms,from){try{if(typeof FILM!=='undefined'&&FILM.on)return;const d=csfEl();d.getAnimations().forEach(a=>a.cancel());d.animate([{opacity:from||1},{opacity:0}],{duration:ms||550,easing:'cubic-bezier(.4,0,.2,1)',fill:'forwards'})}catch(x){}}
function csfSound(){try{if(!AC||!master||(typeof FILM!=='undefined'&&FILM.on))return;const g=master.gain,t=AC.currentTime,v=g.value;if(v<.3||(typeof FT!=='undefined'&&FT.mg!=null&&OPN.on&&!OPN.chase&&OPN.street))return;
  g.cancelScheduledValues(t);g.setValueAtTime(v,t);g.linearRampToValueAtTime(v*.55,t+.12);g.linearRampToValueAtTime(v,t+1.1)}catch(x){}}
{const _pc=playCutscene;playCutscene=function(){const fromPlay=!CS.active&&!CS.chainEnd;const r=_pc.apply(this,arguments);if(fromPlay){csfIn(520,.92);csfSound()}return r}}
{const _ec=endCutscene;endCutscene=function(){const was=CS.active;const r=_ec.apply(this,arguments);if(was)requestAnimationFrame(()=>{if(!CS.active){csfIn(650,.95);csfSound()}});return r}}
