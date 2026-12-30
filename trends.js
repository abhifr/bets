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
function passTbl(p){
 if(!p||!p.rows||!p.rows.length)return '';
 const ch=f=>f===1?' <span class="chip w">out</span>':f===2?' <span class="chip w">questionable</span>':'';
 const ex=p.rows.filter(r=>r.f).reduce((a,r)=>a+r.sh,0);
 return `<h4>Who he sets up</h4><table class=tt><tr><th>Teammate<th class=n>His passes<th class=n>AST/g<th class=n>FGA/g<th class=n>FG%</tr>${p.rows.map(r=>`<tr><td>${esc(r.p)}${ch(r.f)}<td class=n>${r.sh}%<td class=n>${r.ast.toFixed(1)}<td class=n>${r.fga.toFixed(1)}<td class=n>${r.fg}%</tr>`).join('')}</table><div class="mut sm">NBA.com passing tracking. His passes: share of his passes that go to each teammate. AST/g and FGA/g: assists and shots the teammate gets off his passes per game, with the teammate's FG% on them. He makes ${p.pass} passes and gets ${p.ast} assists per game on ${p.fga} shots created.${ex?` ${ex}% of his passes go to the listed teammates who are out or questionable tonight.`:''}</div>`}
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
 ${rankTbl(t.pt,'Assist type',t.opp||'Opponent')}
 ${passTbl(t.pass)}
 ${leg.market==='pts'?playTbl(t.play,t.opp||'Opponent'):''}
 ${t.zones||t.pt?'<div class="mut sm">Rank 30 means the opponent allows the largest share there, which favors him when it is where he gets his production. Green is 21 to 30, red is 1 to 10.</div>':''}
 ${t.read?`<div class=tbox>${esc(t.read)}</div>`:''}${pre}${adj}
 <div class="mut sm" style="margin-top:8px">${esc(t.src||'')}</div></div>`;
 document.body.appendChild(el)}
function close(){const e=document.getElementById('tm');if(e)e.remove()}
document.addEventListener('click',e=>{const t=e.target;if(t.id==='tm'||(t.closest&&t.closest('[data-tc]')))close()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
function build(leg,B){
 const e=B.P&&B.P[leg.player];if(!e)return null;const T=leg.team,opp=(leg.game||'').split('@').filter(x=>x!==T)[0],o=B.O[opp];if(!o)return null;
 const MX={pts:0,reb:1,ast:2,fg3m:3},mk=leg.market,over=leg.side!=='under';
 const gl=B.G[T]||[],lv=(e.l&&e.l[MX[mk]])||[],log=[];lv.forEach((v,i)=>{if(v!=null&&gl[i])log.push({d:gl[i][0],o:gl[i][1],v})});
 const t={log,opp},ln=leg.player.replace(/ (Jr\.?|Sr\.?|II|III|IV)$/,'').split(' ').pop();
 const tmo=(B.Tm[T]||{}).out||[],wk=mk==='reb'?'r':'u',stn=wk==='r'?'reb per 36':'usage';
 t.without=((e.w&&e.w[wk])||[]).map(r=>({p:tmo[r[0]],st:stn,avg:r[2],base:r[1],n:r[3]}));
 const ZN=['At rim','Short mid','Long mid','Corner 3','Above-break 3'];let rows=null,rd1='';
 if(mk==='pts'&&e.z){rows=ZN.map((z,i)=>({z,sh:e.z[i],opp:o.z[i][0],rk:o.z[i][1]}));t.zones=rows;t.zone_head='Shot zone'}
 else if(mk==='fg3m'&&e.z&&e.z[3]+e.z[4]>0){const c=Math.round(100*e.z[3]/(e.z[3]+e.z[4]));rows=[{z:'Corner 3',sh:c,opp:o.c3[0],rk:o.c3[1]},{z:'Above-break 3',sh:100-c,opp:100-o.c3[0],rk:31-o.c3[1]}];t.zones=rows;t.zone_head='3-pt zone'}
 else if(mk==='reb'&&e.r){t.zones=[{z:'2-pt misses',sh:e.r[0],opp:o.m[0],rk:o.m[1]},{z:'3-pt misses',sh:e.r[1],opp:100-o.m[0],rk:31-o.m[1]}];t.zone_head='Miss type'}
 else if(mk==='ast'&&e.a){rows=ZN.map((z,i)=>({z,sh:e.a[i],opp:o.a[i][0],rk:o.a[i][1]}));t.pt=rows}
 if(e.p&&e.p.length){const L=['Isolation','Trans','PnR ball','PnR roll man','Post-up','Spot-up','Handoff','Cut','Off screen','Putback','Misc'];
  const pr=e.p.filter(r=>o.pl[r[0]]).map(r=>({t:L[r[0]],sh:r[1],ppp:r[2],opp:o.pl[r[0]][0],rk:o.pl[r[0]][1],x:B.lgp[r[0]]}));
  if(pr.length){const sw=pr.reduce((a,r)=>a+r.sh,0),f=pr.reduce((a,r)=>a+r.sh*r.opp/r.x,0)/sw;pr.forEach(r=>delete r.x);t.play={rows:pr,f:Math.round(f*100)/100}}}
 if(mk==='reb'&&t.zones)rd1=ln+' rebounds '+e.r[0]+'% of defensive 2-pt misses and '+e.r[1]+'% of 3-pt misses; '+o.m[0]+'% of '+opp+' misses are 2s (rank '+o.m[1]+' of 30, 30 = most).';
 else if(rows){const fav=rows.filter(r=>r.rk>=21),pool=fav.length?fav:rows,r=pool.slice().sort((a,b)=>b.sh-a.sh)[0];
  const what=mk==='ast'?'of his assists come from '+r.z.toLowerCase():'of his '+(mk==='fg3m'?'threes come from ':'shots come from ')+r.z.toLowerCase();
  rd1=ln+': '+r.sh+'% '+what+'; '+opp+' allow '+r.opp+'% there (rank '+r.rk+' of 30, 30 = most).'}
 const w=t.without.slice().sort((a,b)=>Math.abs(b.avg-b.base)-Math.abs(a.avg-a.base))[0];
 const rd2=w?' Largest swing with a teammate out: '+w.p+' out, '+w.st+' '+w.avg+' against '+w.base+' with him ('+w.n+' games).':'';
 let rd3='';
 const PS=B.S&&B.S[leg.player];
 if(mk==='ast'&&PS){const rws=PS.r.map(r=>({p:r[0],sh:r[1],ast:r[2],fga:r[3],fg:r[4],f:r[5]||0}));
  if(rws.length){t.pass={rows:rws,pass:PS.t[0],ast:PS.t[1],fga:PS.t[2]};
   rd3=' Top target: '+rws[0].p+' ('+rws[0].sh+'% of his passes, '+rws[0].ast+' AST/g, '+rws[0].fg+' FG%).';
   const ou=rws.filter(r=>r.f===1),qs=rws.filter(r=>r.f===2);
   if(ou.length)rd3+=' Out tonight: '+ou.map(r=>r.p+' ('+r.sh+'%)').join(', ')+'.';
   if(qs.length)rd3+=' Questionable: '+qs.map(r=>r.p+' ('+r.sh+'%)').join(', ')+'.'}}
 t.read=(rd1+rd2+rd3).trim();
 const a=B.adj&&B.adj[leg.id];
 if(a){const hr=over?a[0]:1-a[0],ap=a[1]!==0;t.adj={applied:ap,pts:Math.round(a[1]*1000)/10,why:'Recent hit rate '+Math.round(hr*100)+'% '+(over?'over ':'under ')+leg.line+' over up to 10 games. Blend '+(+leg.C).toFixed(1)+'%. '+(ap?'Hit rate and matchup point the same way, so the nudge applies.':'No nudge.')}}
 t.presser=[];
 t.src='pbpstats totals and WOWY (pulled 10:50 to 11:10 AM ET Dec 30), NBA.com play types (11 AM), ESPN box scores through 12-29. Without-teammate figures are usage (or reb per 36); n is games the teammate missed. Built from the per-player data file; no PresserWire notes were posted at 11 AM.';
 return t}
window.NBATrends={open,close,build};
})();
