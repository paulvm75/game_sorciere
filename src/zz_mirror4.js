/* ================= her death on film, framed by fire =================
   The moment your finishing blow lands, the screen bursts into fire (white-hot flash, a punch-in, flames racing in from the
   edges with streaks of speed), the film of her burning away surfaces through the fire, and as it ends the fire floods back
   over it and burns away again onto the square: back to the game. The Crown's escape stays the in-game shot (no film). */
const XKF={c:null,x:null,raf:0};
function xkfCanvas(){if(XKF.c)return XKF.c;const c=document.createElement('canvas');c.id='xkf';c.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:100001;pointer-events:none;display:none';document.body.appendChild(c);XKF.c=c;XKF.x=c.getContext('2d');return c}
/* one frame of fire: everything outside a ragged circle of radius r burns; streaks fly out from its edge */
function xkfDraw(t,r,flash){const c=XKF.c,x=XKF.x,W=c.width,H=c.height,cx=W/2,cy=H/2,D=Math.hypot(W,H)/2;x.clearRect(0,0,W,H);
  if(r<D*1.05){const n=72,pts=[];for(let i=0;i<n;i++){const a=i/n*6.2832;const f=Math.sin(a*5+t*9)*.5+Math.sin(a*11-t*13)*.3+Math.sin(a*23+t*21)*.2;pts.push([cx+Math.cos(a)*Math.max(0,r*(1+.16*f)+(r>2?0:-1)),cy+Math.sin(a)*Math.max(0,r*(1+.16*f))])}
    x.save();x.beginPath();x.rect(0,0,W,H);x.moveTo(pts[0][0],pts[0][1]);for(let i=n-1;i>=0;i--)x.lineTo(pts[i][0],pts[i][1]);x.closePath();
    const g=x.createRadialGradient(cx,cy,Math.max(0,r*.9),cx,cy,Math.max(r+1,r+D*.9));g.addColorStop(0,'rgba(255,250,215,1)');g.addColorStop(.06,'rgba(255,200,70,1)');g.addColorStop(.22,'rgba(255,110,20,1)');g.addColorStop(.5,'rgba(190,30,8,1)');g.addColorStop(1,'rgba(40,4,2,1)');
    x.fillStyle=g;x.fill('evenodd');x.restore();
    /* flame tongues licking inward from the burning edge */
    x.save();x.globalCompositeOperation='lighter';for(let i=0;i<46;i++){const a=i/46*6.2832+Math.sin(t*3+i)*.05,L=D*(.08+.06*Math.sin(t*17+i*7.3)),w=.035+.02*Math.sin(i*3.1+t*11);const r0=r*(1+.05*Math.sin(i+t*9));
      const ax=cx+Math.cos(a)*r0,ay=cy+Math.sin(a)*r0,bx=cx+Math.cos(a)*Math.max(0,r0-L),by=cy+Math.sin(a)*Math.max(0,r0-L);const gr=x.createLinearGradient(ax,ay,bx,by);gr.addColorStop(0,'rgba(255,170,40,.75)');gr.addColorStop(1,'rgba(255,240,180,0)');
      x.fillStyle=gr;x.beginPath();x.moveTo(cx+Math.cos(a-w)*r0,cy+Math.sin(a-w)*r0);x.lineTo(bx,by);x.lineTo(cx+Math.cos(a+w)*r0,cy+Math.sin(a+w)*r0);x.closePath();x.fill()}
    /* speed streaks */
    x.lineCap='round';for(let i=0;i<90;i++){const a=(i*2.39996+t*.6)%6.2832,s=(i*.618+t*2.4)%1,r1=r+(D*1.2-r)*s,r2=r1+D*(.06+.1*((i*.37)%1));x.strokeStyle=`rgba(255,${180+(i%3)*25},${80+(i%5)*20},${.55*(1-s)})`;x.lineWidth=1+((i*7)%3);x.beginPath();x.moveTo(cx+Math.cos(a)*r1,cy+Math.sin(a)*r1);x.lineTo(cx+Math.cos(a)*r2,cy+Math.sin(a)*r2);x.stroke()}
    x.restore()}
  if(flash>0){x.fillStyle=`rgba(255,247,226,${Math.min(1,flash)})`;x.fillRect(0,0,W,H)}}
/* run a fire move: from radius a to b (as a share of the half-diagonal) over ms, with an optional white flash; cb at the end */
function xkfRun(a,b,ms,opt,cb){const c=xkfCanvas();c.width=Math.ceil(innerWidth/2);c.height=Math.ceil(innerHeight/2);c.style.display='';cancelAnimationFrame(XKF.raf);const t0=performance.now(),D=Math.hypot(c.width,c.height)/2;opt=opt||{};
  const step=()=>{const k=Math.min(1,(performance.now()-t0)/ms),e=opt.ease==='in'?k*k*k:1-Math.pow(1-k,3);const r=D*1.1*(a+(b-a)*e);xkfDraw(performance.now()/1000,r,opt.flash?opt.flash*(1-k*6):0);
    if(k<1)XKF.raf=requestAnimationFrame(step);else{if(b>=1)c.style.display='none';cb&&cb()}};XKF.raf=requestAnimationFrame(step)}
function xkfHold(){const c=xkfCanvas();c.style.display='';cancelAnimationFrame(XKF.raf);const loop=()=>{xkfDraw(performance.now()/1000,0,0);XKF.raf=requestAnimationFrame(loop)};loop()}
function xkfOff(){cancelAnimationFrame(XKF.raf);if(XKF.c)XKF.c.style.display='none'}
/* the hit: punch-in and shake on the game picture as the fire takes it */
function xkfPunch(){try{const cv=renderer.domElement;cv.animate([{transform:'scale(1)',filter:'brightness(1)'},{transform:'scale(1.09)',filter:'brightness(2.2) saturate(1.5)'},{transform:'scale(1.04)',filter:'brightness(1.3)'}],{duration:520,easing:'cubic-bezier(.2,.9,.3,1)'})}catch(x){}
  try{P.shake=Math.max(P.shake||0,1.6);x5Impact&&x5Impact(120,.2)}catch(x){}try{sx('impact',1,null,{rate:.7});sx('fireball',1,null,{rate:.6})}catch(x){}}
xm3FilmShot=function(s,src,after){const o=Object.assign({},s);const st=s.onStart,up=s.update;let film=0;
  o.onStart=()=>{if(!xm3FilmOk(src)){st&&st();return}film=1;XM3.played[src]=1;o.dur=999;CS.speed=1;xkfPunch();
    /* fire floods in from the edges (white-hot flash first), the film starts under it, the fire burns open onto the film */
    xkfRun(1,0,560,{flash:1,ease:'in'},()=>{xkfHold();
      playFilm(()=>{try{after&&after()}catch(x){}film=2;
          /* the film is gone: the fire burns away onto the square, embers and a last shake */
          xkfRun(0,1,900,{},()=>{});try{P.shake=Math.max(P.shake||0,.8);const c=XM3.m?eCenter(XM3.m):P.pos;for(let i=0;i<4;i++)SP.emit(c,{n:14,c0:0xffc060,c1:0x601000,speed:6,life:1.1,s0:.5,s1:.05,up:2})}catch(x){}
          try{if(CS.active)nextShot()}catch(x){}},
        {src,subs:[],instant:true,noSkip:true,gameAudio:true,videoAudio:true,nearEnd:[.55,()=>xkfRun(1,0,480,{ease:'in'},()=>xkfHold())]});
      setTimeout(()=>xkfRun(0,1,620,{},()=>{}),160)})};
  o.update=(dt,k)=>{if(film)return;up&&up(dt,k)};return o};
/* never leave the fire up if the scene is torn down */
{const _r=x5OReset;x5OReset=function(){xkfOff();return _r.apply(this,arguments)}}
