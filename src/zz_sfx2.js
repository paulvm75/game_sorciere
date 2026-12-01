/* ================= OPENING SOUND: real recorded-quality effects (ElevenLabs SFX v3) instead of synth beeps ================= */
const SFX2={idx:{"sx_oticks_0": [0, 72769], "sx_oclockstop_0": [72769, 48946], "sx_olightborn_0": [121715, 36720], "sx_oriverboil_0": [158435, 72769], "sx_owinburst_0": [231204, 36720], "sx_ocreak_0": [267924, 36720], "sx_osmoke_0": [304644, 48946], "sx_ostroke_0": [353590, 12897], "sx_oplunge_0": [366487, 30451], "sx_oleap_0": [396938, 30451]}};
for(const k in SFX2.idx){const n=k.slice(3,-2);SX.sets[n]=1}
{const _cl=clipLoad;clipLoad=function(k){const ix=SFX2.idx[k];if(!ix||CLIP.req[k])return _cl.apply(this,arguments);if(!SFX2.p)SFX2.p=fetch('assets/sfx2.mp3').then(r=>r.ok?r.arrayBuffer():null).catch(()=>null);
  CLIP.req[k]=SFX2.p.then(b=>new Promise(res=>{if(!b)return res(null);const go=()=>{if(!AC){setTimeout(go,300);return}try{const p=AC.decodeAudioData(b.slice(ix[0],ix[0]+ix[1]),x=>{CLIP.buf[k]=x;res(x)},()=>res(null));if(p&&p.catch)p.catch(()=>{})}catch(e){res(null)}};go()}));return CLIP.req[k]}}
function sfx2Pre(){for(const k in SFX2.idx)try{clipLoad(k)}catch(x){}}
{const _pi=playIntro;playIntro=function(){sfx2Pre();return _pi.apply(this,arguments)}}
