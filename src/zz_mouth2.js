/* ================= talking mouths on the new faces =================
   The new models have real painted lips, so nothing is painted over them any more and the face shape is left exactly as it was
   made (the old models had their jaw slimmed and mouth corners pinched: on Kaen that made the triangle face).
   When they speak (driven by the loudness of the voice): the lower lip and chin drop, the upper lip lifts a hair, and the gap
   between the lips opens dark, with a hint of upper teeth, wider in the middle than at the corners. */
gsMouthInject=function(m,U){const prev=m.onBeforeCompile,pk=m.customProgramCacheKey;
  m.onBeforeCompile=function(sh,r){if(prev&&prev!==THREE.Material.prototype.onBeforeCompile)prev.call(this,sh,r);for(const k of['uMouth','uMC','uMOn','uMW','uMJaw'])sh.uniforms[k]=U[k];
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform float uMouth,uMW,uMOn,uMJaw;uniform vec3 uMC;varying vec3 vMp;').replace('#include <begin_vertex>',`#include <begin_vertex>
vMp=transformed;
{vec3 d=transformed-uMC;float front=smoothstep(-.032,-.012,d.z);float jx=1.-smoothstep(uMW*1.05,uMW*2.6,abs(d.x));
 float below=smoothstep(-.0004,-.0048,d.y)*(1.-smoothstep(.04,.075,-d.y));float above=smoothstep(.0004,.0026,d.y)*(1.-smoothstep(.006,.012,d.y));
 float o=uMouth*uMJaw;transformed.y-=o*.0068*jx*below*front;transformed.z-=o*.0015*jx*below*front;transformed.y+=o*.0011*jx*above*front;}`);
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform float uMouth,uMW,uMOn;uniform vec3 uMC;varying vec3 vMp;').replace('#include <map_fragment>',`#include <map_fragment>
if(uMOn>.5&&uMouth>.02){vec3 d=vMp-uMC;float front=smoothstep(-.026,-.014,d.z);float t=clamp(d.x/uMW,-1.2,1.2);float cf=1.-smoothstep(.72,1.02,abs(d.x/uMW));
 float w=(.0004+.0021*uMouth)*(1.-t*t*.75);float yc=-.0021;float dy=d.y-yc;
 float inside=(1.-smoothstep(w*.55,w,abs(dy)))*cf*front;float iy=clamp((w-dy)/(2.*w),0.,1.);
 vec3 inC=mix(vec3(.2,.05,.06),vec3(.07,.015,.02),smoothstep(.25,.75,iy));
 inC=mix(inC,vec3(.88,.85,.8),(1.-smoothstep(.1,.32,iy))*(1.-smoothstep(.35,.75,abs(t)))*smoothstep(.3,.65,uMouth)*.8);
 diffuseColor.rgb=mix(diffuseColor.rgb,inC,inside*smoothstep(.02,.15,uMouth));}`)};
  m.customProgramCacheKey=function(){return(pk?pk.call(this):'')+'|mouth4'};m.needsUpdate=true};
{const _pl=gsPostLoad;gsPostLoad=function(g,T,key,U){const r=_pl.apply(this,arguments);try{if(U.uMNar)U.uMNar.value=0;if(U.uMSlim)U.uMSlim.value=0;if(U.uNar)U.uNar.value=0;
    const c=T.userData.mcal;if(c){U.uMOn.value=1;U.uMW.value=Math.max(.009,Math.min(.024,c.half*1.05))}}catch(x){}return r}}
