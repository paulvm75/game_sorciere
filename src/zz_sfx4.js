/* ================= sound pass: cleaner hits, a warm gift, an aesthetic first light =================
   assets/sfx4.mp3 (ElevenLabs): hitarc/hitfire/hitice (4 short variants each), ogift (warm fire + chimes),
   olcharge (rising shimmer), olrel (comet whoosh with bells), olimp (light bloom over a soft sub). */
const SFX4={idx:{"sx_hitarc_0": [0, 9762], "sx_hitarc_1": [9762, 9762], "sx_hitarc_2": [19524, 9762], "sx_hitarc_3": [29286, 9762], "sx_hitfire_0": [39048, 9762], "sx_hitfire_1": [48810, 9762], "sx_hitfire_2": [58572, 9762], "sx_hitfire_3": [68334, 9762], "sx_hitice_0": [78096, 9762], "sx_hitice_1": [87858, 9762], "sx_hitice_2": [97620, 9762], "sx_hitice_3": [107382, 9762], "sx_ogift_0": [117144, 51767], "sx_ogift_1": [168911, 47065], "sx_olcharge_0": [215976, 45811], "sx_olcharge_1": [261787, 48946], "sx_olrel_0": [310733, 21674], "sx_olrel_1": [332407, 15091], "sx_olimp_0": [347498, 47378], "sx_olimp_1": [394876, 41423], "sx_mmno_0": [436299, 23868], "sx_mmargh_0": [460167, 42049]},t:0,proj:0,quiet:0};
for(const k in SFX4.idx)SX.sets[k.slice(3,k.lastIndexOf('_'))]=(SX.sets[k.slice(3,k.lastIndexOf('_'))]||0)+1;
{const _cl=clipLoad;clipLoad=function(k){const ix=SFX4.idx[k];if(!ix||CLIP.req[k])return _cl.apply(this,arguments);if(!SFX4.p)SFX4.p=fetch('assets/sfx4.mp3').then(r=>r.ok?r.arrayBuffer():null).catch(()=>null);
  CLIP.req[k]=SFX4.p.then(b=>new Promise(res=>{if(!b)return res(null);const go=()=>{if(!AC){setTimeout(go,300);return}try{const p=AC.decodeAudioData(b.slice(ix[0],ix[0]+ix[1]),x=>{CLIP.buf[k]=x;res(x)},()=>res(null));if(p&&p.catch)p.catch(()=>{})}catch(e){res(null)}};go()}));return CLIP.req[k]}}
function sfx4Pre(){for(const k in SFX4.idx)try{clipLoad(k)}catch(x){}}
{const _sg=startGame;startGame=function(){const r=_sg.apply(this,arguments);setTimeout(sfx4Pre,1500);return r}}
{const _pi=playIntro;playIntro=function(){setTimeout(sfx4Pre,800);return _pi.apply(this,arguments)}}

/* which hit a colour is: fire, ice, or the plain arcane snap */
function sfx4Kind(color){const c=String(color||'').toLowerCase();if(/#ff[89ab]|#ffb0|#ff7|#ff5|#ffa|#ffc/.test(c))return'hitfire';if(/#8fe3|#bff2|#cfe|#9fe|#a8e|#bfe8/.test(c))return'hitice';return'hitarc'}
function sfx4Hit(kind,vol,big){const now=performance.now();if(now-SFX4.t<(big?40:75))return;SFX4.t=now;
  sx(kind,(vol||.42)*(big?1.25:1),null,{rate:(big?.88:1)*(.92+Math.random()*.18),wet:.06})}
/* one clean hit per strike, never the explosion noise: explosions stay for the big techniques only */
{const _de=damageEnemy;damageEnemy=function(e,amt,color,dot){const was=e&&!e.dead&&!e.invuln;const r=_de.apply(this,arguments);
  try{if(was&&!dot&&!(typeof CS!=='undefined'&&CS.active)){const big=amt>=160||P.ultra>0;sfx4Hit(sfx4Kind(color),.4,big)}}catch(x){}return r}}
{const _n=noise;noise=function(){if(SFX4.quiet)return;return _n.apply(this,arguments)}}
{const _ex=explode;explode=function(pos,r,dmg,color,big){if(big)return _ex.apply(this,arguments);SFX4.quiet=1;let R;try{R=_ex.apply(this,arguments)}finally{SFX4.quiet=0}
  /* nobody in the blast: a soft fire puff instead of a bang */
  try{sfx4Hit((color===0xff5a2a||color===0xff7a2e)?'hitfire':'hitarc',.22)}catch(x){}return R}}
/* the projectile glass-shatter on every bolt becomes a short arcane snap (the strike itself already sounds) */
{const _up=updateProjs;updateProjs=function(){SFX4.proj=1;try{return _up.apply(this,arguments)}finally{SFX4.proj=0}}}
{const _sh=sfx.shatter;sfx.shatter=function(){if(SFX4.proj){sfx4Hit('hitarc',.2);return}return _sh.apply(this,arguments)}}
