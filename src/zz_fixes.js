/* ================= small engine fixes =================
   Procedural actors (Hakuko, and any other non-swapped character) were cloned from a source scene whose Armature had been
   hidden, so everything attached to their bones (Hakuko's fox mask, tails, obi, fur stole, hairpin) never showed and her
   body looked hollow. Re-show the skeleton containers (never the meshes the model swap hides on purpose). */
{const _mk=makeCHActor;makeCHActor=function(){const a=_mk.apply(this,arguments);try{if(a&&a.g)a.g.traverse(o=>{if(o.isMesh||o.isSprite)return;const d=Object.getOwnPropertyDescriptor(o,'visible');if(d&&d.get)return;if(o.visible===false&&(o.isBone||o.name==='Armature'||o.type==='Object3D'))o.visible=true})}catch(x){}return a}}

/* No gremlin noises in the prologue and the Hakuko chase (cackles, shrieks when Hakuko or the Crown leaves) */
{const _sx=sx;sx=function(name){if((name==='cackle'||name==='oeshriek')&&OPN&&OPN.on)return null;return _sx.apply(this,arguments)}}

/* Performance in the flat. Indoors the whole of Paris was still drawn behind the walls (700 to 1400 draw calls, about
   2 million triangles a frame). While the camera is inside Maëlle's building, nothing beyond 45 m is drawn. */
const IFAR={on:0,far:0};
{const _uc=updateCamera;updateCamera=function(dt){const r=_uc.apply(this,arguments);try{
    let inside=false;if(OPN.on&&OPN.child&&!OPN.street&&OPN.R){const R=OPN.R,c=camera.position;const inRoom=Math.abs(c.x-OPN_F.x)<R.W+1&&Math.abs(c.z-OPN_F.z)<R.D+1;inside=!CS.active||inRoom}
    if(inside&&!IFAR.on){IFAR.on=1;IFAR.far=camera.far;camera.far=45;camera.updateProjectionMatrix();
      /* the city's street furniture is drawn as huge never-culled instanced batches (293 lamps alone are 600k triangles): move them to a layer the camera does not draw while indoors (other code keeps re-showing them, so not via visible) */
      IFAR.hid=[];scene.traverse(o=>{if(o.isInstancedMesh&&!o.frustumCulled&&o.count>8&&o.layers.mask===1){o.layers.set(7);IFAR.hid.push(o)}});
      /* and the moon's shadow map (which redraws the whole city every frame) is useless indoors */IFAR.sh=moonLight.castShadow;moonLight.castShadow=false}
    else if(!inside&&IFAR.on){IFAR.on=0;camera.far=Math.max(IFAR.far||800,160);camera.updateProjectionMatrix();for(const o of IFAR.hid||[])o.layers.set(0);IFAR.hid=[];if(IFAR.sh)moonLight.castShadow=true}
    else if(inside){if(camera.far!==45){camera.far=45;camera.updateProjectionMatrix()}
      /* street furniture streams in after we got indoors: catch it too */IFAR.t=(IFAR.t||0)+dt;if(IFAR.t>1){IFAR.t=0;scene.traverse(o=>{if(o.isInstancedMesh&&!o.frustumCulled&&o.count>8&&o.layers.mask===1){o.layers.set(7);IFAR.hid.push(o)}})}}}catch(x){}return r}}

/* the last throw's charge runs in the frame loop */
{const _t=opnTick;opnTick=function(dt){const r=_t.apply(this,arguments);if(FT.chargeFn)try{FT.chargeFn()}catch(x){FT.chargeFn=null}return r}}

/* Grandma's words: a soft tint instead of a full-screen CSS filter on the game canvas (much cheaper on laptops) */
{const _g=opnGrandmaEcho;opnGrandmaEcho=function(){const r=_g.apply(this,arguments);try{const cv=renderer.domElement;cv.style.transition='none';cv.style.filter='';
    let t=$('ohpTint');if(!t){t=document.createElement('div');t.id='ohpTint';t.style.cssText='position:fixed;inset:0;z-index:4;pointer-events:none;opacity:0;transition:opacity 1s;background:radial-gradient(ellipse at 50% 55%,rgba(255,226,180,.06) 25%,rgba(30,22,40,.42) 100%)';document.body.appendChild(t)}
    t.style.opacity='1';const h=()=>{if(OPN.lockMove&&OPN.on)return setTimeout(h,200);t.style.opacity='0';cv.style.filter=''};setTimeout(h,600);
    }catch(x){}return r}}

/* The flat's decor: one prop (40 small meshes, 34k triangles) is placed about twenty times, which alone made ~800 draw
   calls a frame. Identical copies of a multi-part prop are merged into one instanced mesh per part (40 draw calls). */
function flatInstancify(R){if(!R||R.inst)return;R.inst=1;R.g.updateMatrixWorld(true);const inv=R.g.matrixWorld.clone().invert();const groups={};
  for(const c of R.g.children.slice()){if(!c.isGroup||!c.visible)continue;const ms=[];c.traverse(o=>{if(o.isMesh&&!o.isSkinnedMesh&&!o.isInstancedMesh)ms.push(o)});if(ms.length<12)continue;
    let anim=false;c.traverse(o=>{if(o.userData&&(o.userData.anim||o.userData.hand))anim=true});if(anim)continue;
    const key=ms.map(m=>m.geometry.uuid).join('|');(groups[key]=groups[key]||[]).push({c,ms})}
  let saved=0;for(const k in groups){const G=groups[k];if(G.length<3)continue;const parts=G[0].ms.length;
    for(let j=0;j<parts;j++){const m0=G[0].ms[j];const im=new THREE.InstancedMesh(m0.geometry,m0.material,G.length);im.castShadow=m0.castShadow;im.receiveShadow=m0.receiveShadow;im.frustumCulled=false;
      G.forEach((g,i)=>{const M=new THREE.Matrix4().multiplyMatrices(inv,g.ms[j].matrixWorld);im.setMatrixAt(i,M)});im.instanceMatrix.needsUpdate=true;im.userData.flatInst=1;R.g.add(im);(R.instList=R.instList||[]).push(im)}
    for(const g of G)R.g.remove(g.c);saved+=parts*(G.length-1)}
  R.instSaved=saved}
{const _t=opnTick;opnTick=function(dt){const r=_t.apply(this,arguments);try{const R=OPN.R;if(R&&!R.inst&&typeof ATC!=='undefined'&&ATC.done){R.instT=(R.instT||0)+dt;if(R.instT>1.5)flatInstancify(R)}
    /* the merged decor is never culled, so it is only drawn while the camera is inside the building */if(R&&R.instList){const v=!!IFAR.on;if(R.instList[0]&&R.instList[0].visible!==v)for(const im of R.instList)im.visible=v}}catch(x){console.warn('inst',x)}return r}}

/* no tutorial card in the middle of the opening or the chase (the broom card used to pop up over the Hakuko face-off) */
{const _f=flyTut;flyTut=function(){if(OPN.on||CS.active||(CK3.foEnd&&performance.now()-CK3.foEnd<14000))return;return _f.apply(this,arguments)}}

/* Alfred: once his pub had been built in a later state of the story (or after his scene), he stayed hidden for good, so
   replaying "The Smoke of Portobello" from the chapter list showed an empty armchair. Whenever a chapter is applied, he is
   shown again (seated) as long as the story is before his death. */
{const _ac=applyChapter;applyChapter=function(){const r=_ac.apply(this,arguments);try{if(typeof NH!=='undefined'&&NH.alf){const alive=CH2.st<16;NH.alf.g.visible=alive;if(alive)nhSeatAlf()}}catch(x){}return r}}
