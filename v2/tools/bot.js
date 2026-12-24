window.Bot={log:[],go(p,run){const M=S.P.A;const d=Math.atan2(p.x-M.pos.x,p.z-M.pos.z);S.C.yaw=d;S.In.touchMove(0,1,run)},stop(){S.In.touchMove(null)},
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
