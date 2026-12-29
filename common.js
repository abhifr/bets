const $=s=>document.querySelector(s);
const dec=o=>o>0?1+o/100:1+100/-o;
const am=d=>d>=2?'+'+Math.round((d-1)*100):String(Math.round(-100/(d-1)));
const pct=x=>x.toFixed(1)+'%';
const MK={pts:'PTS',reb:'REB',ast:'AST',fg3m:'3PM'};
const fmtO=o=>o>0?'+'+o:String(o);
async function j(p){const r=await fetch(p,{cache:'no-store'});if(!r.ok)throw new Error(p+' '+r.status);return r.json()}
function nav(on){return `<header><h1>NBA picks</h1><a href="index.html" class="${on==='i'?'on':''}">Picks</a><a href="builder.html" class="${on==='b'?'on':''}">Parlay builder</a><a href="method.html" class="${on==='m'?'on':''}">Method</a></header>`}
const FOOT='<footer>Model output for personal research, not advice. Prices are snapshots and change. Same-team and same-game legs are one correlated bet. Do not stake more than you are fine losing; a long parlay hits rarely.</footer>';
function esc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
