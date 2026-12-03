/* ================= the child in the opening: solid furniture, one spell on 1, a life bar like the grown-up one, a jump outside =================
   - she cannot walk through the table, the chairs, the cabinet, the chest, or her grandmother
   - her only spell is her light: press 1 (or the spell button) to throw it; for the last throw, hold to focus and let go to throw.
     No E anywhere in the opening: walking to the wardrobe, the stairs or Grandma is enough
   - the life bar is the grown-up bar, smaller, and it stays up for the whole escape
   - in the street she can jump */
const KSP={on:0,held:0,fn:null,ring:0,final:0,ui:null};self.KSP=KSP;
function ksUI(){if(KSP.ui)return KSP.ui;const st=document.createElement('style');st.textContent=`
/* the child's one spell, drawn like a slot of the grown-up spell bar (same round gem, coloured ring, key number below);
   the charge fills it like the bar's cooldown sweep */
#ksBtn{position:fixed;right:calc(22px + env(safe-area-inset-right,0px));bottom:calc(24px + env(safe-area-inset-bottom,0px));z-index:34;width:58px;height:58px;border-radius:50%;border:0;padding:0;cursor:pointer;--c:#ffc86a;
  display:grid;place-items:center;color:#ffe2a8;background:radial-gradient(circle at 50% 30%,rgba(70,52,120,.92),rgba(14,11,30,.96) 70%);
  box-shadow:0 0 0 1px rgba(255,236,200,.14),inset 0 0 0 2px color-mix(in srgb,var(--c) 65%,transparent),inset 0 -8px 14px rgba(0,0,0,.45),0 0 16px -7px var(--c),0 6px 14px rgba(0,0,0,.55);
  opacity:0;transition:opacity .3s,transform .12s;pointer-events:none;touch-action:none;-webkit-tap-highlight-color:transparent}
#ksBtn.on{opacity:1;pointer-events:auto}
#ksBtn.dn{transform:scale(.93)}
#ksBtn .gl{width:24px;height:24px;position:relative;z-index:1;filter:drop-shadow(0 0 5px var(--c))}
#ksBtn .ch{position:absolute;inset:0;border-radius:50%;background:conic-gradient(rgba(255,214,140,.55) calc(var(--p,0)*1turn),transparent 0);z-index:0}
#ksBtn b{position:absolute;left:50%;transform:translateX(-50%);bottom:-9px;min-width:16px;height:15px;padding:0 4px;border-radius:5px;display:grid;place-items:center;font:600 10px Outfit,system-ui;background:rgba(10,8,22,.94);box-shadow:inset 0 0 0 1px rgba(242,165,65,.45);color:#f2d9a8;z-index:2}
#ksJump{position:fixed;right:calc(118px + env(safe-area-inset-right,0px));bottom:calc(26px + env(safe-area-inset-bottom,0px));z-index:34;width:54px;height:54px;border-radius:50%;border:0;display:none;
  font:700 10px/1 Outfit,system-ui;letter-spacing:.14em;color:#fff3dc;background:rgba(12,8,18,.62);box-shadow:0 0 0 1px rgba(255,214,150,.5);touch-action:none}
#ksJump.on{display:block}
/* the child's life bar: the grown-up bar, smaller */
html body #ohp .nm,html body #ohp .tk{display:none}
html body #ohp .fr{width:min(150px,38vw);height:12px;transform:none;border-radius:7px;background:rgba(10,8,25,.7);box-shadow:inset 0 0 0 1px rgba(232,223,204,.16);clip-path:none}
html body #ohp.on .fr{animation:none}
html body #ohp .fl{background:linear-gradient(90deg,#8e1d33,var(--blood,#e0475b));box-shadow:none}
html body #ohp .fl::after{display:none}
html body #ohp .gh{background:rgba(255,255,255,.55)}
html body #ohp .hv{position:absolute;inset:0;display:flex;align-items:center;padding-left:8px;font:500 9.5px/1 Outfit,system-ui;color:#fff;text-shadow:0 1px 2px #000;z-index:2}
html body #ohp.low .fl{background:linear-gradient(90deg,#8e1d33,#ff3a4a)}
html body #ohp.hit .fr{animation:ohpHit2 .3s ease-out}
@keyframes ohpHit2{0%{transform:translateX(-4px)}40%{transform:translateX(3px)}100%{transform:none}}
html body #ohp{z-index:40}`;document.head.appendChild(st);
  const b=document.createElement('button');b.id='ksBtn';b.setAttribute('aria-label','Light');b.innerHTML='<i class="ch"></i><svg class="gl" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="4.2"/><g stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1"/></g></svg>'+(isTouch?'':'<b>1</b>');document.body.appendChild(b);
  const j=document.createElement('button');j.id='ksJump';j.textContent='JUMP';document.body.appendChild(j);
  const down=e=>{e.preventDefault();e.stopPropagation();ksDown()},up=e=>{e.preventDefault();e.stopPropagation();ksUp()};
  b.addEventListener('pointerdown',down);b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);b.addEventListener('pointerleave',e=>{if(KSP.held)up(e)});
  j.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();try{jumpHeld=true;doJump()}catch(x){}});j.addEventListener('pointerup',()=>{try{jumpHeld=false}catch(x){}});
  KSP.ui={b,j};return KSP.ui}
/* you have to face the Crown to throw: within 50 degrees of where she looks or where the camera looks */
function ksFacing(){const S=SMK.S;if(!S)return true;const to=Math.atan2(S.g.position.x-P.pos.x,S.g.position.z-P.pos.z);const df=a=>Math.abs(Math.atan2(Math.sin(a-to),Math.cos(a-to)));
  const cd=V3();camera.getWorldDirection(cd);const ca=Math.atan2(cd.x,cd.z);return df(P.face)<.87||df(ca)<.87}
function ksNotFacing(){try{x5Banner('FACE THE CROWN',"YOU CAN'T CAST IF YOU DON'T FACE IT",'#ffd8a0',1.1)}catch(x){}try{sx('oefizzle',.35,null,{rate:1.3})}catch(x){}}
function ksDown(){if(KSP.held)return;KSP.held=1;const U=ksUI();U.b.classList.add('dn');if(KSP.on&&KSP.fn){if(!ksFacing()){ksNotFacing();return}const f=KSP.fn;KSP.fn=null;try{f()}catch(x){console.warn('ks',x)}}}
function ksUp(){KSP.held=0;try{ksUI().b.classList.remove('dn')}catch(x){}}
function ksShow(on){const U=ksUI();U.b.classList.toggle('on',!!on);self.KSON=on?1:0;if(!on){KSP.on=0;KSP.fn=null;ksUp();KSP.ring=0}}
addEventListener('keydown',e=>{if(!self.KSON||e.repeat)return;if(e.code==='Digit1'||e.code==='Numpad1'){e.stopImmediatePropagation();e.preventDefault();ksDown()}},true);
addEventListener('keyup',e=>{if(e.code==='Digit1'||e.code==='Numpad1'){if(KSP.held)ksUp()}},true);

/* the throw hints no longer wait for E: they arm the spell button */
{const _oh=opnHint;opnHint=function(label,near,fn){if(!/throw/i.test(label))return _oh.apply(this,arguments);
  const fin=OPN.tries>=2;OPN.hint=null;KSP.on=1;KSP.final=fin;ksShow(true);
  KSP.fn=()=>{KSP.on=0;try{x5Hint('')}catch(x){}fn()};
  try{x5Hint(fin?(isTouch?'Hold the light to focus · let go to throw':'Hold 1 to focus · let go to throw'):(isTouch?'Tap the light to throw it':'Press 1 to throw your light'))}catch(x){}}}
/* the last throw: keep the button up while she focuses, hide it once the light is gone */
{const _ft=opnFinalThrow;opnFinalThrow=function(){const r=_ft.apply(this,arguments);ksShow(true);KSP.on=0;self.KSON=1;
  KSP.fh='';return r}}
/* the hint follows the focus: hold, then let go */
{const _t=opnTick;opnTick=function(dt){const r=_t.apply(this,arguments);try{if(FT.on&&FT.ck!=null&&!FT.rel){const t=FT.full?(isTouch?'Let go!':'Let go of 1!'):(KSP.held?'Focus...':(isTouch?'Hold the light':'Hold 1'));if(t!==KSP.fh){KSP.fh=t;x5Hint(t)}}if(FT.on&&FT.rel&&self.KSON)ksShow(false)}catch(x){}return r}}
{const _w=opnWalkCry;opnWalkCry=function(){ksShow(false);try{x5Hint('')}catch(x){}return _w.apply(this,arguments)}}
{const _c=opnEscClean;opnEscClean=function(){ksShow(false);return _c.apply(this,arguments)}}
{const _a=opnAbort;opnAbort=function(){ksShow(false);return _a.apply(this,arguments)}}

/* the charge ring, the jump button, the life bar's numbers */
{const _t=opnTick;opnTick=function(dt){const r=_t.apply(this,arguments);try{
    if(KSP.ui){const k=FT.on?(FT.ck||0):0;KSP.ui.b.style.setProperty('--p',k.toFixed(3));KSP.ui.j.classList.toggle('on',!!(isTouch&&OPN.street&&OPN.child&&!CS.active&&!FT.on))}
    if(OHP.ui){const U=OHP.ui;if(!U.hv){U.hv=document.createElement('b');U.hv.className='hv';U.d.querySelector('.fr').appendChild(U.hv)}const t=Math.ceil(OHP.hp)+' / '+OHP.max;if(U.hv.textContent!==t)U.hv.textContent=t;
      /* it stays up for the whole escape, through every cutscene, until she walks away crying */
      if(OHP.show&&!U.d.classList.contains('on'))U.d.classList.add('on')}
    kidSolid(dt)}catch(x){}return r}}

/* furniture and Grandma are solid */
function kidSolid(){if(!OPN.child||OPN.street||!OPN.R)return;const R=OPN.R;
  if(!R.kidBox){R.kidBox=1;const ox=OPN_F.x,oz=OPN_F.z,h=R.fy+1.1;const W=R.W,D=R.D;
    const add=(x,z,hx,hz)=>{const b={x0:ox+x-hx,x1:ox+x+hx,z0:oz+z-hz,z1:oz+z+hz,h,opn:1};boxes.push(b);R.box.push(b)};
    add(1.4,-.2,.86,.86);/* table + cloth */add(-2.35,2.45,.42,.42);add(W-1.4,2.4,.42,.42);/* rocking chairs */add(-W+.4,1.55,.32,.48);/* cabinet */add(W-.55,-1.05,.34,.5);/* chest */}
  /* round push against the table (the box corners would feel odd) and against Grandma */
  const push=(cx,cz,r)=>{const dx=P.pos.x-cx,dz=P.pos.z-cz,d=Math.hypot(dx,dz);if(d<r&&d>1e-4){P.pos.x=cx+dx/d*r;P.pos.z=cz+dz/d*r}};
  const t=R.L(1.4,0,-.2);push(t.x,t.z,.98);
  const G=OPN.gran;if(G&&G.g.visible)push(G.g.position.x,G.g.position.z,.5)}

/* her light, thrown: a real little sun (plasma core, flare, a warm ribbon), bigger than before. Before she believes in it,
   it reaches the smoke and only splashes against it: sparks, a ring, the smoke shrugs, nothing more */
opnThrow=function(strong,done){const S=SMK.S,L=OPN.light;if(!S||!L){done&&done();return}
  try{W.a.fire('Spell_Simple_Shoot',.6)}catch(x){}
  const p0=L.position.clone(),tgt=S.g.position.clone().add(V3(0,1.3*S.sc,0));L.visible=false;
  const g=new THREE.Group();let core=null;try{core=new THREE.Mesh(SPX_SPH(),SPX.orbMat(0xfff6dc,0xff9a30));core.scale.setScalar(.32);g.add(core);g.add(SPX.flare(0xffd8a0,3.2,.9));g.add(SPX.flare(0xffffff,1.1,1))}catch(x){g.add(glowSprite(0xffe2a0,.9,1))}
  g.position.copy(p0);scene.add(g);let pos=p0.clone();try{SPX.ribbon(()=>pos,{a:0xfff0c0,b:0xff8a20,w:.55,n:22,alive:()=>!!g.parent})}catch(x){}
  try{sx('olrel',.55,null,{rate:1.35})}catch(x){}try{sx('ofglow',.45,null,{rate:1.3})}catch(x){}const dur=.55;
  addFx(g,dur,(f,k)=>{const e=k*(2-k);pos=p0.clone().lerp(tgt,e);pos.y+=Math.sin(k*Math.PI)*.45;g.position.copy(pos);if(core&&core.material.uniforms)core.material.uniforms.uT.value=f.t*3;
    SP.emit(pos.clone(),{n:3,c0:0xffffff,c1:0xffb040,speed:.9,life:.4,s0:.22,s1:.02});if(Math.random()<.6)FL.emit(pos.clone(),{n:2,c0:0xfff0b0,c1:0xff7020,s0:.5,s1:.05,life:.25,speed:1})},
  ()=>{const p=g.position.clone();scene.remove(g);
    /* it hits, and does nothing: a splash of gold on the smoke */
    SP.emit(p,{n:60,c0:0xffffff,c1:0xffa040,speed:5,life:.55,s0:.25,s1:.02});SM.emit(p,{c0:0x3a2a20,c1:0x0a0606,s0:.4,s1:1.4,life:.9,a:.45,up:.3});
    try{SPX.shock(p,0xffd8a0,.25,3.2,.4)}catch(x){}try{sx('oefizzle',.8)}catch(x){}try{sx('hitarc',.35,null,{rate:.8})}catch(x){}
    try{shdShape(S,'claw');S.mt=1}catch(x){}
    OPN.lightFlick=1;L.visible=true;L.scale.setScalar(.2);setTimeout(()=>{OPN.lightFlick=0},1400);done&&done()})};
try{ksUI()}catch(x){}

/* the walk and the cry cannot be skipped (skipping it used to leave her cries and the blur running into the next scene) */
document.addEventListener('click',e=>{if(CS.noSkip&&e.target&&e.target.closest&&e.target.closest('#skipBtn')){e.stopImmediatePropagation();e.preventDefault()}},true);
{const st=document.createElement('style');st.textContent='body.csNoSkip #skipBtn{display:none!important}';document.head.appendChild(st)}
{const _w=opnWalkCry;opnWalkCry=function(){const r=_w.apply(this,arguments);if(CS.active){CS.noSkip=1;document.body.classList.add('csNoSkip')}return r}}
{const _e=endCutscene;endCutscene=function(){CS.noSkip=0;document.body.classList.remove('csNoSkip');return _e.apply(this,arguments)}}
/* and whatever happens, the roof scene starts clean: no cry, no blur */
{const _r=opnRoof;opnRoof=function(){try{ftCryStop()}catch(x){}try{const cv=renderer.domElement;cv.getAnimations().forEach(a=>a.cancel());cv.style.transition='none';cv.style.filter=''}catch(x){}return _r.apply(this,arguments)}}
