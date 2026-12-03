/* ================= THE OPENING v3: "The night the clocks stopped"
   cold open (Maëlle at seven, her grandmother, the Crown rising from the Seine, the wardrobe), the crane and the title,
   the film cut to its last act, the clocks stopping again tonight, the chase after Hakuko and the stolen page ================= */
var OPN={on:0};
const OPN_F={x:-51.8,z:-42.6};
/* grandmother's building: the street rows are random, so pick a real axis-aligned roof on the north bank facing the river */
function opnPickHome(){let best=null,bs=1e9;try{for(const o of PM.bld){if(Math.abs(o.r||0)>.02||o.w<8||o.d<7||o.il)continue;if(o.z>-38||o.z<-70||o.x<-125||o.x>45)continue;
  let blocked=false;for(const q of PM.bld){if(q===o)continue;if(Math.abs(q.x-o.x)<(q.w+o.w)/2+.5&&q.z>o.z&&q.z<o.z+o.d/2+8&&(q.h||0)>(o.h||0)-1){blocked=true;break}}if(blocked)continue;
  const sc=Math.hypot(o.x+50,o.z+45)-(o.w*o.d)*.05+(o.w<10.5?40:0);if(sc<bs){bs=sc;best=o}}}catch(x){}if(best){OPN_F.x=best.x;OPN_F.z=best.z}return best}
function opnCSS(){if(OPN.css)return;OPN.css=1;const st=document.createElement('style');st.textContent=`
body.opnHide #hud,body.opnHide #mapWrap,body.opnHide #spells,body.opnHide #moveBtns,body.opnHide #cmbUI,body.opnHide #toast{visibility:hidden!important}
#opnCard{position:fixed;inset:0;z-index:60;display:flex;flex-direction:column;align-items:center;justify-content:center;pointer-events:none;text-align:center;opacity:0;transition:opacity 1s}
#opnCard.on{opacity:1}
#opnCard .k{font:600 clamp(11px,1.3vw,15px)/1 Outfit,system-ui,sans-serif;letter-spacing:.55em;color:rgba(242,212,150,.85);text-transform:uppercase;margin-bottom:18px}
#opnCard .t{font:400 clamp(54px,11vw,150px)/1 'Cinzel',Georgia,serif;letter-spacing:.14em;color:#fff6e8;text-shadow:0 0 40px rgba(170,120,255,.55),0 0 90px rgba(90,60,200,.45);filter:blur(14px);opacity:0;transform:scale(1.08);transition:filter 2.4s cubic-bezier(.2,.7,.2,1),opacity 2s,transform 3.2s cubic-bezier(.2,.7,.2,1)}
#opnCard.on .t{filter:blur(0);opacity:1;transform:scale(1)}
#opnCard .s{margin-top:16px;font:500 clamp(12px,1.5vw,17px)/1.3 Outfit,system-ui,sans-serif;letter-spacing:.3em;color:rgba(255,240,220,.7);text-transform:uppercase}
#opnCard .ln{width:0;height:1px;margin:18px auto 0;background:linear-gradient(90deg,transparent,#f2d496,transparent);transition:width 2.2s .4s}
#opnCard.on .ln{width:min(520px,60vw)}
#opnChase{position:fixed;left:50%;top:calc(14px + env(safe-area-inset-top,0px));transform:translateX(-50%);z-index:30;display:none;align-items:center;gap:10px;padding:7px 16px 7px 10px;border-radius:999px;
  background:linear-gradient(180deg,rgba(30,12,22,.78),rgba(12,6,14,.85));border:1px solid rgba(255,120,140,.45);box-shadow:0 0 22px rgba(255,60,90,.25);font:700 13px/1 Outfit,system-ui,sans-serif;letter-spacing:.14em;color:#ffe6ea;pointer-events:none}
#opnChase.on{display:flex}#opnChase i{width:22px;height:22px;border-radius:50%;background:radial-gradient(circle at 50% 40%,#fff,#ff7a8a 45%,#7a0a1a);box-shadow:0 0 12px #ff5a6a}
#opnChase b{font-size:16px;color:#fff}#opnChase.far{border-color:#ffb040;animation:opnFar .6s infinite alternate}@keyframes opnFar{to{box-shadow:0 0 30px rgba(255,170,60,.7)}}
#opnLtr{position:fixed;inset:0;z-index:58;pointer-events:none;background:#000;opacity:0;transition:opacity 1.2s}
#opnFlash{position:fixed;inset:0;z-index:59;pointer-events:none;background:#fff;opacity:0}`;document.head.appendChild(st);
  for(const id of['opnCard','opnChase','opnLtr','opnFlash']){if(!$(id)){const d=document.createElement('div');d.id=id;document.body.appendChild(d)}}}
function opnCardShow(kicker,title,sub,dur){opnCSS();const c=$('opnCard');c.innerHTML=(kicker?`<div class="k">${kicker}</div>`:'')+`<div class="t">${title}</div>`+(sub?`<div class="s">${sub}</div>`:'')+'<div class="ln"></div>';
  c.classList.remove('on');void c.offsetWidth;c.classList.add('on');if(dur)setTimeout(()=>c.classList.remove('on'),dur*1000)}
function opnFlash(ms,col){opnCSS();const f=$('opnFlash');f.style.background=col||'#fff';f.style.transition='none';f.style.opacity='1';void f.offsetWidth;f.style.transition=`opacity ${(ms||600)/1000}s ease-out`;f.style.opacity='0'}
function opnBlack(on,s){opnCSS();const b=$('opnLtr');b.style.transition=`opacity ${s==null?1.2:s}s`;b.style.opacity=on?'1':'0'}

/* ---------- the flat under the rooftops ---------- */
/* the host building's zinc mansard, dormers and chimneys sit exactly where the flat goes: squash those instances */
function opnClearRoofs(fy){const m4=new THREE.Matrix4(),p=V3(),q=new THREE.Quaternion(),sc=V3(),Z=new THREE.Matrix4().makeScale(0,0,0);let n=0;
  scene.traverse(o=>{if(!o.isInstancedMesh)return;let ch=0;for(let i=0;i<o.count;i++){o.getMatrixAt(i,m4);m4.decompose(p,q,sc);o.localToWorld(p);
      if(Math.abs(p.x-OPN_F.x)<6.5&&Math.abs(p.z-OPN_F.z)<5.4&&p.y>fy-2.2&&p.y<fy+9){o.setMatrixAt(i,Z);ch=1;n++}}if(ch)o.instanceMatrix.needsUpdate=true});return n}
function opnRoom(){if(OPN.R)return OPN.R;opnPickHome();const g=new THREE.Group();let fy=0;for(const[dx,dz]of[[-4,-3.6],[4,-3.6],[-4,3.6],[4,3.6],[0,0]])fy=Math.max(fy,groundAt(OPN_F.x+dx,OPN_F.z+dz));fy+=.05;
  let base=0;if(fy<4){base=1;fy=14.05}else opnClearRoofs(fy);g.position.set(OPN_F.x,fy,OPN_F.z);scene.add(g);const R={g,fy,W:6.1,D:4,H:3.3,clocks:[],pend:null,flames:[],box:[]};OPN.R=R;
  const L=(x,y,z)=>V3(OPN_F.x+x,fy+y,OPN_F.z+z);R.L=L;
  const B=(w,h,d,m,x,y,z,ry)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);if(ry)o.rotation.y=ry;o.castShadow=true;o.receiveShadow=true;g.add(o);return o};
  const tex=(w,h,f)=>{const t=canvasTex(w,h,f);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
  const slate=std({color:0x3a3e48,roughness:.8});try{phTag(slate,'grey_roof_tiles',{m:2.2,s:.8,c:.1,n:1})}catch(x){}
  const paper=tex(256,256,x=>{x.fillStyle='#c9b48e';x.fillRect(0,0,256,256);for(let j=0;j<8;j++)for(let i=0;i<8;i++){const cx=i*32+(j%2)*16+16,cy=j*32+16;x.fillStyle='rgba(120,70,60,.35)';for(let p=0;p<5;p++){x.beginPath();x.ellipse(cx+Math.cos(p*1.26)*5,cy+Math.sin(p*1.26)*5,4,2.2,p*1.26,0,7);x.fill()}x.fillStyle='rgba(80,100,60,.4)';x.fillRect(cx-1,cy+6,2,8)}
    x.fillStyle='rgba(90,60,30,.18)';for(let i=0;i<256;i+=32)x.fillRect(i,0,2,256)});paper.repeat.set(3,1.2);
  const wallM=std({map:paper,roughness:.9,color:0xf0e2c8});try{phTag(wallM,'plastered_wall_02',{m:2.5,s:.35,c:.1,n:.6})}catch(x){}
  const woodM=std({color:0x5a3a22,roughness:.6}),darkW=std({color:0x2c1a10,roughness:.55}),floorM=std({color:0x8a5a34,roughness:.55});try{phTag(floorM,'herringbone_pavement',{m:1.6,s:.9,c:.55,n:1})}catch(x){}
  R.mats={wallM,floorM,woodM,darkW,paper};
  /* shell: slate outside, papered walls inside, a tall French window on the river side */
  const W=R.W,D=R.D,H=R.H,t=.22;
  B(W*2+.5,.3,D*2+.5,slate,0,-.15,0);const fl=new THREE.Mesh(new THREE.PlaneGeometry(W*2,D*2),floorM);fl.rotation.x=-Math.PI/2;fl.position.y=.02;fl.receiveShadow=true;g.add(fl);
  B(W*2+.5,.3,D*2+.5,slate,0,H+.15,0);const ce=new THREE.Mesh(new THREE.PlaneGeometry(W*2,D*2),darkW);ce.rotation.x=Math.PI/2;ce.position.y=H-.01;g.add(ce);
  for(let i=-3;i<=3;i++)B(.18,.22,D*2,woodM,i*1.3,H-.12,0);
  /* outside: a slate hip roof, a zinc ridge, a chimney with its pots */
  {const rf=new THREE.Mesh(new THREE.ConeGeometry(1,1,4,1),slate);rf.rotation.y=Math.PI/4;rf.scale.set((W+.35)*1.414,1.7,(D+.35)*1.414);rf.position.y=H+.3+.85;rf.castShadow=true;g.add(rf);
   const brick=std({color:0x8a4a3a,roughness:.85});try{phTag(brick,'brick_wall_04',{m:1.5,s:.8,c:.4,n:1})}catch(x){}B(.8,2.4,.55,brick,W-1.2,H+1.1,-D+1.1);for(const dx of[-.18,.18]){const pt=new THREE.Mesh(new THREE.CylinderGeometry(.09,.11,.35,8),std({color:0xa0603a,roughness:.8}));pt.position.set(W-1.2+dx,H+2.45,-D+1.1);g.add(pt)}}
  const wall=(x,z,w,h,y,ry)=>{B(w,h,t,slate,x,y,z,ry);const p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),wallM);p.position.set(x,y,z);p.rotation.y=ry||0;const n=V3(-Math.sin(ry||0)*-1,0,0);g.add(p);return p};
  /* north wall (wardrobe side) */
  {const p=wall(0,-D-t/2,W*2,H+2,H/2-1,0);p.position.z=-D+.01;p.geometry=new THREE.PlaneGeometry(W*2,H);p.position.y=H/2}
  /* east and west walls */
  {const p=wall(W+t/2,0,D*2,H+2,H/2-1,Math.PI/2);p.position.x=W-.01;p.rotation.y=-Math.PI/2;p.geometry=new THREE.PlaneGeometry(D*2,H);p.position.y=H/2}
  {const p=wall(-W-t/2,0,D*2,H+2,H/2-1,Math.PI/2);p.position.x=-W+.01;p.rotation.y=Math.PI/2;p.geometry=new THREE.PlaneGeometry(D*2,H);p.position.y=H/2}
  /* south wall around the window (x .6 centre, 2.4 wide, sill .45, top 2.85) */
  const wx=.6,ww=1.2,s0=.45,s1=2.85;
  const sw=(x0,x1,y0,y1)=>{const w=x1-x0,h=y1-y0,cx=(x0+x1)/2,cy=(y0+y1)/2;B(w,h,t,slate,cx,cy,D+t/2);const p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),wallM);p.position.set(cx,cy,D-.01);p.rotation.y=Math.PI;g.add(p)};
  sw(-W,wx-ww,-2,H);sw(wx+ww,W,-2,H);sw(wx-ww,wx+ww,-2,s0);sw(wx-ww,wx+ww,s1,H);
  /* window frame, mullions, glass, curtains, a little iron balcony */
  const fr=std({color:0xe8e0d0,roughness:.5});B(ww*2+.16,.12,.3,fr,wx,s0,D);B(ww*2+.16,.12,.3,fr,wx,s1,D);B(.1,s1-s0,.16,fr,wx-ww,(s0+s1)/2,D);B(.1,s1-s0,.16,fr,wx+ww,(s0+s1)/2,D);B(.07,s1-s0,.1,fr,wx,(s0+s1)/2,D);
  for(const y of[1.25,2.05])B(ww*2,.05,.08,fr,wx,y,D);
  const glass=new THREE.MeshStandardMaterial({color:0xa8c0ff,transparent:true,opacity:.12,roughness:.05,metalness:.2,depthWrite:false});R.glass=[];
  for(const sx of[-1,1]){const gp=new THREE.Mesh(new THREE.PlaneGeometry(ww-.05,s1-s0-.05),glass);gp.position.set(wx+sx*ww/2,(s0+s1)/2,D);gp.rotation.y=Math.PI;g.add(gp);R.glass.push(gp)}
  const curt=tex(64,128,x=>{const gr=x.createLinearGradient(0,0,64,0);for(let i=0;i<=8;i++)gr.addColorStop(i/8,i%2?'#5a0f22':'#7a1a30');x.fillStyle=gr;x.fillRect(0,0,64,128);x.fillStyle='rgba(255,210,140,.25)';x.fillRect(0,118,64,4)});
  R.curt=[];for(const sx of[-1,1]){const cg=new THREE.PlaneGeometry(.9,2.8,8,1);const pa=cg.attributes.position;for(let i=0;i<pa.count;i++)pa.setZ(i,Math.sin(pa.getX(i)*9)*.06);cg.computeVertexNormals();
    const c=new THREE.Mesh(cg,std({map:curt,roughness:.85,side:THREE.DoubleSide}));c.position.set(wx+sx*(ww+.25),1.75,D-.15);c.rotation.y=Math.PI;g.add(c);R.curt.push(c)}
  const iron=std({color:0x15161a,roughness:.4,metalness:.7});B(ww*2+.4,.05,.05,iron,wx,1.25,D+.75);for(let i=-6;i<=6;i++)B(.03,.8,.03,iron,wx+i*.2,.85,D+.75);B(ww*2+.4,.06,.8,iron,wx,.45,D+.4);
  /* the wardrobe on the north wall, two doors that open like a book */
  const wx0=.6,wz=-D+.2+.38;B(1.8,2.55,.76,darkW,wx0,1.28,wz);B(1.95,.18,.86,woodM,wx0,2.6,wz);B(1.9,.12,.8,woodM,wx0,.06,wz);
  const inM=new THREE.MeshStandardMaterial({color:0x0a0604,roughness:1,side:THREE.BackSide}),noM=new THREE.MeshBasicMaterial({visible:false});const inner=new THREE.Mesh(new THREE.BoxGeometry(1.62,2.3,.6),[inM,inM,inM,inM,noM,inM]);inner.position.set(wx0,1.25,wz+.02);g.add(inner);
  R.doors=[];for(const sx of[-1,1]){const piv=new THREE.Group();piv.position.set(wx0+sx*.86,1.25,wz+.39);g.add(piv);const dIn=std({color:0x120a06,roughness:.9});const d=new THREE.Mesh(new THREE.BoxGeometry(.84,2.3,.05),[woodM,woodM,woodM,woodM,woodM,dIn]);d.position.x=-sx*.42;d.castShadow=true;piv.add(d);
    const pan=new THREE.Mesh(new THREE.BoxGeometry(.6,1.6,.02),darkW);pan.position.set(-sx*.42,.1,.03);piv.add(pan);const knob=new THREE.Mesh(new THREE.SphereGeometry(.035,8,6),std({color:0xc8a050,metalness:.9,roughness:.3}));knob.position.set(-sx*.78,0,.06);piv.add(knob);piv.userData.sx=sx;R.doors.push(piv)}
  R.wardrobe=L(wx0,0,wz);R.wardFront=L(wx0,0,wz+1.1);
  /* hat on a hook by the wardrobe */
  const hatM=std({color:0x2a1838,roughness:.7});const hat=new THREE.Group();const brim=new THREE.Mesh(new THREE.CylinderGeometry(.42,.42,.025,28),hatM);hat.add(brim);
  const cone=new THREE.Mesh(new THREE.ConeGeometry(.2,.62,20,1,true),hatM);cone.position.y=.31;cone.rotation.z=.18;hat.add(cone);const band=new THREE.Mesh(new THREE.CylinderGeometry(.205,.21,.06,20,1,true),std({color:0x8a2040,roughness:.5}));band.position.y=.05;hat.add(band);
  hat.position.set(-.85,1.95,-D+.32);hat.rotation.x=-1.25;g.add(hat);R.hat=hat;B(.06,.06,.18,woodM,-.85,1.9,-D+.12);
  /* bed, quilt, pillow */
  const quilt=tex(128,128,x=>{const c=['#7a2a3a','#c89a5a','#3a5a7a','#e8dcc0','#5a7a4a','#a85a3a'];for(let j=0;j<8;j++)for(let i=0;i<8;i++){x.fillStyle=c[(i*3+j*5)%6];x.fillRect(i*16,j*16,16,16);x.strokeStyle='rgba(40,20,10,.4)';x.strokeRect(i*16+1,j*16+1,14,14)}});
  R.bedP=[B(1.5,.4,2.3,woodM,3.55,.3,-2.6),B(1.5,.9,.1,woodM,3.55,.55,-3.78),B(1.42,.22,2.15,std({map:quilt,roughness:.9}),3.55,.6,-2.58),B(.9,.16,.45,std({color:0xf0ead8,roughness:.9}),3.55,.78,-3.4)];
  /* table, chairs, candle, teapot, the grimoire */
  const tb=new THREE.Mesh(new THREE.CylinderGeometry(.72,.72,.06,28),woodM);tb.position.set(1.4,.76,-.2);tb.castShadow=tb.receiveShadow=true;g.add(tb);R.tableP=[tb,B(.1,.74,.1,darkW,1.4,.38,-.2)];const tfoot=new THREE.Mesh(new THREE.CylinderGeometry(.35,.4,.06,16),darkW);tfoot.position.set(1.4,.03,-.2);g.add(tfoot);R.tableP.push(tfoot);R.chairP=[];
  for(const [cx,cz,ry]of[[.45,-.2,Math.PI/2],[2.35,-.2,-Math.PI/2]]){R.chairP.push(B(.45,.05,.45,woodM,cx,.48,cz));for(const[a,b]of[[-.18,-.18],[.18,-.18],[-.18,.18],[.18,.18]])R.chairP.push(B(.04,.46,.04,darkW,cx+a,.24,cz+b));R.chairP.push(B(.05,.55,.45,woodM,cx+(cx<1.4?-.2:.2),.78,cz))}
  const rug=tex(128,128,x=>{const gr=x.createRadialGradient(64,64,10,64,64,64);gr.addColorStop(0,'#8a2a2a');gr.addColorStop(.6,'#5a1a2a');gr.addColorStop(.62,'#c8a050');gr.addColorStop(.68,'#3a1020');gr.addColorStop(1,'#2a0a18');x.fillStyle=gr;x.fillRect(0,0,128,128)});
  const rg=new THREE.Mesh(new THREE.CircleGeometry(1.6,32),std({map:rug,roughness:.95}));rg.rotation.x=-Math.PI/2;rg.position.set(1.4,.03,-.2);rg.receiveShadow=true;g.add(rg);
  const wax=std({color:0xf2e8d2,roughness:.6,emissive:0x221408});for(const[cx,cz,h]of[[1.25,-.35,.22],[1.6,-.05,.16]]){const c=new THREE.Mesh(new THREE.CylinderGeometry(.035,.04,h,10),wax);c.position.set(cx,.79+h/2,cz);g.add(c);const f=glowSprite(0xffb050,.35,.95);f.position.set(cx,.79+h+.07,cz);g.add(f);const f2=glowSprite(0xffffff,.12,1);f.add(f2);R.flames.push({s:f,y:.79+h+.07,x:cx,z:cz})}
  const pot=new THREE.Mesh(new THREE.SphereGeometry(.13,14,10),std({color:0x3a5a8a,roughness:.3,metalness:.1}));pot.scale.y=.8;pot.position.set(1.7,.9,-.45);g.add(pot);R.pot=pot;
  const book=B(.34,.07,.26,std({color:0x3a1a4a,roughness:.5,emissive:0x2a0a5a,emissiveIntensity:.6}),1.05,.83,0,.3);R.book=book;
  /* the clock wall: seven clocks on the east wall, a grandfather clock by the window */
  const face=(n)=>canvasTex(128,128,x=>{x.fillStyle=['#f4ecd8','#e8dcc0','#f0e6d0','#1a1a22','#efe2c4','#f6f0e0','#e0d2b0'][n%7];x.beginPath();x.arc(64,64,62,0,7);x.fill();x.strokeStyle=n%7===3?'#c8a050':'#3a2a1a';x.lineWidth=3;x.stroke();
    x.fillStyle=n%7===3?'#c8a050':'#2a1a10';x.font='bold 16px Georgia';x.textAlign='center';x.textBaseline='middle';for(let i=1;i<=12;i++){const a=i/12*Math.PI*2-Math.PI/2;x.fillText(['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'][i-1],64+Math.cos(a)*46,64+Math.sin(a)*46)}});
  const rimM=std({color:0x8a6a3a,metalness:.7,roughness:.35});
  [[.4,1.9,.32],[-.9,2.35,.24],[1.3,2.3,.26],[-1.6,1.6,.2],[2.2,1.75,.3],[.1,1.25,.18],[-.5,2.75,.17]].forEach(([z,y,r],i)=>{const cg=new THREE.Group();cg.position.set(W-.06,y,z);cg.rotation.y=-Math.PI/2;g.add(cg);
    const rim=new THREE.Mesh(new THREE.CylinderGeometry(r+.04,r+.04,.06,28),rimM);rim.rotation.x=Math.PI/2;cg.add(rim);const fc=new THREE.Mesh(new THREE.CircleGeometry(r,28),std({map:face(i),roughness:.5}));fc.position.z=.032;cg.add(fc);
    const handM=new THREE.MeshBasicMaterial({color:i%7===3?0xc8a050:0x120a06});const mk=(len,w)=>{const p=new THREE.Group();const h=new THREE.Mesh(new THREE.BoxGeometry(w,len,.01),handM);h.position.y=len/2;p.add(h);p.position.z=.045;cg.add(p);return p};
    const hh=mk(r*.5,.02),mm=mk(r*.78,.014),ss=mk(r*.85,.006);hh.rotation.z=-rand(0,6.28);mm.rotation.z=-rand(0,6.28);ss.rotation.z=-rand(0,6.28);R.clocks.push({h:hh,m:mm,s:ss,rate:1+i*.013})});
  const gc=new THREE.Group();gc.position.set(-W+.45,0,D-.9);g.add(gc);R.gc=gc;const gcase=new THREE.Mesh(new THREE.BoxGeometry(.55,2.25,.42),darkW);gcase.position.y=1.12;gcase.castShadow=true;gc.add(gcase);const gtop=new THREE.Mesh(new THREE.BoxGeometry(.65,.18,.5),woodM);gtop.position.y=2.3;gc.add(gtop);
  const gf=new THREE.Mesh(new THREE.CircleGeometry(.2,24),std({map:face(1),roughness:.5}));gf.position.set(.23,1.95,0);gf.rotation.y=Math.PI/2;gc.add(gf);
  const gw=new THREE.Mesh(new THREE.PlaneGeometry(.32,1.1),glass);gw.position.set(.225,1.05,0);gw.rotation.y=Math.PI/2;gc.add(gw);
  const pend=new THREE.Group();pend.position.set(.15,1.6,0);gc.add(pend);const rod=new THREE.Mesh(new THREE.BoxGeometry(.015,.8,.015),rimM);rod.position.y=-.4;pend.add(rod);const bob=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.02,20),rimM);bob.rotation.z=Math.PI/2;bob.position.y=-.82;pend.add(bob);R.pend=pend;
  /* shelves of books, jars and plants, herbs drying under the beams */
  const shelf=new THREE.Group();shelf.position.set(-W+.25,0,-.3);g.add(shelf);R.shelf=shelf;R.wplants=[];for(let k=0;k<4;k++){const s=new THREE.Mesh(new THREE.BoxGeometry(.4,.04,2),woodM);s.position.set(0,.5+k*.55,0);shelf.add(s);
    let z=-.95;while(z<.9){const w=rand(.05,.11),h=rand(.28,.44);const bk=new THREE.Mesh(new THREE.BoxGeometry(.28,h,w),std({color:[0x5a1a1a,0x1a3a5a,0x3a5a2a,0x6a4a1a,0x3a1a4a,0x8a6a3a][(Math.random()*6)|0],roughness:.7}));bk.position.set(.02,.52+k*.55+h/2,z+w/2);bk.rotation.x=rand(-.05,.05);shelf.add(bk);z+=w+.012;if(Math.random()<.12){const j=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,.18,10),std({color:0x9ad0a0,transparent:true,opacity:.6,roughness:.1}));j.position.set(.02,.61+k*.55,z+.07);shelf.add(j);z+=.16}}}
  const leaf=std({color:0x2a4a22,roughness:.8});for(const px of[wx-.8,wx+.8]){const pt=new THREE.Mesh(new THREE.CylinderGeometry(.13,.1,.22,10),std({color:0xa0502a,roughness:.8}));pt.position.set(px,.58,D-.2);g.add(pt);R.wplants.push(pt);for(let k=0;k<5;k++){const l=new THREE.Mesh(new THREE.IcosahedronGeometry(.12,0),leaf);l.position.set(px+rand(-.1,.1),.75+rand(0,.15),D-.2+rand(-.08,.08));g.add(l);R.wplants.push(l)}}
  for(let k=0;k<9;k++){const hb=new THREE.Mesh(new THREE.ConeGeometry(.08,.35,6),std({color:[0x4a6a2a,0x7a5a2a,0x5a3a5a][k%3],roughness:.9}));hb.position.set(-3.2+k*.8,H-.42,-1.6+(k%2)*.4);hb.rotation.x=Math.PI;g.add(hb)}
  /* no roof found under the flat: give it a building of its own */
  if(base){const fac=std({color:0xd8c8a8,roughness:.85});try{phTag(fac,'plastered_wall_02',{m:3,s:.5,c:.2,n:.8})}catch(x){}B(W*2+.3,fy,D*2+.3,fac,0,-fy/2,0);for(let fl=1;fl<5;fl++)for(let i=-3;i<=3;i++)for(const sz of[-1,1]){const w=new THREE.Mesh(new THREE.PlaneGeometry(.9,1.6),std({color:0x1a1a24,emissive:Math.random()<.35?0xffb060:0x000000,emissiveIntensity:.6}));w.position.set(i*1.2,-fy+fl*3-.6,sz*(D+.16));if(sz<0)w.rotation.y=Math.PI;g.add(w)}}
  /* colliders (walls, wardrobe, bed, table) for the duration of the scene */
  const ox=OPN_F.x,oz=OPN_F.z,top=fy+H+.5;const cb=(x0,x1,z0,z1,h)=>{const b={x0:ox+x0,x1:ox+x1,z0:oz+z0,z1:oz+z1,h:h||top,opn:1};boxes.push(b);try{camWalls.push(b)}catch(x){}R.box.push(b)};
  if(base)cb(-W-.15,W+.15,-D-.15,D+.15,fy-.2);cb(-W-.3,W+.3,-D-.3,-D+.02);cb(-W-.3,W+.3,D-.02,D+.3);cb(-W-.3,-W+.02,-D,D);cb(W-.02,W+.3,-D,D);cb(wx0-.92,wx0+.92,-D,wz+.4,fy+2.6);/* (wardrobe now faces the window) */cb(W-2.6,W-.1,-3.9,-1.45,fy+.9);cb(-W,-W+.48,-1.3,.7,fy+2.6);cb(-W,-W+.75,D-1.2,D-.65,fy+2.4);
  g.traverse(o=>{if(o.isMesh&&!o.material.transparent){o.castShadow=true;o.receiveShadow=true}});
  return R}
function opnRoomOff(){const R=OPN.R;if(!R)return;for(const b of R.box){let i=boxes.indexOf(b);if(i>=0)boxes.splice(i,1);try{i=camWalls.indexOf(b);if(i>=0)camWalls.splice(i,1)}catch(x){}}scene.remove(R.g);OPN.R=null}
/* the floor of the flat is flat, whatever the roof under it does */
{const _ga=groundAt;groundAt=function(x,z,y){const R=OPN.R;if(R&&(y==null||y>R.fy-1.5)){const lx=x-OPN_F.x,lz=z-OPN_F.z;if(Math.abs(lx)<R.W+.25&&Math.abs(lz)<R.D+.25)return R.fy;if(Math.abs(lx)<R.W+.6&&lz>R.D&&lz<R.D+.86)return R.fy+.02}return _ga.apply(this,arguments)}}

/* ---------- grandmother ---------- */
function opnGran(){if(OPN.gran)return OPN.gran;const g=new THREE.Group();const plum=std({color:0x2c1834,roughness:.78,side:THREE.DoubleSide}),wool=std({color:0x6a1a2c,roughness:.95,side:THREE.DoubleSide}),skin=std({color:0xe0bca2,roughness:.6}),hair=std({color:0xd4d0cc,roughness:.55});
  const lathe=(pts,m,seg,ph)=>{const o=new THREE.Mesh(new THREE.LatheGeometry(pts.map(([r,y])=>new THREE.Vector2(r,y)),seg||32,0,ph||Math.PI*2),m);o.castShadow=true;g.add(o);return o};
  /* long plum robe with a little flare and folds */
  {const geo=new THREE.LatheGeometry([[0,0],[.43,0],[.41,.25],[.35,.75],[.27,1.12],[.21,1.3],[.15,1.42],[.07,1.47],[0,1.48]].map(([r,y])=>new THREE.Vector2(r,y)),40);const pa=geo.attributes.position;
    for(let i=0;i<pa.count;i++){const x=pa.getX(i),z=pa.getZ(i),y=pa.getY(i);const a=Math.atan2(z,x),k=1+Math.sin(a*9)*.035*Math.max(0,1-y/1.1);pa.setX(i,x*k);pa.setZ(i,z*k)}geo.computeVertexNormals();const robe=new THREE.Mesh(geo,plum);robe.castShadow=true;g.add(robe)}
  lathe([[.18,1.47],[.27,1.36],[.33,1.18],[.35,1.06],[.3,1.04]],wool,28);
  const neck=new THREE.Mesh(new THREE.CylinderGeometry(.045,.05,.1,10),skin);neck.position.y=1.5;g.add(neck);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.105,20,16),skin);head.scale.set(.95,1.12,1);head.position.y=1.63;g.add(head);
  const hr=new THREE.Mesh(new THREE.SphereGeometry(.113,20,14,0,Math.PI*2,0,Math.PI*.62),hair);hr.position.set(0,1.645,-.012);hr.rotation.x=-.35;g.add(hr);
  const bun=new THREE.Mesh(new THREE.SphereGeometry(.068,14,10),hair);bun.position.set(0,1.73,-.09);g.add(bun);const tie=new THREE.Mesh(new THREE.TorusGeometry(.05,.012,6,18),std({color:0x6a1a2c}));tie.position.set(0,1.71,-.065);tie.rotation.x=1.1;g.add(tie);
  const gm=std({color:0xc8a050,metalness:.85,roughness:.3});for(const sx of[-1,1]){const r=new THREE.Mesh(new THREE.TorusGeometry(.03,.005,6,16),gm);r.position.set(sx*.04,1.645,.098);g.add(r)}
  const arms=[];for(const sx of[-1,1]){const sh=new THREE.Group();sh.position.set(sx*.22,1.38,0);g.add(sh);const sl=new THREE.Mesh(new THREE.ConeGeometry(.085,.58,12,1,true),plum);sl.position.y=-.27;sl.rotation.z=Math.PI;sh.add(sl);
    const hand=new THREE.Mesh(new THREE.SphereGeometry(.042,10,8),skin);hand.position.y=-.6;sh.add(hand);sh.userData={sx,hand};arms.push(sh)}
  const hl=new THREE.Object3D();arms[1].add(hl);hl.position.y=-.62;
  const P0={rest:[[.12,.08],[.12,-.08]],give:[[.12,.08],[-1.1,-.25]],cast:[[-2.3,.35],[-2.3,-.35]]};let pose='rest',fireT=0,fireP=null,t=0;
  const a={g,head,handR:hl,
    setBase(n){pose=/Spell/.test(n)?'cast':'rest'},fire(n,d){fireP='give';fireT=d||1.4},once(){},
    update(dt){t+=dt;if(fireT>0)fireT-=dt;const P=fireT>0?P0[fireP]:P0[pose];arms.forEach((s,i)=>{s.rotation.x=lerp(s.rotation.x,P[i][0]+Math.sin(t*1.3+i)*.03,Math.min(1,dt*4));s.rotation.z=lerp(s.rotation.z,P[i][1]*(i?1:1),Math.min(1,dt*4))});
      head.rotation.y=Math.sin(t*.6)*.12;g.children[0].scale.y=1+Math.sin(t*1.6)*.006}};
  scene.add(g);OPN.gran=a;return a}
function opnGranOff(){if(OPN.gran){scene.remove(OPN.gran.g);OPN.gran=null}}

/* ---------- the scene's lights borrow the lamp pool (no new lights, no shader rebuild) ---------- */
function opnLights(dt){const R=OPN.R;if(!R||!OPN.lit)return;const t=OPN.clk||0;const fl=1+Math.sin(t*13)*.06+Math.sin(t*29)*.04;
  lampLights[0].position.copy(R.L(1.4,1.45,-.2));lampLights[0].color.setHex(0xffa040);lampLights[0].intensity=(OPN.dark?0:1.5*fl);lampLights[0].distance=9;
  lampLights[1].position.copy(R.L(.6,2,3.2));lampLights[1].color.setHex(OPN.green?0x40ffb0:0x7088ff);lampLights[1].intensity=OPN.green?2.2*(0.7+Math.random()*.6):.55;lampLights[1].distance=11;
  lampLights[2].position.copy(R.L(R.W-1.1,1.8,-2.6));lampLights[2].color.setHex(0xff9050);lampLights[2].intensity=OPN.dark?0:.45;lampLights[2].distance=6;
  infernoLight.position.copy(R.L(.6,1.9,2.6));infernoLight.intensity=OPN.purple||0;infernoLight.color.setHex(0xb070ff)}
function opnLightsOff(){OPN.lit=0;for(const l of lampLights){l.color.setHex(0xffb060);l.distance=17}infernoLight.intensity=0;infernoLight.color.setHex(0xff6a20)}

/* ---------- per-frame: clocks, pendulum, candles, curtains, the child's light, controls ---------- */
{const _mt=muTick;muTick=function(dt){_mt(dt);try{opnTick(dt)}catch(x){if(!OPN.err){OPN.err=1;console.warn(x)}}}}
function opnTick(dt){try{if(OPN.tick&&OPN.R&&!OPN.tickL){if(sxLoop('opnTicks','oticks',.2,{fade:1.2,lp:2600}))OPN.tickL=1}else if(!OPN.tick&&OPN.tickL){OPN.tickL=0;sxStop('opnTicks',.06)}}catch(x){}OPN.clk=(OPN.clk||0)+dt;const time=OPN.clk;const R=OPN.R;{const K=OPN.fox;if(K&&K.anim&&K.g.visible&&(CS.active||!OPN.chase)){K.fe.t+=dt;try{K.anim(K.fe,dt,0,0)}catch(x){}}}if(OPN.on)try{for(const w of PB.walls)w.visible=false}catch(x){}if(OPN.on!==OPN.pbOn){OPN.pbOn=OPN.on;try{for(const w of PB.walls)w.visible=!OPN.on}catch(x){}}if(OPN.gran)try{OPN.gran.update(dt)}catch(x){}if(R){opnLights(dt);if(OPN.tick){OPN.tt=(OPN.tt||0)+dt;if(OPN.tt>=1){OPN.tt-=1;OPN.tk=!OPN.tk;}
    for(const c of R.clocks){c.s.rotation.z-=dt*Math.PI*2/60*c.rate*60/60*6;c.m.rotation.z-=dt*.0017*c.rate;c.h.rotation.z-=dt*.00015}R.pend.rotation.x=Math.sin(time*Math.PI)*.22}
    for(const f of R.flames){const bend=OPN.bend||0;f.s.position.set(f.x+bend*.05,f.y+Math.sin(time*17+f.x)*.01,f.z+bend*.12);f.s.scale.setScalar((OPN.dark?0:.35)*(OPN.frozenF?1:1+Math.sin(time*23+f.z)*.12))}
    for(const c of R.curt){c.rotation.x=OPN.wind?Math.sin(time*9+c.position.x)*.25-OPN.wind*.6:Math.sin(time*.7+c.position.x)*.02}
    if(OPN.door!=null)R.doors.forEach(d=>{const v=d.userData.sx>0?OPN.door:(OPN.doorL!=null?OPN.doorL:OPN.door);d.rotation.y=lerp(d.rotation.y,d.userData.sx*v,Math.min(1,dt*6))})}
  if(OPN.light){const L=OPN.light;const p=OPN.lightAt||headOf(P.pos,.62).addScaledVector(V3(Math.sin(P.face),0,Math.cos(P.face)),.22);L.position.lerp(p,Math.min(1,dt*10));const fk=OPN.lightFlick?(.4+Math.random()*.6):1;L.scale.setScalar(.55*fk+Math.sin(time*5)*.04);L.material.opacity=.95*fk;
    if(Math.random()<.25)SP.emit(L.position.clone(),{n:1,c0:0xfff4d8,c1:0xb58cff,speed:.3,up:.4,life:.6,s0:.12,s1:.01})}
  if(OPN.child){P.flying=false;camDist=Math.min(camDist,OPN.street?6:3.4);if(OPN.R&&!OPN.street){P.pos.x=clamp(P.pos.x,OPN_F.x-OPN.R.W+.35,OPN_F.x+OPN.R.W-.35);P.pos.z=clamp(P.pos.z,OPN_F.z-OPN.R.D+.35,OPN_F.z+OPN.R.D-.4)}}
  if(OPN.freeze)for(const e of enemies)if(!e.dead&&!e.def.boss)removeEnemy(e);
  if(OPN.hint)opnHintTick(dt);if(OPN.chase)opnChaseTick(dt)}
/* while she is seven: walk, look, use. No spells, no jumping, no broom */
addEventListener('keydown',e=>{if(!OPN.child)return;if(e.code==='Space'&&OPN.street)return;if(self.KSON&&(e.code==='Digit1'||e.code==='Numpad1'))return;if(/^(Digit|Numpad)\d$/.test(e.code)||['Space','KeyF','KeyR','KeyQ','KeyG','KeyX','KeyZ','KeyC','KeyV','KeyT','Tab'].includes(e.code)){e.stopImmediatePropagation();e.preventDefault()}},true);
addEventListener('pointerdown',e=>{if(!OPN.child)return;if(e.target===renderer.domElement&&e.button!==2&&e.pointerType==='mouse'){e.stopImmediatePropagation()}},true);
{const _ue=updateEnemies;updateEnemies=function(dt){if(OPN.freeze&&MODE!=='open')return;if(OPN.chase)spawnT=Math.max(spawnT,1);return _ue.apply(this,arguments)}}

/* ---------- 1. cold open ---------- */
function opnSetChild(on){OPN.child=on?1:0;try{W.g.scale.setScalar(on?.62:1)}catch(x){}if(on){OPN.camD=OPN.camD||camDist;camDist=3.2}else if(OPN.camD){camDist=OPN.camD;OPN.camD=0}
  try{W.g.traverse(o=>{if(o.isMesh&&/hat|brim/i.test(o.name+(o.material&&o.material.name||'')))o.visible=!on})}catch(x){}}
/* the hat goes on the head of the model you actually see (the swapped GLB), not on the hidden rig's head that sits at her neck */
function opnGranHat(G){const e=G&&G.g&&G.g.userData.gs;const hb=e&&!e.pending&&e.tb&&(e.tb.Head||e.tb.head||e.tb.mixamorigHead);const v=V3();
  if(hb){/* the head bone sits at the base of the skull: the hat goes on the crown of the head (HeadTop_End when the rig has it), never down at the neck */let tb=null;(e.T||G.g).traverse(o=>{if(!tb&&o.isBone&&/headtop/i.test(o.name))tb=o});const fy=G.g.position.y;hb.getWorldPosition(v);if(tb){const t=V3();tb.getWorldPosition(t);v.y=Math.max(t.y-.02,v.y+.18)}else v.y+=Math.max(.28,(v.y-fy)*.15);return v}G.head.getWorldPosition(v);return v.add(V3(0,.16,0))}
/* the smoke takes her: it coils up around her, thickens, and she fades into it instead of blinking out */
function opnGranSwallow(G,q){q=Math.min(1,Math.max(0,q));if(!G.swl){G.swl={y:G.g.position.y,m:[]};G.g.traverse(o=>{if(!o.isMesh||!o.material)return;const arr=Array.isArray(o.material)?o.material:[o.material];
    const nm=arr.map(m=>{const c=m.clone();c.transparent=true;c.depthWrite=true;G.swl.m.push(c);return c});o.material=Array.isArray(o.material)?nm:nm[0]})}
  const op=Math.max(0,1-Math.pow(q,1.4)*1.05);for(const m of G.swl.m){m.opacity=op;if(m.emissive)m.emissive.setRGB(.06*q,.0,.09*q)}G.g.position.y=G.swl.y-q*q*.22;
  const c=G.g.position;const n=q<1?7:40;for(let i=0;i<n;i++){const a=Math.random()*6.283,r=.25+Math.random()*.45*(1-q*.5),h=Math.random()*1.8;
    SM.emit(V3(c.x+Math.cos(a)*r,c.y+h,c.z+Math.sin(a)*r),{c0:0x0a0712,c1:0x010104,s0:.6+q,s1:2.2+q*2,life:1.2+q,a:.55+q*.35,speed:.6,up:1.2})}
  if(Math.random()<.4)SP.emit(V3(c.x,c.y+rand(.6,1.6),c.z),{n:3,c0:0xc8a0ff,c1:0x301050,speed:1.4,life:.8,s0:.12,s1:.02})}
function opnGranHands(G){const e=G&&G.g&&G.g.userData.gs;try{const a=V3(),b=V3();e.tb.LeftHand.getWorldPosition(a);e.tb.RightHand.getWorldPosition(b);const m=a.add(b).multiplyScalar(.5);m.addScaledVector(V3(Math.sin(G.g.rotation.y),0,Math.cos(G.g.rotation.y)),.12);return m}catch(x){return headOf(G.g.position,.95).addScaledVector(V3(Math.sin(G.g.rotation.y),0,Math.cos(G.g.rotation.y)),.3)}}
function opnCold(next){opnCSS();const R=opnRoom(),G=opnGran();OPN.on=1;OPN.freeze=1;OPN.lit=1;OPN.tick=1;OPN.bend=0;OPN.wind=0;OPN.dark=0;OPN.green=0;OPN.purple=0;OPN.door=0;document.body.classList.add('opnHide');
  for(const e of enemies.slice())removeEnemy(e);bossTimer=Math.max(bossTimer,9999);try{sxLoop('opnLull','lullaby',.22,{fade:2})}catch(x){}
  const gp=R.L(2.75,0,-.4);G.g.position.copy(gp);G.g.rotation.y=-Math.PI/2;G.setBase('Idle_Loop');P.pos.copy(R.L(-1.2,0,2.4));P.face=Math.atan2(gp.x-P.pos.x,gp.z-P.pos.z);yaw=P.face+Math.PI;opnSetChild(true);
  const win=R.L(.6,1.6,4),out=d=>R.L(.6,1.7,4+d);
  /* "Ten years ago" on black, like "Tonight", then a quicker glide to the lit window and inside */
  opnBlack(true,0);try{opnCardShow('','<span style="font-size:.34em;letter-spacing:.5em">Ten years ago</span>','',0)}catch(x){}
  /* the card stays up for a fixed 2.4 real seconds (not game time: a busy first frame must not stretch the black), and it only
     goes away when the first shot is on screen; the camera already waits outside, at the first shot's spot */
  camera.position.copy(out(18).add(V3(-4,2.6,0)));camera.lookAt(win);
  setTimeout(()=>{if(OPN.ab)return;playCutscene([
    /* from the river side, the camera drifts to one lit window under the rooftops, and through it */
    {dur:1.7,fov:46,cut:true,snap:true,cam:k=>{const e=k*(2-k);return{pos:out(18-e*8).add(V3(-4+e*4,2.6-e*2,0)),look:win}},onStart:()=>{requestAnimationFrame(()=>requestAnimationFrame(()=>{opnBlack(false,.8);try{$('opnCard').classList.remove('on')}catch(x){}}));sx('wind',.35)}},
    {dur:1.4,fov:50,cam:k=>{const e=k*k*(3-2*k);return{pos:lerpV(out(10),R.L(.4,1.7,2.4),e),look:lerpV(win,R.L(1.4,1.1,-.6),e)}}},
    {who:'Grandma',text:'Maëlle. Come here, little one. I have something for you.',cam:()=>({pos:R.L(2.6,1.55,.9),look:headOf(P.pos,.8)}),onStart:()=>{try{G.fire('Interact',1.4)}catch(x){}}}
  ],()=>{opnHint('Go to Grandma',()=>P.pos.distanceTo(G.g.position)<1.9,()=>opnGift(next));try{x5Hint(isTouch?'Go to Grandma':'Go to Grandma|WASD or arrows to move')}catch(x){}})},2400)}
/* a hint that turns into "E · action" when you are close enough, and fires once */
function opnHint(label,near,fn){OPN.hint={label,near,fn,t:0,last:''}}
function opnHintTick(dt){const H=OPN.hint;if(!H||CS.active)return;H.t+=dt;const ok=H.near();/* no E: walking there is enough */if(ok&&!H.key){OPN.hint=null;try{x5Hint('')}catch(x){}H.fn();return}const txt=ok?(isTouch?'Tap · ':'E · ')+H.label:(H.t<8&&!isTouch?H.label+'|WASD or arrows to move':H.label);
  if(txt!==H.last||ok!==H.ok){H.last=txt;H.ok=ok;try{x5Hint(txt,ok?()=>{if(OPN.hint!==H)return;OPN.hint=null;x5Hint('');H.fn()}:null)}catch(x){}}
  if(H.t>26){OPN.hint=null;try{x5Hint('')}catch(x){}H.fn()}}
function lerpV(a,b,k){return a.clone().lerp(b,k)}
function opnGift(next){const R=OPN.R,G=OPN.gran;const mid=()=>P.pos.clone().lerp(G.g.position,.5);
  G.g.rotation.y=Math.atan2(P.pos.x-G.g.position.x,P.pos.z-G.g.position.z);P.face=Math.atan2(G.g.position.x-P.pos.x,G.g.position.z-P.pos.z);
  playCutscene([
    {dur:2.8,fov:38,cut:true,cam:k=>{const m=mid(),s=V3(G.g.position.z-P.pos.z,0,-(G.g.position.x-P.pos.x)).normalize();return{pos:m.clone().addScaledVector(s,1.6).add(V3(0,.95+k*.1,0)),look:m.clone().add(V3(0,.85,0))}},
      onStart:()=>{try{G.fire('Interact',1.6)}catch(x){}after(.7,()=>{const L=glowSprite(0xfff0c8,.1,1);const hp=opnGranHands(G);L.position.copy(hp);scene.add(L);OPN.light=L;OPN.lightAt=hp.clone().lerp(headOf(P.pos,.6),.35);try{sx('ogift',.6,null,{wet:.25})}catch(x){}
        SP.emit(L.position.clone(),{n:30,c0:0xffffff,c1:0xb58cff,speed:1.2,life:.8,s0:.25,s1:.02});after(.9,()=>{OPN.lightAt=null;try{sx('olightborn',.35,null,{rate:.9})}catch(x){}})})}},
    {who:'Grandma',text:'Your very first light. Hold it close, and never let it go out.',cam:()=>({pos:headOf(P.pos,1.3).addScaledVector(V3(Math.sin(P.face),0,Math.cos(P.face)),-1.1),look:headOf(G.g.position,1.25)})},
    {who:'@',text:'It\'s warm!',cam:()=>({pos:headOf(G.g.position,1.2).addScaledVector(V3(Math.sin(P.face),0,Math.cos(P.face)),-.4).add(V3(.3,0,0)),look:headOf(P.pos,.6)})},
    {who:'Grandma',text:'It always finds its way home. Just like you.',cam:()=>({pos:R.L(.2,1.5,1.6),look:mid().add(V3(0,.9,0))})}
  ],()=>after(.8,()=>opnStop(next)))}
/* the clocks stop */
function opnStop(next){const R=OPN.R,G=OPN.gran;const pc=V3(OPN_F.x-6,-2.3,4);OPN.pc=pc;
  playCutscene([
    {dur:3.4,fov:34,cut:true,cam:k=>({pos:R.L(R.W-1.9-k*.3,1.95,.4),look:R.L(R.W,2,.4)}),onStart:()=>{after(1.6,()=>{OPN.tick=0;R.pend.userData.stop=1;try{sxStop('opnLull',.15)}catch(x){}try{sx('oclockstop',1)}catch(x){}})}},
    {dur:2.6,fov:30,cut:true,cam:k=>({pos:R.L(1.0,1.15,-.9),look:R.L(1.4,1.0,-.2)}),onStart:()=>{OPN.frozenF=1},update:(dt,k)=>{OPN.bend=Math.min(1,k*1.6)}},
    {who:'Grandma',text:'...No. Not tonight. Not her.',cam:()=>({pos:headOf(G.g.position,1.45).add(V3(.9,0,1.2)),look:headOf(G.g.position,1.45)}),onStart:()=>{G.g.rotation.y=0;G.setBase('Idle_Loop')}},
    /* out of the window: the Seine boils green, something made of smoke climbs out of it */
    {dur:5.2,fov:52,cut:true,cam:k=>({pos:R.L(.3,1.55,2.3+k*.6),look:V3(pc.x,lerp(2,10,k),pc.z+6)}),onStart:()=>{OPN.green=1;OPN.wind=.3;sx('oriverboil',1);sx('thunder',.3);P.shake=.6;const F=xcFig(3.2);F.g.position.set(pc.x,pc.y-3,pc.z+2);F.set('king');F.cyc=0;OPN.fig=F},
      update:(dt,k)=>{const F=OPN.fig;if(F){F.tick(dt);F.g.position.y=lerp(pc.y-3,pc.y+13,k*k*(3-2*k));F.g.scale.setScalar(3.2+k*1.4)}for(let i=0;i<3;i++)SP.emit(V3(pc.x+rand(-14,14),-2.2,pc.z+rand(-6,6)),{n:1,c0:0xb0ffe0,c1:0x20a070,speed:1.5,up:3,life:.8,s0:.5,s1:.05});
        if(Math.random()<.6)SM.emit(V3(pc.x+rand(-4,4),pc.y+rand(0,8)*k,pc.z+rand(-2,4)),{c0:0x0c1e22,c1:0x010304,s0:3,s1:9,life:2.4,a:.75,up:2,speed:1})}},
    {who:'Grandma',text:'Maëlle. The wardrobe. Now. Whatever you hear, you keep that light burning.',cam:()=>({pos:headOf(G.g.position,1.4).add(V3(-1,0,-1.4)),look:headOf(P.pos,.7)}),
      onStart:()=>{/* no hat on Grandma: it stays on the ottoman */OPN.hatOn=0;G.g.rotation.y=Math.atan2(P.pos.x-G.g.position.x,P.pos.z-G.g.position.z)}}
  ],()=>{OPN.door=1.25;try{sx('ocreak',.8)}catch(x){}OPN.wind=.5;P.shake=.4;opnHint('Hide in the wardrobe',()=>P.pos.distanceTo(R.wardFront)<1.5,()=>opnCloset(next));try{sxLoop('opnRumble','wind',.5,{fade:1})}catch(x){}
    OPN.panic=setInterval(()=>{if(!OPN.R)return clearInterval(OPN.panic);P.shake=Math.max(P.shake||0,.25);if(OPN.fig)OPN.fig.tick(.1);SM.emit(R.L(rand(-.4,1.6),rand(1,2.6),3.8),{c0:0x0c1e22,c1:0x010304,s0:.6,s1:2.2,life:1.4,a:.5,speed:.6});if(Math.random()<.2)sx('thunder',.25)},100)})}
/* inside the wardrobe: the whole fight through a crack between two doors */
function opnCloset(next){const R=OPN.R,G=OPN.gran;clearInterval(OPN.panic);opnSetChild(false);OPN.child=0;W.g.visible=false;P.pos.copy(R.L(.6,-30,-3.4));OPN.lightAt=R.L(.6,.78,-3.12);OPN.door=.62;OPN.doorL=-.12;
  G.g.position.copy(R.L(.6,0,2.7));G.g.rotation.y=0;const hatP=()=>{try{return opnGranHat(G)}catch(x){return headOf(G.g.position,1.62)}};const eye=R.L(.6,1.05,-3.45),tgt=R.L(.77,1.3,3.6);
  const slit=k=>({pos:eye.clone().add(V3(Math.sin(time*.7)*.01,Math.sin(time*1.1)*.006,0)),look:tgt.clone().add(V3(Math.sin(k*2)*.06,0,0))});
  const F=OPN.fig;if(F){F.g.position.set(R.L(.6,0,0).x,R.fy+1.8,R.L(0,0,9.5).z);F.g.scale.setScalar(3.4);F.set('king')}
  W.broom.visible=false;
  playCutscene([
    {dur:3.4,fov:40,cut:true,snap:true,cam:slit,onStart:()=>{try{sxStop('opnRumble',.3)}catch(x){}sx('heart',.5);OPN.lightFlick=0;try{G.setBase('Spell_Simple_Idle_Loop')}catch(x){}OPN.purple=2.2},update:(dt)=>{if(F)F.tick(dt);if(OPN.hatOn)R.hat.position.copy(hatP())}},
    {who:'The Crown',text:'Hello, old witch. You kept me waiting a very long time.',cam:slit,update:(dt)=>{if(F)F.tick(dt);if(OPN.hatOn)R.hat.position.copy(hatP())}},
    {who:'Grandma',text:'You can\'t have her. You can\'t have any of them.',cam:slit,update:(dt)=>{if(F)F.tick(dt);if(OPN.hatOn)R.hat.position.copy(hatP())}},
    {who:'The Crown',text:'All of them... all of them will be mine.',cam:slit,onStart:()=>{try{if(F)F.set('claw')}catch(x){}P.shake=.5;OPN.purple=3.2},update:(dt)=>{if(F)F.tick(dt);if(OPN.hatOn)R.hat.position.copy(hatP())}},
    {dur:3.6,fov:40,cam:slit,onStart:()=>{sx('owinburst',1);sx('impact',.45);P.shake=1.6;OPN.wind=1;for(const gl of R.glass)gl.visible=false;SP.emit(R.L(.6,1.6,3.9),{n:160,c0:0xffffff,c1:0x9ab8ff,speed:9,life:1,s0:.25,s1:.02});
        if(F){F.set('claw');F.burst(2)}OPN.purple=6;opnFlash(350,'#c8a8ff')},
      update:(dt,k)=>{if(F){F.tick(dt);F.g.position.lerp(R.L(.6,1.4,4.4),Math.min(1,dt*1.5))}if(OPN.hatOn)R.hat.position.copy(hatP());for(let i=0;i<4;i++)SM.emit(R.L(rand(-1,2.2),rand(.3,2.8),rand(1.5,4)),{c0:0x0c1e22,c1:0x010304,s0:1.5,s1:5,life:1.6,a:.8,speed:2.5});
        OPN.purple=k<.55?6*(1-k):0;if(k>.18&&k<.62&&G.g.visible)opnGranSwallow(G,(k-.18)/.44);if(k>.62&&G.g.visible){G.g.visible=false;opnGranSwallow(G,1);OPN.hatOn=0;sx('osmoke',.95);OPN.dark=1;OPN.green=0;OPN.lightFlick=1}}},
    {dur:4,fov:40,cam:slit,onStart:()=>{xcFigOff();OPN.fig=null;OPN.wind=.2;sx('heart',.35)},update:(dt,k)=>{if(Math.random()<.3)SM.emit(R.L(rand(-1,2),rand(.2,2),rand(1,3.6)),{c0:0x101418,c1:0x020304,s0:1,s1:3,life:2,a:.35*(1-k),speed:.3});OPN.lightFlick=k<.7}},
    {who:'@',text:'...Grandma?',cam:slit,onStart:()=>{OPN.lightFlick=0}}
  ],()=>opnMemory(next))}

/* ---------- 2. she remembers: the light in the child's hands fills the screen and the whole film plays as her memory ---------- */
function opnMemory(next){const R=OPN.R,cv=renderer.domElement;const lt=OPN.lightAt?OPN.lightAt.clone():R.L(.6,.78,-3.12);const eye=R.L(.6,1.05,-3.45);
  cv.style.transition='filter 2.6s ease-in';try{sx('olightborn',.8,null,{rate:.85})}catch(x){}try{sx('riser',.6,null,{rate:.7})}catch(x){}
  playCutscene([{dur:2.8,fov:40,cut:true,cam:k=>{const e=k*k*(3-2*k);return{pos:eye.clone().lerp(lt.clone().add(V3(0,.12,.25)),e*.85),look:R.L(.6,1.3,3.6).lerp(lt,Math.min(1,e*1.6))}},
    onStart:()=>{OPN.lightFlick=0;requestAnimationFrame(()=>{cv.style.filter='sepia(.85) saturate(.7) brightness(1.9) contrast(.85) blur(1.5px)'});after(1.7,()=>opnFlash(1600,'#fff2d6'))},
    update:(dt,k)=>{if(OPN.light)OPN.light.scale&&OPN.light.scale.setScalar(1+k*3)}}],
  ()=>{OPN.tick=0;OPN.door=0;OPN.doorL=null;if(OPN.light){scene.remove(OPN.light);OPN.light=null}opnGranOff();opnLightsOff();P.pos.copy(R.L(0,-40,0));W.g.visible=false;
    playFilm(()=>{cv.style.transition='none';cv.style.filter='';opnBlack(true,0);try{opnCardShow('','<span style="font-size:.34em;letter-spacing:.5em">Tonight</span>','',2.2)}catch(x){}after(2.4,()=>opnRoof(next))},{xfade:true});
    setTimeout(()=>{cv.style.transition='none';cv.style.filter='';opnBlack(true,0)},1400)})}
/* ---------- 2. the crane out of the window and the title ---------- */
function opnTitle(next){const R=OPN.R;W.g.visible=false;OPN.door=1.2;OPN.doorL=null;OPN.light&&(scene.remove(OPN.light),OPN.light=null);OPN.dark=1;OPN.wind=.35;opnGranOff();P.pos.copy(R.L(0,-40,0));
  const eif=V3(EIFFEL.x,48,EIFFEL.z);
  playCutscene([{dur:11,fov:50,cut:true,snap:true,cam:k=>{const e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;const a=R.L(.6,1.35,1.2),b=R.L(.6,1.8,6),c=V3(OPN_F.x-10,R.fy+46,OPN_F.z+58);
      const p=k<.25?lerpV(a,b,k/.25):lerpV(b,c,Math.min(1,(e-.06)/.94));const lk=k<.25?R.L(.6,1.2,5):lerpV(R.L(.6,1.2,12),eif,Math.min(1,(k-.25)/.5));return{pos:p,look:lk}},
    onStart:()=>{opnBlack(false,1.6);sx('riser',.8,null,{rate:.8});after(2.6,()=>opnCardShow('','<span style="font-size:.32em;letter-spacing:.45em">Ten years later</span>','',2.6));after(6,()=>{sx('unveil',1);opnCardShow('a Paris night','SORCIÈRE','The night the clocks stopped',4.6)})}}],
    ()=>{opnLightsOff();OPN.door=0;opnFilm(next)})}

/* ---------- 3. the film, cut to its last act ---------- */
function opnFilm(next){OPN.tick=0;try{playFilm(()=>opnRoof(next),{from:60.6,to:87.6});setTimeout(()=>opnBlack(true,0),900)}catch(x){opnRoof(next)}}

/* ---------- 4. tonight: the clocks stop again, a masked fox steals the page ---------- */
const OPN_ROUTE=[[-62,-50],[-78,-64],[-95,-80],[-110,-105],[-118,-125],[-124,-136]];
function opnRoutePts(){const fx=OPN_F.x;return[[fx-3,-(RIVER+.35)],[fx-22,-13],[Math.min(fx-40,-88),-14],[-106,-19],[-111,-40],[-114,-70],[-117,-98],[-121,-120],[-124,-136]]}
function opnRoute(){const RT=opnRoutePts();const out=[];for(let s=0;s<RT.length-1;s++){const[a,b]=RT[s],[c,d]=RT[s+1];const L=Math.hypot(c-a,d-b),n=Math.max(1,Math.round(L/6));for(let i=0;i<n;i++){const x=a+(c-a)*i/n,z=b+(d-b)*i/n;out.push(V3(x,groundAt(x,z),z))}}
  const e=RT[RT.length-1];out.push(V3(e[0],groundAt(e[0],e[1]),e[1]));return out}
function opnRoof(next){opnSetChild(false);W.g.visible=true;OPN.freeze=1;OPN.dark=0;document.body.classList.add('opnHide');const RR=OPN.R;const st=RR?RR.L(.6,0,RR.D+.42):V3(OPN_F.x+1.5,0,OPN_F.z+2.5);st.y=groundAt(st.x,st.z,999);P.pos.copy(st);P.vy=0;P.onGround=true;
  const route=opnRoute();OPN.route=route;const h0=route[0].clone();h0.y=.62;route[0].y=.62;P.face=Math.atan2(h0.x-P.pos.x,h0.z-P.pos.z);yaw=P.face+Math.PI;
  const K=opnFox();K.g.position.copy(h0);K.g.rotation.y=Math.atan2(P.pos.x-h0.x,P.pos.z-h0.z);K.g.visible=true;const pg=OPN.page;
  const f=()=>V3(Math.sin(P.face),0,Math.cos(P.face)),r=()=>V3(Math.cos(P.face),0,-Math.sin(P.face));
  const tolls=n=>{for(let i=0;i<n;i++)after(i*.85,()=>{try{sx('toll',.7-i*.08,null,{rate:.94})}catch(x){}})};
  playCutscene([
    {dur:3.2,fov:40,cut:true,snap:true,cam:k=>({pos:headOf(P.pos,1.9).addScaledVector(r(),2.8-k*.4).addScaledVector(f(),1.4),look:headOf(P.pos,1.45)}),onStart:()=>{opnBlack(false,1.6);tolls(4);P.heroAnim='Idle_Loop'}},
    {who:'@',text:'Four... five...',cam:k=>RR?({pos:RR.L(2.05,2.15,RR.D+.55),look:RR.L(0,1.85,RR.D+3.2)}):({pos:headOf(P.pos,1.6).addScaledVector(r(),2.2).addScaledVector(f(),.9),look:headOf(P.pos,1.5).addScaledVector(f(),6)}),onStart:()=>{after(.6,()=>{try{noise(.12,.04,500)}catch(x){}})}},
    {dur:2.6,fov:42,cut:true,cam:k=>({pos:headOf(P.pos,1.3+k*.05).addScaledVector(f(),1.7-k*.12).addScaledVector(r(),.38),look:headOf(P.pos,1.55).addScaledVector(f(),.2)}),onStart:()=>{P.heroAnim='Spell_Simple_Idle_Loop';OPN.watch=opnWatch();scene.add(OPN.watch)},
      update:()=>{const w=OPN.watch;if(!w)return;w.position.copy(headOf(P.pos,1.22).addScaledVector(f(),.36));w.rotation.set(-.52,P.face,0,'YXZ')}},
    {who:'@',text:'The bells stopped. Grandma\'s watch stopped. Every clock in Paris... just like that night.',cam:witchShot(1,3.4,2),onStart:()=>{if(OPN.watch){scene.remove(OPN.watch);OPN.watch=null}P.heroAnim=null}},
    /* across the rooftops: a white mask. Maëlle calls out to her; the fox laughs */
    {dur:3.2,fov:44,cut:true,cam:k=>{const d=V3(P.pos.x-K.g.position.x,0,P.pos.z-K.g.position.z).normalize(),sd=V3(d.z,0,-d.x);return{pos:headOf(K.g.position,1.0-k*.2).addScaledVector(d,-3.2).addScaledVector(sd,1.6),look:headOf(K.g.position,1.5).lerp(headOf(P.pos,1),.35+k*.3)}},onStart:()=>{if(OPN.page)OPN.page.visible=false;K.g.rotation.y=Math.atan2(P.pos.x-K.g.position.x,P.pos.z-K.g.position.z)}},
    {who:'@',text:'Hey! You, in the mask! Who are you? What do you know about the clocks?',cam:k=>({pos:headOf(K.g.position,2.55).addScaledVector(V3(P.pos.x-K.g.position.x,0,P.pos.z-K.g.position.z).normalize(),3.6).add(V3(.9,0,0)),look:headOf(K.g.position,2.3)})},
    {who:'Hakuko',text:'Haha! Look at you. The granddaughter of that pitiful old woman. My master fed on her light until there was nothing left.',cam:k=>({pos:headOf(K.g.position,2.6).addScaledVector(V3(P.pos.x-K.g.position.x,0,P.pos.z-K.g.position.z).normalize(),3.2).add(V3(-.6,0,0)),look:headOf(K.g.position,2.4)})},
    {who:'Hakuko',text:'Enjoy your little illusion prison, witch. Nobody ever leaves it.',cam:k=>({pos:headOf(K.g.position,2.6).addScaledVector(V3(P.pos.x-K.g.position.x,0,P.pos.z-K.g.position.z).normalize(),3.2).add(V3(-.6,0,0)),look:headOf(K.g.position,2.4)})},
    {who:'@',text:'Your master...? The Crown? Wait! Tell me what happened to her!',cam:witchShot(1,3.6,2)},
    /* she vaults the rail: fifteen metres down, the broom flares under her at the last instant */
    {dur:1.05,fov:46,cut:true,cam:k=>({pos:RR?RR.L(1.25,1.5-k*.2,RR.D-1.7):headOf(P.pos,2.4).addScaledVector(f(),-3),look:headOf(P.pos,.9)}),
      onStart:()=>{const a=P.pos.clone(),b=V3(P.pos.x+Math.sin(P.face)*4,0,-(RIVER+6.5));b.y=groundAt(b.x,b.z);OPN.leap={a,b,t:0};P.heroAnim='Jump_Loop';try{sfx.jump()}catch(x){}sx('oleap',.9);try{K.g.position.copy(OPN.route[1])}catch(x){}},update:dt=>opnLeapUpd(dt)},
    /* under the plane trees: she drops through the leaves, the broom flares, she lands running */
    {dur:1.8,fov:58,cut:true,cam:k=>{const L=OPN.leap,b=L?L.b:P.pos,n=OPN.route&&OPN.route[1]?V3(OPN.route[1].x-b.x,0,OPN.route[1].z-b.z).normalize():r();return{pos:V3(b.x,b.y+1.15,b.z).addScaledVector(n,4.4-k*.5),look:headOf(P.pos,1.1)}},update:dt=>opnLeapUpd(dt)}
  ],()=>{document.body.classList.remove('opnHide');P.vy=0;P.onGround=true;const R1=OPN.route[2]||OPN.route[1];P.face=Math.atan2(R1.x-P.pos.x,R1.z-P.pos.z);yaw=P.face+Math.PI;opnChase(next)});void pg}
function opnLeapUpd(dt){const L=OPN.leap;if(!L)return;L.t+=dt;const e=Math.min(1,L.t/1.75);P.pos.lerpVectors(L.a,L.b,e);P.pos.y=lerp(L.a.y,L.b.y,e*e)+Math.sin(e*Math.PI)*2.2;
  if(e>.8&&!L.fl){L.fl=1;SM.emit(headOf(L.b,.3),{n:14,c0:0x3a3050,c1:0x0c0a14,s0:.8,s1:2.6,life:1,a:.5,speed:2.4,flat:true});SP.emit(headOf(L.b,.6),{n:50,c0:0xffffff,c1:0x7a40ff,speed:6,life:.7});for(let i=0;i<14;i++)SP.emit(headOf(P.pos,2.5).add(V3(rand(-1.5,1.5),rand(0,2),rand(-1.5,1.5))),{n:1,c0:0x6ab04a,c1:0x2a5a2a,speed:1.5,life:1.4,s0:.18,s1:.05});try{sfx.fly()}catch(x){}}
  if(e>=1&&!L.land){L.land=1;P.heroAnim=null;P.shake=Math.max(P.shake||0,.35);try{sfx.land?sfx.land():tone(90,.18,'sine',.08)}catch(x){}}}
/* Hakuko for the chase: the boss model, no AI, a golden page in her paw */
function opnFox(){if(OPN.fox)return OPN.fox;let m=null;try{m=ETYPES.kitsune.build()}catch(x){}if(!m){const g=new THREE.Group();const b=new THREE.Mesh(new THREE.ConeGeometry(.4,1.7,10),std({color:0xf4f2f4}));b.position.y=.85;g.add(b);m={g,body:g,anim:null}}
  scene.add(m.g);m.fe={m,t:0,dead:false,busy:0,atk:0,flash:0,def:ETYPES.kitsune,type:'kitsune',pos:m.g.position};const page=new THREE.Mesh(new THREE.PlaneGeometry(.32,.42),new THREE.MeshBasicMaterial({color:0xfff0c0,side:THREE.DoubleSide,transparent:true,opacity:.95}));
  const gl=glowSprite(0xffd070,1.3,.8);page.add(gl);m.g.add(page);page.position.set(.45,1.5,.35);OPN.page=page;OPN.fox=m;return m}
/* grandmother's pocket watch: gold case, white face, hands frozen at four */
function opnWatch(){const g=new THREE.Group();const gold=std({color:0xd8b060,metalness:.9,roughness:.28,emissive:0x2a1a04});
  const c=new THREE.Mesh(new THREE.CylinderGeometry(.055,.055,.016,24),gold);c.rotation.x=Math.PI/2;g.add(c);const face=new THREE.Mesh(new THREE.CircleGeometry(.047,24),new THREE.MeshBasicMaterial({color:0xfff6e0}));face.position.z=.009;g.add(face);
  const hd=(l,w,a)=>{const h=new THREE.Mesh(new THREE.PlaneGeometry(w,l),new THREE.MeshBasicMaterial({color:0x1a1008}));h.geometry.translate(0,l/2,0);h.position.z=.0105;h.rotation.z=a;g.add(h)};hd(.026,.005,-Math.PI*2/3);hd(.04,.003,0);
  const bow=new THREE.Mesh(new THREE.TorusGeometry(.014,.004,6,14),gold);bow.position.y=.066;g.add(bow);const gl=glowSprite(0xffd890,.14,.45);gl.position.z=.02;g.add(gl);return g}
{const _pb=pmBarrierTick;pmBarrierTick=function(){const r=_pb.apply(this,arguments);try{if(OPN.on)for(const w of PB.walls)w.visible=false;if(OPN.on!==OPN.pwOn){OPN.pwOn=OPN.on;for(const w of PW.walls)w.visible=!OPN.on}else if(OPN.on)for(const w of PW.walls)w.visible=false}catch(x){}return r}}
function opnFoxOff(){if(OPN.fox){scene.remove(OPN.fox.g);OPN.fox=null}}

/* ---------- 5. the chase: rubber-banded, checkpointed, with the basics taught on the way ---------- */
function opnChase(next){const R=OPN.route,K=opnFox();OPN.freeze=0;OPN.chase={i:1,t:0,far:0,cp:1,next,hint:0,waves:{},tAll:0};opnCSS();$('opnChase').classList.add('on');bossTimer=Math.max(bossTimer,9999);
  try{sxLoop('opnRun','rush',.35,{fade:1})}catch(x){}opnTip(0)}
const OPN_TIPS=[()=>isTouch?'Push the joystick all the way to sprint.':'Hold Shift to sprint.',()=>isTouch?'Tap jump. Tap again in the air to ride your broom.':'Space to jump. Space again in the air to ride your broom.',
  ()=>isTouch?'Tap the dash button to teleport forward.':'F to teleport forward. Your escape button.',()=>isTouch?'Tap a spell to cast. Hold it to charge.':'1 to 4 or click to cast. Hold to charge.'];
function opnTip(n){OPN.tipN=n;try{x5Hint(OPN_TIPS[n]())}catch(x){}clearTimeout(OPN.tipT);OPN.tipT=setTimeout(()=>{try{if(OPN.tipN===n)x5Hint('')}catch(x){}},6500)}
function opnChaseTick(dt){const C=OPN.chase,R=OPN.route,K=OPN.fox;if(!C||!K||CS.active||paused)return;C.tAll+=dt;
  const d=Math.hypot(P.pos.x-K.g.position.x,P.pos.z-K.g.position.z)+Math.max(0,Math.abs(P.pos.y-K.g.position.y)-3);
  /* rubber band: she waits when you fall behind, bolts when you catch up */
  const v=d>42?2.2:d>28?6:d<12?13:9.5;const a=R[C.i],b=R[C.i+1];if(!b){opnFaceoff();return}
  const L=Math.max(.5,a.distanceTo(b));C.t+=v*dt/L;let mv=v/9;
  if(C.t>=1){C.t=0;C.i++;if(C.i%6===0){C.cp=C.i;opnCheckpoint()}const q=C.i/(R.length-1);if(q>.22&&!C.waves.a){C.waves.a=1;opnWave(3);opnTip(3)}if(q>.55&&!C.waves.b){C.waves.b=1;opnWave(4)}if(q>.1&&C.hint<1){C.hint=1;opnTip(1)}if(q>.4&&C.hint<2){C.hint=2;opnTip(2)}return}
  const jump=Math.abs(a.y-b.y)>1.2||Math.abs(groundAt((a.x+b.x)/2,(a.z+b.z)/2)-(a.y+b.y)/2)>1.2;const y=lerp(a.y,b.y,C.t)+(jump?Math.sin(C.t*Math.PI)*(2+L*.12):0);
  K.g.position.set(lerp(a.x,b.x,C.t),y,lerp(a.z,b.z,C.t));K.g.rotation.y=lerpAngle(K.g.rotation.y,Math.atan2(b.x-a.x,b.z-a.z),Math.min(1,dt*8));
  if(d>42&&Math.random()<.01)sx('cackle',.5);if(K.anim){K.fe.t+=dt;try{K.anim(K.fe,dt,jump?.2:mv,0)}catch(x){}}
  if(Math.random()<.5)SP.emit(headOf(K.g.position,1.5),{n:1,c0:0xffe0a0,c1:0xff6040,speed:.4,life:.5,s0:.3,s1:.02});
  const el=$('opnChase');el.innerHTML=`<i></i>HAKUKO<b>${Math.round(d)} m</b>`;el.classList.toggle('far',d>48);
  /* lost her: back to the last checkpoint after a few seconds */
  if(d>62){C.far+=dt;if(C.far>4.5){C.far=0;opnRestart()}}else C.far=Math.max(0,C.far-dt)}
function opnCheckpoint(){try{x5Banner('CHECKPOINT','',  '#f2d496',1.1)}catch(x){}try{tone(990,.12,'sine',.05);tone(1480,.18,'sine',.04,1,.08)}catch(x){}}
function opnRestart(){const C=OPN.chase,R=OPN.route,K=OPN.fox;opnFlash(700,'#000');C.i=C.cp;C.t=0;const back=R[Math.max(0,C.cp-3)];P.pos.copy(back);P.vy=0;P.flying=false;K.g.position.copy(R[C.cp]);
  try{x5Banner('SHE GOT AWAY','BACK TO THE LAST CHECKPOINT','#ff8a9a',1.6)}catch(x){}}
function opnWave(n){const K=OPN.fox;for(let i=0;i<n;i++){const s=findSpot(K.g.position.x,K.g.position.z,4,12)||findSpot(P.pos.x,P.pos.z,8,16);if(s){const e=spawnEnemy(i%2?'spider':'pig',s);if(e)e.opnWave=1;SM.emit(V3(s.x,(s.y||0)+.4,s.z),{n:18,c0:0x3a1a4a,c1:0x07040a,s0:1,s1:3.4,life:1.3,a:.7,speed:1.6,up:1.2})}}
  try{toast('Hakuko is letting the catacomb vermin out to slow you down.','Ambush')}catch(x){}}
/* ---------- 6. the face-off at the Trocadéro, the Eiffel Tower across the river ---------- */
function opnFaceoff(){const C=OPN.chase;if(!C||C.done)return;C.done=1;const next=C.next;OPN.chase=null;$('opnChase').classList.remove('on');try{sxStop('opnRun',.6)}catch(x){}try{x5Hint('')}catch(x){}
  const K=OPN.fox,kp=K.g.position.clone();const toE=V3(EIFFEL.x-kp.x,0,EIFFEL.z-kp.z).normalize();K.g.rotation.y=Math.atan2(P.pos.x-kp.x,P.pos.z-kp.z);
  const pp=kp.clone().addScaledVector(toE,-6);pp.y=groundAt(pp.x,pp.z);if(P.pos.distanceTo(kp)>14){P.pos.copy(pp)}P.face=Math.atan2(kp.x-P.pos.x,kp.z-P.pos.z);P.flying=false;
  for(const e of enemies.slice())if(e.opnWave&&!e.dead)removeEnemy(e);
  const side=V3(toE.z,0,-toE.x);
  playCutscene([
    {dur:3.4,fov:44,cut:true,cam:k=>({pos:kp.clone().addScaledVector(toE,-12+k*2).addScaledVector(side,7).add(V3(0,3.5,0)),look:V3(EIFFEL.x,28+k*8,EIFFEL.z)}),title:['Trocadéro','Paris, 16th']},
    {who:'Hakuko',text:'Your grandmother wrote this the night she bargained with the Crown.',cam:()=>({pos:headOf(kp,1.7).addScaledVector(V3(P.pos.x-kp.x,0,P.pos.z-kp.z).normalize(),2.4).addScaledVector(side,.7),look:headOf(kp,1.7)})},
    {who:'@',text:'She bargained...? Is she alive?',cam:witchShot(1,3.2,1.9)},
    {who:'Hakuko',text:'Alive is a strong word. Grow some claws, little witch. Then come and take it.',cam:()=>({pos:headOf(kp,1.6).addScaledVector(side,3).addScaledVector(toE,-1),look:headOf(kp,1.7)})},
    {dur:2.6,fov:48,cut:true,cam:k=>({pos:headOf(P.pos,2.4).addScaledVector(V3(P.pos.x-kp.x,0,P.pos.z-kp.z).normalize(),4.5),look:headOf(kp,1.5+k*3)}),onStart:()=>{sx('cackle',1);after(.5,()=>{flash(headOf(kp,1.2),0xff6040,26);SP.emit(headOf(kp,1.2),{n:120,c0:0xffffff,c1:0xff5020,speed:10,life:1,s0:.5,s1:.04});SM.emit(headOf(kp,1),{n:30,c0:0x401010,c1:0x080204,s0:2,s1:6,life:1.6,a:.6,speed:3});opnFoxOff();
        for(let i=0;i<5;i++){const s=findSpot(P.pos.x,P.pos.z,9,20);if(s){spawnEnemy(i%2?'spider':'pig',s);SM.emit(V3(s.x,(s.y||0)+.4,s.z),{n:18,c0:0x3a1a4a,c1:0x07040a,s0:1,s1:3.4,life:1.3,a:.7,speed:1.6,up:1.2})}}})}},
    {who:'@',text:'Fine. If I have to go through every monster in Paris to get to you, I will.',cam:witchShot(-1,3.6,2.2)}
  ],()=>{OPN.on=0;OPN.freeze=0;bossTimer=40;peaceT=0;try{x5Hint('')}catch(x){}try{opnCardShow('Chapter I','<span style="font-size:.42em;letter-spacing:.26em">The Masked Fox</span>','Hakuko knows what happened to Grandma',3.8)}catch(x){}next&&next()})}

/* ---------- the new story opening replaces the narrated intro, the old cutscene and the training ---------- */
{const _pi=playIntro;playIntro=function(done){if(MODE==='open')return _pi.apply(this,arguments);try{OPN.story=1;opnBlack(true,0);opnCold(()=>{try{TUT.flyShown=true}catch(x){}done&&done()})}catch(x){console.warn(x);opnBlack(false,.3);_pi.apply(this,arguments)}}}
/* a chapter-select replay of chapter I runs the new opening instead of the old full film */
function opnReplay(){if(MODE==='open'||OPN.on)return;after(.3,()=>{for(const e of enemies.slice())removeEnemy(e);opnBlack(true,0);opnCold(()=>{})})}
/* inside the flat the camera stays inside the flat: clamp it to the room and frame the child */
{const _uc=updateCamera;updateCamera=function(dt){const r=_uc.apply(this,arguments);try{const R=OPN.R;if(R&&OPN.child&&!CS.active&&!OPN.street){const F=OPN_F,c=camera.position;
  const want=headOf(P.pos,1.25).add(V3(Math.sin(yaw)*2.6,.35,Math.cos(yaw)*2.6));if(!OPN.kcam)OPN.kcam=want.clone();OPN.kcam.lerp(want,Math.min(1,dt*7));c.copy(OPN.kcam);
  c.x=clamp(c.x,F.x-R.W+.3,F.x+R.W-.3);c.z=clamp(c.z,F.z-R.D+.3,F.z+R.D-.3);c.y=clamp(c.y,R.fy+.6,R.fy+R.H-.25);camera.lookAt(headOf(P.pos,.75))}
  /* the quay is lined with plane trees: during the chase the camera runs low, under the canopies */
  else if(OPN.chase&&!CS.active&&!P.flying&&P.alive){const c=camera.position,vx=Math.sin(yaw),vz=Math.cos(yaw);let hl=4.4;
    for(const t of camTrees||[]){const tx=t[0]-P.pos.x,tz=t[1]-P.pos.z,u=tx*vx+tz*vz;if(u<.3||u>hl+.6)continue;if(Math.abs(tx*vz-tz*vx)<.75)hl=Math.max(1.6,Math.min(hl,u-.9))}
    OPN.chl=hl<(OPN.chl||hl)?Math.max(hl,lerp(OPN.chl,hl,Math.min(1,dt*14))):lerp(OPN.chl||hl,hl,Math.min(1,dt*3));c.set(P.pos.x+vx*OPN.chl,P.pos.y+2.05,P.pos.z+vz*OPN.chl);camera.lookAt(P.pos.x,P.pos.y+1.5,P.pos.z)}}catch(x){}return r}}

/* ---------- leaving the opening half-way (chapter select, replay): put the world back exactly as the game expects it ---------- */
function opnAbort(){if(!OPN.on&&!OPN.chase&&!OPN.child&&!OPN.hint)return;OPN.ab=1;OPN.on=0;OPN.freeze=0;OPN.tick=0;OPN.chase=null;OPN.hint=null;
  try{opnSetChild(false)}catch(x){}OPN.child=0;try{x5Hint('')}catch(x){}try{$('opnChase').classList.remove('on')}catch(x){}
  document.body.classList.remove('opnHide');try{opnBlack(false,0)}catch(x){}try{$('opnCard').classList.remove('on')}catch(x){}
  try{opnLightsOff()}catch(x){}try{opnGranOff()}catch(x){}try{opnFoxOff()}catch(x){}try{if(OPN.fig){xcFigOff();OPN.fig=null}}catch(x){}
  try{sxStop('opnRumble',.2)}catch(x){}try{sxStop('opnRun',.2)}catch(x){}try{sxStop('opnTicks',.1)}catch(x){}OPN.tickL=0;
  if(OPN.watch){scene.remove(OPN.watch);OPN.watch=null}if(OPN.light){scene.remove(OPN.light);OPN.light=null}
  OPN.door=0;OPN.dark=0;OPN.purple=0;OPN.green=0;OPN.wind=0;OPN.bend=0;OPN.lightFlick=0;OPN.leap=null;
  try{W.g.visible=true;W.g.scale.setScalar(1)}catch(x){}P.heroAnim=null;try{renderer.domElement.style.filter=''}catch(x){}
  if(bossTimer>9000)bossTimer=40;try{for(const w of PB.walls)w.visible=true}catch(x){}try{for(const w of PW.walls)w.visible=true}catch(x){}OPN.pbOn=0;OPN.pwOn=0;try{TUT.flyShown=true}catch(x){}}
{const _ac=applyChapter;applyChapter=function(){try{opnAbort()}catch(x){console.warn(x)}return _ac.apply(this,arguments)}}
/* a stale timer from an aborted run never restarts a stage */
{const _c=opnCold;opnCold=function(){OPN.ab=0;return _c.apply(this,arguments)}}
{const G=f=>function(){if(OPN.ab)return;return f.apply(this,arguments)};opnGift=G(opnGift);opnStop=G(opnStop);opnCloset=G(opnCloset);opnTitle=G(opnTitle);opnFilm=G(opnFilm);opnRoof=G(opnRoof);opnChase=G(opnChase);opnFaceoff=G(opnFaceoff);opnMemory=G(opnMemory)}
