/* ================= the cast, remade (Higgsfield image -> Meshy rigged 3D, Dec 2026) =================
   Same skeleton as before, so the retarget in zz_models.js drives them unchanged.
   - Lyra: semi-realistic face and proportions (less manga).
   - Morwen, Queen of the Abyss (the boss): her own model now (black gown, crimson corset, gold tiara, coral).
   - Morwen freed (the companion after the bell): a plain ivory dress and shawl, no queen regalia. */
GS.want.lyra='chr_lyra2';GS.want.morwen='chr_morwen2';GS.want.morwen_q='chr_morwenq';
{const _k=gsKeyOf;gsKeyOf=function(sx,o){const r=_k.apply(this,arguments);if(r||!o)return r;const h=o.hairCol;
  if(sx==='f'&&o.hair==='hairLong'){if(h===0xffcf55)return 'morwen_q';if(h===0xeadfb8||h===0xd8c89a)return 'morwen'}return null}}
/* Morwen fades in and out like a ghost at first: her new model follows the same opacity */
{const _mw=mwTick;mwTick=function(dt){const r=_mw.apply(this,arguments);try{const a=MW.a,T=a&&a.g.userData.gsModel;if(T&&MW._gsT!==T){MW._gsT=T;T.traverse(o=>{if(o.isMesh&&o.material&&!Array.isArray(o.material)){o.material=o.material.clone();MW.mats.push(o.material);(MW.gsm=MW.gsm||[]).push(o.material)}})}if(MW.gsm)for(const m of MW.gsm){const t=m.opacity<.99;if(m.transparent!==t){m.transparent=t;m.depthWrite=!t;m.needsUpdate=true}}}catch(x){}return r}}
/* - Maëlle holds her wand in the mesh itself now (it moves with her hand, it cannot slip out of it). Her skin tone is in the
     texture already, so the old bronze tint is not applied any more. The spell orb sits on the tip of the real wand.
   - Kaen carries his katana in the mesh, in his right hand; the old floating blade is hidden. */
GS.want.maelle='chr_maelle3';GS.want.kaen_lb='chr_kaenlb3';
/* (assets/chr_maelle_nowand.wasm is the same new Maëlle without her wand: kept, not used) */
/* Kaen: without his sword until he gets it back (the Vesper fight, "My sword. It remembers me."), with it from then on.
   Every Kaen built through buildIllusion (the Paris boss, and Kaen once he is geared again) is the one with the katana;
   the ghost Kaen keeps his ghost look (no new model). */
GS.ctx=null;Object.defineProperty(GS.want,'kaen',{get(){return GS.ctx==='sw'?'chr_kaen3':'chr_kaen_ns'},set(){},configurable:true,enumerable:true});
{const _k=gsKeyOf;gsKeyOf=function(sx,o){if(GS.ctx==='ghost')return null;return _k.apply(this,arguments)}}
{const _b=buildIllusion;buildIllusion=function(){const p=GS.ctx;GS.ctx='sw';try{return _b.apply(this,arguments)}finally{GS.ctx=p}};if(ETYPES.illusion)ETYPES.illusion.build=buildIllusion}
{const _g=nzGhostKaen;nzGhostKaen=function(){const p=GS.ctx;GS.ctx='ghost';try{return _g.apply(this,arguments)}finally{GS.ctx=p}}}
{const _kb=kfBuild;kfBuild=function(){if(KFW.a)return _kb.apply(this,arguments);const p=GS.ctx;if(!XII.solid)GS.ctx='ghost';try{return _kb.apply(this,arguments)}finally{GS.ctx=p}}}
/* both Kaen files are fetched early */
{let pre=0;const _m=muTick;muTick=function(dt){_m(dt);if(!pre&&started){pre=1;try{const p=GS.ctx;GS.ctx='sw';gsLoad('kaen');GS.ctx=null;gsLoad('kaen');GS.ctx=p}catch(x){}}}}
gsBronze=function(){};
/* the tip of a weapon that is part of the mesh: the vertex skinned to the right hand that lies farthest from it */
function gsTipFind(T){let sm=null;T.traverse(o=>{if(o.isSkinnedMesh&&!sm)sm=o});if(!sm)return null;const sk=sm.skeleton;const bi=sk.bones.findIndex(b=>b.name==='RightHand');if(bi<0)return null;
  const g=sm.geometry,Pa=g.attributes.position,J=g.attributes.skinIndex,Wt=g.attributes.skinWeight;const hb=new THREE.Matrix4().copy(sk.boneInverses[bi]).invert();const hp=new THREE.Vector3().setFromMatrixPosition(hb);
  const ja=J.array,wa=Wt.array,wn=Wt.normalized?(wa instanceof Uint8Array?255:wa instanceof Uint16Array?65535:1):1;let best=-1,bd=0;const v=new THREE.Vector3();for(let i=0;i<Pa.count;i++){let w=0;for(let c=0;c<4;c++)if(ja[i*4+c]===bi)w+=wa[i*4+c]/wn;if(w<.6)continue;v.fromBufferAttribute(Pa,i).applyMatrix4(sm.bindMatrix);const d=v.distanceTo(hp);if(d>bd){bd=d;best=i}}
  if(best<0)return null;v.fromBufferAttribute(Pa,best).applyMatrix4(sm.bindMatrix).applyMatrix4(sk.boneInverses[bi]);return{sm,bone:sk.bones[bi],local:v.clone(),len:bd}}
const _gtv=new THREE.Vector3(),_gtm=new THREE.Matrix4();
function gsTipWorld(t,out){t.sm.updateMatrixWorld(true);_gtm.copy(t.sm.matrixWorld).multiply(t.sm.bindMatrixInverse).multiply(t.bone.matrixWorld);return (out||new THREE.Vector3()).copy(t.local).applyMatrix4(_gtm)}
{const _wr=wandRemake;wandRemake=function(){const r=_wr.apply(this,arguments);try{const e=W.g.userData.gs;if(r&&e&&e.key==='maelle'&&/chr_maelle[34]/.test(GS.want.maelle)){const w=W.orb.parent;if(!e.tip)e.tip=gsTipFind(e.T);
      if(e.tip){if(w.userData.v2)w.userData.v2.visible=false;for(const c of w.children)if(c!==W.orb&&c.isMesh)c.visible=false}}}catch(x){}return r}}
{const _mt=muTick;muTick=function(dt){const r=_mt.apply(this,arguments);try{const e=W&&W.g&&W.g.userData.gs;if(e&&e.key==='maelle'&&e.tip&&W.orb&&W.orb.parent){const w=W.orb.parent;if(w.userData.v2)w.userData.v2.visible=false;
      const p=gsTipWorld(e.tip,_gtv);w.updateMatrixWorld(true);W.orb.position.copy(w.worldToLocal(p))}}catch(x){}return r}}
/* the boss Kaen: his own floating blade is hidden once the model with the katana is on */
{const _bi=buildIllusion;buildIllusion=function(){const m=_bi.apply(this,arguments);try{const K=m&&m.K;if(K){const hide=[];m.g.traverse(q=>{if(q.isMesh&&q.material===K.bladeM&&q.parent)hide.push(q.parent)});
      const iv=setInterval(()=>{if(!m.g.parent&&!m.g.userData.gs)return;if(m.g.userData.gs&&!m.g.userData.gs.pending){clearInterval(iv);for(const h of hide){Object.defineProperty(h,'visible',{get(){return false},set(){},configurable:true})}}},500);setTimeout(()=>clearInterval(iv),60000)}}catch(x){}return m};if(ETYPES.illusion)ETYPES.illusion.build=buildIllusion}
/* the Crown's Maëlle wears the same model: her old floating wand is hidden, her fire leaves the tip of the real one */
{const _m=muTick;muTick=function(dt){_m(dt);try{for(const e of GS.list){if(e.key!=='maelle'||e.g===W.g||!e.T)continue;if(e.tip===undefined)e.tip=gsTipFind(e.T)||0;
      if(e.tip&&!e._hid){e._hid=1;for(const q of(e.moved||[]))q.c.traverse(o=>{if(o.isMesh)Object.defineProperty(o,'visible',{get(){return false},set(){},configurable:true})})}}}catch(x){}}}
{const _t=xmTip;xmTip=function(e){try{const s=e&&e.m&&e.m.g&&e.m.g.userData.gs;if(s&&s.tip)return gsTipWorld(s.tip)}catch(x){}return _t.apply(this,arguments)}}
/* the target marker under the enemy you aim at: a plain soft ring instead of the rune circle */
{let tx=null;const ring=()=>{if(tx)return tx;const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');const g=x.createRadialGradient(128,128,70,128,128,124);
  g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.55,'rgba(255,255,255,.9)');g.addColorStop(.7,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.beginPath();x.arc(128,128,126,0,6.2832);x.fill();tx=new THREE.CanvasTexture(c);return tx};
  const _tt=targetTick;targetTick=function(dt){const r=_tt.apply(this,arguments);try{if(tRing&&tRing.material&&tRing.material.map!==ring()){tRing.material.map=ring();tRing.material.needsUpdate=true}}catch(x){}return r}}
