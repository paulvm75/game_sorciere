/* ================= talking mouths =================
   The face shape is left exactly as it was made (no more slimmed jaw: on Kaen that made the triangle face). Maëlle keeps her painted
   lips. Kaen's painted mouth was a wide, jagged line: it is filled with the skin around it and drawn again, clean, with real lips.
   When they speak (driven by the loudness of the voice): the lower lip and chin drop, the upper lip lifts a hair, and the gap
   between the lips opens dark, with a hint of upper teeth, wider in the middle than at the corners. */
/* skin colours above and below the mouth, smoothed: used to fill the painted line without leaving a patch */
function mouthPal(c,w,h,oy){const N=16,cols=[];for(const v of[-1,1]){const row=[];for(let i=0;i<N;i++){const a=[0,0,0];let k=0;for(let j=-2;j<=2;j++){const q=c.rgbAt(((i+.5+j*.6)/N*2-1)*w,oy+v*h*(.86+.05*Math.abs(j)));if(q&&q[0]>.35){a[0]+=q[0];a[1]+=q[1];a[2]+=q[2];k++}}row.push(k?a.map(x=>x/k):null)}
    for(let i=0;i<N;i++)if(!row[i])row[i]=row.slice(0,i).reverse().find(x=>x)||row.slice(i).find(x=>x)||[c.skinC.r,c.skinC.g,c.skinC.b];const z=row.map(x=>x.slice());for(let i=1;i<N-1;i++)row[i]=[0,1,2].map(q=>(z[i-1][q]+z[i][q]*2+z[i+1][q])/4);cols.push(row)}
  const L=x=>x<.04045?x/12.92:Math.pow((x+.055)/1.055,2.4),d=new Float32Array(N*2*4);for(let r=0;r<2;r++)for(let i=0;i<N;i++){const o=(r*N+i)*4;for(let q=0;q<3;q++)d[o+q]=L(cols[r][i][q]);d[o+3]=1}
  const t=new THREE.DataTexture(d,N,2,THREE.RGBAFormat,THREE.FloatType);t.magFilter=t.minFilter=THREE.LinearFilter;t.needsUpdate=true;return t}
/* half width and height of the area to fill, half width of the new mouth, height offset */
const MOUTH_CLEAN={kaen:[.047,.0118,.0215,.0034]},MOUTH_NOPAL=new THREE.DataTexture(new Uint8Array(4),1,1,THREE.RGBAFormat);
gsMouthInject=function(m,U){const prev=m.onBeforeCompile,pk=m.customProgramCacheKey;
  m.onBeforeCompile=function(sh,r){if(prev&&prev!==THREE.Material.prototype.onBeforeCompile)prev.call(this,sh,r);for(const k of['uMouth','uMC','uMOn','uMW','uMJaw','uMPal','uMCl'])sh.uniforms[k]=U[k];
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform float uMouth,uMW,uMOn,uMJaw;uniform vec3 uMC;varying vec3 vMp;').replace('#include <begin_vertex>',`#include <begin_vertex>
vMp=transformed;
{vec3 d=transformed-uMC;float front=smoothstep(-.032,-.012,d.z);float jx=1.-smoothstep(uMW*1.05,uMW*2.6,abs(d.x));
 float below=smoothstep(-.0004,-.0048,d.y)*(1.-smoothstep(.04,.075,-d.y));float above=smoothstep(.0004,.0026,d.y)*(1.-smoothstep(.006,.012,d.y));
 float o=uMouth*uMJaw;transformed.y-=o*.0068*jx*below*front;transformed.z-=o*.0015*jx*below*front;transformed.y+=o*.0011*jx*above*front;}`);
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform float uMouth,uMW,uMOn;uniform vec4 uMCl;uniform sampler2D uMPal;uniform vec3 uMC;varying vec3 vMp;').replace('#include <map_fragment>',`#include <map_fragment>
if(uMCl.x>0.){vec3 d=vMp-uMC;float front=smoothstep(-.026,-.014,d.z);float q=length(vec2(d.x/uMCl.x,(d.y-uMCl.w)/uMCl.y));float er=(1.-smoothstep(.72,1.,q))*front;
 vec3 pal=texture2D(uMPal,vec2(d.x/uMCl.x*.5+.5,clamp((d.y-uMCl.w)/uMCl.y*.5+.5,.25,.75))).rgb;diffuseColor.rgb=mix(diffuseColor.rgb,pal,er);
 float t=clamp(d.x/uMCl.z,-1.2,1.2);float cf=1.-smoothstep(.55,1.05,abs(t));float yl=-.0006*t*t+.0004;float th=.00055*(1.-.55*t*t);
 float ln=(1.-smoothstep(th*.5,th*1.5,abs(d.y-yl)))*cf*front;float up=(1.-smoothstep(0.,.0036,abs(d.y-yl-.0026)))*(1.-smoothstep(.5,.95,abs(t)))*front;float lo=(1.-smoothstep(0.,.0046,abs(d.y-yl+.0040)))*(1.-smoothstep(.35,.85,abs(t)))*front;
 diffuseColor.rgb*=mix(vec3(1.),vec3(.84,.62,.58),up*.55);diffuseColor.rgb*=mix(vec3(1.),vec3(.93,.70,.66),lo*.5);
 diffuseColor.rgb*=1.-.22*(1.-smoothstep(0.,.0028,abs(d.y-yl+.0098)))*(1.-smoothstep(.2,.6,abs(t)))*front;
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.045,.04),ln*.88);}
if(uMOn>.5&&uMouth>.02){vec3 d=vMp-uMC;float front=smoothstep(-.026,-.014,d.z);float t=clamp(d.x/uMW,-1.2,1.2);float cf=1.-smoothstep(.72,1.02,abs(d.x/uMW));
 float w=(.0004+.0021*uMouth)*(1.-t*t*.75);float yc=-.0021;float dy=d.y-yc;
 float inside=(1.-smoothstep(w*.55,w,abs(dy)))*cf*front;float iy=clamp((w-dy)/(2.*w),0.,1.);
 vec3 inC=mix(vec3(.2,.05,.06),vec3(.07,.015,.02),smoothstep(.25,.75,iy));
 inC=mix(inC,vec3(.88,.85,.8),(1.-smoothstep(.1,.32,iy))*(1.-smoothstep(.35,.75,abs(t)))*smoothstep(.3,.65,uMouth)*.8);
 diffuseColor.rgb=mix(diffuseColor.rgb,inC,inside*smoothstep(.02,.15,uMouth));}`)};
  m.customProgramCacheKey=function(){return(pk?pk.call(this):'')+'|mouth5'};m.needsUpdate=true};
{const _pl=gsPostLoad;gsPostLoad=function(g,T,key,U){U.uMPal={value:MOUTH_NOPAL};U.uMCl={value:new THREE.Vector4()};const r=_pl.apply(this,arguments);try{if(U.uMNar)U.uMNar.value=0;if(U.uMSlim)U.uMSlim.value=0;if(U.uNar)U.uNar.value=0;
    const c=T.userData.mcal;if(c){U.uMOn.value=1;U.uMW.value=Math.max(.009,Math.min(.024,c.half*1.05));const K=MOUTH_CLEAN[key];if(K&&c.rgbAt){U.uMPal.value=mouthPal(c,K[0],K[1],K[3]);U.uMCl.value.set(...K);U.uMW.value=K[2]*.86}if(key==='kaen_lb'){U.uMC.value.y+=.0106;U.uMW.value=.019}/* his real lip line sits above the shadow the scan picked */delete c.rgbAt}}catch(x){}return r}}
