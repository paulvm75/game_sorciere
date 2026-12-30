/* The storyteller: waits, lines, skipping, and one token so that a restarted chapter silences the old one. */
import {after,cancel,tween,onTick,G,clearClock,clamp01} from './core.js';import {I,took} from './input.js';import * as UI from './ui.js';import {voice,sfx,AUD,hush,hushSfx,speaking} from './audio.js';import {C,shot,cover} from './cam.js';
export const ST={tok:0,cut:null};
const never=()=>new Promise(()=>{});
/* resolves when the test turns true; dies with its chapter */
export function until(f){const k=ST.tok;return new Promise(r=>{const off=onTick(dt=>{if(ST.tok!==k){off();return}const v=f(dt);if(v){off();r(v)}})})}
export const pause=s=>{const k=ST.tok;return new Promise(r=>after(s,()=>{if(ST.tok===k)r()}))};
export async function cutscene(fn,o={}){const k=ST.tok;const s={skip:false,pend:new Set(),line:null};G.hands&&G.hands();word(++lvN);AUD.mute=0;ST.cut=s;
  s.wait=t=>{if(ST.tok!==k)return never();if(s.skip)return Promise.resolve();return new Promise(r=>{const o={go(){cancel(o.h);s.pend.delete(o);if(ST.tok===k)r()}};o.h=after(t,()=>o.go());s.pend.add(o)})};
  s.at=(t,f)=>{if(s.skip){f();return}const o={go(){cancel(o.h);s.pend.delete(o);f()}};o.h=after(t,()=>o.go());s.pend.add(o)};
  s.go=(t,f,done)=>{if(s.skip){f(1);done&&done();return Promise.resolve()}return new Promise(r=>{let fin=0;const end=()=>{if(fin)return;fin=1;s.pend.delete(o);done&&done();if(ST.tok===k)r()};const off=tween(t,f,end);const o={go(){if(fin)return;off();f(1);end()}};s.pend.add(o)})};
  s.shot=(f,p)=>{if(!s.skip)shot(f,p)};
  /* a spoken line. Never cut short: the picture waits for the voice */
  s.say=async(who,text,vk,actor,p={})=>{if(ST.tok!==k)return never();if(s.skip)return;const wt=speaking()>.05;if(!wt)UI.sub(who,text,p.thought);const h=vk?voice(vk,actor,{v:p.v,lp:p.lp,wet:p.wet,jaw:p.jaw}):null;const base=Math.max(1.5,text.split(' ').length*.34+.7);let L=base;if(h){const l=await Promise.race([h.len,new Promise(r=>setTimeout(()=>r(null),G.manual?2500:9000))]);if(l)L=l}if(wt&&!s.skip&&ST.tok===k)UI.sub(who,text,p.thought);if(s.skip||ST.tok!==k){h&&h.stop();UI.sub();if(ST.tok!==k)return never();return}let ch=null;if(actor&&!p.hold&&L>4.4)ch=after(L*(L>7?.42:.52),()=>{if(s.line&&!s.skip&&ST.tok===k)cover(actor)});await new Promise(r=>{const o={go(){cancel(o.h);ch&&cancel(ch);s.pend.delete(o);s.line=null;r()}};o.h=after(L+(p.gap??.12),()=>o.go());s.pend.add(o);s.line=o});if(h&&s.skip)h.stop();UI.sub()};
  if(!o.bare)UI.cine(true);UI.hud(false);await fn(s);if(ST.tok!==k)return never();AUD.mute=0;ST.cut=null;UI.sub();if(!o.keep)UI.cine(false);return s.skip}
/* the same scene, but she keeps moving: no bars, no camera, no stop. Voices ride over the fight */
let lvN=0,top=0,lh=null;/* the newest scene has the word: what is older ends its sentence and says no more */const word=id=>{if(id<top)return false;if(id>top)top=id;return true};
export async function live(fn){const k=ST.tok,id=++lvN;word(id);const dead=()=>ST.tok!==k;const s={skip:false,live:1,shot(){},
  wait:t=>new Promise(r=>after(t,()=>dead()||r())),at(t,f){after(t,()=>dead()||id<top||f())},go:(t,f,done)=>new Promise(r=>tween(t,f,()=>{done&&done();dead()||r()})),
  async say(who,text,vk,actor,p={}){if(dead())return never();if(!word(id))return;const h=vk?voice(vk,actor,{v:p.v,lp:p.lp,wet:p.wet,noduck:0}):null;const say=()=>{lh=h;UI.sub(who,text,p.thought)};if(!(speaking()>.05))say();let L=Math.max(1.5,text.split(' ').length*.34+.7);if(h){const l=await Promise.race([h.len,new Promise(r=>setTimeout(()=>r(null),G.manual?2500:9000))]);if(l)L=l}if(dead())return never();if(!word(id)&&h&&h.done)return;say();await s.wait(L+(p.gap??.12));if(lh===h){UI.sub();lh=null}}};await fn(s);if(dead())return never()}
export function abort(){ST.tok++;ST.cut=null;AUD.mute=0;AUD.film=0;hush();hushSfx(.3);clearClock();UI.cine(false);UI.sub();UI.hint();UI.boss();UI.objective();UI.way();UI.card()}
/* hold Enter (or the corner button) to pass the scene */
let hold=0,btn=0,spent=0;export function skipInit(){const b=UI.$('#skip');b.addEventListener('pointerdown',()=>btn=1);addEventListener('pointerup',()=>btn=0);const c=UI.$('#skc');onTick((dt,r)=>{const s=ST.cut;/* one press passes one scene: the key has to come up before the next */if(spent&&!I.down.ok&&!btn)spent=0;if(!s||s.skip||G.paused||spent){hold=0;c.style.strokeDashoffset=63;return}if(I.down.ok||btn)hold+=r;else hold=Math.max(0,hold-r*3);c.style.strokeDashoffset=63*(1-clamp01(hold/.8));if(hold>.8){hold=0;spent=1;skipNow()}})}
export function skipNow(){const s=ST.cut;if(!s||s.skip)return;UI.black(true,.25);setTimeout(()=>{if(ST.cut!==s)return;s.skip=true;s.onSkip&&s.onSkip();AUD.mute=1;hush();hushSfx(.25,0);UI.sub();UI.card();for(let n=0;n<40&&s.pend.size;n++)for(const o of[...s.pend])o.go()},G.manual?0:280)}
