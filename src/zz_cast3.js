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
/* Maëlle and Kaen are the November models again (chr_maelle, chr_kaen, chr_kaen_lb: see zz_models.js), with their wand and
   katana held for real (zz_cast5.js). The ghost Kaen keeps his ghost look (no new model). */
GS.ctx=null;{const _k=gsKeyOf;gsKeyOf=function(){if(GS.ctx==='ghost')return null;return _k.apply(this,arguments)}}
{const _b=buildIllusion;buildIllusion=function(){const p=GS.ctx;GS.ctx=null;try{return _b.apply(this,arguments)}finally{GS.ctx=p}};if(ETYPES.illusion)ETYPES.illusion.build=buildIllusion}
{const _g=nzGhostKaen;nzGhostKaen=function(){const p=GS.ctx;GS.ctx='ghost';try{return _g.apply(this,arguments)}finally{GS.ctx=p}}}
{const _kb=kfBuild;kfBuild=function(){if(KFW.a)return _kb.apply(this,arguments);const p=GS.ctx;if(!XII.solid)GS.ctx='ghost';try{return _kb.apply(this,arguments)}finally{GS.ctx=p}}}
/* the target marker under the enemy you aim at: a plain soft ring instead of the rune circle */
{let tx=null;const ring=()=>{if(tx)return tx;const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');const g=x.createRadialGradient(128,128,70,128,128,124);
  g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.55,'rgba(255,255,255,.9)');g.addColorStop(.7,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.beginPath();x.arc(128,128,126,0,6.2832);x.fill();tx=new THREE.CanvasTexture(c);return tx};
  const _tt=targetTick;targetTick=function(dt){const r=_tt.apply(this,arguments);try{reticle.material.visible=false;/* the old second marker, a rune circle */if(tRing&&tRing.material&&tRing.material.map!==ring()){tRing.material.map=ring();tRing.material.needsUpdate=true}}catch(x){}return r}}
