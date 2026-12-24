window.B1={log:[],go(p,run){const M=S.P.A;const d=Math.atan2(p.x-M.pos.x,p.z-M.pos.z);S.C.yaw=d;S.In.touchMove(0,1,run)},stop(){S.In.touchMove(null)},
tick(){const P=S.P,A=P.A,R=S.Attic.R;const o=document.querySelector('#obj .t').textContent;if(!P.on){this.stop();S.In.release('s1');return}
 if(/Grandma/.test(o))return this.go(S.Story.CAST.Gr.pos);
 if(/Hide/.test(o))return this.go(A.pos.z>-18?R(1.4,0,4.9):R(.35,0,6));
 if(/stairs/.test(o)){const z=-13.36-A.pos.z;return this.go(A.pos.x>-1.2?R(-1.6,0,5.45):R(-3.4,0,6.2))}
 if(/Throw/.test(o)){this.stop();S.I.hit.s1=1;return}
 if(/Hold/.test(o)){S.In.press('s1');return}
 if(/Follow/.test(o))return this.go(A.pos.x<33?S.V(36,0,-2):S.V(46,0,-14),1);
 const t=S.E.filter(e=>e.alive&&!e.hidden).sort((a,b)=>a.pos.distanceTo(A.pos)-b.pos.distanceTo(A.pos))[0];if(!t){this.stop();return}
 if(this.god)P.hp=100;this.n=(this.n||0)+1;const d=t.pos.distanceTo(A.pos);S.C.yaw=Math.atan2(t.pos.x-A.pos.x,t.pos.z-A.pos.z);S.C.pitch=.1;S.In.touchMove(.7*Math.sin(this.n/40),d<4?-1:d>10?1:0);
 S.In.press('s1');if(this.n%25===0)S.I.hit.s2=1;if(this.n%11===0)S.I.hit.s3=1;if(this.n%45===0||t.striking&&this.n%6===0)S.I.hit.blink=1;if(P.ult>=1)S.I.hit.ult=1}};

window.B2={god:1,n:0,go(p,run){const M=S.P.A;S.C.yaw=Math.atan2(p.x-M.pos.x,p.z-M.pos.z);S.In.touchMove(0,1,run)},stop(){S.In.touchMove(null)},
tick(){const P=S.P,A=P.A;const o=document.querySelector('#obj .t').textContent;if(!P.on){this.stop();S.In.release('s1');return}if(this.god)P.hp=100;if(this.dm)P.dm=this.dm;this.n++;
 if(/Cross the ice/.test(o))return this.go(S.V(2,0,46),1);
 const sac=S.Story.X.sacs;if(/venom/.test(o)&&S.E.filter(e=>e.alive).length===0){const w=document.querySelector('#way');const q=sac&&sac.l[0]&&sac.l[0].o.position;if(q)return this.go(q,1)}
 const L=S.E.filter(e=>e.alive&&!e.hidden).sort((a,b)=>a.pos.distanceTo(A.pos)-b.pos.distanceTo(A.pos));const t=L.find(e=>e.guard)||L[0];if(!t){this.stop();return}
 const d=t.pos.distanceTo(A.pos),q=t.aim?t.aim():t.pos;S.C.yaw=Math.atan2(q.x-A.pos.x,q.z-A.pos.z);S.C.pitch=t.h>5?-.12:.06;const far=t.flame?6:t.boss?9:7;S.In.touchMove(.7*Math.sin(this.n/40),d<far*.45?-1:d>far*1.3?1:0,d>16);
 S.In.press('s1');if(t.flame){if(this.n%4===0)S.I.hit.s3=1}else{if(!P.know){if(this.n%25===0)S.I.hit.s2=1;if(this.n%11===0)S.I.hit.s3=1}}if(P.know&&this.n%20===0)S.I.hit.s4=1;if(this.n%45===0||t.striking&&this.n%6===0)S.I.hit.blink=1;if(this.n%70===0)S.I.hit.jump=1;if(P.ult>=1)S.I.hit.ult=1}};

window.Bot={tick(){const o=document.querySelector('#obj .t').textContent;(S.P.A.key==='kid'||/Follow/.test(o)?B1:B2).tick()}};