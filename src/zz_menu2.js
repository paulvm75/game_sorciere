/* ================= main menu, pause menu, settings and controls: from the art templates =================
   Pause: the template picture (assets/ui_pause.webp, text painted out) with live items in the same place and style:
   Continue, New Night, Chapters, Enter Open World, Settings. Selection = the red bar, the subtitle and the gold line.
   Main menu: the same parchment panel and crest on the left, the 3D Paris scene and Maëlle (no wand) on the right.
   Settings: the old options, in the same list. Controls: a read-only list of the keys (they cannot be changed).
   Keyboard: arrows or W/S to move, Enter or Space to pick, Esc to go back. Mouse: hover and click. Touch: tap. */
const UI2={ctx:null,view:'root',sel:0,items:[],confirm:0,saved:0,el:{}};
(function(){const st=document.createElement('style');st.textContent=`
.uiStg{position:absolute;left:0;top:50%;width:1672px;height:941px;transform-origin:0 50%;transform:translateY(-50%) scale(var(--ps,1));font-family:Outfit,system-ui,sans-serif;color:#3a0d22}
.uiStg.pic{background:url(assets/ui_pause.webp) 0 0/1672px 941px no-repeat;-webkit-mask-image:linear-gradient(90deg,#000 0,#000 34%,transparent 50%);mask-image:linear-gradient(90deg,#000 0,#000 34%,transparent 50%)}
.uiNav{position:absolute;left:130px;top:352px;width:470px;height:470px;pointer-events:auto;isolation:isolate}
.uiNav.sub::before{content:'';position:absolute;z-index:-1;left:-130px;top:-30px;width:720px;height:540px;background:linear-gradient(90deg,#fbeee2 0,#fbeee2 64%,rgba(251,238,226,0) 100%);-webkit-mask-image:linear-gradient(180deg,transparent 0,#000 8%,#000 90%,transparent);mask-image:linear-gradient(180deg,transparent 0,#000 8%,#000 90%,transparent)}
#start .uiStg.pic{background-image:url(assets/ui_panel.webp);background-size:760px 941px;-webkit-mask-image:linear-gradient(90deg,#000 0,#000 33%,transparent 44%);mask-image:linear-gradient(90deg,#000 0,#000 33%,transparent 44%)}
.uiIt{display:block;position:relative;width:100%;margin:0;padding:0;border:0;background:none;text-align:left;cursor:pointer;color:#3a0d22;font:500 44px/75px Outfit,system-ui,sans-serif;-webkit-tap-highlight-color:transparent}
.uiIt b{display:block;font:inherit;white-space:nowrap;letter-spacing:.002em;transition:font-size .18s ease,line-height .18s ease}
.uiIt small{display:none;margin:-2px 0 0 9px;font:400 23px/1 Outfit,system-ui,sans-serif;color:#2a0a14;white-space:nowrap}
.uiIt.sel{padding-bottom:37px}.uiIt.sel b{font-size:52px;line-height:66px}.uiIt.sel small{display:block;animation:uiIn .25s ease}
.uiIt.sel:before{content:'';position:absolute;left:-41px;top:8px;width:13px;height:85px;background:#bb0634}
.uiIt.sel:after{content:'';position:absolute;left:1px;bottom:16px;width:363px;height:3px;background:linear-gradient(90deg,#f7b733,#f2a00c 85%,rgba(242,160,12,0));animation:uiLn .35s ease}
.uiIt.lockd b{opacity:.5}.uiIt.warn b{color:#9a0a26}.uiIt.shake{animation:uiSh .35s}
@keyframes uiIn{from{opacity:0;transform:translateY(-4px)}}@keyframes uiLn{from{width:0}}@keyframes uiSh{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}
.uiHd{display:flex;align-items:center;gap:14px;height:62px;margin:0 0 6px;font:600 40px/1 Outfit,system-ui,sans-serif;color:#3a0d22}
.uiHd button{width:46px;height:46px;border-radius:50%;border:2px solid rgba(58,13,34,.35);background:none;color:#3a0d22;font:500 30px/1 Outfit,system-ui,sans-serif;cursor:pointer;padding:0 0 4px}.uiHd button:hover{border-color:#bb0634;color:#bb0634}
.uiScroll{width:440px;max-height:400px;overflow-y:auto;scrollbar-width:none;padding:0 6px 14px 50px;margin-left:-50px;-webkit-mask-image:linear-gradient(180deg,#000 88%,transparent);mask-image:linear-gradient(180deg,#000 88%,transparent)}.uiScroll::-webkit-scrollbar{display:none}
.uiRow{position:relative;display:grid;grid-template-columns:250px 1fr;align-items:center;gap:12px;width:100%;margin:0;padding:0;border:0;background:none;text-align:left;cursor:pointer;color:#3a0d22;font:500 30px/54px Outfit,system-ui,sans-serif;-webkit-tap-highlight-color:transparent}
.uiRow em{font:600 25px/1 Outfit,system-ui,sans-serif;font-style:normal;color:#8a0f2a;white-space:nowrap}
.uiRow.sel:before{content:'';position:absolute;left:-41px;top:9px;width:13px;height:36px;background:#bb0634}
.uiRow.sel>span{color:#1e0510}.uiRow.ro em span{font:400 18px/1.7 Outfit,system-ui,sans-serif;color:#5a3a3a}.uiRow.ro{cursor:default;grid-template-columns:190px 1fr;font-size:24px;line-height:44px}.uiRow.ro em{display:flex;gap:5px;flex-wrap:wrap;align-items:center}
.uiRow kbd{display:inline-block;min-width:30px;padding:2px 7px;border:2px solid rgba(58,13,34,.55);border-radius:8px;font:500 17px/1.15 Outfit,system-ui,sans-serif;color:#3a0d22;text-align:center;background:rgba(255,250,240,.5)}
.uiRow.sec{cursor:default;font:600 19px/1 Outfit,system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#8a5a3a;padding:18px 0 6px}
.uiNote{margin:2px 0 8px;font:400 19px/1.35 Outfit,system-ui,sans-serif;color:#6a4a3a}
.uiPil{margin-top:6px;font:500 17px/1 Outfit,system-ui,sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#2f7a4a;opacity:.8}
/* pause */
#pause.pz2{display:block!important;padding:0!important;background:#fbefe2!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;overflow:hidden!important;text-align:left;animation:pzIn .3s ease}
#pause.pz2.hidden{display:none!important}#pause.pz2>h2,#pause.pz2>.btns{display:none!important}@keyframes pzIn{from{opacity:0}}
#pause .pzBg{position:absolute;inset:0;background:url(assets/ui_pause.webp) right center/cover no-repeat;-webkit-mask-image:linear-gradient(90deg,transparent 0,transparent 30%,#000 48%);mask-image:linear-gradient(90deg,transparent 0,transparent 30%,#000 48%)}
@media (max-aspect-ratio:9/10){#pause .pzBg{background:#fbefe2}}
/* main menu: the panel lives inside #mm, over the 3D scene */
#start.mm2{background:none!important}
#start.mm2 #mm{position:absolute!important;inset:0!important;width:auto!important;max-height:none!important;transform:none!important;overflow:visible!important;pointer-events:none;z-index:3}
#start.mm2 #mm>*:not(.uiStg){display:none!important}
#mmCard2{left:auto!important;right:max(4vw,22px)!important}#mmCardTog{left:auto!important;right:calc(22px + env(safe-area-inset-right,0px))!important}`;document.head.appendChild(st)})();
{const R=document.documentElement;const f=()=>R.style.setProperty('--ps',Math.min(innerHeight/941,innerWidth/560));f();addEventListener('resize',f)}

function ui2Stage(host,bg){const s=document.createElement('div');s.className='uiStg pic';const n=document.createElement('div');n.className='uiNav';s.appendChild(n);
  if(bg){const b=document.createElement('div');b.className='pzBg';host.appendChild(b)}host.appendChild(s);return n}
const ui2Cap=t=>t?t.charAt(0).toUpperCase()+t.slice(1):t;
function ui2Hero(){return{nm:(save&&save.name)||HERO.name||'Maëlle',lv:(save&&save.level)||1}}
function ui2OwItem(){const lk=mmLocked();return{t:'Enter Open World',s:lk?'Complete the story to unlock':mmStoryDone()?'All of Paris, yours to explore':'Explore freely from the beginning',cls:lk?'lockd':'',
  a:it=>{if(mmLocked()){it.s='The open world opens after the main story.';ui2Draw(true);const b=UI2.el.nav.querySelector('.uiIt.sel');if(b){b.classList.remove('shake');void b.offsetWidth;b.classList.add('shake')}return}
    if(UI2.ctx==='pause'){try{manualSave()}catch(x){}}mmAuto('ow');setMode('open')}}}
function ui2RootItems(){const it=[],ow=MODE==='open',H=ui2Hero(),hasSave=!!(save&&save.level);
  const restart=(t,s,go)=>({t,s,cls:'',a:i=>{if(performance.now()-UI2.confirm>4000){UI2.confirm=performance.now();i.t0=i.t0||i.t;i.s0=i.s0||i.s;i.t='Start over?';i.s='This replaces your saved night. Press again to confirm.';i.cls='warn';ui2Draw(true);
      setTimeout(()=>{if(performance.now()-UI2.confirm>=3900){i.t=i.t0;i.s=i.s0;i.cls='';ui2Draw(true)}},4000);return}go()}});
  if(UI2.ctx==='pause'){it.push({t:'Continue',s:'Resume your journey',a:()=>togglePause()});
    if(!ow){it.push(restart('New Night','Start the night again from the beginning',()=>$('resetBtn').click()));it.push({t:'Chapters',s:'Replay any part of the night',a:()=>$('chapBtn2').click()});it.push(ui2OwItem())}
    else it.push({t:'Story Mode',s:'Back to the main campaign',a:()=>$('storyBtn2').click()})}
  else if(ow){it.push({t:'Enter Open World',s:hasSave?`Explore Paris as ${H.nm}, level ${H.lv}`:'Explore all of Paris freely',a:()=>$('owGo').click()});it.push({t:'Story Mode',s:'Back to the main campaign',a:()=>{mmAuto('story');setMode('story')}})}
  else{if(hasSave)it.push({t:'Continue',s:`${H.nm}, level ${H.lv}${save.won?' · the night is won':''}`,a:()=>$('continueBtn').click()});
    if(hasSave)it.push(restart('New Night','Start the campaign again from the beginning',()=>$('newBtn').click()));else it.push({t:'Begin the Night',s:'Start the main campaign',a:()=>$('newBtn').click()});
    if(hasSave)it.push({t:'Chapters',s:'Replay any part of the night',a:()=>$('chapBtn').click()});it.push(ui2OwItem())}
  it.push({t:'Settings',s:'Difficulty, sound, graphics, controls',a:()=>ui2View('set')});return it}
function ui2SetItems(){const P=UI2.ctx==='pause',ow=MODE==='open',it=[];const row=(l,v,a)=>({row:1,l,v,a});
  it.push(row('Difficulty',()=>ui2Cap(DIFF),()=>{const o=['easy','medium','hard'];setDiff(o[(o.indexOf(DIFF)+1)%3]);if(started)try{writeSave()}catch(x){}}));
  it.push(row('Sound',()=>muted?'Off':'On',()=>$('soundBtn').click()));
  it.push(row('Music',()=>musicOn?'On':'Off',()=>$('musicBtn').click()));
  it.push(row('Graphics',()=>ui2Cap((($('gfxBtn')||{}).textContent||'').replace(/^Graphics:\s*/i,'')),()=>$('gfxBtn').click()));
  it.push(row('Vibration',()=>(typeof VIBE==='undefined'||VIBE)?'On':'Off',()=>$('vibBtn').click()));
  it.push(row('Combo indicator',()=>(typeof CMBUI==='undefined'||CMBUI.on)?'On':'Off',()=>$('cmbBtn').click()));
  if(ow){it.push(row('Safe mode',()=>SAFE?'On':'Off',()=>$('safeBtn2').click()));
    if(P){it.push(row('Time',()=>ui2Cap(($('todBtn').textContent||'').replace(/^Time:\s*/i,'')),()=>$('todBtn').click()));it.push(row('Abandon quest',()=>'',()=>$('abandonBtn').click()))}}
  else{if(P)it.push(row('Save game',()=>UI2.saved?'Saved':'',()=>{$('saveBtn').click();UI2.saved=1;setTimeout(()=>{UI2.saved=0;ui2Draw(true)},1500)}));
    if(!P&&!mmStoryDone())it.push(row('Pilot mode',()=>MM.pilot?'On':'Off',()=>{MM.pilot=!MM.pilot;try{localStorage.setItem('sorciere-pilot',MM.pilot?'1':'0')}catch(e){}}))}
  it.push(row('Controls',()=>'›',()=>ui2View('ctl')));return it}
const UI2_KEYS=[['Move',['W','A','S','D','or','↑','←','↓','→']],['Sprint',['Shift']],['Jump',['Space']],['Fly',['Space'],'twice'],['Blink · teleport',['F']],['Cast spells',['1','to','0']],['More spells',['Z','X','V','G','H']],['Look around',['Mouse'],'drag'],['Next target',['Tab']],['Grimoire',['K']],['Zoom',['+','-']],['Pause',['P','or','Esc']],
  ['sec','Cutscenes'],['Next line',['Enter']],['Look around',['Mouse'],'drag'],['Skip',['Esc']],
  ['sec','Open world'],['Talk · interact',['E']],['Punch',['R']],['Map',['M']],['Bag',['B']],['Perform',['T']]];
const UI2_TOUCH=[['Move','Left thumb · push fully to sprint'],['Jump · fly','Jump button, tap again in the air'],['Cast','Tap the screen or a spell'],['Look around','Drag on the right'],['Pause','Pause button'],['sec','Cutscenes'],['Next line','Tap'],['Look around','Drag'],['Skip','Skip button']];
function ui2Draw(keep){const n=UI2.el.nav;if(!n)return;const sc=n.querySelector('.uiScroll');const top=sc?sc.scrollTop:0;let h='';
  if(UI2.view==='root'){if(!keep)UI2.items=ui2RootItems();UI2.items.forEach((it,i)=>{h+=`<button class="uiIt ${it.cls||''}${i===UI2.sel?' sel':''}" data-i="${i}"><b>${it.t}</b><small>${it.s||''}</small></button>`});
    if(UI2.ctx==='menu'&&MODE!=='open'&&!mmStoryDone()&&MM.pilot)h+='<div class="uiPil">Pilot mode on</div>'}
  else if(UI2.view==='set'){if(!keep)UI2.items=ui2SetItems();h+='<div class="uiHd"><button data-back aria-label="Back">‹</button>Settings</div><div class="uiScroll">';
    UI2.items.forEach((it,i)=>{h+=`<button class="uiRow${i===UI2.sel?' sel':''}" data-i="${i}"><span>${it.l}</span><em>${it.v()}</em></button>`});h+='</div>'}
  else{UI2.items=[];h+='<div class="uiHd"><button data-back aria-label="Back">‹</button>Controls</div><div class="uiScroll"><p class="uiNote">For reference. The keys cannot be changed.</p>';
    for(const [a,k,tx] of(isTouch?UI2_TOUCH:UI2_KEYS)){if(a==='sec'){h+=`<div class="uiRow sec">${k}</div>`;continue}
      const r=isTouch?k:k.map(x=>x==='to'||x==='or'?`<span>${x}</span>`:`<kbd>${x}</kbd>`).join('')+(tx?`<span>${tx}</span>`:'');
      h+=`<div class="uiRow ro"><span>${a}</span><em>${r}</em></div>`}h+='</div>'}
  n.innerHTML=h;n.classList.toggle('sub',UI2.view!=='root');const s2=n.querySelector('.uiScroll');if(s2&&keep)s2.scrollTop=top;
  n.querySelectorAll('[data-i]').forEach(b=>{b.addEventListener('mouseenter',()=>{if(+b.dataset.i!==UI2.sel){UI2.sel=+b.dataset.i;ui2Mark()}});b.addEventListener('click',e=>{e.stopPropagation();UI2.sel=+b.dataset.i;ui2Go()})});
  const bk=n.querySelector('[data-back]');if(bk)bk.addEventListener('click',e=>{e.stopPropagation();ui2Back()});ui2Mark()}
function ui2Mark(){const n=UI2.el.nav;if(!n)return;n.querySelectorAll('[data-i]').forEach(b=>b.classList.toggle('sel',+b.dataset.i===UI2.sel));const s=n.querySelector('[data-i].sel');if(s&&s.scrollIntoView&&UI2.view!=='root')s.scrollIntoView({block:'nearest'})}
function ui2View(v){UI2.view=v;UI2.sel=0;ui2Draw()}
function ui2Back(){try{sfx.blip&&sfx.blip()}catch(x){}if(UI2.view==='ctl'){ui2View('set');UI2.sel=Math.max(0,UI2.items.length-1);ui2Mark();return}if(UI2.view==='set'){ui2View('root');UI2.sel=Math.max(0,UI2.items.findIndex(i=>i.t==='Settings'));ui2Mark();return}}
function ui2Go(){const it=UI2.items[UI2.sel];if(!it)return;try{initAudio();sfx.blip&&sfx.blip()}catch(x){}try{it.a(it)}catch(x){console.warn('menu',x)}if(it.row&&UI2.view==='set')ui2Draw(true)}
function ui2Open(ctx){UI2.ctx=ctx;UI2.el.nav=ctx==='pause'?UI2.el.pnav:UI2.el.mnav;UI2.view='root';UI2.sel=0;UI2.confirm=0;ui2Draw()}
/* build: the main menu panel inside #mm, the pause picture inside #pause */
UI2.el.mnav=ui2Stage($('mm'),false);
{const p=$('pause');p.classList.add('pz2');UI2.el.pnav=ui2Stage(p,true);
  new MutationObserver(()=>{if(!p.classList.contains('hidden')){if(UI2.ctx!=='pause'||UI2.pOpen!==1){UI2.pOpen=1;ui2Open('pause')}}else if(UI2.pOpen){UI2.pOpen=0;if(!started)ui2Open('menu')}}).observe(p,{attributes:true,attributeFilter:['class']})}
/* the old list and settings panel are replaced: anything that asked them to refresh now refreshes the new panel */
mmList=function(){if(UI2.ctx==='menu'&&UI2.view==='root')ui2Draw()};
mmShowSet=function(on){if(UI2.ctx!=='menu')return;ui2View(on?'set':'root')};
mmSync=function(){if(UI2.ctx==='menu'&&UI2.view==='set')ui2Draw(true)};
ui2Open('menu');
/* keys */
function ui2Live(){if(UI2.ctx==='pause')return paused&&!$('pause').classList.contains('hidden')&&$('chapters').classList.contains('hidden');
  if(started||!window.TTL_DONE||!$('chapters').classList.contains('hidden'))return false;const S=$('start');return !!S&&!S.classList.contains('hidden')&&!S.classList.contains('cv')&&getComputedStyle(S).display!=='none'}
addEventListener('keydown',e=>{const tg=e.target&&e.target.tagName;if(tg==='INPUT'||tg==='TEXTAREA')return;if(!ui2Live())return;const c=e.code;let done=1;
  if(UI2.view==='ctl'){const s=UI2.el.nav.querySelector('.uiScroll');if(c==='ArrowDown'||c==='KeyS'){s.scrollTop+=60}else if(c==='ArrowUp'||c==='KeyW'){s.scrollTop-=60}else if(c==='Escape'||c==='Backspace'||c==='Enter'||c==='Space'||c==='ArrowLeft')ui2Back();else done=0}
  else if(c==='ArrowDown'||c==='KeyS'){UI2.sel=(UI2.sel+1)%UI2.items.length;ui2Mark()}
  else if(c==='ArrowUp'||c==='KeyW'){UI2.sel=(UI2.sel-1+UI2.items.length)%UI2.items.length;ui2Mark()}
  else if(c==='Enter'||c==='Space'||c==='NumpadEnter'){if(!e.repeat)ui2Go()}
  else if((c==='ArrowRight'||c==='ArrowLeft')&&UI2.view==='set'){ui2Go()}
  else if(c==='Escape'||c==='Backspace'||(c==='KeyP'&&UI2.ctx==='pause')){if(UI2.view!=='root')ui2Back();else if(UI2.ctx==='pause')togglePause();else done=0}
  else done=0;
  if(done){e.preventDefault();e.stopImmediatePropagation()}},true);

/* ---------- Maëlle on the title screen: no wand, arms at rest, standing right of the panel ---------- */
gsMenuArm=function(){const e=W&&W.g&&W.g.userData.gs;if(!e||!e.pose||!e._menuArm)return;e._menuArm=false;delete e.pose.off.RightArm;delete e.pose.off.RightForeArm;delete e.pose.off.RightHand};
{let last=null,lastH=null;setInterval(()=>{try{const h=W&&W.orb&&W.orb.parent;if(!h)return;const onMenu=!started;if(onMenu!==last||h!==lastH){last=onMenu;lastH=h;h.visible=!onMenu}}catch(x){}},150)}
window.__ttlGo=()=>{try{initAudio()}catch(x){}};
