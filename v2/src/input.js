/* Keyboard, mouse, gamepad, touch: one set of intentions. Nothing in the game needs a mouse. */
import {G} from './core.js';
const LS=localStorage;
export const I={mx:0,my:0,lx:0,ly:0,sprint:0,hit:{},down:{},touch:matchMedia('(pointer:coarse)').matches||/[?&]touch/.test(location.search),locked:false,on:false,sens:+(LS.sorc2sens||1),
  scheme:LS.sorc2sch||'wasd'/* which hands she is played with: wasd, arrows, mouse, pad */,lookT:-99/* when the eye was last turned by hand */,arrows:LS.sorc2arr||'move',auto:LS.sorc2auto!=='0',turn:(LS.sorc2turn??(LS.sorc2auto==='0'?'0':'1'))!=='0'/* left and right turn her, and the eye turns with her */,tie:LS.sorc2tie!=='0'/* the eye holds whoever she fights, unasked */};
/* both hands can reach everything: digits and letters on the left for those who walk with the arrows, J K L and friends for those who walk with W A S D */
const MAP={Digit1:'s1',Numpad1:'s1',KeyJ:'s1',Digit2:'s2',Numpad2:'s2',KeyK:'s2',Digit3:'s3',Numpad3:'s3',KeyE:'s3',KeyL:'s3',Digit4:'s4',Numpad4:'s4',KeyC:'shield',Digit9:'shield',Numpad9:'shield',Semicolon:'s4',Digit5:'s5',Numpad5:'s5',KeyG:'s5',KeyM:'s5',Digit6:'s6',Numpad6:'s6',KeyH:'s6',Digit7:'s7',Numpad7:'s7',KeyY:'s7',Digit8:'s8',Numpad8:'s8',KeyN:'s8',KeyQ:'vial',KeyU:'vial',KeyF:'blink',KeyI:'blink',Numpad0:'blink',Space:'jump',KeyR:'ult',KeyO:'ult',ShiftLeft:'sprint',ShiftRight:'sprint',Enter:'ok',NumpadEnter:'ok',Escape:'esc',KeyP:'esc',Tab:'next',KeyT:'lock',KeyB:'broom',KeyX:'sink',KeyV:'center'};
export const KEYS={wasd:{s1:'KeyJ',s2:'KeyK',s3:'KeyL',s4:'Semicolon',s5:'KeyG',s6:'KeyH',s7:'KeyY',s8:'KeyN',next:'Tab',vial:'KeyU',blink:'KeyI',shield:'KeyC',ult:'KeyO',broom:'KeyB',jump:'Space',lock:'KeyT',sink:'KeyX',sprint:'ShiftLeft'},arrows:{s1:'Digit1',s2:'Digit2',s3:'Digit3',s4:'Digit4',s5:'Digit5',s6:'Digit6',s7:'Digit7',s8:'Digit8',next:'Tab',vial:'KeyQ',blink:'KeyF',shield:'KeyC',ult:'KeyR',broom:'KeyB',jump:'Space',lock:'KeyT',sink:'KeyX',sprint:'ShiftLeft'}};
KEYS.mouse={...KEYS.arrows,s1:'LMB',s2:'RMB',s3:'KeyE',s5:'KeyG'};KEYS.pad={s1:'RT',s2:'LT',s3:'Y',s4:'↓',s5:'RB',vial:'↑',blink:'B',shield:'View+RB',ult:'LB',broom:'→',jump:'A',lock:'R3',next:'View',s6:'View+RT',s7:'View+LT',s8:'View+Y',sink:'←',sprint:'L3'};
/* the order of the spells is the player's own. A key is a place on the belt; what hangs there is written in the grimoire.
   raw: a child in an attic has one light and no belt */
export const FIRST=['s1','s2','s3','s5','s4','s6','s7','s8'];const okBar=o=>Array.isArray(o)&&o.length===8&&FIRST.every(k=>o.includes(k));
export const BAR={o:FIRST.slice(),set(o){if(!okBar(o))return;this.o=o.slice();LS.sorc2bar=JSON.stringify(o);I.down={};I.hit={};I.onKeys&&I.onKeys()}};try{const o=JSON.parse(LS.sorc2bar||'null');if(okBar(o))BAR.o=o}catch(e){}
export const spellIn=a=>!I.raw&&/^s[1-8]$/.test(a)?BAR.o[a[1]-1]:a;export const slotOf=k=>!I.raw&&/^s[1-8]$/.test(k)?'s'+(BAR.o.indexOf(k)+1):k;export const slotKey=c=>/^s[1-8]$/.test(MAP[c]||'')?+MAP[c][1]-1:-1;
/* what is printed on that key, on this keyboard */
const LM={};try{const s=JSON.parse(LS.sorc2keys||'{}');Object.assign(LM,s)}catch(e){}
try{navigator.keyboard&&navigator.keyboard.getLayoutMap&&navigator.keyboard.getLayoutMap().then(m=>{for(const[c,v]of m)LM[c]=v;I.onKeys&&I.onKeys()}).catch(()=>{})}catch(e){}
const NAME={Minus:'-',Equal:'+',Space:'Space',Tab:'Tab',ShiftLeft:'Shift',Enter:'Enter',LMB:'Left click',RMB:'Right click'};
export function label(c){if(NAME[c])return NAME[c];if(/^Digit/.test(c))return c.slice(5);const v=LM[c];if(v&&v.length===1&&v!==' ')return v.toUpperCase();return/^Key/.test(c)?c.slice(3):c==='Semicolon'?';':c}
export const keyOf=(a,s=I.scheme)=>{a=slotOf(a);return label((KEYS[s]||KEYS.wasd)[a]||a)};
export const moveKeys=()=>['KeyW','KeyA','KeyS','KeyD'].map(label);
const learn=e=>{if(!e.key||e.key.length!==1||e.shiftKey||e.altKey||e.ctrlKey||e.metaKey||!/^(Key|Semicolon)/.test(e.code)||LM[e.code]===e.key)return;LM[e.code]=e.key;LS.sorc2keys=JSON.stringify(LM);I.onKeys&&I.onKeys()};
const scheme=s=>{if(I.scheme===s)return;I.scheme=s;if(s!=='pad')LS.sorc2sch=s;document.body.classList.toggle('nomouse',s!=='mouse');I.onKeys&&I.onKeys()};
const K={},DN={};export const press=a=>{I.hit[a]=1;I.down[a]=1},release=a=>{I.down[a]=0};
export const took=a=>{const v=I.hit[a];I.hit[a]=0;return v};export const clearHits=()=>{I.hit={}};
const EAT=/^(Space|Tab|Arrow)/;
addEventListener('keydown',e=>{const ui=e.target&&/^(INPUT|BUTTON)$/.test(e.target.tagName)&&document.querySelector('.scr.on');if(EAT.test(e.code)&&!ui)e.preventDefault();if(e.ctrlKey||e.metaKey||e.altKey)return;I.dev='key';if(e.repeat)return;learn(e);if(e.code==='Minus'||e.code==='NumpadSubtract')wheel.d+=1;if(e.code==='Equal'||e.code==='NumpadAdd')wheel.d-=1;K[e.code]=1;if(e.code==='ArrowUp'||e.code==='KeyW')I.hit.mu=1;if(e.code==='ArrowDown'||e.code==='KeyS')I.hit.md=1;const m=spellIn(MAP[e.code]);if(m){DN[e.code]=m;press(m);if(m==='jump'||m==='ok')I.hit.go=1}if(I.on){if(/^Arrow/.test(e.code)&&I.arrows==='move')scheme('arrows');else if(/^Key[WASD]$/.test(e.code)&&!I.locked)scheme('wasd')}});
addEventListener('keyup',e=>{K[e.code]=0;const m=DN[e.code];if(m){DN[e.code]=0;/* two keys can mean the same thing: it is let go when both are */for(const c in DN)if(DN[c]===m)return;release(m)}});addEventListener('blur',()=>{for(const k in K)K[k]=0;for(const k in DN)DN[k]=0;I.down={}});
const cv=()=>document.getElementById('c');
addEventListener('mousedown',e=>{I.dev='mouse';if(!I.on||I.touch||e.target!==cv()&&!I.locked)return;scheme('mouse');if(!I.locked&&document.pointerLockElement!==cv())try{const p=cv().requestPointerLock();p&&p.catch&&p.catch(()=>{})}catch(x){}/* the wheel, or a click on whoever is marked while the pointer is free, ties the eye to him */const m=e.button===1||e.button===0&&!I.locked&&I.near&&I.near(e.clientX,e.clientY)?'lock':spellIn(e.button===0?'s1':'s2');if(e.button===1)e.preventDefault();DN['M'+e.button]=m;press(m);I.hit.go=1});
addEventListener('mouseup',e=>{const m=DN['M'+e.button];if(m){DN['M'+e.button]=0;release(m)}});addEventListener('contextmenu',e=>{if(e.target===cv())e.preventDefault()});
document.addEventListener('pointerlockchange',()=>{const was=I.locked;I.locked=document.pointerLockElement===cv();if(was&&!I.locked&&I.on&&I.onUnlock)I.onUnlock()});
addEventListener('mousemove',e=>{if(I.locked){I.lx+=e.movementX*.0023*I.sens;I.ly+=e.movementY*.0020*I.sens}else if(I.on&&!I.touch&&(e.buttons&1)){I.lx+=e.movementX*.004;I.ly+=e.movementY*.0035}});
export const wheel={d:0};addEventListener('wheel',e=>{wheel.d+=Math.sign(e.deltaY)},{passive:true});
const PB={0:'jump',1:'blink',2:'s2',3:'s3',4:'ult',5:'s5',7:'s1',6:'s2',10:'sprint',11:'lock',8:'next',9:'esc',12:'vial',13:'s4',14:'sink',15:'broom'},PS={},PX={7:'s6',6:'s7',3:'s8',5:'shield'};
let tm=null;export function touchMove(x,y,run){tm=x==null?null:{x,y,run}}
export function poll(){const ar=I.arrows==='move';let x=(K.KeyD||ar&&K.ArrowRight?1:0)-(K.KeyA||ar&&K.ArrowLeft?1:0),y=(K.KeyW||ar&&K.ArrowUp?1:0)-(K.KeyS||ar&&K.ArrowDown?1:0);I.sprint=I.down.sprint?1:0;
  if(!ar&&I.on){const d=Math.min(.05,G.dtR||.016);I.lx+=((K.ArrowRight?1:0)-(K.ArrowLeft?1:0))*2.3*d*I.sens;I.ly+=((K.ArrowDown?1:0)-(K.ArrowUp?1:0))*1.4*d*I.sens}else if(!ar){y+=(K.ArrowUp?1:0)-(K.ArrowDown?1:0);x+=(K.ArrowRight?1:0)-(K.ArrowLeft?1:0)}
  const p=(navigator.getGamepads?[...navigator.getGamepads()]:[]).find(q=>q&&q.connected);if(p){const dz=v=>Math.abs(v)<.16?0:v;if(dz(p.axes[0])||dz(p.axes[1])){x=dz(p.axes[0]);y=-dz(p.axes[1]);if(I.on)scheme('pad')}I.lx+=dz(p.axes[2]||0)*.045*I.sens;I.ly+=dz(p.axes[3]||0)*.032*I.sens;for(const b in PB){const d=p.buttons[b]&&p.buttons[b].pressed;if(d&&!PS[b]){const q=spellIn(PS[8]&&PX[b]||PB[b]);press(q);PS['x'+b]=q;I.hit.go=1;if(b==='0')I.hit.ok=1}if(!d&&PS[b]){if(PS['x'+b]){release(PS['x'+b]);PS['x'+b]=0}}PS[b]=d}}
  if(tm){x=tm.x;y=tm.y;if(tm.run)I.sprint=1}const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}I.mx=x;I.my=y;if(Math.abs(I.lx)+Math.abs(I.ly)>.0015)I.lookT=G.t}
document.body.classList.toggle('nomouse',I.scheme!=='mouse');
