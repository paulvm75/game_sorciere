/* ================= calm water for the Channel, the Thames and the northern river =================
   The sea used the Seine's "city light streaks" shader: thin anisotropic streaks and glints that, on open water and at a
   distance, read as spikes standing up out of the sea. This one is just water: broad swells and a soft ripple whose
   detail fades with distance (no shimmering needles), a sky reflection by fresnel, and one soft moon glint. */
const NZW3_FS='uniform float uT,uS,uC;uniform vec3 uDeep,uMid,uSky,uL,uLC;varying vec3 vW;\n#include <fog_pars_fragment>\n'+
  'float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}'+
  'void main(){vec3 P=vW;float t=uT;vec2 p=P.xz*uS*.5;float dist=length(cameraPosition-P);float fade=1./(1.+dist*.018);vec2 g=vec2(0.);'+
  /* broad, slow swells */
  'vec2 d1=normalize(vec2(1.,.35));g+=d1*cos(dot(d1,p)*.22+t*.55)*.05;vec2 d2=normalize(vec2(-.35,1.));g+=d2*cos(dot(d2,p)*.31+t*.7)*.04;vec2 d3=normalize(vec2(.8,-.6));g+=d3*cos(dot(d3,p)*.47+t*.9)*.03;'+
  /* a soft ripple, only close to the camera */
  'float e=.2;vec2 q=p*.9+vec2(t*.06,t*.04);float n0=nn(q);g+=vec2(nn(q+vec2(e,0.))-n0,nn(q+vec2(0.,e))-n0)/e*.05*fade;'+
  'vec3 N=normalize(vec3(-g.x,1.,-g.y));vec3 V=normalize(cameraPosition-P);float fr=.02+.98*pow(1.-max(dot(N,V),0.),5.);vec3 R=reflect(-V,N);'+
  'vec3 sky=mix(uSky*1.05,uSky*.55,clamp(R.y*1.2,0.,1.));vec3 body=mix(uDeep,uMid,.35+.25*n0*fade);vec3 col=mix(body,sky,clamp(fr*.85,0.,.85));'+
  'vec3 L=normalize(uL);float s=max(dot(R,L),0.);col+=uLC*(pow(s,220.)*.9+pow(s,24.)*.05);'+
  'col+=vec3(.15,.9,.45)*uC*smoothstep(.55,.95,n0)*.25;gl_FragColor=vec4(col,1.);\n#include <fog_fragment>\n}';
function nzw3(m){if(!m||m._nzw3||!m.isShaderMaterial)return;m._nzw3=1;m.fragmentShader=NZW3_FS;m.needsUpdate=true}
try{for(const m of NZW.mats)nzw3(m)}catch(x){}
{const _nw=nzWaterMat;nzWaterMat=function(){const m=_nw.apply(this,arguments);try{nzw3(m)}catch(x){}return m}}
