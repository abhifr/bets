(()=>{
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fo=o=>o>0?'+'+o:String(o);
const MKL={pts:'PTS',reb:'REB',ast:'AST',fg3m:'3PM',pra:'PRA',pr:'PR',pa:'PA',ra:'RA'};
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
function histTbl(h,leg,t){
 if(!h||!h.length)return `<h4>History against ${esc(t.opp||'them')}</h4><div class="mut sm">No past meetings with 10+ minutes in the seasons checked.</div>`;
 const IXM={pts:[2],reb:[3],ast:[4],fg3m:[5],pra:[2,3,4],pr:[2,3],pa:[2,4],ra:[3,4]},ix=IXM[leg.market],ov=leg.side!=='under',ln=leg.line,hv=t.hv;
 const rows=h.slice().reverse().map(r=>{const v=Math.round(ix.reduce((a,i)=>a+r[i],0)*10)/10,hit=ov?v>ln:v<ln;return `<tr><td>${esc(r[0])}${r[6]?' <span class="chip">playoffs</span>':''}<td class=n>${r[1]}<td class="n ${hit?'pos':'neg'}">${v}</tr>`}).join('');
 const sum=hv?`<div class="sm" style="margin:6px 0"><b>${hv[1]} of ${hv[0]}</b> last meetings ${ov?'over':'under'} ${ln} · ${hv[3]} of ${hv[2]} in all meetings with 10+ minutes</div>`:'';
 return `<h4>History against ${esc(t.opp||'them')}</h4>${sum}<table class=tt><tr><th>Date<th class=n>Min<th class=n>${esc(MKL[leg.market])}</tr>${rows}</table><div class="mut sm">Any season, playoffs included, games with 10+ minutes, latest 10. On about 15,000 past meetings, once the team's overall effect and his own level that season are removed, his last 7 meetings explain almost none of the next one (slope 0.01 to 0.04). It is shown for context and is not counted in the blend.</div>`}
function rankTbl(rows,head,k){
 if(!rows||!rows.length)return '';
 return `<table class=tt><tr><th>${head}<th class=n>His share<th class=n>${esc(k)} allows<th class=n>Rank</tr>${rows.map(r=>{const lo=r.sh<12;return `<tr${lo?' style="opacity:.45"':''}><td>${esc(r.z)}<td class=n>${r.sh}%<td class=n>${r.opp}%<td class=n><span class="rk ${lo?'':(r.rk>=21?'good':r.rk<=10?'bad':'')}">${r.rk}</span></tr>`}).join('')}</table><div class="mut sm">Grey rows are under 12% of his total and carry little weight.</div>`}
function rebTbl(rows,k){
 if(!rows||!rows.length)return '';
 return `<h4>Rebounds by miss location</h4><table class=tt><tr><th>Miss location<th class=n>His rebound %<th class=n>Share of ${esc(k)} misses<th class=n>Rank</tr>${rows.map(r=>`<tr><td>${esc(r.z)}<td class=n>${r.p}%<td class=n>${r.sh}%<td class=n><span class="rk ${r.rk>=21?'good':r.rk<=10?'bad':''}">${r.rk}</span></tr>`).join('')}</table><div class="mut sm">His rebound % is the share of defensive misses from that spot he grabs while on the floor. Rank 30 means the opponent misses the largest share of its shots from there. Opponent offensive rebounding is included in the matchup factor.</div>`}
function mxcTbl(m,k){
 if(!m)return '';
 const TL={G:'high-assist players',B:'high-rebound players',W:'other players',A0:'defensive wings and forwards',A1:'secondary guards',A2:'scoring wings',A3:'pass-first guards',A4:'lead scoring guards',A5:'3-and-D wings',A6:'forwards and stretch bigs',A7:'high-usage forwards and playmaking bigs',A8:'rim-protecting rebounders',A9:'low-usage rebounding forwards'};
 const p=v=>(v>=0?'+':'')+(v/10).toFixed(1)+'%',nm={pts:'Points',reb:'Rebounds',ast:'Assists'};
 const rows=m.comps.map(c=>`<tr><td>${nm[c.mk]}${c.est?' <span class="chip w">estimated</span>':''}<td class=n>${c.sh}%<td class=n>${p(c.raw[0])}<td class=n>${p(c.raw[1])}<td class=n>${p(c.raw[2])}<td class=n>x${(c.M/1000).toFixed(3)}</tr>`).join('');
 return `<h4>Matchup</h4><table class=tt><tr><th>Component<th class=n>Share of his total<th class=n>All players<th class=n>Players like him<th class=n>His mix<th class=n>Factor</tr>${rows}<tr><td><b>Combined factor</b><td><td><td><td><td class=n><b>x${(m.M/1000).toFixed(3)}</b></tr></table>${m.rk?`<div class="sm" style="margin:6px 0">Rank: <b>#${m.rk[0]} of ${m.rk[1]}</b> ${esc(m.lab)} props tonight (1 is easiest). Among ${esc(TL[m.rk[4]]||'players like him')}: <b>#${m.rk[2]} of ${m.rk[3]}</b>.</div>`:''}<div class="mut sm">Each stat has its own factor, built the same way as on single props: how much more or less than usual players have produced against ${esc(k)} this season (all players, players like him, and his own mix of shot zones or assist types), weighted by what held up on games it had not seen. The combined factor is the average of the three, weighted by his projected share of each stat, so it equals the projected total with matchup divided by the projected total without.</div>`}
function mxTbl(m,k){
 if(!m)return '';
 const TL={G:'high-assist players',B:'high-rebound players',W:'other players',A0:'defensive wings and forwards',A1:'secondary guards',A2:'scoring wings',A3:'pass-first guards',A4:'lead scoring guards',A5:'3-and-D wings',A6:'forwards and stretch bigs',A7:'high-usage forwards and playmaking bigs',A8:'rim-protecting rebounders',A9:'low-usage rebounding forwards'};const w=m.w||[1,1,1];const p=v=>(v>=0?'+':'')+(v/10).toFixed(1)+'%';
 const rows=[['All players against '+k,m.raw[0],w[0]],['Players like him ('+(TL[m.type]||'')+')',m.raw[1],w[1]],[m.mk==='fg3m'?'His corner and above-break mix against theirs':'His mix against their weak and strong spots',m.raw[2],w[2]]];
 return `<h4>Matchup</h4><table class=tt><tr><th>Source<th class=n>Seen<th class=n>Weight<th class=n>Counted</tr>${rows.map(r=>`<tr><td>${esc(r[0])}<td class=n>${p(r[1])}<td class=n>${r[2]}<td class=n>${p(r[1]*r[2])}</tr>`).join('')}<tr><td><b>Matchup factor</b><td><td><td class=n><b>x${(m.M/1000).toFixed(3)}</b></tr></table>${m.rk?`<div class="sm" style="margin:6px 0">Rank: <b>#${m.rk[0]} of ${m.rk[1]}</b> ${esc(m.lab)} props tonight (1 is easiest). Among ${esc(TL[m.rk[4]]||'players like him')}: <b>#${m.rk[2]} of ${m.rk[3]}</b>.</div>`:''}<div class="mut sm">Seen is how much more or less than their usual numbers players have produced against ${esc(k)} this season, measured on game results. The weight is what held up when the same measure was tested on games it had not seen. His mix counts at half.${/^A/.test(m.type)?' Style groups are ten box-score archetypes averaged over twelve groupings; the group effect is shrunk toward zero where a defense has faced few players of that style, and counts at '+(m.mk==='ast'?'0.5':'0.4')+' of what was measured.':''} The factor is capped at x0.82 to x1.18.</div>`}
function playTbl(p,k){
 if(!p||!p.rows||!p.rows.length)return '';
 const d=p.f>=1?'about '+Math.round((p.f-1)*100)+'% more':'about '+Math.round((1-p.f)*100)+'% less';
 return `<h4>Play types</h4><table class=tt><tr><th>Play type<th class=n>His share<th class=n>His PPP<th class=n>${esc(k)} allows<th class=n>Rank</tr>${p.rows.map(r=>`<tr><td>${esc(r.t)}<td class=n>${r.sh}%<td class=n>${r.ppp.toFixed(2)}<td class=n>${r.opp.toFixed(2)}<td class=n><span class="rk ${r.rk>=21?'good':r.rk<=10?'bad':''}">${r.rk}</span></tr>`).join('')}</table><div class="mut sm">Points per possession by NBA.com play type. Rank 30 means the opponent allows the most points per possession on that play type. Weighted by his play mix, ${esc(k)} allows ${d} than the league average (factor ${p.f.toFixed(2)}).</div>`}
function passTbl(p){
 if(!p||!p.rows||!p.rows.length)return '';
 const ch=f=>f===1?' <span class="chip w">out</span>':f===2?' <span class="chip w">questionable</span>':'';
 const ex=p.rows.filter(r=>r.f).reduce((a,r)=>a+r.sh,0);
 return `<h4>Who he sets up</h4><table class=tt><tr><th>Teammate<th class=n>His passes<th class=n>AST/g<th class=n>FGA/g<th class=n>FG%</tr>${p.rows.map(r=>`<tr><td>${esc(r.p)}${ch(r.f)}<td class=n>${r.sh}%<td class=n>${r.ast.toFixed(1)}<td class=n>${r.fga.toFixed(1)}<td class=n>${r.fg}%</tr>`).join('')}</table><div class="mut sm">NBA.com passing tracking. His passes: share of his passes that go to each teammate. AST/g and FGA/g: assists and shots the teammate gets off his passes per game, with the teammate's FG% on them. He makes ${p.pass} passes and gets ${p.ast} assists per game on ${p.fga} shots created.${ex?` ${ex}% of his passes go to the listed teammates who are out or questionable tonight.`:''}</div>`}
function dvpTbl(d,k){
 if(!d||!d.rows||!d.rows.length)return '';
 return `<h4>Defense against his position group</h4><table class=tt><tr><th>${esc(d.grp)}<th class=n>${esc(k)} allow/g<th class=n>League avg<th class=n>Rank</tr>${d.rows.map(r=>`<tr><td>${esc(r.m)}<td class=n>${r.v.toFixed(1)}<td class=n>${r.avg.toFixed(1)}<td class=n><span class="rk ${r.rk>=21?'good':r.rk<=10?'bad':''}">${r.rk}</span></tr>`).join('')}</table><div class="mut sm">FantasyPros defense vs position, 2026-27 season per game. Guards are PG and SG averaged, forwards are SF and PF averaged (ESPN lists only G, F and C). Rank 30 means the opponent allows the most, which favors the over.</div>`}
function zrecLine(z,k){
 if(!z)return '';
 const w=z.side==='over'?'over':'under';
 const a=z.n?`${z.hit} of ${z.n} ${w} ${z.line} against the 10 defenses that allow the largest share of ${z.kind} in his main zone (${esc(z.zone)}, ${z.sh}% of his total). Average ${z.avg}.`:`No games yet against the 10 defenses that allow the largest share of ${z.kind} in his main zone (${esc(z.zone)}, ${z.sh}% of his total).`;
 return `<div class=tbox><b>Record in his main zone</b> ${a} ${esc(k)} ${z.opp_soft?'is':'is not'} one of those defenses.${z.n<5?' <span class="chip w">small sample</span>':''} <span class="mut sm">2026-27 games of 10+ minutes. Context only, not in the blend.</span></div>`}
function covLine(c,k){
 if(!c)return '';
 return `<div class=tbox><b>How ${esc(k)} defend</b> ${esc(c.text)} <span class="mut sm">${esc(c.src)}. Reporting, not tracking data. Context only, not in the blend.</span></div>`}
function srcTbl(s){
 if(!s||!s.rows||!s.rows.length)return '';
 return `<h4>How he gets the ball</h4><table class=tt><tr><th>Touch type<th class=n>Touches/g<th class=n>His AST/g<th class=n>Share of his AST</tr>${s.rows.map(r=>`<tr><td>${esc(r.n)}<td class=n>${r.t.toFixed(1)}<td class=n>${r.ast.toFixed(1)}<td class=n>${r.sh}%</tr>`).join('')}</table><div class="mut sm">NBA.com tracking, per game: assists that came on a possession where he drove, or got a post, elbow or paint touch first. The touch types overlap, so the shares do not add to 100. He averages ${s.ast} assists per game.</div>`}
function open(leg,t){
 if(!leg||!t)return;close();
 const over=leg.side!=='under',line=leg.line,L=t.log||[];
 const hits=L.filter(g=>over?g.v>line:g.v<line).length,avg=L.length?L.reduce((a,g)=>a+g.v,0)/L.length:null;
 const GPt=(window.NBATrends&&window.NBATrends.GP&&window.NBATrends.GP[leg.team])||null;
 const wo=(t.without||[]).map(w=>{const pr=(GPt&&w.base!=null)?Math.max(0,Math.min(1,1-w.n/GPt)):null;const bl=pr!=null?pr*w.base+(1-pr)*w.avg:w.base;return `<tr><td>${esc(w.p)}${w.st?` <span class="chip w">${esc(w.st)}</span>`:''}<td class=n>${w.avg.toFixed(1)}<td class=n>${bl!=null?bl.toFixed(1):''}<td class=n>${bl!=null?sg(w.avg-bl):''}<td class=n>${w.n}${w.n<5?' <span class="chip w">small</span>':''}</tr>`}).join('');
 const a=t.adj;
 const pw=(t.presser||[]).map(p=>`<div class=sm style="margin:4px 0"><span class=chip>${esc(p.tag||'note')}</span> ${esc(p.text)} <span class=mut>${esc(p.who||'')}${p.when?' · '+esc(p.when):''}</span></div>`).join('');
 const pre=pw?`<div class=tbox><b>PresserWire</b>${pw}</div>`:'';
 const adj=a?`<div class=tbox><b>Hit-rate nudge: ${a.applied?sg(a.pts):'none'}</b> <span class="mut sm">${esc(a.why||'')}</span></div>`:'';
 const el=document.createElement('div');el.className='tm';el.id='tm';
 el.innerHTML=`<div class=tmc role=dialog aria-modal=true><button class="ghost tmx" data-tc=1>Close</button>
 <h3>${esc(leg.player)} <small class=mut>${esc(leg.team)} · ${esc(leg.game)}</small></h3>
 <div class=pp>${MKL[leg.market]} <b>${over?'over':'under'} ${line}</b> <span class=price>${fo(leg.odds)}</span> <span class=bk>${esc(leg.book)}</span></div>
 ${L.length?`<div class=tbox><b>${hits} of ${L.length}</b> ${over?'over':'under'} ${line} · avg ${avg.toFixed(1)} (${sg(avg-line)} vs line)</div><div style="overflow-x:auto">${chart(t,line,over)}</div>`:''}
 ${wo?`<h4>Without a teammate</h4><table class=tt><tr><th>Teammate<th class=n>Avg without<th class=n>Season baseline<th class=n>Gap<th class=n>Games out</tr>${wo}</table><div class="mut sm">The baseline is his season average with the games the teammate missed already counted. Only the gap to it is new tonight, so a teammate who has been out for most of the season changes little.</div>`:''}
 ${t.mxc?mxcTbl(t.mxc,t.opp||'Opponent'):mxTbl(t.mx,t.opp||'Opponent')}
 ${histTbl(t.hist,leg,t)}
 ${rebTbl(t.rz,t.opp||'Opponent')}
 ${rankTbl(t.zones,t.zone_head||'Zone',t.opp||'Opponent')}
 ${rankTbl(t.pt,'Assist type',t.opp||'Opponent')}
 ${passTbl(t.pass)}
 ${t.ap?rankTbl(t.ap,'Assist profile',t.opp||'Opponent')+`<div class="mut sm">From ESPN play-by-play, ${t.apn} of his assists this season. His share is how his assists split. The opponent column is the share of assisted baskets they have allowed. Transition means the basket came within 8 seconds of the possession starting: my approximation, not Synergy tagging.</div>`:''}
 ${srcTbl(t.src2)}
 ${/^(pts|pra|pr|pa|fg3m)$/.test(leg.market)?playTbl(t.play,t.opp||'Opponent'):''}
 ${t.zones||t.pt?'<div class="mut sm">Rank 30 means the opponent allows the largest share there, which favors him when it is where he gets his production. Green is 21 to 30, red is 1 to 10.</div>':''}
 ${dvpTbl(t.dvp,t.opp||'Opponent')}
 ${zrecLine(t.zrec,t.opp||'Opponent')}
 ${covLine(t.cov,t.opp||'Opponent')}
 ${t.read?`<div class=tbox>${esc(t.read)}</div>`:''}${pre}${adj}
 <div class="mut sm" style="margin-top:8px">${esc(t.src||'')}</div></div>`;
 document.body.appendChild(el)}
function close(){const e=document.getElementById('tm');if(e)e.remove()}
document.addEventListener('click',e=>{const t=e.target;if(t.id==='tm'||(t.closest&&t.closest('[data-tc]')))close()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
const nzf=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z]/g,'');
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
 else if(mk==='reb'&&B.RZP&&B.RZP[nzf(leg.player)]&&B.RZT&&B.RZT[opp]){const RN=['At rim','Short mid','Long mid','Corner 3','Above-break 3'],pp=B.RZP[nzf(leg.player)],tt=B.RZT[opp];t.rz=RN.map((z,i)=>({z,p:pp[i],sh:tt[i][0],rk:tt[i][1]}))}
 else if(mk==='reb'&&e.r){t.zones=[{z:'2-pt misses',sh:e.r[0],opp:o.m[0],rk:o.m[1]},{z:'3-pt misses',sh:e.r[1],opp:100-o.m[0],rk:31-o.m[1]}];t.zone_head='Miss type'}
 else if(mk==='ast'&&e.a){rows=ZN.map((z,i)=>({z,sh:e.a[i],opp:o.a[i][0],rk:o.a[i][1]}));t.pt=rows}
 if(e.p&&e.p.length){const L=['Isolation','Trans','PnR ball','PnR roll man','Post-up','Spot-up','Handoff','Cut','Off screen','Putback','Misc'];
  const pr=e.p.filter(r=>o.pl[r[0]]).map(r=>({t:L[r[0]],sh:r[1],ppp:r[2],opp:o.pl[r[0]][0],rk:o.pl[r[0]][1],x:B.lgp[r[0]]}));
  if(pr.length){const sw=pr.reduce((a,r)=>a+r.sh,0),f=pr.reduce((a,r)=>a+r.sh*r.opp/r.x,0)/sw;pr.forEach(r=>delete r.x);t.play={rows:pr,f:Math.round(f*100)/100}}}
 if(mk==='reb'&&t.rz){const c=t.rz.map(r=>({r,w:r.p*r.sh})).sort((a,b)=>b.w-a.w)[0].r;rd1='His largest source of rebounds against '+opp+' is '+c.z.toLowerCase()+' misses: he grabs '+c.p+'% of those and '+c.sh+'% of '+opp+' misses come from there (rank '+c.rk+' of 30, 30 = most).'}
 else if(mk==='reb'&&t.zones)rd1=ln+' rebounds '+e.r[0]+'% of defensive 2-pt misses and '+e.r[1]+'% of 3-pt misses; '+o.m[0]+'% of '+opp+' misses are 2s (rank '+o.m[1]+' of 30, 30 = most).';
 else if(rows){const big=rows.filter(r=>r.sh>=12),fav=big.filter(r=>r.rk>=21).sort((a,b)=>b.sh-a.sh),tough=big.filter(r=>r.rk<=10).sort((a,b)=>b.sh-a.sh);
  const what=r=>mk==='ast'?'of his assists come from '+r.z.toLowerCase():'of his '+(mk==='fg3m'?'threes come from ':'shots come from ')+r.z.toLowerCase();
  if(fav.length)rd1=ln+': '+fav[0].sh+'% '+what(fav[0])+'; '+opp+' allow '+fav[0].opp+'% there (rank '+fav[0].rk+' of 30, 30 = most).';
  else if(tough.length)rd1=ln+': '+tough[0].sh+'% '+what(tough[0])+', and '+opp+' allow only '+tough[0].opp+'% there (rank '+tough[0].rk+' of 30).';
  else rd1=ln+': no zone that is a large part of his mix stands out as a weakness or strength for '+opp+'.'}
 const GPb=(B.GP||{})[T];const blw=x=>{const pr=GPb?Math.max(0,Math.min(1,1-x.n/GPb)):null;return pr!=null?pr*x.base+(1-pr)*x.avg:x.base};
 const w=t.without.slice().sort((a,b)=>Math.abs(b.avg-blw(b))-Math.abs(a.avg-blw(a)))[0];
 const rd2=w&&Math.abs(w.avg-blw(w))>=0.05?' Largest gap with a teammate out: '+w.p+' out, '+w.st+' '+w.avg+' against a season baseline of '+blw(w).toFixed(2)+' ('+w.n+' games missed, and those games are counted in the baseline in proportion).':'';
 let rd3='';
 const PS=B.S&&B.S[leg.player];
 if(mk==='ast'&&PS){const rws=PS.r.map(r=>({p:r[0],sh:r[1],ast:r[2],fga:r[3],fg:r[4],f:r[5]||0}));
  if(rws.length){t.pass={rows:rws,pass:PS.t[0],ast:PS.t[1],fga:PS.t[2]};
   rd3=' Top target: '+rws[0].p+' ('+rws[0].sh+'% of his passes, '+rws[0].ast+' AST/g, '+rws[0].fg+' FG%).';
   const ou=rws.filter(r=>r.f===1),qs=rws.filter(r=>r.f===2);
   if(ou.length)rd3+=' Out tonight: '+ou.map(r=>r.p+' ('+r.sh+'%)').join(', ')+'.';
   if(qs.length)rd3+=' Questionable: '+qs.map(r=>r.p+' ('+r.sh+'%)').join(', ')+'.'}}
 let rd4='';
 if(mk==='ast'){const X=B.X&&B.X[leg.player],ot=B.OT&&B.OT[opp],A=B.A&&B.A[leg.player];
  if(X&&ot){const ap=[];if(X[1]!=null)ap.push({z:'Transition',sh:X[1],opp:ot.t[0],rk:ot.t[1]});
   ap.push({z:'Assists on threes',sh:X[2],opp:ot['3'][0],rk:ot['3'][1]},{z:'At the rim (layups, dunks, cuts)',sh:X[3],opp:ot.r[0],rk:ot.r[1]},{z:'On jumpers',sh:X[4],opp:ot.m[0],rk:ot.m[1]});t.ap=ap;t.apn=X[0];
   const best=ap.slice().sort((a,b)=>(b.sh*(b.rk>=21?1.5:1))-(a.sh*(a.rk>=21?1.5:1)))[0];
   if(best&&best.rk>=21)rd4=' '+best.sh+'% of his assists are '+best.z.toLowerCase()+'; '+opp+' allow '+best.opp+'% of theirs there (rank '+best.rk+' of 30).'}
  if(A&&A[0]>0){t.src2={ast:A[0],rows:[['Drives',A[1],A[2]],['Post touches',A[3],A[4]],['Elbow touches',A[5],A[6]],['Paint touches',A[7],A[8]]].map(r=>({n:r[0],ast:r[1],t:r[2],sh:Math.round(100*r[1]/A[0])}))}}}
  let rd0='';const MXp=B.MX&&B.MX[leg.player];
 if(MXp){const c=MXp[{pts:1,reb:2,ast:3,fg3m:4}[mk]];if(c){const lab={pts:'points',reb:'rebound',ast:'assist',fg3m:'three-point'}[mk];t.mx={type:((mk==='ast'||mk==='reb')&&MXp[5]!=null)?'A'+MXp[5]:MXp[0],raw:[c[0],c[1],c[2]],M:c[3],w:(B.MW||{})[mk==='fg3m'?'t3':mk],rk:leg.mr||null,mk,lab};const sgp=v=>(v>=0?'+':'')+(v/10).toFixed(1)+'%';rd0='Matchup factor '+(c[3]/1000).toFixed(3)+': '+opp+' have allowed '+sgp(c[0])+' to all players and '+sgp(c[1])+' more to players like him; his mix adds '+sgp(c[2])+'. '+(leg.mr?'Ranks #'+leg.mr[0]+' of '+leg.mr[1]+' for '+lab+' matchups tonight. ':'')}}
 if(B.H&&B.H[leg.player]&&leg.hv){t.hist=B.H[leg.player];t.hv=leg.hv}
 let rdH='';if(leg.hv&&leg.hv[0]>=3){const ov=leg.side!=='under';rdH=' History against '+opp+': '+leg.hv[1]+' of the last '+leg.hv[0]+' meetings went '+(ov?'over ':'under ')+leg.line+', averaging '+leg.hv[4]+' in '+leg.hv[5]+' minutes (context only, not counted in the blend).'}
 t.rd0=rd0.trim();t.rdH=rdH.trim();const rdT=leg.tgt?' '+leg.tgt:'';t.rdT=rdT.trim();t.read=(rd0+rd1+rd2+rd3+rd4+rdT+rdH).trim();
 if(!t.read)t.read='No matchup read for him: his sample with this team is too small for the zone and matchup tables, so only the Sam and model projections apply.';
 const a=B.adj&&B.adj[leg.id];
 if(a){const hr=over?a[0]:1-a[0],ap=a[1]!==0;t.adj={applied:ap,pts:Math.round(a[1]*1000)/10,why:'Recent hit rate '+Math.round(hr*100)+'% '+(over?'over ':'under ')+leg.line+' over up to 10 games. Blend '+(+leg.C).toFixed(1)+'%. '+(ap?'Hit rate and matchup point the same way, so the nudge applies.':'No nudge.')}}
 t.presser=[];
 t.src='pbpstats totals and WOWY (10:50 to 11:10 AM ET Dec 30), NBA.com play types and tracking (11 AM), ESPN box scores through 12-29. Injuries and expected lineups re-read 3:20 PM ET and PresserWire game pages read 3:35 PM ET (their notes are 1 to 3 days old, none posted today). Without-teammate figures are usage (or reb per 36); n is games the teammate missed.';
 return t}
window.NBATrends={open,close,build};
})();
