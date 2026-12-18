/* counts every file still downloading, from the very first line of the game (see zz_load2.js) */
const LD2={pend:0,tot:0,done:0,fp:0,iv:[],lastVis:0,hold:0,settle:0,auto:0,autoT:-1e9,autoN:[],off:0,v:0,raf:0,base:{t:0,d:0}};
/* ---------- 1. what is still downloading (films, music and voices stream in the background and do not count) ---------- */
{const M=THREE.DefaultLoadingManager,crit=u=>!/\.(mp4|webm|mp3|ogg|wav|m4a)(\?|$)/i.test(String(u||''));
  const _s=M.itemStart.bind(M),_e=M.itemEnd.bind(M),_x=M.itemError.bind(M);
  M.itemStart=function(u){if(crit(u)){LD2.pend++;LD2.tot++}return _s(u)};
  M.itemEnd=function(u){if(crit(u)){LD2.pend=Math.max(0,LD2.pend-1);LD2.done++}return _e(u)};
  M.itemError=function(u){return _x(u)};
  const _f=window.fetch.bind(window);window.fetch=function(u){const s=typeof u==='string'?u:(u&&u.url)||'';if(!/assets\//.test(s)||!crit(s))return _f.apply(window,arguments);
    LD2.fp++;LD2.tot++;const end=()=>{LD2.fp=Math.max(0,LD2.fp-1);LD2.done++};
    return _f.apply(window,arguments).then(r=>{if(!r.ok||!r.body){end();return r}
      /* count it as done when the body has been read, not when the headers arrive */
      const c=r.clone();c.arrayBuffer().then(end,end);return r},e=>{end();throw e})}}
