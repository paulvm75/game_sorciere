/* Keyboard, mouse, gamepad, touch: one set of intentions. */
import {G} from './core.js';
export const I={mx:0,my:0,lx:0,ly:0,sprint:0,hit:{},down:{},touch:matchMedia('(pointer:coarse)').matches||/[?&]touch/.test(location.search),locked:false,on:false,sens:+(localStorage.sorc2sens||1)};
const MAP={Digit1:'s1',Digit2:'s2',Digit3:'s3',KeyE:'s3',Digit4:'s4',KeyC:'s4',KeyQ:'vial',KeyH:'vial',KeyF:'blink',Space:'jump',KeyR:'ult',ShiftLeft:'sprint',ShiftRight:'sprint',Enter:'ok',Escape:'esc',KeyP:'esc',Tab:'info'};
const K={};export const press=a=>{I.hit[a]=1;I.down[a]=1},release=a=>{I.down[a]=0};
export const took=a=>{const v=I.hit[a];I.hit[a]=0;return v};export const clearHits=()=>{I.hit={}};
addEventListener('keydown',e=>{if(e.repeat){if(['Space','Tab'].includes(e.code))e.preventDefault();return}K[e.code]=1;const m=MAP[e.code];if(m){press(m);if(m==='jump')I.hit.go=1;if(m==='ok')I.hit.go=1}if(['Space','Tab','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault()});
addEventListener('keyup',e=>{K[e.code]=0;const m=MAP[e.code];if(m)release(m)});addEventListener('blur',()=>{for(const k in K)K[k]=0;I.down={}});
const cv=()=>document.getElementById('c');
addEventListener('mousedown',e=>{if(!I.on||I.touch||e.target!==cv()&&!I.locked)return;if(!I.locked&&document.pointerLockElement!==cv())try{const p=cv().requestPointerLock();p&&p.catch&&p.catch(()=>{})}catch(x){}press(e.button===0?'s1':e.button===2?'s2':'s3');I.hit.go=1});
addEventListener('mouseup',e=>{release(e.button===0?'s1':e.button===2?'s2':'s3')});addEventListener('contextmenu',e=>{if(e.target===cv())e.preventDefault()});
document.addEventListener('pointerlockchange',()=>{const was=I.locked;I.locked=document.pointerLockElement===cv();if(was&&!I.locked&&I.on&&I.onUnlock)I.onUnlock()});
addEventListener('mousemove',e=>{if(I.locked){I.lx+=e.movementX*.0023*I.sens;I.ly+=e.movementY*.0020*I.sens}else if(I.on&&!I.touch&&(e.buttons&1)){I.lx+=e.movementX*.004;I.ly+=e.movementY*.0035}});
export const wheel={d:0};addEventListener('wheel',e=>{wheel.d+=Math.sign(e.deltaY)},{passive:true});
const PB={0:'jump',1:'blink',2:'s2',3:'s3',4:'ult',5:'s1',7:'s1',6:'s2',10:'sprint',9:'esc',12:'vial',13:'s4'},PS={};
let tm=null;export function touchMove(x,y,run){tm=x==null?null:{x,y,run}}
export function poll(){let x=(K.KeyD||K.ArrowRight?1:0)-(K.KeyA||K.KeyQ&&I.azerty||K.ArrowLeft?1:0),y=(K.KeyW||K.KeyZ&&I.azerty||K.ArrowUp?1:0)-(K.KeyS||K.ArrowDown?1:0);I.sprint=I.down.sprint?1:0;
  const p=(navigator.getGamepads?[...navigator.getGamepads()]:[]).find(q=>q&&q.connected);if(p){const dz=v=>Math.abs(v)<.16?0:v;if(dz(p.axes[0])||dz(p.axes[1])){x=dz(p.axes[0]);y=-dz(p.axes[1])}I.lx+=dz(p.axes[2]||0)*.045*I.sens;I.ly+=dz(p.axes[3]||0)*.032*I.sens;for(const b in PB){const d=p.buttons[b]&&p.buttons[b].pressed;if(d&&!PS[b]){press(PB[b]);I.hit.go=1}if(!d&&PS[b])release(PB[b]);PS[b]=d}if(Math.hypot(x,y)>.95)I.sprint=I.sprint||0}
  if(tm){x=tm.x;y=tm.y;if(tm.run)I.sprint=1}const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}I.mx=x;I.my=y}
/* letters move with the keyboard: on a French layout WASD sits on ZQSD, and event codes already follow the position of the keys */
I.azerty=false;
