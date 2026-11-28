/* ================= PARIS v3 (story): the 7th and the 16th laid out on the real street plan around the Eiffel Tower =================
   Scale about 1:5 in plan. x runs downstream along the Seine, +z is the 7th (Champ de Mars side), -z the 16th (Trocadéro side).
   The old grid of square blocks is gone: every building now fronts a real avenue, quay or street. */
function stCell(cx,cz,i,j,A){/* Paris uses the real plan (PM below); London still uses the block grid */if(cz<-1000)return stCellGrid(cx,cz,i,j,A)}
/* the block grid, kept for London */
function stCellGrid(cx,cz,i,j,A){const {bGeos,mans,chims,lamps,walks,dormers,awnings,columns}=A;
    if(Math.abs(cx-ECOLE.x)<40&&cz===270)return;
    if(cz===270&&(cx===-162||cx===-90))return;
    if(!(cx===-126&&cz>=54&&cz<=234))for(const sx of[-1,1])for(const sz of[-1,1])lamps.push([cx+sx*15.6,cz+sz*15.6]);
    if(isPark(cx,cz)){return}
    if(cx===ARC.x&&cz===ARC.z)return;
    walks.push([cx,cz]);
    if(Math.random()<.35)columns.push([cx+(Math.random()<.5?-1:1)*16.8,cz+rand(-8,8)]);
    boxes.push({x0:cx-14,x1:cx+14,z0:cz-14,z1:cz+14,h:25,block:true,il:A.il||0});blocks.push([cx,cz,A.il||0]);
    const nx=Math.random()<.5?2:3,xs=[0];
    if(nx===2)xs.push(rand(.38,.62)*28);else{xs.push(rand(.26,.38)*28);xs.push(rand(.6,.74)*28)}xs.push(28);
    const split=rand(.4,.6)*28,zs=[0,split,28];const lots=[];
    for(let a=0;a<xs.length-1;a++)for(let b=0;b<2;b++){
      const w=xs[a+1]-xs[a],d=zs[b+1]-zs[b],x=cx-14+xs[a]+w/2,z=cz-14+zs[b]+d/2,h=rand(13.5,19.5);
      bGeos[(Math.random()*3)|0].push(buildingGeo(w,h,d,x,z));
      const hm=rand(2.6,3.8);mans.push({x,z,w,d,y:h,hm});lots.push({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,x,z,W:(w+.5)/2,D:(d+.5)/2,h,hm});
      const nc=1+((Math.random()*2)|0);for(let k=0;k<nc;k++)chims.push({x:x+rand(-.25,.25)*w,z:z+rand(-.25,.25)*d,y:h+hm-.2});
      // dormers on street-facing sides
      const sides=[];if(a===0)sides.push([-1,0]);if(a===xs.length-2)sides.push([1,0]);if(b===0)sides.push([0,-1]);if(b===1)sides.push([0,1]);
      for(const[sx,sz]of sides){const len=sx?d:w;const n=Math.max(1,Math.floor(len/4));for(let k=0;k<n;k++){const t=(k+.5)/n-.5;dormers.push({x:x+(sx?sx*(w/2+.05):t*w),z:z+(sz?sz*(d/2+.05):t*d),y:h+hm*.35,r:sx?Math.PI/2*sx:(sz>0?0:Math.PI),lit:Math.random()<.35})}
        if(Math.random()<.3){awnings.push({x:x+(sx?sx*(w/2+1.2):rand(-.2,.2)*w),z:z+(sz?sz*(d/2+1.2):rand(-.2,.2)*d),r:sx?Math.PI/2*sx:(sz>0?0:Math.PI),w:Math.min(len*.7,8)})}}
    }
    blockLots.set(i*1000+j,lots);if(A.keys)A.keys.push(i*1000+j);
}

const PM={streets:[],bld:[],obbs:[],lots:[],ilLots:[],ilBoxes:[],hash:new Map(),hashN:-1,built:{},prot:[]};
/* ---------- the plan ---------- */
PM.STREETS=[
  /* 7th */
  ['Avenue de Suffren',[[-152,40],[-152,300]],9],['Avenue de la Bourdonnais',[[-100,40],[-100,262]],9],['Avenue Rapp',[[-4,40],[-96,148]],8],
  ['Avenue Bosquet',[[10,40],[26,300]],10],['Rue Saint-Dominique',[[-96,120],[430,120]],7],['Rue de Grenelle',[[-96,192],[430,192]],6],['Rue de l\'Université',[[-96,74],[430,74]],6],
  ['Avenue de la Motte-Picquet',[[-92,266],[64,196]],10],['Avenue de Tourville',[[26,248],[430,248]],8],
  /* 15th, west of Suffren */
  ['Boulevard de Grenelle',[[-262,40],[-196,300]],12],['Rue de la Fédération',[[-430,122],[-152,122]],7],['Rue Dupleix',[[-430,204],[-152,204]],7],['Avenue Émile Zola',[[-340,40],[-312,300]],8],
  /* 16th */
  ['Avenue du Président Wilson',[[-110,-140],[-40,-70],[4,-52],[40,-46]],10],['Avenue Kléber',[[-112,-158],[72,-98]],10],['Avenue Raymond Poincaré',[[-122,-166],[-84,-330]],8],
  ['Avenue Georges Mandel',[[-140,-160],[-262,-330]],9],['Avenue Paul Doumer',[[-142,-146],[-330,-176],[-430,-184]],9],['Rue de Passy',[[-262,-40],[-298,-118],[-430,-134]],6],
  ['Avenue Marceau',[[8,-40],[82,-74]],9],['Avenue George V',[[30,-40],[150,-330]],9],['Avenue Montaigne',[[38,-42],[220,-118]],9],['Avenue Franklin Roosevelt',[[150,-40],[236,-330]],8],
  ['Avenue des Champs-Élysées',[[110,-94],[430,-118]],14],['Avenue Foch',[[72,-104],[-40,-330]],12],['Avenue de Wagram',[[98,-112],[130,-330]],9],['Avenue Hoche',[[106,-104],[300,-330]],8]];
PM.CIRCLES=[{n:'Place du Trocadéro',x:-126,z:-150,r:13,w:8,statue:1},{n:'Place de l\'Étoile',x:90,z:-90,r:24,w:9}];
/* areas kept clear of buildings: [x0,x1,z0,z1] */
PM.RESV=[[-158,-94,30,300],[-150,-102,-30,-18],[-172,-80,-132,-16],[60,154,30,296],[140,224,30,76],[-418,-326,-150,-56],[-284,-240,-66,66],[36,72,-72,-36]];
PM.RESV0=PM.RESV.slice();function pmIn(r,x,z,m){return x>r[0]-m&&x<r[1]+m&&z>r[2]-m&&z<r[3]+m}
/* ---------- geometry helpers ---------- */
function pmSegDist(px,pz,ax,az,bx,bz){const dx=bx-ax,dz=bz-az,L=dx*dx+dz*dz||1;let t=((px-ax)*dx+(pz-az)*dz)/L;t=Math.max(0,Math.min(1,t));const qx=ax+dx*t,qz=az+dz*t;return Math.hypot(px-qx,pz-qz)}
function pmOnStreet(x,z,skip,m){for(const s of PM.streets){if(s===skip)continue;const P=s.p;for(let i=0;i<P.length-1;i++)if(pmSegDist(x,z,P[i][0],P[i][1],P[i+1][0],P[i+1][1])<s.w/2+(m==null?2.6:m))return true}
  for(const c of PM.CIRCLES)if(Math.hypot(x-c.x,z-c.z)<c.r+c.w/2+(m==null?2.6:m))return true;return false}
function pmCorners(o){const c=Math.cos(o.r),s=Math.sin(o.r),hw=o.w/2,hd=o.d/2;return[[-hw,-hd],[hw,-hd],[hw,hd],[-hw,hd]].map(([a,b])=>[o.x+a*c+b*s,o.z-a*s+b*c])}
function pmSat(A,B){const pa=pmCorners(A),pb=pmCorners(B);for(const P of[pa,pb])for(let i=0;i<4;i++){const p1=P[i],p2=P[(i+1)%4];const nx=p2[1]-p1[1],nz=p1[0]-p2[0];let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;
    for(const q of pa){const v=q[0]*nx+q[1]*nz;a0=Math.min(a0,v);a1=Math.max(a1,v)}for(const q of pb){const v=q[0]*nx+q[1]*nz;b0=Math.min(b0,v);b1=Math.max(b1,v)}if(a1<b0||b1<a0)return false}return true}
function pmFree(o,WBx,street){const cs=pmCorners(o);const pts=[...cs,[o.x,o.z]];
  for(const [x,z] of pts){if(x<WBx.x0+5||x>WBx.x1-5||z<WBx.z0+5||z>WBx.z1-5)return false;if(Math.abs(z)<38)return false;if(pmOnStreet(x,z,null,1.8))return false;
    for(const r of PM.RESV)if(pmIn(r,x,z,1))return false;for(const p of PM.prot)if(Math.hypot(x-p[0],z-p[1])<p[2])return false;if(Math.hypot(x-EIFFEL.x,z-EIFFEL.z)<34)return false}
  const k=((o.x/24)|0)+','+((o.z/24)|0);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const L=PM.hash.get((((o.x/24)|0)+a)+','+(((o.z/24)|0)+b));if(L)for(const q of L)if(pmSat(o,{x:q.x,z:q.z,w:q.w-.15,d:q.d-.15,r:q.r}))return false}return true}
function pmLot(x0,x1,z0,z1,h){const L={x0,x1,z0,z1,x:(x0+x1)/2,z:(z0+z1)/2,W:(x1-x0)/2,D:(z1-z0)/2,h,hm:0,roof:'flat'};
  for(let i=Math.round((x0-GOX)/PITCH)-1;i<=Math.round((x1-GOX)/PITCH)+1;i++)for(let j=Math.round((z0-GOZ)/PITCH)-1;j<=Math.round((z1-GOZ)/PITCH)+1;j++){const k=i*1000+j;const a=blockLots.get(k)||[];a.push(L);blockLots.set(k,a)}return L}
function pmAdd(o){PM.obbs.push(o);const k=((o.x/24)|0)+','+((o.z/24)|0);const L=PM.hash.get(k)||[];L.push(o);PM.hash.set(k,L)}
/* ---------- placing the Haussmann rows along each street ---------- */
function pmRows(WBx,inArea){const out=[];
  for(const s of PM.streets){const P=s.p;for(let i=0;i<P.length-1;i++){const ax=P[i][0],az=P[i][1],bx=P[i+1][0],bz=P[i+1][1];const L=Math.hypot(bx-ax,bz-az);const dx=(bx-ax)/L,dz=(bz-az)/L;const nx=dz,nz=-dx;const r=Math.atan2(dx,dz)-Math.PI/2;
    for(const side of[-1,1])for(let row=0;row<2;row++){let t=3+Math.random()*2;while(t<L-3){const w=rand(5.5,8.5),d=row?rand(6,8):rand(7.5,10);const off=s.w/2+2.8+(row?10.5+rand(0,1.5):0)+d/2;
        const o={x:ax+dx*(t+w/2)+nx*side*off,z:az+dz*(t+w/2)+nz*side*off,w,d,r,row,side,h:row?rand(11,14.5):rand(14,19.5)};
        if(inArea(o.x,o.z)&&pmFree(o,WBx)){pmAdd(o);out.push(o)}t+=w+(Math.random()<.06?rand(2,5):0)}}}}
  pmFill(WBx,inArea,out);return out}
/* the inside of each block: courtyard buildings fill what the street rows leave, so no empty plazas show between the facades */
function pmFill(WBx,inArea,out){const S=9.5;for(let x=WBx.x0+9;x<WBx.x1-9;x+=S)for(let z=WBx.z0+9;z<WBx.z1-9;z+=S){const jx=x+rand(-1.5,1.5),jz=z+rand(-1.5,1.5);if(!inArea(jx,jz))continue;
    let best=1e9,ang=0;for(const s of PM.streets){const P=s.p;for(let i=0;i<P.length-1;i++){const d=pmSegDist(jx,jz,P[i][0],P[i][1],P[i+1][0],P[i+1][1])-s.w/2;if(d<best){best=d;ang=Math.atan2(P[i+1][0]-P[i][0],P[i+1][1]-P[i][1])-Math.PI/2}}}
    if(best<3)continue;const r=Math.abs(jz)<46||best>45?0:ang;
    for(const sz of[[rand(8.5,11),rand(8.5,11)],[rand(5.5,7),rand(5.5,7)]]){const o={x:jx,z:jz,w:sz[0],d:sz[1],r,row:1,side:1,h:rand(12,16.5),fill:1};if(pmFree(o,WBx)){pmAdd(o);out.push(o);break}}}}
/* ---------- building meshes: facades, mansards, balconies, shopfronts ---------- */
function pmBuild(list,parent,il){if(!list.length)return;const P0=parent||scene;const geos=[[],[],[]];const M4=new THREE.Matrix4(),Q=new THREE.Quaternion(),Y=V3(0,1,0),S=V3(),T=V3();
  const roofs=[],bal=[],shops=[],aw=[],chim=[],dorm=[],corn=[];
  for(const o of list){const g=buildingGeo(o.w,o.h,o.d,0,0);g.applyMatrix4(M4.makeRotationY(o.r));g.translate(o.x,0,o.z);geos[(Math.random()*3)|0].push(g);
    const hm=rand(2.8,3.8);roofs.push({x:o.x,z:o.z,y:o.h,w:o.w,d:o.d,r:o.r,hm});corn.push({x:o.x,z:o.z,y:o.h-.15,w:o.w+.5,d:o.d+.5,r:o.r});
    /* street face: the side toward the street */
    const c=Math.cos(o.r),s=Math.sin(o.r);const fnX=o.side*s,fnZ=o.side*c;
    const fd=o.d/2+.18;if(o.row===0){for(const y of[6.2,15.3])bal.push({x:o.x+fnX*fd,z:o.z+fnZ*fd,y,w:o.w*.96,r:o.r});
      if(Math.random()<.42)shops.push({x:o.x+fnX*(o.d/2+.03),z:o.z+fnZ*(o.d/2+.03),w:o.w*.8,r:o.r+(o.side>0?0:Math.PI),c:Math.random()});
      if(Math.random()<.22){aw.push({x:o.x+fnX*(o.d/2+1.1),z:o.z+fnZ*(o.d/2+1.1),w:Math.min(o.w*.75,6),r:o.r+(o.side>0?0:Math.PI)});(PM.terr=PM.terr||[]).push({x:o.x+fnX*(o.d/2+1.25),z:o.z+fnZ*(o.d/2+1.25),r:o.r+(o.side>0?0:Math.PI),w:o.w,c,s,P:parent||scene})}
      const nd=Math.max(1,Math.floor(o.w/3.2));for(let k=0;k<nd;k++){const t=(k+.5)/nd-.5;dorm.push({x:o.x+c*t*o.w+fnX*(o.d/2-.55),z:o.z-s*t*o.w+fnZ*(o.d/2-.55),y:o.h+hm*.42,r:o.r+(o.side>0?0:Math.PI),lit:Math.random()<.3})}}
    for(let k=0;k<1+(Math.random()*2|0);k++)chim.push({x:o.x+rand(-.3,.3)*o.w*c,z:o.z-rand(-.3,.3)*o.w*s,y:o.h+hm-.3,r:o.r})}
  const add=m=>{m.receiveShadow=true;P0.add(m);return m};
  geos.forEach((l,i)=>{if(l.length)add(new THREE.Mesh(mergeGeos(l),facadeMats[i])).castShadow=true});
  const I=(geo,mat,items,fn)=>{const im=new THREE.InstancedMesh(geo,mat,items.length);items.forEach((it,i)=>{fn(it);im.setMatrixAt(i,M4.compose(T,Q,S))});im.instanceMatrix.needsUpdate=true;im.receiveShadow=true;P0.add(im);return im};
  const zincTex=canvasTex(128,128,x=>{x.fillStyle='#5a6678';x.fillRect(0,0,128,128);for(let k=0;k<128;k+=8){x.fillStyle='rgba(20,25,35,.5)';x.fillRect(k,0,2,128)}});rep(zincTex,1,1);
  const mg=new THREE.CylinderGeometry(.62*Math.SQRT1_2,Math.SQRT1_2,1,4,1);mg.rotateY(Math.PI/4);mg.translate(0,.5,0);
  I(mg,PM.roofM||(PM.roofM=phTag(std({color:0x6a7890,map:zincTex,roughness:.45,metalness:.55,envMapIntensity:.9}),'grey_roof_tiles',{c:.05})),roofs,o=>{T.set(o.x,o.y,o.z);Q.setFromAxisAngle(Y,o.r);S.set(o.w,o.hm,o.d)}).castShadow=true;
  I(new THREE.BoxGeometry(1,.35,1),PM.cornM||(PM.cornM=std({color:0xd8ccb0,roughness:.85})),corn,o=>{T.set(o.x,o.y,o.z);Q.setFromAxisAngle(Y,o.r);S.set(o.w,1,o.d)});
  /* wrought-iron balconies on the 2nd and 5th floors, the Haussmann signature */
  const balG=new THREE.BoxGeometry(1,.95,.32);balG.translate(0,.47,0);I(balG,PM.balM||(PM.balM=std({color:0x141218,roughness:.45,metalness:.7})),bal,o=>{T.set(o.x,o.y,o.z);Q.setFromAxisAngle(Y,o.r);S.set(o.w,1,1)});
  I(new THREE.BoxGeometry(1,.18,.9),PM.cornM,bal,o=>{T.set(o.x,o.y-.08,o.z);Q.setFromAxisAngle(Y,o.r);S.set(o.w,1,1.4)});
  /* lit shopfronts and striped awnings at street level */
  const shopTex=canvasTex(128,64,x=>{x.fillStyle='#1a120c';x.fillRect(0,0,128,64);const g=x.createLinearGradient(0,0,0,64);g.addColorStop(0,'#ffe0a0');g.addColorStop(1,'#d08840');x.fillStyle=g;for(let k=0;k<4;k++)x.fillRect(4+k*31,10,27,50);x.fillStyle='#2a1a10';x.fillRect(0,0,128,9)});
  I(new THREE.PlaneGeometry(1,3.4),PM.shopM||(PM.shopM=new THREE.MeshBasicMaterial({map:shopTex,color:0xffffff})),shops,o=>{T.set(o.x,1.75,o.z);Q.setFromAxisAngle(Y,o.r);S.set(o.w,1,1)});
  const awTex=canvasTex(64,8,x=>{for(let i=0;i<8;i++){x.fillStyle=i%2?'#f0e8d8':['#9a1a28','#1a3a6a','#1e5a34'][(i/8*3)|0];x.fillRect(i*8,0,8,8)}});
  const awG=new THREE.PlaneGeometry(1,2.4);awG.translate(0,-1.2,0);awG.rotateX(-.9);I(awG,PM.awM||(PM.awM=std({map:awTex,roughness:.8,side:THREE.DoubleSide,emissive:0x2a1008})),aw,o=>{T.set(o.x,4.2,o.z);Q.setFromAxisAngle(Y,o.r);S.set(o.w,1,1)});
  I(new THREE.BoxGeometry(.9,1.8,.9),PM.chimM||(PM.chimM=std({color:0x8a5040,roughness:.9})),chim,o=>{T.set(o.x,o.y,o.z);Q.setFromAxisAngle(Y,o.r);S.set(1,1,1)});
  I(new THREE.BoxGeometry(1.1,1.4,.9),PM.dormM||(PM.dormM=std({color:0x7a7468,roughness:.7,metalness:.3})),dorm,o=>{T.set(o.x,o.y,o.z);Q.setFromAxisAngle(Y,o.r);S.set(1,1,1)});
  I(new THREE.PlaneGeometry(.7,.9),PM.dlitM||(PM.dlitM=new THREE.MeshBasicMaterial({color:0xffc060})),dorm.filter(d=>d.lit),o=>{T.set(o.x+Math.sin(o.r)*.47,o.y,o.z+Math.cos(o.r)*.47);Q.setFromAxisAngle(Y,o.r);S.set(1,1,1)});
  /* collision and walkable roofs: each building is split into small pieces so diagonal streets stay tight */
  for(const o of list){const c=Math.cos(o.r),s=Math.sin(o.r);const nw=Math.max(1,Math.round(o.w/2.6)),nd=Math.max(1,Math.round(o.d/2.6));const pw=o.w/nw,pd=o.d/nd;const ex=(Math.abs(c)*pw+Math.abs(s)*pd)/2,ez=(Math.abs(s)*pw+Math.abs(c)*pd)/2;
    for(let a=0;a<nw;a++)for(let b=0;b<nd;b++){const lx=-o.w/2+pw*(a+.5),lz=-o.d/2+pd*(b+.5);const x=o.x+lx*c+lz*s,z=o.z-lx*s+lz*c;const B={x0:x-ex,x1:x+ex,z0:z-ez,z1:z+ez,h:o.h,pm:1,il:il?1:0};boxes.push(B);if(il)PM.ilBoxes.push(B);
      const L=pmLot(x-ex,x+ex,z-ez,z+ez,o.h);if(il)PM.ilLots.push(L)}}
  PM.hashN=-1}
/* ---------- streets: asphalt, kerbs, pavements, lamps, plane trees, Morris columns, Wallace fountains ---------- */
function pmStreets(WBx,inArea,parent,lamps,trees){const P0=parent||scene;const asp=[],pav=[];let yo=0;
  const quad=(arr,ax,az,bx,bz,w,y)=>{const L=Math.hypot(bx-ax,bz-az);if(L<.1)return;const nx=(bz-az)/L*w/2,nz=-(bx-ax)/L*w/2;arr.push([ax+nx,y,az+nz],[bx+nx,y,bz+nz],[bx-nx,y,bz-nz],[ax-nx,y,az-nz])};
  const clipOK=(x,z)=>inArea(x,z)&&!PM.RESV0.some(r=>pmIn(r,x,z,-1));
  for(const s of PM.streets){yo+=.0007;const P=s.p;for(let i=0;i<P.length-1;i++){const ax=P[i][0],az=P[i][1],bx=P[i+1][0],bz=P[i+1][1];const L=Math.hypot(bx-ax,bz-az);const n=Math.ceil(L/6);
      for(let k=0;k<n;k++){const t0=k/n,t1=(k+1)/n;const x0=lerp(ax,bx,t0),z0=lerp(az,bz,t0),x1=lerp(ax,bx,t1),z1=lerp(az,bz,t1);const mx=(x0+x1)/2,mz=(z0+z1)/2;if(!clipOK(mx,mz)||Math.abs(mz)<20)continue;
        quad(asp,x0,z0,x1,z1,s.w,.025+yo);const dx=(x1-x0)/(L/n),dz=(z1-z0)/(L/n);for(const sd of[-1,1]){const ox=dz*sd*(s.w/2+1.4),oz=-dx*sd*(s.w/2+1.4);if(!pmOnStreet(mx+ox,mz+oz,s,0))quad(pav,x0+ox,z0+oz,x1+ox,z1+oz,2.8,.06+yo)}}
      const dx=(bx-ax)/L,dz=(bz-az)/L;for(let t=4;t<L-4;t+=s.w>=9?9:13){for(const sd of[-1,1]){const x=ax+dx*t+dz*sd*(s.w/2+.9),z=az+dz*t-dx*sd*(s.w/2+.9);if(!clipOK(x,z)||Math.abs(z)<40||pmOnStreet(x,z,s,.3))continue;
          if(s.w>=9&&(t/9|0)%1===0)trees.push([x+dz*sd*.3,z-dx*sd*.3,rand(.9,1.2)]);if(((t/(s.w>=9?9:13))|0)%2===(sd>0?0:1))lamps.push([x-dz*sd*.5,z+dx*sd*.5])}}}}
  for(const c of PM.CIRCLES){if(!inArea(c.x,c.z))continue;const N=40;for(let k=0;k<N;k++){const a0=k/N*TAU,a1=(k+1)/N*TAU,R=c.r+c.w/2;quad(asp,c.x+Math.cos(a0)*R,c.z+Math.sin(a0)*R,c.x+Math.cos(a1)*R,c.z+Math.sin(a1)*R,c.w,.03)}
    for(let k=0;k<12;k++){const a=k/12*TAU;lamps.push([c.x+Math.cos(a)*(c.r-1),c.z+Math.sin(a)*(c.r-1)])}}
  const mk=(arr,mat)=>{if(!arr.length)return;const pos=new Float32Array(arr.length*3),uv=new Float32Array(arr.length*2),idx=[];arr.forEach((p,i)=>{pos.set(p,i*3);uv[i*2]=p[0]*.12;uv[i*2+1]=p[2]*.12});for(let i=0;i<arr.length;i+=4)idx.push(i,i+2,i+1,i,i+3,i+2);
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();const m=new THREE.Mesh(g,mat);m.receiveShadow=true;P0.add(m)};
  const aspTex=canvasTex(256,256,x=>{x.fillStyle='#27252c';x.fillRect(0,0,256,256);for(let k=0;k<5000;k++){const v=rand(20,70)|0;x.fillStyle=`rgba(${v},${v},${v+6},.5)`;x.fillRect(rand(0,256),rand(0,256),2,2)}});rep(aspTex,1,1);
  mk(asp,PM.aspM||(PM.aspM=std({map:aspTex,color:0x9a98a8,roughness:.55,metalness:.1,envMapIntensity:.6})));
  mk(pav,PM.pavM||(PM.pavM=phTag(std({color:0x77716a,roughness:.9,envMapIntensity:.4}),'patterned_paving',{c:.25})));}
/* ---------- Wallace fountains and Morris columns at street corners ---------- */
function pmWallace(P0,x,z){const g=new THREE.Group();g.position.set(x,0,z);const m=PM.wallM||(PM.wallM=std({color:0x1e4a32,roughness:.45,metalness:.6}));
  const base=new THREE.Mesh(new THREE.CylinderGeometry(.55,.65,.8,8),m);base.position.y=.4;g.add(base);for(let k=0;k<4;k++){const a=k/4*TAU+.4;const c=new THREE.Mesh(new THREE.CylinderGeometry(.07,.09,1.5,6),m);c.position.set(Math.cos(a)*.3,1.55,Math.sin(a)*.3);g.add(c)}
  const dome=new THREE.Mesh(new THREE.SphereGeometry(.5,12,8,0,TAU,0,Math.PI/2),m);dome.position.y=2.3;g.add(dome);const tip=new THREE.Mesh(new THREE.ConeGeometry(.12,.5,8),m);tip.position.y=2.95;g.add(tip);
  const w=new THREE.Mesh(new THREE.CylinderGeometry(.02,.02,1.4,6),new THREE.MeshBasicMaterial({color:0xcfefff,transparent:true,opacity:.5,blending:THREE.AdditiveBlending,depthWrite:false}));w.position.y=1.5;g.add(w);P0.add(g);
  boxes.push({x0:x-.6,x1:x+.6,z0:z-.6,z1:z+.6,h:3,pm:1});PM.fount.push({x,z,y:.85})}
/* ---------- the magic prison: shimmering walls on the map edge, a sting if you press against them ---------- */
const PB={walls:[],t:0,cd:0,msg:0};
function pmBarrier(){for(const w of PB.walls)scene.remove(w);PB.walls=[];if(MODE==='open')return;const mat=PM.barM||(PM.barM=new THREE.ShaderMaterial({uniforms:{uT:{value:0},uP:{value:V3()}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,fog:false,
    vertexShader:'varying vec3 vW;varying vec2 vU;void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:'uniform float uT;uniform vec3 uP;varying vec3 vW;varying vec2 vU;float hx(vec2 p){p=abs(p);return max(dot(p,normalize(vec2(1.,1.73))),p.x);}void main(){vec2 q=vec2(vW.x+vW.z,vW.y)*.18;vec2 g=vec2(1.,1.73);vec2 a=mod(q,g)-g*.5,b=mod(q-g*.5,g)-g*.5;vec2 c=dot(a,a)<dot(b,b)?a:b;float e=smoothstep(.43,.5,hx(c));float d=length(vW.xz-uP.xz);float near=smoothstep(40.,4.,d);float fade=smoothstep(0.,.08,vU.y)*smoothstep(1.,.5,vU.y);float sc=smoothstep(.97,1.,fract(vU.y*3.-uT*.4));float al=(e*(.05+near*.55)+sc*.06+near*.08)*fade;gl_FragColor=vec4(vec3(.62,.38,1.)*al+vec3(1.)*e*near*.15,al);}'}));
  const H=90,w=WB.x1-WB.x0,d=WB.z1-WB.z0;for(const [cx,cz,len,ry] of[[(WB.x0+WB.x1)/2,WB.z0,w,0],[(WB.x0+WB.x1)/2,WB.z1,w,0],[WB.x0,(WB.z0+WB.z1)/2,d,Math.PI/2],[WB.x1,(WB.z0+WB.z1)/2,d,Math.PI/2]]){
    const m=new THREE.Mesh(new THREE.PlaneGeometry(len,H),mat);m.position.set(cx,H/2-2,cz);m.rotation.y=ry;m.renderOrder=6;scene.add(m);PB.walls.push(m)}}
function pmBarrierTick(dt){if(MODE==='open'||!PB.walls.length)return;const zoneOk=typeof CH2==='undefined'||CH2.zone==='paris'||!CH2.zone;for(const w of PB.walls)w.visible=zoneOk&&started;if(!zoneOk||!started)return;
  PM.barM.uniforms.uT.value+=dt;PM.barM.uniforms.uP.value.copy(P.pos);PB.cd-=dt;PB.msg-=dt;if(CS.active||!P.alive)return;
  const m=2.6,out=[];if(P.pos.x<WB.x0+m)out.push([-1,0]);if(P.pos.x>WB.x1-m)out.push([1,0]);if(P.pos.z<WB.z0+m)out.push([0,-1]);if(P.pos.z>WB.z1-m)out.push([0,1]);if(!out.length)return;
  let ix=0,iz=0;if(keys.KeyW||keys.ArrowUp)iz-=1;if(keys.KeyS||keys.ArrowDown)iz+=1;if(keys.KeyA||keys.ArrowLeft)ix-=1;if(keys.KeyD||keys.ArrowRight)ix+=1;if(joy.id!==null){ix+=joy.x;iz+=joy.y}
  const fx=ix*Math.cos(yaw)+iz*Math.sin(yaw),fz=-ix*Math.sin(yaw)+iz*Math.cos(yaw);const push=out.some(([a,b])=>a*fx+b*fz>.25);if(!push||PB.cd>0)return;PB.cd=.7;
  const dmg=Math.max(1,Math.round(maxHP()*.01));P.hp=Math.max(1,P.hp-dmg);const c=headOf(P.pos,1.1);for(let k=0;k<3;k++)lightning(c,c.clone().add(V3(rand(-1.4,1.4),rand(-.6,1.6),rand(-1.4,1.4))),0xb080ff);
  flash(c,0xb080ff,6);P.shake=Math.max(P.shake,.35);P.pos.x-=out.reduce((s,o)=>s+o[0],0)*.9;P.pos.z-=out.reduce((s,o)=>s+o[1],0)*.9;try{vib(40)}catch(x){}try{sx('zap',.6,()=>{try{sfx.chain&&sfx.chain()}catch(x){}})}catch(x){}
  if(PB.msg<=0){PB.msg=5;toast("You can't leave this illusion prison.",'The barrier stings')}}
{const _mt=muTick;muTick=function(dt){_mt(dt);try{pmBarrierTick(dt)}catch(x){}}}
/* ---------- fast collision for a city with thousands of small pieces ---------- */
function pmHash(){PM.hashN=boxes.length;const H=new Map();for(const b of boxes){const i0=Math.floor(b.x0/16),i1=Math.floor(b.x1/16),j0=Math.floor(b.z0/16),j1=Math.floor(b.z1/16);if((i1-i0+1)*(j1-j0+1)>400){(H.big=H.big||[]).push(b);continue}
  for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const k=i*100000+j;const L=H.get(k);if(L)L.push(b);else H.set(k,[b])}}PM.bh=H}
function collide(p,r,ghost,skipBlocks){if(MODE==='open'){owCollideAll(p,r,ghost,skipBlocks,p===P.pos);return}
  if(PM.hashN!==boxes.length||!PM.bh)pmHash();const H=PM.bh,seen=PM.seen||(PM.seen=new Set());seen.clear();const i0=Math.floor((p.x-r-1)/16),i1=Math.floor((p.x+r+1)/16),j0=Math.floor((p.z-r-1)/16),j1=Math.floor((p.z+r+1)/16);
  const test=b=>{if(seen.has(b))return;seen.add(b);if(skipBlocks&&b.block)return;if(p.y>b.h)return;const cx=clamp(p.x,b.x0,b.x1),cz=clamp(p.z,b.z0,b.z1);const dx=p.x-cx,dz=p.z-cz,d2=dx*dx+dz*dz;
    if(d2<r*r){if(d2>1e-6){const d=Math.sqrt(d2);p.x=cx+dx/d*r;p.z=cz+dz/d*r}else{const l=p.x-b.x0,rr=b.x1-p.x,t=p.z-b.z0,bt=b.z1-p.z,m=Math.min(l,rr,t,bt);if(m===l)p.x=b.x0-r;else if(m===rr)p.x=b.x1+r;else if(m===t)p.z=b.z0-r;else p.z=b.z1+r}}};
  for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const L=H.get(i*100000+j);if(L)for(const b of L)test(b)}if(H.big)for(const b of H.big)test(b);
  if(!ghost&&p!==P.pos&&Math.abs(p.z)<RIVER+r){const br=BRIDGES.find(b=>Math.abs(p.x-b)<BRW);if(br!==undefined){if(Math.abs(p.z)<RIVER)p.x=clamp(p.x,br-BRW+r,br+BRW-r)}else p.z=p.z>=0?RIVER+r:-(RIVER+r)}
  p.x=clamp(p.x,WB.x0+2,WB.x1-2);p.z=clamp(p.z,WB.z0+2,WB.z1-2)}
/* ---------- build a region of the plan ---------- */
function pmRegion(key,WBx,inArea,parent,ilTest,stArea){if(PM.built[key])return;PM.built[key]=1;PM.fount=PM.fount||[];
  for(const [n,p,w] of PM.STREETS)if(!PM.streets.some(s=>s.n===n))PM.streets.push({n,p,w});
  const lamps=[],trees=[],ilLamps=[];
  pmStreets(WBx,stArea||inArea,parent,lamps,trees);
  const list=pmRows(WBx,inArea);const il=ilTest?list.filter(o=>ilTest(o.x,o.z)):[],real=ilTest?list.filter(o=>!ilTest(o.x,o.z)):list;
  pmBuild(real,parent,false);if(il.length&&IL.group)pmBuild(il,IL.group,true);
  /* corner furniture */
  const corners=[];for(const s of PM.streets)for(const q of s.p){if(!inArea(q[0],q[1])||Math.abs(q[1])<44)continue;corners.push(q)}
  let wf=0;for(const q of corners){const a=Math.random()*TAU;const x=q[0]+Math.cos(a)*9,z=q[1]+Math.sin(a)*9;if(!inArea(x,z)||pmOnStreet(x,z,null,.2)||PM.obbs.some(o=>Math.hypot(o.x-x,o.z-z)<o.w*.7))continue;
    if(wf++%2===0)pmWallace(parent||scene,x,z)}
  pmLampFlush(lamps,parent||scene);for(const l of lamps)lampList.push(l);try{pmDress(parent||scene)}catch(x){console.warn(x)}
  const tr=trees.filter(t=>!PM.obbs.some(o=>Math.abs(o.x-t[0])<o.w/2+1&&Math.abs(o.z-t[1])<o.w/2+1));for(const t of tr)treeList.push(t);try{ptrPlant(tr,parent,true)}catch(x){console.warn(x)}
  PM.bld.push(...list);drawWorldMap()}
/* map: streets and building footprints */
WMX.push((x,X,Z)=>{x.fillStyle='#8a7f92';for(const o of PM.bld){if(o.il&&CH2&&CH2.expanded)continue;const cs=pmCorners(o);x.beginPath();x.moveTo(X(cs[0][0]),Z(cs[0][1]));for(let i=1;i<4;i++)x.lineTo(X(cs[i][0]),Z(cs[i][1]));x.fill()}
  x.strokeStyle='#3a3448';for(const s of PM.streets){x.lineWidth=s.w*.9;x.beginPath();s.p.forEach((q,i)=>i?x.lineTo(X(q[0]),Z(q[1])):x.moveTo(X(q[0]),Z(q[1])));x.stroke()}});
/* chapter one: the small map, with the illusion quarter (Trocadéro, Invalides, Orsay) built into the illusion group */
if(MODE!=='open'){PM.prot.push([SPAWN.x,SPAWN.z,10],[ARC.x,ARC.z,30]);
  const ilT=(x,z)=>(x>=-180&&x<=-72&&z>=-144&&z<=-36)||(x>=72&&x<=144&&z>=36&&z<=288)||(x>=144&&x<=216&&z>=36&&z<=72);
  const resv0=PM.RESV;PM.RESV=resv0.filter((r,i)=>i!==2&&i!==3&&i!==4);
  const W1={x0:WB.x0,x1:WB.x1,z0:WB.z0,z1:WB.z1};try{pmRegion('c1',W1,(x,z)=>x>W1.x0+4&&x<W1.x1-4&&z>W1.z0+4&&z<W1.z1-4,scene,ilT)}catch(e){console.warn('pm c1',e)}
  for(const o of PM.bld)if(ilT(o.x,o.z))o.il=1;PM.RESV=resv0;try{pmBarrier()}catch(e){}}
/* chapter two: the prison breaks, the illusion quarter falls, the rest of the 7th and 16th appear */
{const _ex=ch2ExpandParis;ch2ExpandParis=function(){const was=CH2.expanded;
  if(!was&&MODE!=='open'){for(const L of PM.ilLots){for(const [k,a] of blockLots){const i=a.indexOf(L);if(i>=0)a.splice(i,1)}}PM.ilLots=[];for(const B of PM.ilBoxes){const i=boxes.indexOf(B);if(i>=0)boxes.splice(i,1)}PM.ilBoxes=[];const keep=PM.obbs.filter(o=>!o.il);PM.obbs=[];PM.hash.clear();for(const o of keep)pmAdd(o)}
  const r=_ex.apply(this,arguments);if(was||MODE==='open')return r;
  try{for(const p of(C2P.mapPins||[]))PM.prot.push([p[0],p[1],10]);const old={x0:-212,x1:212,z0:-212,z1:300};
    const inNew=(x,z)=>x>WB.x0+4&&x<WB.x1-4&&z>WB.z0+4&&z<WB.z1-4&&!(x>old.x0+2&&x<old.x1-2&&z>old.z0+2&&z<old.z1-2);
    pmRegion('c2',WB,(x,z)=>inNew(x,z)||(x>=-180&&x<=-72&&z>=-144&&z<=-36)||(x>=72&&x<=144&&z>=36&&z<=288)||(x>=144&&x<=216&&z>=36&&z<=72),C2P.g||scene,null,inNew)}catch(e){console.warn('pm c2',e)}
  try{pmBarrier()}catch(e){}return r}}

/* the collision hash refreshes itself every two seconds (boxes come and go with zones and landmarks) */
{let t=0;const _mt=muTick;muTick=function(dt){_mt(dt);t+=dt;if(t>2){t=0;PM.hashN=-1}}}

/* ================= the Seine: stone embankments, the river lowered between them, real arched bridges ================= */
const PBR={done:new Set(),emb:0};
function pmStoneM(){return PM.stoneM||(PM.stoneM=phTag(std({color:0xc8bea6,roughness:.88,envMapIntensity:.35,emissive:0x0e0b07}),'castle_brick_02_red',{c:.08}))}
function pmLowerRiver(){if(MODE==='open')return;const rw=scene.getObjectByName('riverWater');if(!rw)return;const m=rw.material;scene.traverse(o=>{if(o.isMesh&&o.material===m&&Math.abs(o.position.z)<1&&o.position.y>-1)o.position.y=-2.3})}
function pmEmbank(x0,x1){const M=pmStoneM();const L=x1-x0;for(const s of[-1,1]){const w=new THREE.Mesh(new THREE.BoxGeometry(L,2.8,.7),M);w.position.set((x0+x1)/2,-1.4+.05,s*(RIVER+.35));w.receiveShadow=true;scene.add(w);
    /* mooring rings and a dark tide line */
    const tl=new THREE.Mesh(new THREE.PlaneGeometry(L,.6),new THREE.MeshBasicMaterial({color:0x1a1814,transparent:true,opacity:.55}));tl.position.set((x0+x1)/2,-2.05,s*(RIVER-.01));tl.rotation.y=s>0?Math.PI:0;scene.add(tl)}}
function pmBridge(bx){if(PBR.done.has(bx)||MODE==='open')return;PBR.done.add(bx);const M=pmStoneM();const G=new THREE.Group();scene.add(G);const Z=RIVER+1.5;
  /* hide the old flat rails and the buried torus */
  scene.traverse(o=>{if(!o.isMesh||!o.geometry||!o.geometry.parameters)return;const p=o.geometry.parameters;if(Math.abs(o.position.x-bx)<BRW+.6&&Math.abs(o.position.z)<1){if(p.width===.4&&p.height===1)o.visible=false;if(o.geometry.type==='TorusGeometry'&&o.position.y<-5)o.visible=false}});
  /* arched faces: three elliptical arches over the water */
  const sh=new THREE.Shape();sh.moveTo(-Z,-2.6);sh.lineTo(Z,-2.6);sh.lineTo(Z,.5);sh.lineTo(-Z,.5);sh.lineTo(-Z,-2.6);
  for(const zc of[-6.2,0,6.2]){const h=new THREE.Path();const hw=2.55,yb=-2.6,yt=-.55;h.moveTo(zc-hw,yb);h.lineTo(zc-hw,-1.6);h.absellipse(zc,-1.6,hw,yt+1.6,Math.PI,0,true);h.lineTo(zc+hw,yb);h.lineTo(zc-hw,yb);sh.holes.push(h)}
  const D=BRW*2;const eg=new THREE.ExtrudeGeometry(sh,{depth:D,bevelEnabled:false,curveSegments:14});eg.rotateY(-Math.PI/2);const face=new THREE.Mesh(eg,M);face.position.set(bx+D/2,0,0);face.castShadow=face.receiveShadow=true;G.add(face);
  /* cutwaters at the piers */
  for(const zc of[-3.1,3.1])for(const s of[-1,1]){const c=new THREE.Mesh(new THREE.CylinderGeometry(0,1.05,2.6,4),M);c.rotation.z=s*Math.PI/2;c.rotation.x=Math.PI/4;c.scale.set(1,1,.6);c.position.set(bx+s*(BRW+.6),-1.3,zc);G.add(c)}
  /* balustrades: turned balusters under a stone rail */
  const prof=[[.0,0],[.11,0],[.11,.08],[.06,.14],[.05,.3],[.1,.5],[.11,.62],[.06,.75],[.07,.8],[.12,.84],[0,.84]].map(([a,b])=>new THREE.Vector2(a,b));const bg=new THREE.LatheGeometry(prof,8);
  const N=Math.floor(Z*2/.55);const im=new THREE.InstancedMesh(bg,M,N*2);const m4=new THREE.Matrix4();let k=0;for(const s of[-1,1])for(let i=0;i<N;i++){m4.makeTranslation(bx+s*(BRW-.25),.5,-Z+.3+i*.55);im.setMatrixAt(k++,m4)}im.instanceMatrix.needsUpdate=true;G.add(im);
  for(const s of[-1,1]){const r=new THREE.Mesh(new THREE.BoxGeometry(.34,.16,Z*2),M);r.position.set(bx+s*(BRW-.25),1.42,0);G.add(r);for(const z of[-Z,-3.1,3.1,Z]){const p=new THREE.Mesh(new THREE.BoxGeometry(.5,1.2,.5),M);p.position.set(bx+s*(BRW-.25),1,z);G.add(p)}}
  /* candelabra: dark iron posts, three lit globes */
  const iron=PM.ironM||(PM.ironM=std({color:0x1c2a22,roughness:.4,metalness:.7})),glob=PM.globM||(PM.globM=new THREE.MeshBasicMaterial({color:0xffe2a8}));
  for(const s of[-1,1])for(const z of[-Z+.3,0,Z-.3]){const x=bx+s*(BRW-.25);const p=new THREE.Mesh(new THREE.CylinderGeometry(.07,.14,3.6,8),iron);p.position.set(x,3.3,z);G.add(p);
    for(const [ox,oy] of[[-.45,5.05],[.45,5.05],[0,5.4]]){const g=new THREE.Mesh(new THREE.SphereGeometry(.2,10,8),glob);g.position.set(x,oy,z+ox);G.add(g);const gl=glowSprite(0xffc070,1.8,.55);gl.position.copy(g.position);G.add(gl)}
    const arm=new THREE.Mesh(new THREE.BoxGeometry(.06,.06,1),iron);arm.position.set(x,5,z);G.add(arm)}
  G.traverse(o=>{if(o.isMesh)o.receiveShadow=true})}
/* fountains of the Trocadéro: arcing jets toward the basin, two great water cannons, splashes */
function pmJetMat(){return PM.jetM||(PM.jetM=new THREE.ShaderMaterial({uniforms:{uT:{value:0}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,
  vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform float uT;varying vec2 vU;float h(float x){return fract(sin(x*91.3)*437.5);}void main(){float s=fract(vU.x*6.-uT*2.2);float n=h(floor(vU.y*7.)+floor(vU.x*40.-uT*16.));float a=(.35+.65*smoothstep(.2,.9,s))*(.6+.4*n)*smoothstep(0.,.08,vU.x)*smoothstep(1.,.85,vU.x);gl_FragColor=vec4(vec3(.82,.92,1.)*a*.75,a*.7);}'}))}
function pmJet(G,a,b,h,r){const mid=a.clone().lerp(b,.5);mid.y+=h;const cur=new THREE.QuadraticBezierCurve3(a,mid,b);const m=new THREE.Mesh(new THREE.TubeGeometry(cur,24,r,6,false),pmJetMat());G.add(m);return{m,b}}
function pmTrocFountains(){if(PM.troc||!C2P.jets)return;PM.troc=1;const G=new THREE.Group();scene.add(G);const cx=-126;for(const j of C2P.jets)j.visible=false;PM.splash=[];
  for(let k=0;k<10;k++)for(const s of[-1,1]){const z=-34-k*5.2;const a=V3(cx+s*7.4,.35,z),b=V3(cx+s*1.6,.1,z-1.2);const J=pmJet(G,a,b,2.6+(k%2)*.8,.09);PM.splash.push(J.b)}
  for(const s of[-1,1]){const a=V3(cx+s*3,.3,-30),b=V3(cx+s*1,.1,-62);const J=pmJet(G,a,b,7.5,.28);PM.splash.push(J.b)}
  for(let k=0;k<6;k++){const z=-40-k*8;for(const s of[-1,1]){const a=V3(cx+s*.6,.2,z);const b=V3(cx+s*.6,.2,z-.01);const c=new THREE.Mesh(new THREE.CylinderGeometry(.05,.18,4.5,8,1,true),pmJetMat());c.position.set(a.x,2.4,a.z);G.add(c)}}
  /* basin edge in stone */
  const M=pmStoneM();for(const s of[-1,1]){const e=new THREE.Mesh(new THREE.BoxGeometry(.7,.6,57),M);e.position.set(cx+s*8.3,.3,-58);G.add(e)}for(const z of[-29.5,-86.5]){const e=new THREE.Mesh(new THREE.BoxGeometry(17.3,.6,.7),M);e.position.set(cx,.3,z);G.add(e)}}
{const _mt=muTick;muTick=function(dt){_mt(dt);if(PM.jetM){PM.jetM.uniforms.uT.value+=dt;if(PM.splash&&Math.random()<.6){const b=PM.splash[(Math.random()*PM.splash.length)|0];if(P.pos.distanceTo(b)<90)SP.emit(b,{n:2,c0:0xffffff,c1:0x9ad0ff,s0:.35,s1:.05,life:.5,up:2.2,speed:1.2})}}
  for(const f of PM.fount||[])if(Math.random()<.05&&Math.abs(P.pos.x-f.x)<40&&Math.abs(P.pos.z-f.z)<40)SP.emit(V3(f.x,f.y,f.z),{n:1,c0:0xffffff,c1:0x9ad0ff,s0:.12,s1:.03,life:.4,up:.2,speed:.3})}}
/* Place du Trocadéro: Marshal Foch on horseback, in bronze */
function pmFoch(){if(PM.foch||MODE==='open')return;PM.foch=1;const c=PM.CIRCLES[0];const br=std({color:0x3a4a3c,roughness:.45,metalness:.7}),M=pmStoneM();const g=new THREE.Group();g.position.set(c.x,0,c.z);scene.add(g);
  const pd=new THREE.Mesh(new THREE.BoxGeometry(4,4,7),M);pd.position.y=2;g.add(pd);const body=new THREE.Mesh(new THREE.CylinderGeometry(.9,.9,4.2,10),br);body.rotation.x=Math.PI/2;body.position.y=5.6;g.add(body);
  const neck=new THREE.Mesh(new THREE.CylinderGeometry(.45,.7,2.2,8),br);neck.position.set(0,6.9,2.2);neck.rotation.x=-.6;g.add(neck);const head=new THREE.Mesh(new THREE.BoxGeometry(.6,.7,1.4),br);head.position.set(0,7.8,3);head.rotation.x=.5;g.add(head);
  for(const [x,z] of[[-.55,1.4],[.55,1.4],[-.55,-1.4],[.55,-1.4]]){const l=new THREE.Mesh(new THREE.CylinderGeometry(.18,.14,2.3,6),br);l.position.set(x,3.2+1.15,z);g.add(l)}
  const rider=new THREE.Mesh(new THREE.CylinderGeometry(.42,.5,1.9,8),br);rider.position.set(0,7.4,.2);g.add(rider);const rh=new THREE.Mesh(new THREE.SphereGeometry(.36,10,8),br);rh.position.set(0,8.6,.3);g.add(rh);
  boxes.push({x0:c.x-2,x1:c.x+2,z0:c.z-3.5,z1:c.z+3.5,h:9,pm:1})}
function pmSeine(){if(MODE==='open')return;try{pmLowerRiver()}catch(x){}if(!PBR.emb){PBR.emb=1;pmEmbank(WB.x0-30,WB.x1+30)}for(const b of BRIDGES)try{pmBridge(b)}catch(x){console.warn(x)}try{pmFoch()}catch(x){}}
if(MODE!=='open')pmSeine();
{const _ex=ch2ExpandParis;ch2ExpandParis=function(){const r=_ex.apply(this,arguments);if(MODE!=='open'){try{pmLowerRiver();pmEmbank(-460,-242);pmEmbank(242,460);for(const b of BRIDGES)pmBridge(b);pmTrocFountains()}catch(x){console.warn(x)}}return r}}
