(()=>{
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fo=o=>o>0?'+'+o:String(o);
const MKL={pts:'PTS',reb:'REB',ast:'AST',fg3m:'3PM'};
const sg=(v,d=1)=>(v>=0?'+':'')+v.toFixed(d);
function chart(t,line,over){
 const L=t.log,n=L.length,bw=34,gap=12,W=n*(bw+gap)+gap,H=190,top=24,base=H-38;
 const mx=Math.max(line*1.5,...L.map(g=>g.v))+1,Y=v=>base-(v/mx)*(base-top);
 const hit=g=>over?g.v>line:g.v<line;
 let s=`<svg class=tchart viewBox="0 0 ${W} ${H}" role=img aria-label="Game log against the line">`;
 L.forEach((g,i)=>{const x=gap+i*(bw+gap);
  s+=`<rect x=${x} y=${Y(g.v)} width=${bw} height=${Math.max(2,base-Y(g.v))} rx=4 fill="${hit(g)?'var(--acc)':'var(--bad)'}" opacity=.85 />
  <text x=${x+bw/2} y=${Y(g.v)-5} text-anchor=middle font-size=11 font-weight=700 fill="var(--fg)">${g.v}</text>
  <text x=${x+bw/2} y=${base+14} text-anchor=middle font-size=10 fill="var(--mut)">${esc(g.d)}</text>
  <text x=${x+bw/2} y=${base+26} text-anchor=middle font-size=10 fill="var(--mut)">${esc(g.o)}</text>`});
 return s+`<line x1=0 x2=${W} y1=${Y(line)} y2=${Y(line)} stroke="var(--warn)" stroke-dasharray="4 3"/><text x=${W-4} y=${Y(line)-4} text-anchor=end font-size=10 fill="var(--warn)">line ${line}</text></svg>`}
function rankTbl(rows,head,k){
 if(!rows||!rows.length)return '';
 return `<table class=tt><tr><th>${head}<th class=n>His share<th class=n>${esc(k)} allows<th class=n>Rank</tr>${rows.map(r=>`<tr><td>${esc(r.z)}<td class=n>${r.sh}%<td class=n>${r.opp}%<td class=n><span class="rk ${r.rk>=21?'good':r.rk<=10?'bad':''}">${r.rk}</span></tr>`).join('')}</table>`}
function playTbl(p,k){
 if(!p||!p.rows||!p.rows.length)return '';
 const d=p.f>=1?'about '+Math.round((p.f-1)*100)+'% more':'about '+Math.round((1-p.f)*100)+'% less';
 return `<h4>Play types</h4><table class=tt><tr><th>Play type<th class=n>His share<th class=n>His PPP<th class=n>${esc(k)} allows<th class=n>Rank</tr>${p.rows.map(r=>`<tr><td>${esc(r.t)}<td class=n>${r.sh}%<td class=n>${r.ppp.toFixed(2)}<td class=n>${r.opp.toFixed(2)}<td class=n><span class="rk ${r.rk>=21?'good':r.rk<=10?'bad':''}">${r.rk}</span></tr>`).join('')}</table><div class="mut sm">Points per possession by NBA.com play type. Rank 30 means the opponent allows the most points per possession on that play type. Weighted by his play mix, ${esc(k)} allows ${d} than the league average (factor ${p.f.toFixed(2)}).</div>`}
function open(leg,t){
 if(!leg||!t)return;close();
 const over=leg.side!=='under',line=leg.line,L=t.log||[];
 const hits=L.filter(g=>over?g.v>line:g.v<line).length,avg=L.length?L.reduce((a,g)=>a+g.v,0)/L.length:null;
 const wo=(t.without||[]).map(w=>`<tr><td>${esc(w.p)}${w.st?` <span class="chip w">${esc(w.st)}</span>`:''}<td class=n>${w.avg.toFixed(1)}<td class=n>${w.base!=null?sg(w.avg-w.base):''}<td class=n>${w.n}${w.n<5?' <span class="chip w">small</span>':''}</tr>`).join('');
 const a=t.adj;
 const pw=(t.presser||[]).map(p=>`<div class=sm style="margin:4px 0"><span class=chip>${esc(p.tag||'note')}</span> ${esc(p.text)} <span class=mut>${esc(p.who||'')}${p.when?' · '+esc(p.when):''}</span></div>`).join('');
 const pre=pw?`<div class=tbox><b>PresserWire</b>${pw}</div>`:'';
 const adj=a?`<div class=tbox><b>Hit-rate nudge: ${a.applied?sg(a.pts):'none'}</b> <span class="mut sm">${esc(a.why||'')}</span></div>`:'';
 const el=document.createElement('div');el.className='tm';el.id='tm';
 el.innerHTML=`<div class=tmc role=dialog aria-modal=true><button class="ghost tmx" data-tc=1>Close</button>
 <h3>${esc(leg.player)} <small class=mut>${esc(leg.team)} · ${esc(leg.game)}</small></h3>
 <div class=pp>${MKL[leg.market]} <b>${over?'over':'under'} ${line}</b> <span class=price>${fo(leg.odds)}</span> <span class=bk>${esc(leg.book)}</span></div>
 ${L.length?`<div class=tbox><b>${hits} of ${L.length}</b> ${over?'over':'under'} ${line} · avg ${avg.toFixed(1)} (${sg(avg-line)} vs line)</div><div style="overflow-x:auto">${chart(t,line,over)}</div>`:''}
 ${wo?`<h4>Without a teammate</h4><table class=tt><tr><th>Teammate<th class=n>Avg without<th class=n>Change<th class=n>Games</tr>${wo}</table>`:''}
 ${rankTbl(t.zones,t.zone_head||'Zone',t.opp||'Opponent')}
 ${rankTbl(t.pt,'Set up by',t.opp||'Opponent')}
 ${playTbl(t.play,t.opp||'Opponent')}
 ${t.zones||t.pt?'<div class="mut sm">Rank 30 means the opponent allows the largest share there, which favors him when it is where he gets his production. Green is 21 to 30, red is 1 to 10.</div>':''}
 ${t.read?`<div class=tbox>${esc(t.read)}</div>`:''}${pre}${adj}
 <div class="mut sm" style="margin-top:8px">${esc(t.src||'')}</div></div>`;
 document.body.appendChild(el)}
function close(){const e=document.getElementById('tm');if(e)e.remove()}
document.addEventListener('click',e=>{const t=e.target;if(t.id==='tm'||(t.closest&&t.closest('[data-tc]')))close()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
window.NBATrends={open,close};
})();
