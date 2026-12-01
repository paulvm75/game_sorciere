/* ================= on-screen prompts, redesigned =================
   One clean pill instead of comic text: a glowing key cap when there is an action (E, or a tap target on phones),
   the label, and a small line under it for controls ("WASD or arrows"). Text "Label|controls" splits into the two lines;
   "E · Label" / "Tap · Label" / "PRESS E · Label" become a key cap. */
{const st=document.createElement('style');st.textContent=`
#x5hint{left:50%!important;bottom:calc(17% + env(safe-area-inset-bottom,0px))!important;transform:translateX(-50%)!important;align-items:center;gap:11px;padding:8px 18px 8px 8px;border-radius:999px;
  background:linear-gradient(180deg,rgba(30,20,40,.84),rgba(12,8,18,.9))!important;border:1px solid rgba(242,212,150,.32);box-shadow:0 10px 28px rgba(0,0,0,.42),inset 0 1px 0 rgba(255,255,255,.08);
  font:600 clamp(13px,1.15vw,15px)/1.2 Outfit,system-ui,sans-serif!important;letter-spacing:.04em!important;color:#fff3e2!important;-webkit-text-stroke:0!important;text-shadow:none!important;max-width:min(86vw,560px);
  backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);animation:ctaIn .45s cubic-bezier(.2,.8,.2,1)}
#x5hint.noKey{padding-left:18px}
#x5hint .ky{flex:0 0 auto;min-width:30px;height:30px;padding:0 8px;border-radius:9px;display:grid;place-items:center;background:linear-gradient(180deg,#fff4d6,#e9c27a);color:#2a1606;font:800 14px/1 Outfit,system-ui;letter-spacing:.04em;
  box-shadow:0 2px 0 #8a6326,0 0 16px rgba(255,200,110,.55)}
#x5hint .ky.tap{width:30px;padding:0;border-radius:50%}#x5hint .ky.tap::after{content:'';width:10px;height:10px;border-radius:50%;background:#2a1606;box-shadow:0 0 0 4px rgba(42,22,6,.25)}
#x5hint .lb{display:flex;flex-direction:column;gap:3px;min-width:0}
#x5hint .lb b{font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#x5hint .lb small{font:600 10.5px/1.2 Outfit,system-ui;letter-spacing:.16em;text-transform:uppercase;color:rgba(242,212,150,.82);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#x5hint.act{border-color:rgba(255,216,140,.8);cursor:pointer;animation:ctaIn .45s cubic-bezier(.2,.8,.2,1),ctaGlow 1.8s ease-in-out .45s infinite}
#x5hint.act:active{transform:translateX(-50%) scale(.97)!important}
@keyframes ctaIn{from{opacity:0;transform:translate(-50%,10px)}}
@keyframes ctaGlow{50%{box-shadow:0 10px 28px rgba(0,0,0,.42),0 0 0 4px rgba(255,210,120,.12),0 0 26px rgba(255,200,110,.35)}}
@media (max-height:440px){#x5hint{bottom:calc(30% + env(safe-area-inset-bottom,0px))!important}}`;document.head.appendChild(st)}
x5Hint=function(text,fn){const h=x5UI().hint;if(!text){h.style.display='none';h.classList.remove('act');X5.hintFn=null;h._t='';return}
  const key=`${text}|${!!fn}`;X5.hintFn=fn;if(h._t===key&&h.style.display!=='none')return;h._t=key;
  let t=String(text),sub='',ky='';const bar=t.indexOf('|');if(bar>=0){sub=t.slice(bar+1);t=t.slice(0,bar)}
  const m=t.match(/^\s*(PRESS\s+E|E|TAP(?:\s+HERE)?|Tap(?:\s+here)?)\s*·\s*(.*)$/i);if(m){t=m[2];ky=/tap/i.test(m[1])?'tap':'E'}
  if(!ky&&fn)ky=(typeof isTouch!=='undefined'&&isTouch)?'tap':'E';if(ky==='E'&&typeof isTouch!=='undefined'&&isTouch)ky='tap';
  const esc=s=>s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
  h.innerHTML=(ky?`<span class="ky${ky==='tap'?' tap':''}">${ky==='tap'?'':esc(ky)}</span>`:'')+`<span class="lb"><b>${esc(t)}</b>${sub?`<small>${esc(sub)}</small>`:''}</span>`;
  h.classList.toggle('noKey',!ky);h.classList.toggle('act',!!fn);h.style.display='flex';h.style.animation='none';void h.offsetWidth;h.style.animation=''};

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
