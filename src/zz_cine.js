/* ================= cutscene controls and framing =================
   - With a mouse, clicking in a cutscene no longer advances it: click and drag turns the camera around what the shot looks at
     (to change the point of view). Enter or Space moves to the next line; Escape or the Skip button skips the scene.
     On touch screens a short tap still moves on, and a drag turns the camera.
   - In Grandma's flat, dialogue shots open up to show the people full body: the camera keeps at least 3.4 m from what it looks
     at (never through a wall, never inside Grandma or the child), and if the room is too small for that, the lens widens. */
const CINE={yaw:0,pitch:0,drag:null,shot:-1};
{const dh=$('dlgHint');if(dh&&!isTouch)dh.textContent='Enter to continue · drag to look around'}
cineEl.addEventListener('pointerdown',e=>{if(!e.isTrusted)return;if(e.target.closest&&e.target.closest('button'))return;
  /* real presses never advance by themselves: they start a drag; a short touch tap advances on release */
  e.stopImmediatePropagation();CINE.drag={x:e.clientX,y:e.clientY,t:performance.now(),moved:0,touch:e.pointerType!=='mouse',id:e.pointerId};try{cineEl.setPointerCapture(e.pointerId)}catch(x){}},true);
cineEl.addEventListener('pointermove',e=>{const D=CINE.drag;if(!D||!CS.active)return;const dx=e.clientX-D.x,dy=e.clientY-D.y;D.x=e.clientX;D.y=e.clientY;D.moved+=Math.abs(dx)+Math.abs(dy);
  CINE.yaw-=dx*.006;CINE.pitch=clamp(CINE.pitch+dy*.004,-.5,.7)});
const cineUp=e=>{const D=CINE.drag;CINE.drag=null;if(!D)return;if(D.touch&&D.moved<10&&performance.now()-D.t<350&&CS.active){const s=CS.shots[CS.i];if(s){if(s.text&&CS.typed<s.text.length)CS.typed=s.text.length;else nextShot()}}};
cineEl.addEventListener('pointerup',cineUp);cineEl.addEventListener('pointercancel',cineUp);

function cineFlatClamp(p){const R=OPN.R;if(!(R&&OPN.on&&!OPN.street))return p;const c=camera.position;const inRoom=Math.abs(c.x-OPN_F.x)<R.W&&Math.abs(c.z-OPN_F.z)<R.D;if(!inRoom)return p;
  p.x=OPN_F.x+clamp(p.x-OPN_F.x,-R.W+.3,R.W-.3);p.z=OPN_F.z+clamp(p.z-OPN_F.z,-R.D+.3,R.D-.3);p.y=clamp(p.y,R.fy+.4,R.fy+R.H-.25);return p}
/* is this point inside somebody (Grandma, the child)? */
function cineInBody(p){const near=(q,r)=>q&&Math.hypot(p.x-q.x,p.z-q.z)<r;try{if(OPN.gran&&OPN.gran.g.visible&&near(OPN.gran.g.position,.55))return true}catch(x){}if(OPN.child&&near(P.pos,.45))return true;return false}
{const _uc=updateCutscene;updateCutscene=function(dt){const r=_uc.apply(this,arguments);try{if(!CS.active||!CS.look)return r;
    if(CS.i!==CINE.shot){CINE.shot=CS.i;CINE.yaw=0;CINE.pitch=0}
    const L=CS.look,c=camera.position;let fovWant=camera.fov;
    /* Grandma's flat: full body framing */
    const R=OPN.R,sh=CS.shots[CS.i];if(R&&OPN.on&&!OPN.street&&sh&&sh.who&&Math.abs(c.x-OPN_F.x)<R.W&&Math.abs(c.z-OPN_F.z)<R.D){/* dialogue shots only: camera moves (the glide in through the window) are left alone */const d=c.distanceTo(L);
      if(d<3.4&&d>.05){let best=null;for(const want of[3.4,3.0,2.6]){if(want<=d)break;const q=cineFlatClamp(L.clone().add(c.clone().sub(L).multiplyScalar(want/d)));if(!cineInBody(q)){best=q;break}}
        if(best){c.copy(best);camera.lookAt(L)}}
      const d2=c.distanceTo(L);const need=2*Math.atan(1.9/Math.max(.5,d2))*180/Math.PI;fovWant=Math.min(72,Math.max(camera.fov,need))}
    /* the player's drag: orbit around what the shot looks at */
    if(Math.abs(CINE.yaw)>.001||Math.abs(CINE.pitch)>.001){const v=c.clone().sub(L);const rr=v.length();let az=Math.atan2(v.x,v.z)+CINE.yaw;let el=Math.asin(clamp(v.y/rr,-.95,.95))+CINE.pitch;el=clamp(el,-.3,1.2);
      const q=V3(L.x+Math.sin(az)*Math.cos(el)*rr,L.y+Math.sin(el)*rr,L.z+Math.cos(az)*Math.cos(el)*rr);try{q.y=Math.max(q.y,groundAt(q.x,q.z,q.y+1)+.3)}catch(x){}cineFlatClamp(q);c.copy(q);camera.lookAt(L)}
    if(Math.abs(camera.fov-fovWant)>.3){camera.fov=fovWant;camera.updateProjectionMatrix()}}catch(x){}return r}}
{const _ec=endCutscene;endCutscene=function(){CINE.yaw=0;CINE.pitch=0;CINE.drag=null;CINE.shot=-1;return _ec.apply(this,arguments)}}
