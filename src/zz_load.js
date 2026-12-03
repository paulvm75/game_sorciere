/* ================= a real loading screen instead of a black screen =================
   When the story starts and the flat is not ready yet (furniture, characters, textures still downloading - mostly on a first
   visit to the GitHub site), a quiet loading screen shows instead of black: the title, a soft moving bar, a line of lore.
   No music. It waits for the flat, then gives way to "Ten years ago". If everything is already there it never appears. */
const LD={el:null,done:0};
function ldUI(){if(LD.el)return LD.el;const st=document.createElement('style');st.textContent=`
#ldScr{position:fixed;inset:0;z-index:100002;display:grid;place-items:center;background:radial-gradient(ellipse at 50% 40%,#1c1430 0%,#0a0712 60%,#040308 100%);opacity:0;transition:opacity .7s ease;pointer-events:none}
#ldScr.on{opacity:1;pointer-events:auto}
#ldScr .in{text-align:center;color:#efe3cc;width:min(520px,82vw)}
#ldScr h1{margin:0;font:400 clamp(40px,7vw,78px)/1 'Cinzel',Georgia,serif;letter-spacing:.16em;color:#fff6e8;text-shadow:0 0 30px rgba(170,120,255,.45),0 0 70px rgba(90,60,200,.35)}
#ldScr .bar{position:relative;height:2px;margin:34px auto 18px;width:100%;background:rgba(255,236,200,.12);border-radius:2px;overflow:hidden}
#ldScr .bar i{position:absolute;top:0;bottom:0;width:34%;background:linear-gradient(90deg,transparent,#ffd890,transparent);animation:ldRun 1.6s ease-in-out infinite}
@keyframes ldRun{0%{left:-34%}100%{left:100%}}
#ldScr .tip{font:italic 400 clamp(13px,1.6vw,16px)/1.5 Georgia,serif;color:rgba(239,227,204,.72);min-height:3em;transition:opacity .6s}
#ldScr .lb{margin-top:10px;font:600 10px/1 Outfit,system-ui;letter-spacing:.4em;color:rgba(239,227,204,.4)}`;document.head.appendChild(st);
  const d=document.createElement('div');d.id='ldScr';d.innerHTML='<div class="in"><h1>SORCIÈRE</h1><div class="bar"><i></i></div><div class="tip"></div><div class="lb">LOADING</div></div>';document.body.appendChild(d);LD.el=d;return d}
const LD_TIPS=['Paris, after midnight, when the whole city is asleep.','Grandma talked to the moon. Everyone thought she was just a sweet old lady.','Every clock in the flat stopped at four.','A light, once given, always finds its way home.'];
function ldShow(){const d=ldUI();let i=0;const tip=d.querySelector('.tip');tip.textContent=LD_TIPS[0];clearInterval(LD.iv);LD.iv=setInterval(()=>{tip.style.opacity='0';setTimeout(()=>{i=(i+1)%LD_TIPS.length;tip.textContent=LD_TIPS[i];tip.style.opacity='1'},600)},4200);requestAnimationFrame(()=>d.classList.add('on'))}
function ldHide(){if(!LD.el)return;clearInterval(LD.iv);LD.el.classList.remove('on')}
function ldReady(){return(typeof ATC==='undefined'||ATC.done)&&!!OPN.R}
{const _c=opnCold;opnCold=function(next){const self=this;if(ldReady()||MODE==='open')return _c.apply(self,arguments);
  try{opnCSS();opnBlack(true,0)}catch(x){}ldShow();try{opnRoom();opnGran()}catch(x){}const t0=performance.now();
  const poll=()=>{if(ldReady()||performance.now()-t0>40000){/* compile the flat's shaders behind the loading screen, then go */try{const R=OPN.R;const c=camera.clone();c.position.copy(R.L(.4,1.7,2.4));c.lookAt(R.L(1.4,1.1,-.6));renderer.compile(scene,c)}catch(x){}
      setTimeout(()=>{_c.call(self,next);setTimeout(ldHide,250)},120);return}setTimeout(poll,250)};poll()}}
