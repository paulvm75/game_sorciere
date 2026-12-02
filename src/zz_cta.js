/* ================= on-screen prompts, redesigned =================
   Two kinds: an objective line centred low on screen (no box, a small gold diamond), and an action prompt bottom right
   (a white key cap with a ping, the label in caps). "Label|controls" adds a small second line;
   "E · Label" / "Tap · Label" / "PRESS E · Label" become a key cap. */
{const st=document.createElement('style');st.textContent=`
#x5hint{all:unset;position:fixed!important;z-index:30!important;display:none;pointer-events:auto;font-family:Outfit,system-ui,sans-serif!important;-webkit-text-stroke:0!important;color:#fff!important;transform:none!important;animation:ctaIn .5s cubic-bezier(.2,.8,.2,1)}
/* objective: centred above the bottom, no box, like a mission line */
#x5hint.obj{left:50%!important;right:auto!important;bottom:calc(16% + env(safe-area-inset-bottom,0px))!important;transform:translateX(-50%)!important;text-align:center;flex-direction:column;align-items:center;gap:6px;max-width:86vw;pointer-events:none}
#x5hint.obj b{font:600 clamp(15px,1.35vw,18px)/1.2 Outfit,system-ui!important;letter-spacing:.02em;color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.9),0 0 18px rgba(0,0,0,.55)}
#x5hint.obj b::before{content:'';display:inline-block;width:7px;height:7px;margin:0 10px 2px 0;transform:rotate(45deg);background:#f2c86a;box-shadow:0 0 10px rgba(242,200,106,.8);vertical-align:middle}
#x5hint.obj small{font:600 10.5px/1 Outfit,system-ui!important;letter-spacing:.2em;text-transform:uppercase;color:rgba(255,255,255,.62);text-shadow:0 1px 3px rgba(0,0,0,.9)}
/* action: bottom right, a key cap and a label, nothing else */
#x5hint.act{right:calc(26px + env(safe-area-inset-right,0px))!important;left:auto!important;bottom:calc(26px + env(safe-area-inset-bottom,0px))!important;align-items:center;gap:14px;cursor:pointer;padding:9px 20px 9px 9px;border-radius:14px;background:linear-gradient(90deg,rgba(12,8,18,.78),rgba(12,8,18,.45));box-shadow:0 0 0 1px rgba(255,214,150,.28),0 8px 24px rgba(0,0,0,.45);backdrop-filter:blur(5px);-webkit-backdrop-filter:blur(5px)}
#x5hint.act .ky{flex:0 0 auto;width:44px;height:44px;border-radius:10px;display:grid;place-items:center;background:linear-gradient(180deg,#fffaf0,#f1dcb0);color:#14100a;font:900 24px/1 Outfit,system-ui;box-shadow:0 4px 0 #9a7a3e,0 0 0 2px #ffe2a0,0 0 22px rgba(255,200,110,.75);position:relative;animation:ctaKey 1.6s ease-in-out infinite}@keyframes ctaKey{0%,100%{transform:translateY(0)}50%{transform:translateY(-2px)}}
#x5hint.act .ky::after{content:'';position:absolute;inset:-7px;border-radius:11px;border:1.5px solid rgba(255,255,255,.55);animation:ctaPing 1.6s ease-out infinite}
#x5hint.act .ky.tap{border-radius:50%}#x5hint.act .ky.tap::after{border-radius:50%}
#x5hint.act b{font:800 15px/1.1 Outfit,system-ui!important;letter-spacing:.14em;text-transform:uppercase;color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.9),0 0 14px rgba(0,0,0,.5)}
#x5hint.act small{display:block;margin-top:4px;font:600 10px/1 Outfit,system-ui!important;letter-spacing:.16em;text-transform:uppercase;color:rgba(255,255,255,.6)}
#x5hint.act:active .ky{transform:scale(.92)}
@keyframes ctaPing{0%{opacity:.9;transform:scale(.85)}100%{opacity:0;transform:scale(1.25)}}
@keyframes ctaIn{from{opacity:0}}
@media (hover:none),(max-width:760px){#x5hint.act{right:auto!important;left:50%!important;transform:translateX(-50%)!important;bottom:calc(24% + env(safe-area-inset-bottom,0px))!important;padding:8px 16px 8px 8px;border-radius:999px;background:rgba(10,8,14,.55);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}}
@media (max-height:440px){#x5hint.obj{bottom:calc(30% + env(safe-area-inset-bottom,0px))!important}}`;document.head.appendChild(st)}
x5Hint=function(text,fn){const h=x5UI().hint;if(!text){h.style.display='none';h.className='';X5.hintFn=null;h._t='';return}
  const key=`${text}|${!!fn}`;X5.hintFn=fn;if(h._t===key&&h.style.display!=='none')return;h._t=key;
  let t=String(text),sub='',ky='';const bar=t.indexOf('|');if(bar>=0){sub=t.slice(bar+1);t=t.slice(0,bar)}
  const m=t.match(/^\s*(PRESS\s+E|E|TAP(?:\s+HERE)?|Tap(?:\s+here)?)\s*·\s*(.*)$/i);if(m){t=m[2];ky=/tap/i.test(m[1])?'tap':'E'}
  if(!ky&&fn)ky=(typeof isTouch!=='undefined'&&isTouch)?'tap':'E';if(ky==='E'&&typeof isTouch!=='undefined'&&isTouch)ky='tap';
  const esc=s=>s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
  h.className=ky?'act':'obj';h.innerHTML=ky?`<span class="ky${ky==='tap'?' tap':''}">${ky==='tap'?'':esc(ky)}</span><span><b>${esc(t)}</b>${sub?`<small>${esc(sub)}</small>`:''}</span>`:`<b>${esc(t)}</b>${sub?`<small>${esc(sub)}</small>`:''}`;
  h.style.display='flex'};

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
