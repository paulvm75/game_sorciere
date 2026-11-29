/* ================= the mirror's end: ice, then fire, steam takes her, the crown is what is left ================= */
function xoFinishShots(C){const {p,hp,dir,sd,m}=C;const S={};const mid=()=>V3((p.x+hp.x)/2,0,(p.z+hp.z)/2);
  const hand=()=>headOf(P.pos,1.25).addScaledVector(dir,-.55).addScaledVector(sd,.25);const body=h=>headOf(p,h);
  const mats=()=>{if(S.mats)return S.mats;S.mats=[];if(m&&m.m&&m.m.g)m.m.g.traverse(o=>{if(o.isMesh&&o.material&&!Array.isArray(o.material)&&!o.isSprite){const n=o.material.clone();if(n.emissive===undefined)return;n.transparent=true;o.material=n;S.mats.push(n)}});return S.mats};
  const freezeAnim=on=>{try{const a=m.m.actor;if(a&&a.mixer)a.mixer.timeScale=on?0:1}catch(x){}};
  const shard=(to,col)=>{const s=new THREE.Mesh(new THREE.OctahedronGeometry(.13,0),new THREE.MeshBasicMaterial({color:col||0xd8f4ff,transparent:true,opacity:.95}));s.scale.set(.6,.6,2.4);const a=hand();s.position.copy(a);s.lookAt(to);scene.add(s);
    addFx(s,.22,(f,k)=>{s.position.lerpVectors(a,to,k)},()=>{scene.remove(s);s.geometry.dispose();try{frostBurst(to,4)}catch(x){SP.emit(to,{n:8,c0:0xffffff,c1:0x80d8ff,speed:4,life:.4,s0:.3,s1:.03})}})};
  const crystals=()=>{const g=new THREE.Group();g.position.copy(p);scene.add(g);S.ice=g;const mt=new THREE.MeshStandardMaterial({color:0xcfeeff,roughness:.1,metalness:.1,transparent:true,opacity:.62,emissive:0x1a4060,emissiveIntensity:1});
    for(let i=0;i<22;i++){const c=new THREE.Mesh(new THREE.OctahedronGeometry(rand(.25,.55),0),mt);const a=i/22*TAU+rand(-.2,.2),r=rand(.25,.6);c.position.set(Math.cos(a)*r,rand(0,1.9),Math.sin(a)*r);c.scale.set(.6,rand(1.6,2.8),.6);c.rotation.set(rand(-.5,.5),a,rand(-.5,.5));c.userData.s=c.scale.clone();c.scale.setScalar(.001);g.add(c)}
    g.userData.mt=mt;return g};
  return[
    /* over her shoulder: a volley of ice, the mirror freezes from the feet up */
    {dur:2.4,fov:44,cam:k=>({pos:V3(hp.x+dir.x*(2.6-k*.4)+sd.x*1.25,2+k*.15,hp.z+dir.z*(2.6-k*.4)+sd.z*1.25),look:body(1.2)}),
      onStart:()=>{P.heroAnim='Spell_Simple_Shoot';P.face=Math.atan2(p.x-P.pos.x,p.z-P.pos.z);try{sfx.ice()}catch(x){}sx('shard',.8);
        for(let i=0;i<16;i++)after(.25+i*.045,()=>{shard(body(rand(.2,1.7)).add(V3(rand(-.35,.35),0,rand(-.35,.35))));if(i%4===0)try{sfx.ice()}catch(x){}});after(.55,()=>{crystals();freezeAnim(true)})},
      update:(dt,k)=>{if(S.ice){const q=Math.min(1,(k-.22)/.6);S.ice.children.forEach(c=>{const h=c.position.y/1.9;const e=clamp((q-h*.6)/.4,0,1);c.scale.copy(c.userData.s).multiplyScalar(Math.max(.001,e))})}
        const q=clamp((k-.25)/.65,0,1);for(const n of mats()){n.color.lerp(new THREE.Color(0xb8e4ff),q*.05);n.emissive.setRGB(.05*q,.18*q,.3*q)}if(Math.random()<.5)SP.emit(body(rand(0,1.8)),{n:1,c0:0xffffff,c1:0x9ad8ff,speed:.6,life:.6,s0:.25,s1:.02,up:.5})}},
    /* the wide side angle: she pulls fire into her palm and throws all of it */
    {dur:2.6,fov:52,cam:k=>{const c=mid();return{pos:V3(c.x+sd.x*(9.5-k*1.5),2.4+k*.8,c.z+sd.z*(9.5-k*1.5)),look:V3(c.x,1.2,c.z)}},
      onStart:()=>{P.heroAnim='Spell_Simple_Idle_Loop';S.orb=glowSprite(0xff8a20,.6,1);scene.add(S.orb);sx('dcharge',.9,null,{rate:1.4});try{sfx.fire()}catch(x){}},
      update:(dt,k)=>{const h=hand();if(S.orb){S.orb.position.copy(h);S.orb.scale.setScalar(.6+Math.min(1,k/.4)*3.2+Math.sin(time*40)*.2);if(Math.random()<.8)SP.emit(h.clone().add(V3(rand(-.4,.4),rand(-.3,.4),rand(-.4,.4))),{n:2,c0:0xfff0a0,c1:0xff4010,speed:1.5,life:.35,s0:.4,s1:.03,up:1.5})}
        if(k>=.4&&!S.fire){S.fire=1;P.heroAnim='Spell_Simple_Shoot';if(S.orb){scene.remove(S.orb);S.orb=null}sx('laser',.9,null,{rate:.55});try{sfx.fire()}catch(x){}x5Punch(14,.4);P.shake=1;
          const t=body(1.1),beam=new THREE.Mesh(new THREE.CylinderGeometry(.55,.25,1,16,1,true),new THREE.MeshBasicMaterial({color:0xff7a18,transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));
          const core=new THREE.Mesh(new THREE.CylinderGeometry(.22,.1,1,12,1,true),new THREE.MeshBasicMaterial({color:0xfff0b0,transparent:true,opacity:1,blending:THREE.AdditiveBlending,depthWrite:false}));beam.add(core);scene.add(beam);S.beam=beam;
          addFx(beam,.75,(f,q)=>{const a=hand(),L=a.distanceTo(t);beam.position.lerpVectors(a,t,.5);beam.lookAt(t);beam.rotateX(Math.PI/2);beam.scale.set(1+Math.sin(q*30)*.15,L*Math.min(1,q*5),1+Math.sin(q*30)*.15);beam.material.opacity=.9*(1-Math.max(0,q-.7)/.3);core.material.opacity=beam.material.opacity;
            for(let i=0;i<4;i++){const u=Math.random();SP.emit(a.clone().lerp(t,u).add(V3(rand(-.3,.3),rand(-.3,.3),rand(-.3,.3))),{n:1,c0:0xffe080,c1:0xff3000,speed:2,life:.35,s0:.6,s1:.05})}},()=>{scene.remove(beam);beam.geometry.dispose();core.geometry.dispose()})}
        if(k>=.58&&!S.steam){S.steam=1;const t=body(1);x5Impact(150,.25);P.shake=1.8;flash(t,0xffffff,40);sx('shbreak',1);sx('impact',.9);try{noise(1.6,.07,2600,'highpass')}catch(x){}
          if(S.ice){S.ice.userData.mt.opacity=.9;addFx(S.ice,.5,(f,q)=>{S.ice.children.forEach(c=>{c.position.multiplyScalar(1+.06);c.scale.multiplyScalar(.93)});S.ice.userData.mt.opacity=.9*(1-q)},()=>{scene.remove(S.ice);S.ice=null})}
          SM.emit(t,{n:90,c0:0xf4f6f8,c1:0x8a9298,s0:2,s1:9,life:2.6,a:.75,speed:7,up:3});SP.emit(t,{n:120,c0:0xffffff,c1:0xff9040,speed:14,life:.7,s0:.5,s1:.04});ring(V3(p.x,.2,p.z),0xe8eef2,1,18,.6)}
        if(S.steam&&Math.random()<.9)SM.emit(body(rand(0,2)).add(V3(rand(-1.5,1.5),0,rand(-1.5,1.5))),{c0:0xeef2f4,c1:0x7a8288,s0:1.5,s1:5,life:2,a:.55,speed:1.5,up:2.5})}},
    /* close in the steam: she glows, burns through, and what is left knots itself into the crown */
    {dur:3.2,fov:40,cam:k=>({pos:V3(p.x+dir.x*(4-k*.8)+sd.x*1.6,1.5+k*.5,p.z+dir.z*(4-k*.8)+sd.z*1.6),look:body(1.2+k*.4)}),
      onStart:()=>{P.heroAnim='Idle_Loop';freezeAnim(false);try{m.m.actor.setBase('Hit_Chest',.1)}catch(x){}sx('heart',.5);sx('unveil',.8,null,{rate:.7})},
      update:(dt,k)=>{const burn=Math.min(1,k/.5);if(!S.gl&&k<.6){S.gl=glowSprite(0xff7020,1,0);scene.add(S.gl)}if(S.gl){S.gl.position.copy(body(1));S.gl.scale.setScalar(1+burn*4+Math.sin(time*25)*.3);S.gl.material.opacity=k<.58?burn*.85:Math.max(0,.85-(k-.58)*4);if(k>.85){scene.remove(S.gl);S.gl=null}}
        for(const n of mats()){n.color.lerp(new THREE.Color(0x200800),Math.min(1,dt*2.5*burn));n.emissive.setRGB(1*burn,.42*burn,.08*burn);n.emissiveIntensity=1+burn*2;n.opacity=k<.45?1:Math.max(0,1-(k-.45)/.15)}
        if(m&&m.m&&m.m.g&&k<.6){m.m.g.position.y=p.y+burn*.25;if(Math.random()<.9)SP.emit(body(rand(0,1.9)).add(V3(rand(-.4,.4),0,rand(-.4,.4))),{n:4,c0:0xffe090,c1:0xff2a00,speed:1.4,up:3,life:.8,s0:.5,s1:.02})}
        if(Math.random()<.7)SM.emit(body(rand(0,2.2)).add(V3(rand(-1.2,1.2),0,rand(-1.2,1.2))),{c0:0xeef2f4,c1:0x6a7278,s0:1.2,s1:4.5,life:1.8,a:.45,speed:1,up:2.2});
        if(k>=.58&&!S.gone){S.gone=1;try{scene.remove(m.m.g)}catch(x){}m.dead=true;XO.mir=null;flash(body(1.2),0xffc040,20);sx('cageform',.8);const f=xcFig(1);f.g.position.copy(p);f.set('ball');f.cyc=.25;f.g.scale.setScalar(.05);C.setFig(f);S.fig=f;try{f.burst(1.2)}catch(x){}}
        if(S.fig){const q=clamp((k-.58)/.4,0,1),e=1-Math.pow(1-q,3);S.fig.g.scale.setScalar(.05+e*.95);S.fig.g.position.y=p.y+e*.4;S.fig.g.rotation.y+=dt*(4-e*3)}}}]}
