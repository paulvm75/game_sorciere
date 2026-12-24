import {initRenderer,start,render,step,scene,camera,G,U,THREE,V,Q,onTick,setQuality,isGPU,clamp01,lerp,rand,renderer} from './core.js';import * as World from './world.js';import * as Vfx from './vfx.js';import * as Act from './actors.js';import * as Attic from './attic.js';import {texReady,L,tex} from './mats.js';
import * as UI from './ui.js';import * as In from './input.js';const{I,poll,took,clearHits}=In;import * as Au from './audio.js';const{audioOn,music,sfx,pre}=Au;import {C,shot} from './cam.js';import * as Play from './play.js';import * as Foes from './foes.js';import * as Story from './story.js';import * as Cut from './cut.js';
window.S={Au,get R(){return renderer},In,Attic,G,U,THREE,V,World,Vfx,Act,L,camera,scene,step,render,UI,I,C,Play,Foes,Story,Cut,P:Play.P,E:Play.E};
const{P}=Play;G.shakeK=+(localStorage.sorc2shake??1);G.onDiff=v=>Foes.DIFF.k=v;
if(Q.has('manual'))G.manual=true;
let MODE='load';const cp=()=>localStorage.sorc2cp;
function lock(){if(!I.touch)try{const p=UI.$('#c').requestPointerLock();p&&p.catch&&p.catch(()=>{})}catch(e){}}
function begin(f){if(menu.k)menu.k.power=0;audioOn();UI.show('menu',false);UI.show('dead',false);UI.show('pause',false);UI.black(true,.5);lock();MODE='game';setTimeout(()=>{Cut.abort();Story.clearStage();G.paused=false;clearHits();UI.black(true,0);f()},G.manual?0:520)}
S.begin=begin;
function menu(first){MODE='menu';Cut.abort();Story.clearStage();G.paused=false;UI.hud(false);UI.black(true,0);const M=Story.CAST.M;Play.setPlayer(M);M.show(true);M.pos.set(7.0,World.groundY(7.0,4.3),4.3);M.face=-2.62;M.free();M.loop('Idle_Loop',{fade:0});World.W.focus=M.pos;World.prison().visible=false;if(!menu.k)menu.k=World.glow(V(5.9,2.35,2.6),0xffc79a,0,0,5);menu.k.power=3.4;
  /* she waits by the river while the lamps burn; the camera breathes */
  shot((k,t)=>{const a=Math.sin(t*.09)*.16;const asp=camera.aspect;const o=asp>1.2?.78:0;return{pos:V(7.0-1.25+a*1.6,1.27+Math.sin(t*.13)*.05,4.3-2.15+a*.3),look:V(7.0+o*.87,1.32-(asp<1.2?.35:0),4.3-o*.5),fov:asp<1.2?50:38}},{dur:9999,hand:.7});M.lookP=()=>camera.position;
  const c=cp(),it=[];const go={p0:()=>Story.prologue('p0'),p1:()=>Story.prologue('p1'),c0:()=>Story.chapter1('c0'),c1:()=>Story.chapter1('c1'),c2:()=>Story.chapter1('c2')},nm={p0:'Prologue',p1:'Prologue, the street',c0:'Chapter I',c1:'Chapter I, the quay',c2:'Chapter I, the fox'};
  if(go[c]&&c!=='p0')it.push({t:'Continue',s:nm[c],f:()=>begin(go[c])});it.push({t:c?'Prologue':'New story',s:'The night the clocks stopped',f:()=>begin(go.p0)});it.push({t:'Chapter I',s:'The Masked Fox',f:()=>begin(go.c0)},{t:'Settings',f:()=>UI.settings()},{t:'Controls',f:()=>UI.controls()},{t:'The full game',s:'All chapters, in the first version',f:()=>location.href='../'});
  UI.menuScreen(it,'');UI.black(false,first?1.6:.8);music('mus_menu',{v:.5,fade:2.5})}
function pauseOn(){if(MODE!=='game'||G.paused||UI.isOn('dead'))return;G.paused=true;document.exitPointerLock&&document.exitPointerLock();UI.pauseScreen([{t:'Resume',f:pauseOff},{t:'Settings',f:()=>UI.settings()},{t:'Controls',f:()=>UI.controls()},{t:'Back to the title',f:()=>{UI.show('pause',false);menu()}}])}
function pauseOff(){UI.show('pause',false);G.paused=false;clearHits();lock()}
I.onUnlock=()=>{if(MODE==='game'&&!G.paused&&P.on)pauseOn()};
G.onDead=retry=>{document.exitPointerLock&&document.exitPointerLock();UI.hud(false);UI.deadScreen([{t:'Try again',f:()=>begin(retry)},{t:'Back to the title',f:()=>{UI.show('dead',false);menu()}}])};
G.onEnd=()=>{document.exitPointerLock&&document.exitPointerLock();menu()};
onTick(()=>{if(MODE==='load')return;if(took('esc')){if(UI.isOn('panel'))UI.$('#panel')._back();else if(MODE==='game')G.paused?pauseOff():pauseOn()}if(!Play.P.A)poll();UI.menuKeys();if(MODE==='menu'||G.paused){I.hit.s1=I.hit.go=0}});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseOn()});
(async()=>{UI.initUi();const ld=UI.loading();try{
  await initRenderer();ld.set(.12,'Lighting the lamps');await World.buildWorld(k=>ld.set(.12+k*.3));Vfx.initVfx();ld.set(.45,'Waking the house');const a=Attic.buildAttic();await a;ld.set(.6,'Winding the clocks');await Story.loadCast(k=>ld.set(.6+k*.25));await texReady();ld.set(.88,'Almost midnight');Cut.skipInit();World.prison();
  if(!Q.has('nowarm'))await warm(k=>ld.set(.88+k*.1));window.S.M=Story.CAST.M;
  window.S.ready=1;G.ready=true;MODE='game';
  if(G.manual){ld.off();S.menu=menu;return}
  start();menuBehind();await ld.ready();ld.off();menu(true)}catch(e){console.error(e);ld.el.querySelector('.p').textContent='Something went wrong';ld.el.querySelector('.q').textContent='Reload the page. If it happens again, try another browser.'}})();
function menuBehind(){camera.position.set(3,1.5,-1);C.off=0}
/* draw one of everything before the curtain opens, so that nothing hitches later */
async function warm(pr){const F=()=>new Promise(r=>G.manual?r():requestAnimationFrame(r));const{CAST}=Story;const c=V(0,1.3,-1);const act=Object.values(CAST);const d=await Act.make('demon');const all=[...act,d];all.forEach((A,i)=>{A.show(true);A.pos.set(-3+i*1.4,.1,-6)});camera.position.set(0,1.6,1.5);camera.lookAt(0,1.2,-6);camera.updateMatrixWorld();World.W.focus=V(0,0,-5);World.prison().visible=true;const p=V(0,1.4,-5);for(const k in Vfx.T)Vfx.puff({t:Vfx.T[k],p,s0:.4,l:1});const o=Vfx.orb(0xffc060,0xff3a08,.2),l=Vfx.lance();o.position.copy(p);l.position.copy(p);const rb=Vfx.ribbon(()=>V(rand(-1,1),1.4,-5),{life:.4});for(const m of['scorch','frost','danger'])Vfx.mark(m,p,1,.3);for(let i=0;i<4;i++){step(1/60);render();await F();pr(i/8)}
  Attic.AT.on(true);const R=Attic.R;all.forEach((A,i)=>A.pos.copy(R(-1+i*.5,0,3.5)));camera.position.copy(R(.2,1.5,.6));camera.lookAt(R(0,1,5));for(let i=0;i<3;i++){step(1/60);render();await F();pr(.5+i/6)}Attic.AT.on(false);rb.stop();THREE&&(o.parent.remove(o),l.parent.remove(l));d.remove();World.prison().visible=false;for(const A of act){A.show(false);A.pos.y=-50}}
