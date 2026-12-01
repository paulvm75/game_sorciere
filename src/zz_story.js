/* ================= STORY THREAD: every guardian of act I carries a wisp of the Crown and one of grandmother's pages ================= */
const PAGES_OF=['kitsune','beast','giant','catdemon','slug','queen','illusion'];
function pagesGot(){return PAGES_OF.filter(b=>beaten.has(b)).length}
/* a thread of black smoke leaves the body and dives into the Seine */
function crownWisp(from,dur,onSea){const to=V3(from.x+rand(-8,8),-2.3,Math.abs(from.z)<RIVER?from.z:Math.sign(from.z||1)*(RIVER-3));const mid=from.clone().lerp(to,.5);mid.y=Math.max(from.y,6)+10;
  const core=new THREE.Mesh(new THREE.SphereGeometry(.45,14,10),new THREE.MeshBasicMaterial({color:0x020406,transparent:true,opacity:.9,depthWrite:false}));const gl=glowSprite(0x2fd0e0,2.6,.5);core.add(gl);core.position.copy(from);scene.add(core);
  const W={core,p:core.position,done:0};let fired=0;
  addFx(core,dur||3.2,(f,k)=>{const e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;const a=from.clone().lerp(mid,e),b=mid.clone().lerp(to,e);core.position.copy(a.lerp(b,e));core.position.x+=Math.sin(k*18)*.6*(1-k);
      for(let i=0;i<3;i++)SM.emit(core.position.clone().add(V3(rand(-.3,.3),rand(-.3,.3),rand(-.3,.3))),{c0:0x0c1e22,c1:0x010304,s0:.8,s1:2.6,life:1.3,a:.7,speed:.4});if(Math.random()<.4)SP.emit(core.position.clone(),{n:1,c0:0x9ff4ff,c1:0x1a6a7a,speed:.6,life:.5,s0:.2,s1:.02});
      if(k>.96&&!fired){fired=1;const sea=V3(core.position.x,-2.2,core.position.z);ring(sea,0x2fd0e0,1,14,1.2);ring(sea,0x0a2a30,1,22,1.6);SP.emit(sea,{n:80,c0:0xffffff,c1:0x2fd0e0,speed:7,up:6,life:1,s0:.4,s1:.04});flash(sea,0x2fd0e0,16);try{sx('whale',.6,null,{rate:.75,wet:1})}catch(x){}onSea&&onSea(sea)}},
    ()=>{scene.remove(core);core.geometry.dispose()});try{sx('dbeam',.35,null,{rate:.5})}catch(x){}return W}
function pageCard(n){try{opnCardShow('Grandmother\'s pages',`<span style="font-size:.55em;letter-spacing:.2em">${n} / 7</span>`,n>=7?'The Crown is awake':'',3.6)}catch(x){}try{tone(660,.5,'sine',.05);tone(990,.7,'sine',.035,1,.15)}catch(x){}}

/* ---------- chapter I ending: the wisp, the page, her voice, thirteen strokes ---------- */
function kitsuneEnding(c){const center=c.clone();center.y=Math.max(center.y,groundAt(center.x,center.z));let wsp=null,page=null;const f=()=>V3(Math.sin(P.face),0,Math.cos(P.face));
  const orb=k=>({pos:V3(center.x+Math.sin(k*1.2)*10,center.y+4,center.z+Math.cos(k*1.2)*10),look:center});const cv=renderer.domElement;
  playCutscene([
    {who:'Hakuko',text:'You are stronger than you look, witch. But he will smell my blood.',cam:orb},
    {who:'Hakuko',text:'The Nine-Tails is coming...',cam:orb},
    /* the wisp: out of the mask, over the roofs, into the river */
    {dur:3.6,fov:52,cut:true,cam:k=>{const p=wsp?wsp.p:center;return{pos:p.clone().add(V3(4.5,2.2-k,4.5)),look:p}},onStart:()=>{wsp=crownWisp(headOf(center,1.6),3.4)}},
    {dur:2.6,fov:46,cut:true,cam:k=>({pos:headOf(P.pos,2.4).addScaledVector(f(),-3.5),look:headOf(center,4.5-k*3)}),onStart:()=>{const pm=new THREE.Mesh(new THREE.PlaneGeometry(.34,.44),new THREE.MeshBasicMaterial({color:0xfff0c0,side:THREE.DoubleSide,transparent:true}));pm.add(glowSprite(0xffd070,1.4,.9));
        page=pm;pm.position.copy(headOf(center,6));scene.add(pm);try{sx('book',.7)}catch(x){}},
      update:(dt,k)=>{if(!page)return;const tgt=headOf(P.pos,1.25).addScaledVector(f(),.4);page.position.lerpVectors(headOf(center,6),tgt,k*k*(3-2*k));page.position.x+=Math.sin(k*9)*.6*(1-k);page.rotation.set(Math.sin(k*7)*.6,k*5,Math.cos(k*6)*.4)}},
    /* her voice, from the night the clocks stopped */
    {who:'Grandma',text:'Seven guardians, Maëlle. Break them, and the Crown wakes. Don\'t break them.',fov:30,cam:()=>({pos:headOf(P.pos,1.45).addScaledVector(f(),.9),look:headOf(P.pos,1.25).addScaledVector(f(),.4)}),
      onStart:()=>{cv.style.filter='sepia(.75) saturate(.8) brightness(1.05) contrast(.95)';opnFlash(500,'#fff4d8')},update:()=>{if(page)page.position.copy(headOf(P.pos,1.25).addScaledVector(f(),.4))}},
    /* the clocks start again, and every bell in Paris strikes thirteen */
    {dur:7.2,fov:50,cut:true,cam:k=>{const e=k*k*(3-2*k);return{pos:headOf(P.pos,2+e*30).addScaledVector(f(),-(4+e*26)).add(V3(e*10,0,0)),look:headOf(P.pos,1.4+e*6)}},
      onStart:()=>{cv.style.filter='';if(page){scene.remove(page);page=null}for(let i=0;i<13;i++)after(.5+i*.5,()=>{try{sx('toll',.75-i*.03,null,{rate:.92})}catch(x){}});for(let i=0;i<14;i++)after(i*.5,()=>{try{tone(i%2?1650:1380,.025,'square',.02)}catch(x){}})}},
    {who:'@',text:'Thirteen. ...Too late for that, Grandma.',cam:witchShot(1,3.4,2.1)}
  ],()=>{cv.style.filter='';try{opnCardShow('Chapter I','THE MASKED FOX','Grandmother\'s pages · 1 / 7',4.2)}catch(x){}after(4.6,()=>toast('Reach level 10 to face the Nine-Tails','Boss defeated'))})}
{const _bo=bossOutro;bossOutro=function(type,c){if(MODE!=='open'&&type==='kitsune')return kitsuneEnding(c);const r=_bo.apply(this,arguments);
  if(MODE!=='open'&&PAGES_OF.includes(type)){const n=pagesGot();const go=()=>{if(CS.active){after(.4,go);return}crownWisp(headOf(c,1.5),3,()=>after(.6,()=>pageCard(n)))};after(.8,go)}return r}}
