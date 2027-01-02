(()=>{
'use strict';
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fo=o=>o>0?'+'+o:String(o);
const dec=o=>o>0?1+o/100:1+100/-o;
const am=d=>d>=2?'+'+Math.round((d-1)*100):String(Math.round(-100/(d-1)));
const n1=v=>v==null||isNaN(v)?'-':(+v).toFixed(1);
const J=u=>fetch(u,{cache:'no-cache'}).then(r=>r.ok?r.json():null).catch(()=>null);
const MK={rush_yds:'rush yds',rec:'receptions',rec_yds:'rec yds',pass_yds:'pass yds',atd:'anytime TD'};
const TIERS={high:'High',medium:'Medium',board:'Board',hold:'Hold'};
const TABS=[['picks','Picks'],['board','Board'],['td','TD'],['record','Record'],['method','Method']];
const S={tab:(location.hash||'#picks').slice(1),weeks:[],wk:null,P:null,R:null,f:{tier:'all',mk:'all',team:'all',q:'',sort:'edge'},slip:new Set()};
if(!TABS.some(t=>t[0]===S.tab))S.tab='picks';
const edge=x=>Math.round((x.C-x.be)*10)/10;
const lab=x=>x.market==='atd'?'Anytime TD':'Over '+x.line+' '+(MK[x.market]||x.market);
const kick=g=>{try{return new Date(g.kick).toLocaleString([],{weekday:'short',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})}catch(e){return ''}};

function drawHead(){
 const st=S.P?S.P.status:'no slate yet';
 $('#hd').innerHTML=`<div class=brand>NFL<span>edge</span></div><nav>${TABS.map(([k,v])=>`<a data-k=${k} class="${S.tab===k?'on':''}">${v}</a>`).join('')}<a href="../nba/">NBA</a></nav>
 <div class=meta>${S.weeks.length?`<select id=ws>${S.weeks.map(w=>`<option value="${esc(w.id)}" ${S.wk&&w.id===S.wk.id?'selected':''}>${esc(w.label)}</option>`).join('')}</select>`:''}<span class="chip ${S.P&&S.P.status==='valid'?'':'w'}">${esc(st)}</span><span class=chip>21+</span></div>`;
 $('#ft').innerHTML='Model output for research, not advice, and no guarantee of any result. Prices are snapshots from DraftKings, FanDuel and BetMGM; confirm at the book. Same-team and same-game legs are one correlated bet. 21+ only. If gambling stops being fun, call 1-800-GAMBLER. No sportsbook is affiliated with this site and there are no promo links.';
}

function bar(x){return `<div class=nb title="Fill = blended chance. Tick = break-even."><i style="width:${Math.min(100,Math.max(0,x.C))}%"></i><b style="left:${Math.min(100,Math.max(0,x.be))}%"></b></div>`}
function brk(x){
 if(x.market==='atd'&&x.notes){/* touchdown notes only */}
 const L=[];
 if(x.sam_proj!=null||x.model_proj!=null)L.push(`Projection: Sam ${n1(x.sam_proj)}, model ${n1(x.model_proj)}, line ${x.line==null?'-':x.line}.`);
 if(x.mr)L.push(`Matchup: x${n1(x.matchup)} for his position group, rank ${x.mr[0]} of ${x.mr[1]} (1 = easiest).`);
 (x.notes||[]).forEach(t=>L.push(t));
 (x.flags||[]).forEach(t=>L.push(t));
 return L.length?`<ul class=brk>${L.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:'<div class=mut>No breakdown notes for this leg.</div>';
}
function card(x,i){
 const e=edge(x),on=S.slip.has(i);
 return `<div class="pcard ${on?'in':''}"><div class=ph><b>${esc(x.player)}</b><span class="chip t-${esc(x.tier)}">${esc(TIERS[x.tier]||x.tier)}</span></div>
 <div class=gm>${esc(x.team)} vs ${esc(x.opp)}${x.role?' · '+esc(x.role):''}</div>
 <div class=nl>${esc(lab(x))} <span class=od>${fo(x.odds)}</span> <span class=mut>${esc(x.book||'DraftKings')}</span></div>${bar(x)}
 <div class=nums>Sam ${n1(x.S)}% · Data ${n1(x.U)}% · Blend ${n1(x.C)}% · Break-even ${n1(x.be)}% · Edge ${e>0?'+':''}${e}</div>
 <details><summary>Breakdown</summary>${brk(x)}</details>
 <button data-add=${i} class="${on?'ghost':'pri'}">${on?'Remove from slip':'Add to slip'}</button></div>`;
}
function lrow(x,i){const e=edge(x);return `<div class=lr><span><b>${esc(x.player)}</b> ${esc(lab(x))} <span class=od>${fo(x.odds)}</span> <span class=mut>${esc(x.team)} vs ${esc(x.opp)} · ${esc(TIERS[x.tier]||x.tier)}</span></span><span class=nums>Blend ${n1(x.C)}% · Edge ${e>0?'+':''}${e} <button class="xs" data-add=${i}>${S.slip.has(i)?'Remove':'Add'}</button></span></div>`}

function drawPicks(){
 const W=S.wk,P=S.P;
 if(!P){
  const G=(W&&W.games)||[];
  $('#main').innerHTML=`<h2>${W?esc(W.label):'NFL'}</h2><div class=card><b>No picks posted yet.</b><p class=mut>${esc((W&&W.note)||'The slate posts after Sam\u2019s NFL board is up and injuries are confirmed.')}</p><p class=mut>Official plays need Sam\u2019s projection and the model to agree, so a week is not posted from model data alone.</p></div>
  ${G.length?`<h2>Slate</h2><div class=tw><table class=bt><thead><tr><th>Game</th><th>Kickoff (your time)</th></tr></thead><tbody>${G.map(g=>`<tr><td>${esc(g.away)} @ ${esc(g.home)}</td><td>${esc(kick(g))}</td></tr>`).join('')}</tbody></table></div>`:''}`;
  return;
 }
 const L=P.legs.map((x,i)=>({x,i}));
 const off=L.filter(({x})=>x.tier==='high'||x.tier==='medium');
 const ov=L.filter(({x})=>x.market!=='atd'&&x.tier!=='hold'&&x.S!=null&&x.U!=null&&x.S>x.be&&x.U>x.be).sort((a,b)=>edge(b.x)-edge(a.x)).slice(0,12);
 const td={};L.filter(({x})=>x.market==='atd').forEach(o=>(td[o.x.game]=td[o.x.game]||[]).push(o));
 const tdl=Object.keys(td).sort().map(g=>[g,td[g].sort((a,b)=>b.x.C-a.x.C).slice(0,3)]);
 const hold=L.filter(({x})=>x.tier==='hold');
 $('#main').innerHTML=`<div class=strip><div class=stat><b>${off.length}</b><span>official plays</span></div><div class=stat><b>${L.length}</b><span>legs on board</span></div><div class=stat><b>${new Set(L.map(o=>o.x.game)).size}</b><span>games</span></div></div>
 <h2>Official plays</h2>${off.length?`<div class=cards>${off.map(o=>card(o.x,o.i)).join('')}</div>`:'<div class=card>No official plays this week: nothing cleared both Sam and the model.</div>'}
 <h2>Best overs</h2><p class=mut>Overs where Sam and the model are both above break-even. These are not official plays unless the tier says so.</p><div class=lst>${ov.map(o=>lrow(o.x,o.i)).join('')||'<div class=mut>None: no over has both Sam and the model above break-even.</div>'}</div>
 ${P.td&&P.td.length?`<h2>Anytime TD: top 3 per game</h2><div class=lst>${P.td.map(g=>`<div class=lr><span><b>${esc(g.game)}</b></span><span class=nums>${g.rows.filter(r=>r.top).map(r=>esc(r.player)+' '+fo(r.odds)+' ('+n1(r.p)+'%)').join(' \u00b7 ')}</span></div>`).join('')}</div><p class=mut><a data-k=td style="cursor:pointer">See the TD tab</a> for the full list, with at most 2 from one team.</p>`:''}
 ${hold.length?`<h2>On hold</h2><div class=lst>${hold.map(o=>lrow(o.x,o.i)).join('')}</div>`:''}
 ${P.limits?`<h2>Limits</h2><div class="mut prose">${esc(P.limits)}</div>`:''}`;
}

function rows(){
 const f=S.f;
 let L=S.P.legs.map((x,i)=>({x,i})).filter(({x})=>(f.tier==='all'||x.tier===f.tier)&&(f.mk==='all'||x.market===f.mk)&&(f.team==='all'||x.team===f.team||x.opp===f.team)&&(!f.game||f.game==='all'||x.game===f.game)&&(!f.q||x.player.toLowerCase().includes(f.q.toLowerCase())));
 const gi={};(S.P.games||[]).forEach((g,n)=>gi[g.game]=n);
 const k={edge:o=>-edge(o.x),odds:o=>-o.x.odds,blend:o=>-o.x.C,match:o=>o.x.mr?o.x.mr[0]:999,game:o=>(gi[o.x.game]==null?99:gi[o.x.game])*1000-edge(o.x)}[f.sort];
 return L.sort((a,b)=>k(a)-k(b));
}
function bodyRows(){
 const R=rows();
 return `<div class=mut>${R.length} legs</div><div class=tw><table class=bt><thead><tr><th>Player</th><th>Game</th><th>Prop</th><th>Odds</th><th>Sam</th><th>Data</th><th>Blend</th><th>BE</th><th>Edge</th><th>Matchup</th><th>Tier</th><th></th></tr></thead><tbody>${R.slice(0,300).map(({x,i})=>`<tr><td>${esc(x.player)}</td><td>${esc(x.team)} vs ${esc(x.opp)}</td><td>${esc(lab(x))}</td><td class=od>${fo(x.odds)}</td><td>${n1(x.S)}</td><td>${n1(x.U)}</td><td>${n1(x.C)}</td><td>${n1(x.be)}</td><td>${edge(x)>0?'+':''}${edge(x)}</td><td>${x.mr?x.mr[0]+'/'+x.mr[1]:'-'}</td><td><span class="chip t-${esc(x.tier)}">${esc(TIERS[x.tier]||x.tier)}</span></td><td><button class=xs data-add=${i}>${S.slip.has(i)?'Remove':'Add'}</button></td></tr>`).join('')}</tbody></table></div>`;
}
function drawBoard(){
 if(!S.P){drawPicks();return}
 const teams=[...new Set(S.P.legs.map(x=>x.team))].sort(),f=S.f;
 const sel=(k,opts)=>`<select data-f=${k}>${opts.map(([v,t])=>`<option value="${esc(v)}" ${f[k]===v?'selected':''}>${esc(t)}</option>`).join('')}</select>`;
 $('#main').innerHTML=`<div class=filters>${sel('tier',[['all','All tiers'],['high','High'],['medium','Medium'],['board','Board'],['hold','Hold']])}${sel('mk',[['all','All props']].concat(Object.keys(MK).map(k=>[k,MK[k]])))}${sel('team',[['all','All teams']].concat(teams.map(t=>[t,t])))}${sel('sort',[['edge','Sort: edge'],['blend','Sort: blend'],['odds','Sort: odds'],['game','Sort: game (kickoff order)'],['match','Sort: matchup']])}<input data-f=q placeholder="Search player" value="${esc(f.q)}"></div><div class=gchips style="display:flex;gap:6px;flex-wrap:wrap;margin:0 0 12px">${[['all','All games']].concat((S.P.games||[]).map(g=>[g.game,g.game.replace('@',' @ ')])).map(([v,t])=>`<button class=xs data-gc="${esc(v)}" style="padding:5px 10px;font-size:12.5px;${(f.game||'all')===v?'background:var(--acc2);color:#04130c;border-color:var(--acc2)':''}">${esc(t)}</button>`).join('')}</div><div id=bt>${bodyRows()}</div>`;
}

function drawRecord(){
 const R=S.R;
 if(!R||!R.weeks||!R.weeks.length){
  $('#main').innerHTML=`<h2>Record</h2><div class=card><b>No graded NFL weeks yet.</b><p class=mut>After each week I grade every posted prop against box scores and list hit rate by tier and prop type. Voided props (inactive players) are not counted as losses.</p><p class=mut>Counted: High and Medium plays. Low-tier plays are left out because their hit rates are poor. A week built without Sam\u2019s board or without injury statuses does not count. Anytime TDs are graded on the top 3 per game by model probability.</p></div>`;return;
 }
 const tot={};let td=[0,0];
 R.weeks.forEach(w=>{Object.entries(w.tiers||{}).forEach(([t,a])=>{const o=tot[t]=tot[t]||[0,0,0];a.forEach((v,j)=>o[j]+=v)});if(w.atd){td[0]+=w.atd[0];td[1]+=w.atd[1]}});
 const pc=a=>a[0]+a[1]?Math.round(100*a[0]/(a[0]+a[1]))+'%':'-';
 $('#main').innerHTML=`<h2>Record</h2><div class=strip>${Object.entries(tot).map(([t,a])=>`<div class=stat><b>${a[0]}-${a[1]}</b><span>${esc(TIERS[t]||t)} (${pc(a)}${a[2]?', '+a[2]+' void':''})</span></div>`).join('')}${td[1]?`<div class=stat><b>${td[0]}-${td[1]-td[0]}</b><span>Anytime TD top 3 (${pc([td[0],td[1]-td[0]])})</span></div>`:''}</div>
 <h2>By week</h2><div class=tw><table class=bt><thead><tr><th>Week</th><th>High</th><th>Medium</th><th>Anytime TD</th></tr></thead><tbody>${R.weeks.map(w=>{const t=w.tiers||{},c=a=>a?a[0]+'-'+a[1]+(a[2]?' ('+a[2]+' void)':''):'-';return `<tr><td>${esc(w.label)}</td><td>${c(t.high)}</td><td>${c(t.medium)}</td><td>${w.atd?w.atd[0]+'/'+w.atd[1]:'-'}</td></tr>`}).join('')}</tbody></table></div>${R.note?`<p class=mut>${esc(R.note)}</p>`:''}`;
}

function drawMethod(){
 $('#main').innerHTML=`<h2>Method</h2><div class=prose>
 <p>The NFL side follows the NBA side: Sam\u2019s projection and my own model each turn a prop into a chance of going over, the two are blended, and a prop only becomes an official play when both clear the price on their own.</p>
 <h3>Inputs</h3><p>Sam\u2019s NFL board (overs only, his projection, DraftKings price). nflverse play-by-play with FTN charting (box count, blitzers, play action). Last season\u2019s participation data for man and zone rates, since this season\u2019s is not public. Injuries from three sources combined: the nflverse report, roster status, and ESPN. Venom Analytics is used for its allowed-split metrics, with its 0-100 scores only as a tie-breaker.</p>
 <h3>Model</h3><p>Team volume comes first: rush and pass attempts from the implied team total and spread, with the box count as a small layer on rushing. Player shares then split that volume, with an absent player\u2019s share handed to the others (capped at 1.5x). Yardage and receptions use a negative binomial with variance fitted on past misses. Anytime TD is touches priced by field position at league rates, times a finishing multiplier, then calibrated.</p>
 <h3>Blend and qualifying</h3><p>Blended chance is 60% Sam and 40% model. A leg qualifies when Sam and the model each clear break-even by 2 points and the blended edge is at least 6 (3 less at -150 or worse). Lines far from the projected mean (ratio outside 0.55 to 1.8) are thrown out because they usually mean a role change the shares missed. Reception overs are shrunk, since they ran high in the backtest.</p>
 <h3>Tiers</h3><p>High: edge 10 or more, model and Sam agree, and the role is stable. Medium: edge 5 to 10. Board: everything priced but not qualified. Hold: questionable players, unresolved role changes, or a data gap. Inactives are checked before kickoff.</p>
 <h3>Matchup and scheme</h3><p>Each opponent is ranked 1 to 32 on what it allows to the player\u2019s position group per play, so a prop can read as the 4th-easiest matchup for that stat. Coverage (man, zone, two-high), blitz rate and route rate or yards per route run go into the breakdown. Lower-volume players are treated as riskier than their projection suggests, because a good matchup does not carry from game to game.</p>
 <h3>History against the opponent</h3><p>Shown on the breakdown for context. In the NBA backtest, past meetings added almost nothing once the line and the opponent were accounted for, so it is not counted in the probability. NFL meetings are rarer, so the same applies until it is tested.</p>
 <h3>Prices</h3><p>Sam\u2019s pages can be older than the books, so prices come from The Odds API for DraftKings, FanDuel and BetMGM at the time of the run, and Sam supplies only the projection. Fanatics prices from Sam stay on the Board.</p>
 <h3>Anytime TD page</h3><p>The TD tab lists the top 3 players per game by the model\u2019s touchdown chance, with at most 2 from one team. The chance comes from touches priced by field position, a finishing rate shrunk toward the league, and a calibration to the team\u2019s implied total. Weeks where a teammate was out are left out of a player\u2019s rate.</p>
 <h3>Limits</h3><p>About 13 to 17 games per team, so scheme reads are noisy. This season\u2019s coverage shell data is not public. QB yardage has the least confidence. Same-team and same-game legs are one correlated bet. Caps for official plays: 2 per team, 2 per player, 3 per game.</p></div>`;
}


function tdrow(r,top){const e=r.edge;return `<tr><td>${top?'<b>':''}${esc(r.player)}${top?'</b>':''}</td><td>${esc(r.team)}</td><td class=n>${n1(r.p)}%</td><td class=od>${fo(r.odds)}</td><td>${esc(r.book)}</td><td class=n>${n1(r.be)}%</td><td class=n>${e>0?'+':''}${e}</td><td class=n>${r.season}</td><td class=n>${r.l5in10}/${r.l5}</td><td><button class=xs data-add=${r.li}>${S.slip.has(r.li)?'Remove':'Add'}</button></td></tr>`}
function drawTD(){
 const P=S.P;
 if(!P||!P.td||!P.td.length){$('#main').innerHTML='<h2>Anytime TD</h2><div class=card><b>No touchdown board yet.</b><p class=mut>It posts with the week\u2019s picks.</p></div>';return}
 const head='<thead><tr><th>Player</th><th>Team</th><th>Model</th><th>Best price</th><th>Book</th><th>Break-even</th><th>Edge</th><th>TD this season</th><th>L5 inside 10 / touches</th><th></th></tr></thead>';
 $('#main').innerHTML=`<h2>Anytime TD: top 3 per game</h2>
 <p class=mut>Ranked by the model\u2019s chance of scoring, with at most 2 players from one team. Each row shows the best price across DraftKings, FanDuel and BetMGM. Edge is the model chance minus break-even, so a negative edge means the model sits below the price. These are graded on the top 3 per game by model chance, not by price. Expect big gaps to the market on quarterbacks near the goal line.</p>
 ${P.td.map(g=>`<h3>${esc(g.game)}</h3><div class=tw><table class=bt>${head}<tbody>${g.rows.filter(r=>r.top).map(r=>tdrow(r,true)).join('')}</tbody></table></div>
 <details><summary>Everyone else in this game (${g.rows.filter(r=>!r.top).length})</summary><div class=tw><table class=bt>${head}<tbody>${g.rows.filter(r=>!r.top).map(r=>tdrow(r,false)).join('')}</tbody></table></div></details>
 ${g.rows.filter(r=>r.top).map(r=>`<details><summary>${esc(r.player)}: breakdown</summary>${brk(P.legs[r.li])}</details>`).join('')}`).join('')}`;
}

function drawSlip(){
 const L=[...S.slip].map(i=>S.P&&S.P.legs[i]).filter(Boolean);
 $('#fab').textContent='Slip ('+L.length+')';
 if(!L.length){$('#slip').innerHTML='<h2>Slip</h2><div class=mut>Add legs from Picks or Board. Same-game legs are one correlated bet.</div>';return}
 const d=L.reduce((a,x)=>a*dec(x.odds),1),p=L.reduce((a,x)=>a*x.C/100,1);
 const g={};L.forEach(x=>g[x.game]=(g[x.game]||0)+1);
 const cg=Object.values(g).filter(n=>n>1).length;
 $('#slip').innerHTML=`<h2>Slip</h2>${L.map(x=>`<div class=sl><span>${esc(x.player)} ${esc(lab(x))} <span class=od>${fo(x.odds)}</span></span><button class=xs data-rm="${S.P.legs.indexOf(x)}">x</button></div>`).join('')}
 <div class=sl><span>Combined odds</span><b>${L.length>1?am(d):fo(L[0].odds)}</b></div>
 <div class=sl><span>Blend chance if independent</span><b>${(p*100).toFixed(1)}%</b></div>
 <div class=sl><span>Break-even</span><b>${(100/d).toFixed(1)}%</b></div>
 ${cg?`<p class=mut>${cg} game${cg>1?'s have':' has'} more than one leg, so the independent chance is too high.</p>`:''}
 <button class=ghost data-clr=1>Clear slip</button>`;
}

function draw(){drawHead();({picks:drawPicks,board:drawBoard,td:drawTD,record:drawRecord,method:drawMethod})[S.tab]();drawSlip()}
async function loadWeek(id){
 S.wk=S.weeks.find(w=>w.id===id)||S.weeks[0]||null;S.slip=new Set();
 S.P=S.wk?await J('../data/nfl/'+S.wk.id+'/picks.json'):null;
 if(S.P&&!Array.isArray(S.P.legs))S.P=null;
 draw();
}
document.addEventListener('click',e=>{
 const t=e.target.closest('[data-k],[data-add],[data-rm],[data-clr],[data-gc]');if(!t)return;
 if(t.dataset.gc!=null){S.f.game=t.dataset.gc;drawBoard();return}
 if(t.dataset.k){S.tab=t.dataset.k;history.replaceState(null,'','#'+S.tab);draw();scrollTo(0,0);return}
 if(t.dataset.add!=null){const i=+t.dataset.add;S.slip.has(i)?S.slip.delete(i):S.slip.add(i);if(S.tab==='board'){$('#bt').innerHTML=bodyRows()}else if(S.tab==='td'){drawTD()}else drawPicks();drawSlip();return}
 if(t.dataset.rm!=null){S.slip.delete(+t.dataset.rm);S.tab==='board'?$('#bt').innerHTML=bodyRows():S.tab==='td'?drawTD():drawPicks();drawSlip();return}
 if(t.dataset.clr){S.slip.clear();S.tab==='board'?$('#bt').innerHTML=bodyRows():S.tab==='td'?drawTD():drawPicks();drawSlip()}
});
document.addEventListener('change',e=>{
 if(e.target.id==='ws'){loadWeek(e.target.value);return}
 const k=e.target.dataset&&e.target.dataset.f;if(k&&k!=='q'){S.f[k]=e.target.value;$('#bt').innerHTML=bodyRows()}
});
document.addEventListener('input',e=>{if(e.target.dataset&&e.target.dataset.f==='q'){S.f.q=e.target.value;$('#bt').innerHTML=bodyRows()}});
$('#fab').addEventListener('click',()=>$('#slip').classList.toggle('open'));
window.NFL={test(P,R){S.P=P;S.R=R||null;S.slip=new Set();draw()}};
(async()=>{
 const W=await J('../data/nfl/weeks.json');S.weeks=(W&&W.weeks)||[];
 S.R=await J('../data/nfl/record.json');
 await loadWeek(S.weeks.length?S.weeks[S.weeks.length-1].id:null);
})();
})();
