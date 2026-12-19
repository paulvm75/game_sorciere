/* ================= the new Maëlle, finished =================
   - Her skin is marked in the texture again (alpha), without tinting it: the skin tone is already in the new texture.
     Without the mark the night glow every model gets washed her face to white, and the limit breaker gilded her skin.
   - Her limit breaker on the new model: gold hair, gold on the crimson and the trims, her glow, blue lightning at x2,
     and the dark tattoos that spread over her skin, everywhere she can use it (the open world too), like the old model.
   - The title screen: the wand in her hand, its tip glowing. */
gsBronze=function(tex){if(!tex||!tex.image||tex.__skin)return;tex.__skin=1;try{const im=tex.image,W0=im.width,H0=im.height;const cv=document.createElement('canvas');cv.width=W0;cv.height=H0;const x=cv.getContext('2d');x.drawImage(im,0,0);
  const D=x.getImageData(0,0,W0,H0),d=D.data;const S=4,w=W0/S|0,h=H0/S|0;let m=new Float32Array(w*h);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){let acc=0;for(let v=0;v<S;v++)for(let u=0;u<S;u++){const k=((j*S+v)*W0+i*S+u)*4;const r=d[k]/255,g=d[k+1]/255,b=d[k+2]/255;
      const mx=Math.max(r,g,b),mn=Math.min(r,g,b),sat=(mx-mn)/(mx+1e-4),lum=r*.3+g*.59+b*.11,gr=g/Math.max(r,.001),br=b/Math.max(r,.001);
      /* skin: warm, r > g > b, not the gold of the trims (gold has far less blue) */
      if(r>=g&&g>=b&&gr>.5&&gr<.9&&br>.38&&sat>.12&&sat<.62&&lum>.16&&lum<.86)acc++}m[j*w+i]=acc/(S*S)}
  const blur=(a,R)=>{const o=new Float32Array(a.length);for(let j=0;j<h;j++)for(let i=0;i<w;i++){let s=0,n=0;for(let v=-R;v<=R;v++){const y=j+v;if(y<0||y>=h)continue;for(let u=-R;u<=R;u++){const xx=i+u;if(xx<0||xx>=w)continue;s+=a[y*w+xx];n++}}o[j*w+i]=s/n}return o};
  m=blur(m,2);for(let k=0;k<m.length;k++)m[k]=Math.min(1,Math.max(0,(m[k]-.3)/.35));m=blur(m,1);
  let n=0;for(let y=0;y<H0;y++){const fy=Math.min(h-1,y/S|0);for(let xx=0;xx<W0;xx++){const t=m[fy*w+Math.min(w-1,xx/S|0)];if(t>.5){d[(y*W0+xx)*4+3]=250;n++}}}
  x.putImageData(D,0,0);tex.image=cv;tex.format=THREE.RGBAFormat;tex.needsUpdate=true;GS.skinPx=n}catch(e){console.warn('skin mask',e)}};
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
/* title screen: her wand shows, the tip glowing (the old wand group was hidden on the menu; now it is only the glow on the real tip) */
const MWQ=new THREE.Quaternion().setFromEuler(new THREE.Euler(-1.1,0,0));
{const _mp=menuPreview;menuPreview=function(dt,now){const r=_mp.apply(this,arguments);try{const e=W.g.userData.gs;if(e&&e.key==='maelle'&&e.pose&&!e.pending){e.pose.off.RightForeArm=MWQ;e._mw=1}if(e&&e.key==='maelle'&&!e.pending&&e.T&&W.orb&&W.orb.parent){if(e.tip===undefined)e.tip=gsTipFind(e.T)||0;
      const w=W.orb.parent;if(e.tip){w.visible=true;if(w.userData.v2)w.userData.v2.visible=false;for(const c of w.children)if(c!==W.orb&&c.isMesh)c.visible=false;W.orb.visible=true;
        const p=gsTipWorld(e.tip,_gtv);w.updateMatrixWorld(true);W.orb.position.copy(w.worldToLocal(p))}}}catch(x){}return r}}
{const _mt=muTick;muTick=function(dt){const r=_mt.apply(this,arguments);try{const e=W.g.userData.gs;if(e&&e._mw&&e.pose){e._mw=0;if(e.pose.off.RightForeArm===MWQ)delete e.pose.off.RightForeArm}if(e&&e.key==='maelle'&&!e.pending&&e.T&&e.tip===undefined)e.tip=gsTipFind(e.T)||0}catch(x){}return r}}
/* the build on the title screen, small, so you can tell which version you are playing */
{const d=document.createElement('div');d.id='buildTag';d.textContent='build '+(window.BUILD_V||'');d.style.cssText='position:fixed;left:10px;bottom:6px;z-index:60;font:500 10px Outfit,system-ui,sans-serif;color:rgba(80,50,40,.55);letter-spacing:.06em;pointer-events:none';document.body.appendChild(d);
  setInterval(()=>{d.style.display=started?'none':''},500)}
/* ---------- Dec 18, late: Maëlle and Kaen rebuilt from new references (more attractive, green-eyed Maëlle with darker skin,
   handsome Kaen), 150k triangles with normal maps, and the reference face projected onto each head at 4096 so the face in the
   game is the face that was generated ---------- */
GS.want.maelle='chr_maelle4';
Object.defineProperty(GS.want,'kaen',{get(){return GS.ctx==='sw'?'chr_kaen4':'chr_kaen_ns4'},set(){},configurable:true,enumerable:true});
GS_MOUTHY.maelle=.805;GS_MOUTHY.kaen=.877;
/* ---------- Dec 19: Kaen again - a man of about thirty, square masculine jaw (the jaw widened in the mesh to match), tanned skin,
   rebuilt from a new reference with the face projected on; with and without his sword ---------- */
Object.defineProperty(GS.want,'kaen',{get(){return GS.ctx==='sw'?'chr_kaen5':'chr_kaen_ns5'},set(){},configurable:true,enumerable:true});
{const MY={chr_kaen5:.8695,chr_kaen_ns5:.8843,chr_maelle4:.805};const _pl=gsPostLoad;gsPostLoad=function(g,T,key,U){try{const f=GS.fileOf.get(g);if(f&&MY[f]!=null)GS_MOUTHY[key]=MY[f]}catch(x){}return _pl.apply(this,arguments)}}
