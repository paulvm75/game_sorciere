/* ================= camera zoom, in game and in cutscenes =================
   In game: the wheel (or a two-finger pinch, or + / -) zooms from close over the shoulder (2 m) out to a high wide view (30 m),
   in smooth exponential steps, like an MMO camera. In cutscenes: the same controls pull the camera back from what it frames
   (up to 2.6x), so a shot that is too tight can be opened up; a small hint says so the first time. Tight shots outside the
   opening also start a little wider by default. */
const ZM={cs:1,csT:1,hint:0,pinch:0};
function zmStep(dir){if(CS.active){ZM.csT=clamp(ZM.csT*(dir>0?1.18:1/1.18),1,2.6);return}camDist=clamp(camDist*(dir>0?1.12:1/1.12),2,30)}
canvas.addEventListener('wheel',e=>{e.preventDefault();e.stopImmediatePropagation();zmStep(Math.sign(e.deltaY))},{passive:false,capture:true});
addEventListener('wheel',e=>{if(!CS.active)return;if(e.target&&e.target.closest&&e.target.closest('button,#filmO'))return;zmStep(Math.sign(e.deltaY))},{passive:true});
addEventListener('keydown',e=>{if(e.repeat)return;if(e.code==='Equal'||e.code==='NumpadAdd')zmStep(-1);else if(e.code==='Minus'||e.code==='NumpadSubtract')zmStep(1)},true);
/* pinch with two fingers */
addEventListener('touchstart',e=>{if(e.touches.length===2){const a=e.touches[0],b=e.touches[1];ZM.pinch=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)}},{passive:true});
addEventListener('touchmove',e=>{if(e.touches.length!==2||!ZM.pinch)return;const a=e.touches[0],b=e.touches[1];const d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);if(Math.abs(d-ZM.pinch)>28){zmStep(d<ZM.pinch?1:-1);ZM.pinch=d}},{passive:true});
addEventListener('touchend',e=>{if(e.touches.length<2)ZM.pinch=0},{passive:true});
function zmHint(){if(ZM.hint)return;ZM.hint=1;let h=$('zmHint');if(!h){h=document.createElement('div');h.id='zmHint';h.style.cssText='position:fixed;left:50%;top:calc(12px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:100000;pointer-events:none;font:700 10.5px/1 Outfit,system-ui;letter-spacing:.24em;color:rgba(255,240,220,.8);background:rgba(10,8,14,.5);padding:8px 14px;border-radius:999px;opacity:0;transition:opacity .6s';document.body.appendChild(h)}
  h.textContent=isTouch?'PINCH TO ZOOM OUT':'SCROLL TO ZOOM OUT';h.style.opacity='1';setTimeout(()=>h.style.opacity='0',3500)}
{const _uc=updateCutscene;updateCutscene=function(dt){const r=_uc.apply(this,arguments);try{if(!CS.active)return r;
    /* outside the opening flat, very tight shots start a bit wider */
    const look=CS.look;const d=camera.position.distanceTo(look);const auto=(!OPN.on&&d<2.6)?1.22:1;
    ZM.cs+=(ZM.csT*auto-ZM.cs)*Math.min(1,dt*5);if(Math.abs(ZM.cs-1)>.01){const p=look.clone().add(camera.position.clone().sub(look).multiplyScalar(ZM.cs));
      /* keep the camera out of the ground */try{p.y=Math.max(p.y,groundAt(p.x,p.z,p.y+1)+.4)}catch(x){}
      /* inside Grandma's flat, stay inside the room */if(OPN.R&&OPN.on&&!OPN.street){const R=OPN.R;const cx=camera.position.x-OPN_F.x,cz=camera.position.z-OPN_F.z;if(Math.abs(cx)<R.W&&Math.abs(cz)<R.D){p.x=OPN_F.x+clamp(p.x-OPN_F.x,-R.W+.3,R.W-.3);p.z=OPN_F.z+clamp(p.z-OPN_F.z,-R.D+.3,R.D-.3);p.y=clamp(p.y,R.fy+.3,R.fy+R.H-.25)}}
      camera.position.copy(p);camera.lookAt(look)}
    if(CS.t>.4)zmHint()}catch(x){}return r}}
{const _ec=endCutscene;endCutscene=function(){ZM.csT=1;ZM.cs=1;return _ec.apply(this,arguments)}}
