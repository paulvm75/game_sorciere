/* ================= Maëlle's limit breaker on her model =================
   Gold hair, gold on the crimson and the trims, her glow, blue lightning at x2, and the dark tattoos that spread over her skin,
   everywhere she can use it (the open world too). */
/* the shader: gold everywhere the limit breaker burns (not only in the story), and her tattoos */
{const _lk=gsLook;gsLook=function(o,key,U){const r=_lk.apply(this,arguments);if(key!=='maelle')return r;U.uTat=U.uTat||{value:0};const m=o.material,ob=m.onBeforeCompile;
  m.onBeforeCompile=function(sh,rd){ob.call(this,sh,rd);sh.uniforms.uTat=U.uTat;
    sh.fragmentShader=sh.fragmentShader.replace('uniform float uGold,uBolt,uV,uT;','uniform float uGold,uBolt,uV,uT,uTat;float gTat=0.;')
      .replace('#include <roughnessmap_fragment>',`{vec3 p=vGp*14.;float t1=abs(sin(p.y*3.8+sin(p.x*2.2)*1.8+sin(p.z*1.9)*1.3));float t2=abs(sin((p.x+p.z)*3.+p.y*1.2))*step(.6,fract(p.y*.3+.25));
float tat=max(smoothstep(.975,.995,t1),smoothstep(.982,.997,t2))*gSkin;float nz=fract(sin(dot(floor(vGp*14.),vec3(12.9898,78.233,37.719)))*43758.5453);float rv=smoothstep(0.,.2,uTat*1.25-nz);
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.04,.03,.03),tat*rv*.75);gTat=tat*rv;}
#include <roughnessmap_fragment>`)
      .replace('totalEmissiveRadiance+=vec3(1.,.72,.28)*gGlow*.45;','totalEmissiveRadiance+=vec3(1.,.72,.28)*gGlow*.45+vec3(1.,.7,.2)*gTat*.6;')};
  m.customProgramCacheKey=()=>'gsLook_maelle_t';return r}}
gsHeroLook=function(dt){const e=W&&W.g&&W.g.userData.gs;if(!e||!e.U)return;const U=e.U;U.uT.value+=dt;
  const on=e.key==='maelle'&&P.lbT>0&&P.alive;const tg=on?Math.max(.35,P.lbRamp||0):0;U.uGold.value+=(tg-U.uGold.value)*Math.min(1,dt*3);
  if(U.uTat)U.uTat.value=on?(typeof LBU!=='undefined'?LBU.uTat.value:1):Math.max(0,U.uTat.value-dt);
  const tb=on&&P.lb2?1:0;U.uBolt.value+=(tb-U.uBolt.value)*Math.min(1,dt*4);
  if(U.uBolt.value>.3&&Math.random()<dt*10){const c=headOf(P.pos,1.0),a=V3(c.x+rand(-.9,.9),c.y+rand(-.9,1.2),c.z+rand(-.9,.9));lightning(c,a,0x60b0ff)}};
/* which file each model came from (for checks) */
GS.fileOf=new WeakMap();{const _sw=gsSwap;gsSwap=function(g,root,key){const f=GS.want[key];const r=_sw.apply(this,arguments);try{if(g)GS.fileOf.set(g,f)}catch(x){}return r}}
/* the build on the title screen, small, so you can tell which version you are playing */
{const d=document.createElement('div');d.id='buildTag';d.textContent='build '+(window.BUILD_V||'');d.style.cssText='position:fixed;left:10px;bottom:6px;z-index:60;font:500 10px Outfit,system-ui,sans-serif;color:rgba(80,50,40,.55);letter-spacing:.06em;pointer-events:none';document.body.appendChild(d);
  setInterval(()=>{d.style.display=started?'none':''},500)}
