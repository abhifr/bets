(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const MKL={pts:'PTS',reb:'REB',ast:'AST',fg3m:'3PM',pra:'PRA',pr:'PR',pa:'PA',ra:'RA'};
const dec=o=>o>0?1+o/100:1+100/-o;
const am=d=>d>=2?'+'+Math.round((d-1)*100):String(Math.round(-100/(d-1)));
const fo=o=>o>0?'+'+o:String(o);
const pc=(x,d=1)=>x.toFixed(d)+'%';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const store={get(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const TABS=[['picks','Picks'],['board','Board'],['lotto','Lotto'],['news','News'],['odds','Odds'],['tracker','My tickets'],['record','Record'],['tools','Tools'],['method','Method']];
const S={tab:'picks',P:null,R:null,res:{},cl:{},T:{},dates:[],date:'',slip:new Set(),tickets:store.get('tickets',[]),limit:store.get('limit',0),
 f:{tier:'all',book:'all',game:'all',mk:'all',mt:'all',mw:false,hs:'all',q:'',start:false,noq:false,star:false,hid:false,blk:'all',minEdge:-100,sort:'edge'},sg:{n:3,book:'any'}};
const edge=x=>x.C-x.be;
const probToAm=p=>{p=Math.max(.04,Math.min(.96,p));return p>=.5?Math.round(-100*p/(1-p)):Math.round(100*(1-p)/p)};
function playTo(x){const lim=Math.min(x.S-2,x.U-2);let be=Math.min(x.C-6,lim);let pr=probToAm(be/100);if(pr<=-150){be=Math.min(x.C-9,lim);pr=probToAm(be/100)}
 return {be,price:pr,gap:x.be-be,ok:x.be<=be+1e-9}}
function ptLine(x){if(!x.C||!x.S||!x.U)return '';const t=playTo(x);if(t.be<25)return `<div class=nums><b>Play to:</b> no price clears the rule (Sam and the data side are too far apart)</div>`;
 return t.ok?`<div class=nums><b>Play to:</b> ${fo(t.price)} or better. Today's ${fo(x.odds)} clears it.</div>`:`<div class=nums><b>Play to:</b> ${fo(t.price)} or better. Today's ${fo(x.odds)} is ${t.gap.toFixed(1)} points of break-even short.</div>`}
function waitList(){return S.P.legs.filter(x=>x.tier==='board'&&!x.hide&&!x.questionable&&!/cap|under|price/.test(x.blk||'')&&x.minutes>=20&&x.C&&x.S&&x.U).map(x=>({x,t:playTo(x)})).filter(o=>!o.t.ok&&o.t.gap<=4&&o.t.be>=30).sort((a,b)=>a.t.gap-b.t.gap).slice(0,12)}
function waitSec(){const w=waitList();if(!w.length)return '';return `<h2>Wait for the price</h2><p class="mut sm" style="max-width:760px">Props where Sam and the data side both like the chance but today's price is a little short of the rule. Each card shows the price that would qualify it. Prices move, so check the book before tip.</p><div class=cards>${w.map(o=>card(o.x)).join('')}</div>`}

const TLB={G:'high-assist players',B:'high-rebound players',W:'other players',A0:'defensive wings and forwards',A1:'secondary guards',A2:'scoring wings',A3:'pass-first guards',A4:'lead scoring guards',A5:'3-and-D wings',A6:'forwards and stretch bigs',A7:'high-usage forwards and playmaking bigs',A8:'rim-protecting rebounders',A9:'low-usage rebounding forwards'};
const hsr=x=>x.hv&&x.hv[0]>=5?x.hv[1]/x.hv[0]:-1;
const hchip=x=>{const r=hsr(x);if(r<0)return'';const o=x.game.split('@').find(t=>t!==x.team);const t=`History vs ${o}: ${x.hv[1]} of the last ${x.hv[0]} meetings went ${x.side==='under'?'under':'over'} this line, averaging ${x.hv[4]} in ${x.hv[5]} minutes. Shown for context; it is not counted in the blend.`;return r>=.85?` · <span class="${x.cf?'pos':''}" title="${t}">${x.cf?'★ ':''}Hist ${x.hv[1]}/${x.hv[0]}</span>`:r<=.15?` · <span class="neg" title="${t}">Hist ${x.hv[1]}/${x.hv[0]}</span>`:''};
const mrk=x=>x.mr?(S.f.mw?[x.mr[2],x.mr[3]]:[x.mr[0],x.mr[1]]):null;
const mchip=x=>{if(!x.mr)return'';const r=x.mr[0],n=x.mr[1],k=Math.ceil(n/6),c=r<=k?'pos':r>n-k?'neg':'';return ` · <span class="${c}" title="Matchup rank for ${MKL[x.market]} among ${n} players with a prop tonight (1 is easiest). Among ${TLB[x.mr[4]]}: #${x.mr[2]} of ${x.mr[3]}.">Matchup #${r}/${n}</span>`};
const byId=id=>S.P.legs.find(l=>l.id===id);
const slipLegs=()=>[...S.slip].map(byId).filter(Boolean);
const saveSlip=()=>store.set('slip',{date:S.date,ids:[...S.slip]});
async function j(p,opt){const r=await fetch((window.DB||'')+p,{cache:'no-store'});if(!r.ok){if(opt)return null;throw new Error(p+' '+r.status)}return r.json()}
function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),2200)}
function calc(legs){const d=legs.reduce((a,x)=>a*dec(x.odds),1);const f=k=>legs.reduce((a,x)=>a*x[k]/100,1);return{d,be:1/d,pj:f('C'),ps:f('S'),pu:f('U')}}

/* ---------- header / footer ---------- */
function drawHead(){
 $('#hd').innerHTML=`<div class=brand>NBA<span>edge</span></div><nav>${TABS.map(([k,v])=>`<a data-act=tab data-k=${k} class="${S.tab===k?'on':''}">${v}${k==='tracker'&&S.tickets.some(t=>t.status==='open')?' <span class=chip>'+S.tickets.filter(t=>t.status==='open').length+'</span>':''}</a>`).join('')}<a href="../nfl/">NFL</a></nav>
 <div class=meta><select id=ds>${S.dates.map(d=>`<option ${d===S.date?'selected':''}>${d}</option>`).join('')}</select>
 <span class="chip ${S.P.status==='valid'?'':'w'}">${esc(S.P.status)}</span><span class=chip>21+</span></div>`;
 $('#ft').innerHTML=`Model output for research, not advice, and no guarantee of any result. Prices are snapshots; confirm at the book. Same-team and same-game legs are one correlated bet. 21+ only. If gambling stops being fun, call 1-800-GAMBLER. No sportsbook is affiliated with this site and there are no promo links. Odds page data comes from The Odds API.`;
}

/* ---------- pick cards ---------- */
function pbar(x){return `<div class=pb title="Fill = blended chance. Tick = break-even."><i style="width:${Math.min(100,x.C)}%"></i><b style="left:${Math.min(99,x.be)}%"></b></div>`}
function flags(x){return `<div class=fl>${x.flags.map(f=>`<span class="chip ${/question|spread/.test(f)?'w':''}">${esc(f)}</span>`).join('')}</div>`}
function card(x){const inn=S.slip.has(x.id);return `<div class="pcard ${inn?'in':''}"><div class=ph><span class="tier ${x.tier}">${x.tier}</span><span class=gm>${x.game}</span></div>
 <div class=pn>${esc(x.player)} <small>${x.team}</small></div>
 <div class=pp>${MKL[x.market]} <b>${x.side||'over'} ${x.line}</b> <span class=price>${fo(x.odds)}</span> <span class=bk>${esc(x.book)}</span></div>
 ${pbar(x)}<div class=nums>Sam <b>${x.S.toFixed(0)}</b> · Data <b>${x.U.toFixed(0)}</b> · Blend <b>${x.C.toFixed(0)}%</b> · Break-even ${x.be.toFixed(0)}% · <span class=edge>+${edge(x).toFixed(1)}</span></div>
 ${ptLine(x)}
 <div class=nums>${Math.round(x.minutes)} min ${x.starter?'starter':'bench'} · Sam ${x.sam_proj} · Model ${x.model_proj}</div>
 ${x.hv&&x.hv[0]>=3?`<div class=nums>History vs ${x.game.split('@').find(t=>t!==x.team)}: ${x.hv[1]}/${x.hv[0]} last meetings · avg ${x.hv[4]} in ${x.hv[5]} min${x.cf?' · <b class=pos>strong history and good matchup</b>':''}</div>`:''}
 ${x.mr?`<div class=nums>Matchup x${x.matchup} · #${x.mr[0]} of ${x.mr[1]} for ${MKL[x.market]} · ${TLB[x.mr[4]]}: #${x.mr[2]} of ${x.mr[3]}</div>`:''}
 ${flags(x)}${x.note?`<div class=note>${esc(x.note)}</div>`:''}
 ${S.T[x.id]?`<button data-act=tr data-id=${x.id}>Breakdown</button>`:''}<button data-act=tog data-id=${x.id} class="${inn?'':'pri'}">${inn?'Remove from slip':'Add to slip'}</button></div>`}
function ticketsHTML(){const T=S.P.lotto_tickets;if(!T||!T.length)return '';const fo=o=>o>0?'+'+o:''+o;
 return '<h2>Lotto tickets</h2><p class="mut sm" style="max-width:760px">'+esc(S.P.lotto_tix_note||'Three-leg parlays priced at one book. Each ticket is played in three forms: the low, mid or top rung on every leg, with a different stake on each. A form pays only if all legs reach that rung. These are long shots and most will miss.')+'</p>'+T.map(t=>{
  const rows=t.legs.map(l=>`<tr><td><b>${esc(l.player)}</b> <span class=mut>${esc(MKL[l.market]||l.market)} · ${esc(l.game)}${l.sit?' · '+esc(l.sit):''}</span></td>`+[0,1,2].map(i=>`<td>${l.rungs[i]}+ <b>${fo(l.odds[i])}</b> <span class=mut>${l.ps[i]}%</span></td>`).join('')+'</tr>').join('');
  const fr=t.forms.map(x=>`<tr><td>${esc(x.form)}</td><td>${fo(x.price)}</td><td>${x.joint}% vs ${x.breakeven}%</td><td>${x.stake}u</td><td>+${(x.stake*x.price/100).toFixed(2)}u</td></tr>`).join('');
  return `<div class="pcard" style="margin:12px 0;padding:12px"><div class=ph><b>${esc(t.kind)}</b> <span class=mut>${esc(t.book||'')}</span></div><table class="tb" style="width:100%;font-size:13px"><tr><th>Leg</th><th>Low</th><th>Mid</th><th>Top</th></tr>${rows}</table><table class="tb" style="width:100%;font-size:13px;margin-top:8px"><tr><th>Form</th><th>Price</th><th>Our chance vs break-even</th><th>Stake</th><th>Pays if it hits</th></tr>${fr}</table></div>`}).join('')}
function drawLotto(){const L=S.P.legs.filter(x=>x.tier==='lotto'),gs=[...new Set(L.map(x=>x.game))],ord={pts:0,reb:1,ast:2,fg3m:3};
 $('#main').innerHTML=ticketsHTML()+`<h2>Lotto props</h2><p class="mut sm" style="max-width:760px">${esc(S.P.lotto_note||'One long-shot over per game and prop type.')} Build your own lotto parlay from these. Each one is a long shot and will miss most of the time.</p>`+
 (gs.length?gs.map(g=>{const a=L.filter(x=>x.game===g).sort((p,q)=>ord[p.market]-ord[q.market]);const have=new Set(a.map(x=>x.market));const gap=['pts','reb','ast','fg3m'].filter(m=>!have.has(m)).map(m=>MKL[m]).join(', ');
  return `<h3>${esc(g)}</h3><div class=cards>${a.map(card).join('')}</div>${gap?`<p class="mut sm">No qualifying lotto for: ${gap}.</p>`:''}`}).join(''):(S.P.lotto_tickets&&S.P.lotto_tickets.length?'':'<p class=mut>No lotto props qualified for this date. Games within 15 minutes of tip or already started are skipped.</p>'))}
function drawPicks(){
 const L=S.P.legs,cnt=t=>L.filter(x=>x.tier===t).length;
 const sec=(t,title)=>{const a=L.filter(x=>x.tier===t).sort((a,b)=>edge(b)-edge(a));return a.length?`<h2>${title}</h2><div class=cards>${a.map(card).join('')}</div>`:''};
 $('#main').innerHTML=`<div class=strip><div class=stat><b>${cnt('high')}</b><span>High</span></div><div class=stat><b>${cnt('medium')}</b><span>Medium</span></div><div class=stat><b>${L.length}</b><span>Props on the board</span></div></div>
 <div class=card style="margin:10px 0"><div class=sm><b>Data ages (ET).</b> ${Object.entries(S.P.data_ages).map(([k,v])=>`<span class=chip>${esc(k.replace(/_/g,' '))}: ${esc(v)}</span>`).join(' ')}</div></div>
 ${sec('high','High')}${sec('medium','Medium')}${waitSec()}
 <h2>Tonight's games</h2><div class=games>${S.P.games.map(g=>`<div class=g data-act=game data-g="${g.game}"><b>${g.game}</b><span>${g.tip} ET · ${g.spread}</span><br><span>${L.filter(x=>x.game===g.game).length} props</span></div>`).join('')}</div>
 <h2>Limits</h2><div class=card><ul class=sm style="margin:0;padding-left:18px">${S.P.limits.map(x=>`<li>${esc(x)}`).join('')}</ul></div>`;
}

/* ---------- board ---------- */
function visible(){const f=S.f;return S.P.legs.filter(x=>(f.hid||!x.hide)&&(f.tier==='all'||(f.tier==='picks'?x.tier!=='board':x.tier===f.tier))&&(f.book==='all'||x.book===f.book)&&(f.game==='all'||x.game===f.game)&&(f.mk==='all'||x.market===f.mk)&&(!f.q||x.player.toLowerCase().includes(f.q))&&(!f.start||x.starter)&&(!f.noq||!x.questionable)&&(!f.star||x.star)&&(f.blk==='all'||(f.blk==='cap'?x.blk==='cap':(x.tier==='board'&&!!x.blk&&x.blk!=='cap'&&!x.blk.includes('+')&&!x.blk.startsWith('under'))))&&edge(x)>=f.minEdge&&(f.hs==='all'||(f.hs==='conf'?x.cf:f.hs==='strong'?hsr(x)>=.85:hsr(x)>=0&&hsr(x)<=.15))&&(f.mt==='all'||(()=>{const m=mrk(x);if(!m)return false;const k=+f.mt.slice(1);return f.mt[0]==='e'?m[0]<=k:m[0]>m[1]-k})()))
 .sort((a,b)=>f.sort==='hist'?((hsr(b)-hsr(a))||edge(b)-edge(a)):f.sort==='match'||f.sort==='matchhard'?((q=>{const pa=mrk(a),pb=mrk(b);const ra=pa?(pa[0]-1)/Math.max(1,pa[1]-1):(f.sort==='match'?9:-9),rb=pb?(pb[0]-1)/Math.max(1,pb[1]-1):(f.sort==='match'?9:-9);return q*(ra-rb)})(f.sort==='match'?1:-1)||edge(b)-edge(a)):f.sort==='edge'?edge(b)-edge(a):f.sort==='chance'?b.C-a.C:f.sort==='gap'?Math.abs(b.S-b.U)-Math.abs(a.S-a.U):f.sort==='price'?dec(b.odds)-dec(a.odds):a.player.localeCompare(b.player))}
function valueMap(rows){const W=640,H=300,m={l:42,r:14,t:14,b:34};const xs=[38,66],ys=[48,80];const X=v=>m.l+(v-xs[0])/(xs[1]-xs[0])*(W-m.l-m.r),Y=v=>H-m.b-(v-ys[0])/(ys[1]-ys[0])*(H-m.t-m.b);
 const col={high:'var(--acc)',medium:'var(--acc2)',hold:'var(--warn)',board:'var(--mut)'};
 let s=`<svg class=map viewBox="0 0 ${W} ${H}" role=img aria-label="Blended chance versus break-even"><line x1=${X(38)} y1=${Y(38)} x2=${X(66)} y2=${Y(66)} stroke="var(--warn)" stroke-dasharray="4 4"/><text x=${X(60)} y=${Y(58)} fill="var(--warn)" font-size=11>no edge</text>`;
 for(let v=40;v<=65;v+=5)s+=`<text x=${X(v)} y=${H-14} fill="var(--mut)" font-size=11 text-anchor=middle>${v}</text>`;for(let v=50;v<=80;v+=10)s+=`<text x=8 y=${Y(v)+4} fill="var(--mut)" font-size=11>${v}</text>`;
 s+=`<text x=${W/2} y=${H-2} fill="var(--mut)" font-size=11 text-anchor=middle>Break-even % (price)</text><text x=52 y=12 fill="var(--mut)" font-size=11>Blended chance %</text>`;
 rows.forEach(x=>{s+=`<circle data-act=tog data-id=${x.id} cx=${X(x.be)} cy=${Y(x.C)} r=${S.slip.has(x.id)?8:5.5} fill="${col[x.tier]}"><title>${esc(x.player)} ${MKL[x.market]} ${x.side==='under'?'u':'o'}${x.line} ${fo(x.odds)} · ${x.C.toFixed(0)}% vs ${x.be.toFixed(0)}%</title></circle>`});
 return s+'</svg>'}
function updTable(){const rows=visible();
 $('#vm').innerHTML=valueMap(rows);
 $('#tb').innerHTML=rows.map(x=>`<tr class="row ${S.slip.has(x.id)?'in':''}" data-act=tog data-id=${x.id}><td><b>${esc(x.player)}</b> <span class=mut>${x.team}</span> ${x.tier!=='board'?`<span class="tier ${x.tier}">${x.tier}</span>`:(x.flags&&x.flags.some(f=>f.startsWith('does not qualify'))?'<span class="chip w">not qualified</span>':'')}<br><span class="mut sm">${x.game} · ${esc(x.book)}${mchip(x)}${hchip(x)}${x.star?' <span class=chip>star</span>':''}${x.hide?` <span class=chip title="${esc(x.hide)}">hidden</span>`:''}${x.blk&&x.tier==='board'?` <span class=chip title="What kept it off the card">${esc(x.blk)}</span>`:''}</span>${S.T[x.id]?` <button data-act=tr data-id=${x.id} class="ghost sm">Breakdown</button>`:''}</td><td>${MKL[x.market]} ${x.side==='under'?'u':'o'}${x.line}</td><td class=n>${fo(x.odds)}</td><td class=n>${x.S.toFixed(0)}</td><td class=n>${x.U.toFixed(0)}</td><td class=n><b>${x.C.toFixed(0)}</b></td><td class=n>${x.Cs!=null?x.Cs.toFixed(0):''}</td><td class=n>${x.be.toFixed(0)}</td><td class="n ${edge(x)>=0?'pos':'neg'}">${edge(x)>=0?'+':''}${edge(x).toFixed(1)}</td><td class=n>${Math.round(x.minutes)}${x.starter?'S':'B'}</td><td>${x.flags.length?`<span class="chip ${x.flags.some(f=>/question|spread/.test(f))?'w':''}" title="${esc(x.flags.join(', '))}">${x.flags.length}</span>`:''}</td></tr>`).join('')||'<tr><td colspan=11 class=mut>No props match these filters.</td></tr>';
 $('#cnt').textContent=rows.length+' props'}
function drawBoard(){const L=S.P.legs,u=k=>[...new Set(L.map(x=>x[k]))].sort(),f=S.f,o=(a,v)=>a.map(x=>`<option ${x===v?'selected':''}>${esc(x)}</option>`).join('');
 $('#main').innerHTML=`<div class=bar><select data-f=tier><option value=all>All tiers</option><option value=picks ${f.tier==='picks'?'selected':''}>Picks only</option><option value=high ${f.tier==='high'?'selected':''}>High</option><option value=medium ${f.tier==='medium'?'selected':''}>Medium</option></select>
 <select data-f=book><option value=all>All books</option>${o(u('book'),f.book)}</select><select data-f=game><option value=all>All games</option>${o(u('game'),f.game)}</select>
 <select data-f=mk><option value=all>All props</option>${Object.entries(MKL).map(([k,v])=>`<option value=${k} ${f.mk===k?'selected':''}>${v}</option>`).join('')}</select>
 <select data-f=mt><option value=all>Matchup: all</option>${[['e5','Easiest 5'],['e10','Easiest 10'],['e15','Easiest 15'],['h5','Hardest 5'],['h10','Hardest 10'],['h15','Hardest 15']].map(([v,l])=>`<option value=${v} ${f.mt===v?'selected':''}>Matchup: ${l}</option>`).join('')}</select><label class=sm title="Rank only against players of his own style (ten style groups for assists and rebounds; high-assist, high-rebound or other for points and threes)"><input type=checkbox data-f=mw ${f.mw?'checked':''}> within his type</label><select data-f=hs><option value=all>History: all</option><option value=strong ${f.hs==='strong'?'selected':''}>History: strong (85%+ of last meetings)</option><option value=conf ${f.hs==='conf'?'selected':''}>History + good matchup</option><option value=weak ${f.hs==='weak'?'selected':''}>History: weak</option></select>
 <input data-f=q placeholder="Search player" value="${esc(f.q)}" style="width:140px"><select data-f=sort><option value=edge>Sort: edge</option><option value=chance ${f.sort==='chance'?'selected':''}>Sort: chance</option><option value=price ${f.sort==='price'?'selected':''}>Sort: price</option><option value=match ${f.sort==='match'?'selected':''}>Sort: matchup, easiest first</option><option value=matchhard ${f.sort==='matchhard'?'selected':''}>Sort: matchup, hardest first</option><option value=hist ${f.sort==='hist'?'selected':''}>Sort: history vs team</option><option value=gap ${f.sort==='gap'?'selected':''}>Sort: Sam vs data gap</option><option value=name ${f.sort==='name'?'selected':''}>Sort: name</option></select>
 <label class=sm><input type=checkbox data-f=hid ${f.hid?'checked':''}> show hidden</label><label class=sm><input type=checkbox data-f=star ${f.star?'checked':''}> stars</label><select data-f=blk><option value=all>Kept off the card: any</option><option value=cap ${f.blk==='cap'?'selected':''}>Only the caps kept it off</option><option value=near ${f.blk==='near'?'selected':''}>One rule short</option></select> <label class=sm><input type=checkbox data-f=start ${f.start?'checked':''}> starters</label><label class=sm><input type=checkbox data-f=noq ${f.noq?'checked':''}> hide questionable</label>
 <label class=sm>min edge <input type=number data-f=minEdge step=1 min=-100 value=${f.minEdge} style="width:60px"></label><span class="mut sm" id=cnt></span></div>
 <h2>Value map</h2><div id=vm></div><p class="mut sm">Above the dashed line a prop has an edge. Tap a dot to add or remove it from your slip.</p>
 <h2>All props</h2><div class=card style="padding:0;overflow-x:auto"><table><thead><tr><th>Player<th>Prop<th class=n>Price<th class=n>Sam<th class=n>Data<th class=n>Blend<th class=n>Adj<th class=n>BE<th class=n>Edge<th class=n>Min<th></tr></thead><tbody id=tb></tbody></table></div>`;
 updTable()}

/* ---------- slip ---------- */
function suggest(kind){
 const{n,book}=S.sg;const books=book==='any'?[...new Set(S.P.legs.map(x=>x.book))]:[book];
 const key=S.date+'|'+kind+'|'+n+'|'+book;S.seen=S.seen||{};const seen=S.seen[key]=S.seen[key]||[];
 const sk=kind==='safe'?(x=>x.C):edge;
 const cands=new Map();
 const build=(c)=>{const pick=[],g=new Set(),p=new Set();for(const x of c){if(g.has(x.game)||p.has(x.player))continue;pick.push(x);g.add(x.game);p.add(x.player);if(pick.length===n)break}
  if(pick.length<n)return;const ids=pick.map(x=>x.id).sort((a,b)=>a-b).join(',');if(cands.has(ids))return;const k=calc(pick);cands.set(ids,{pick,ids,sc:kind==='safe'?k.pj:k.pj-k.be})};
 for(const b of books){
  const all=S.P.legs.filter(x=>x.book===b&&!x.hide&&x.tier!=='hold'&&x.tier!=='lotto'&&!x.questionable&&!(x.flags&&x.flags.some(f=>f.startsWith('does not qualify')))).sort((a,c2)=>sk(c2)-sk(a));
  const pool=all.slice(0,Math.min(all.length,40));if(pool.length<n)continue;
  build(pool);
  for(let i=0;i<220;i++){const R=pool.length*0.5;const o=pool.map((x,j)=>[x,j+Math.random()*R]).sort((a,c2)=>a[1]-c2[1]).map(a=>a[0]);build(o)}
 }
 const list=[...cands.values()].sort((a,c2)=>c2.sc-a.sc);if(!list.length)return null;
 let fresh=list.filter(t=>!seen.includes(t.ids));if(!fresh.length){seen.length=0;fresh=list}
 let t;
 if(!seen.length)t=fresh[0];
 else{const cnt={};seen.slice(-4).forEach(s=>s.split(',').forEach(i=>cnt[i]=(cnt[i]||0)+1));const top=fresh.slice(0,40);
  const w=top.map((x,i)=>Math.exp(-i/14)*x.pick.reduce((a,y)=>a*Math.pow(0.4,cnt[y.id]||0),1));
  let r=Math.random()*w.reduce((a,b)=>a+b,0),j=0;while(j<top.length-1&&(r-=w[j])>0)j++;t=top[j]}
 seen.push(t.ids);S.sgFirst=seen.length===1;return t.pick}
function drawSlip(){const legs=slipLegs(),el=$('#slip');const books=[...new Set(S.P.legs.map(x=>x.book))].sort();
 $('#fab').textContent='Slip ('+legs.length+')';
 const sug=`<div class=sg><select data-sg=n>${[2,3,4,5].map(n=>`<option value=${n} ${S.sg.n===n?'selected':''}>${n} legs</option>`).join('')}</select><select data-sg=book><option value=any>Any book</option>${books.map(b=>`<option ${S.sg.book===b?'selected':''}>${esc(b)}</option>`).join('')}</select><button data-act=sug data-k=safe>Highest chance</button><button data-act=sug data-k=value>Best edge</button></div><div class="mut sm">Suggestions use one book, one leg per game, no questionable players or lottos. The first click gives the top ticket; each click after gives a different strong one.</div>`;
 if(!legs.length){el.innerHTML=`<h3>Slip</h3><p class="mut sm">Add props from Picks or Board, or let the builder suggest a ticket.</p>${sug}`;return}
 const c=calc(legs),books2=new Set(legs.map(x=>x.book)),gc={};legs.forEach(x=>gc[x.game]=(gc[x.game]||0)+1);
 const w=[];if(books2.size>1)w.push('Legs sit at '+books2.size+' books ('+[...books2].join(', ')+'). A parlay needs one book.');
 const sg=Object.entries(gc).filter(([g,n])=>n>1);if(sg.length)w.push('Same-game legs ('+sg.map(([g,n])=>g+' x'+n).join(', ')+') are one correlated bet, and books may price or refuse the combo.');
 if(legs.some(x=>x.questionable))w.push('Includes a questionable player. Wait for inactives.');
 if(legs.some(x=>x.flags.some(f=>/^spread/.test(f))))w.push('Includes a leg from a game with a 9+ point spread.');
 if(legs.length>1)w.push('Per-leg edges stack, and so does model error. A big combined edge does not make the ticket safe.');
 const e=(c.pj-c.be)*100;const units=store.get('units',1);
 const drop=legs.length>1?legs.map(x=>{const r=legs.filter(y=>y!==x),k=calc(r);return `<tr><td>${esc(x.player.split(' ').slice(-1))} ${MKL[x.market]}<td class=n>${am(k.d)}<td class=n>${pc(k.pj*100)}<td class="n ${k.pj>=k.be?'pos':'neg'}">${((k.pj-k.be)*100).toFixed(1)}</tr>`}).join(''):'';
 el.innerHTML=`<h3>Slip (${legs.length}) <button class=ghost data-act=clear>Clear</button></h3>
 ${legs.map(x=>`<div class=leg><div>${esc(x.player)}<small>${MKL[x.market]} ${x.side||'over'} ${x.line} · ${esc(x.book)} · ${x.game}</small></div><div>${fo(x.odds)} <button data-act=tog data-id=${x.id} class=ghost title=remove>×</button></div></div>`).join('')}
 <div style="margin-top:8px"><div class=kv><span>Parlay price</span><b class=pos style="font-size:20px">${am(c.d)}</b></div><div class=kv><span>Break-even</span><b>${pc(c.be*100)}</b></div>
 <div class=kv><span>Joint chance (blend)</span><b>${pc(c.pj*100)}</b></div><div class="kv mut sm"><span>Sam only / data only</span><span>${pc(c.ps*100)} / ${pc(c.pu*100)}</span></div>
 <div class=kv><span>Edge</span><b class="${e>=0?'pos':'neg'}">${e>=0?'+':''}${e.toFixed(1)} pts</b></div><div class="kv mut sm"><span>Games / teams</span><span>${new Set(legs.map(x=>x.game)).size} / ${new Set(legs.map(x=>x.team)).size}</span></div></div>
 <div class=in2><label class=sm>Units <input id=units type=number min=0 step=0.05 value=${units} style="width:80px"></label><span class="sm mut" id=pay></span></div>
 <div class=in2><button class=pri data-act=save>Save ticket</button><button data-act=copy>Copy</button><button data-act=share>Share link</button></div>
 ${w.map(t=>`<div class=warn>${esc(t)}</div>`).join('')}
 ${drop?`<div class="mut sm" style="margin-top:8px">Without each leg</div><table class=sm><tr><th>Drop<th class=n>Price<th class=n>Joint<th class=n>Edge</tr>${drop}</table>`:''}
 <h3 style="margin-top:14px">Suggest a ticket</h3>${sug}`;
 const pay=()=>{const v=+$('#units').value||0;store.set('units',v);$('#pay').textContent='Profit if it hits: '+(v*(c.d-1)).toFixed(2)};pay();$('#units').oninput=pay}

/* ---------- tracker ---------- */
function tstats(){const st=S.tickets.filter(t=>t.status!=='open'&&t.status!=='void');let net=0,staked=0,won=0;
 S.tickets.forEach(t=>{if(t.status==='won'){net+=t.units*(t.dec-1);staked+=t.units;won++}else if(t.status==='lost'){net-=t.units;staked+=t.units}});
 return{n:S.tickets.length,settled:st.length,won,net,staked}}
function drawTracker(){const s=tstats(),today=new Date().toISOString().slice(0,10),ts=S.tickets.filter(t=>t.date===S.date).reduce((a,t)=>a+(+t.units||0),0);
 $('#main').innerHTML=`<div class=strip><div class=stat><b>${s.n}</b><span>Tickets</span></div><div class=stat><b>${s.settled?pc(s.won/s.settled*100,0):'n/a'}</b><span>Hit rate (${s.settled} settled)</span></div><div class=stat><b class="${s.net>=0?'pos':'neg'}">${s.net>=0?'+':''}${s.net.toFixed(2)}</b><span>Net units</span></div><div class=stat><b>${s.staked?pc(s.net/s.staked*100,0):'n/a'}</b><span>ROI on settled</span></div></div>
 <div class=card style="margin:10px 0"><div class=in2><label class=sm>Daily limit (units, optional) <input id=lim type=number min=0 step=0.5 value=${S.limit||''} style="width:90px"></label><span class="sm ${S.limit&&ts>S.limit?'neg':'mut'}">Staked on ${S.date}: ${ts.toFixed(2)}${S.limit?' of '+S.limit:''}${S.limit&&ts>S.limit?'. Over your limit.':''}</span></div><div class="mut sm">Tickets are saved in this browser only. Log every ticket, including the losses, so the net number is honest.</div></div>
 <h2>Tickets</h2>${S.tickets.length?[...S.tickets].reverse().map(t=>`<div class="tk ${t.status}"><div class=ph><b>${t.date} · ${t.legs.length}-leg ${t.price}</b><span class=chip>${t.status}</span></div>${t.legs.map(l=>`<div class=sm>${esc(l.player)} ${MKL[l.market]} o${l.line} ${fo(l.odds)} <span class=mut>${esc(l.book)}</span></div>`).join('')}<div class="sm mut">${t.units} unit(s) · est. chance ${pc(t.pj*100)}</div><div class=in2>${['won','lost','void','open'].map(k=>`<button data-act=set data-id=${t.id} data-k=${k} class="${t.status===k?'pri':''}">${k}</button>`).join('')}<button class=ghost data-act=del data-id=${t.id}>delete</button></div></div>`).join(''):'<p class=mut>No tickets yet. Build a slip and press Save ticket.</p>'}`;
 $('#lim').onchange=e=>{S.limit=+e.target.value||0;store.set('limit',S.limit);drawTracker()}}

/* ---------- record ---------- */
const band=o=>o<=-150?'-150 or worse':o<=-111?'-149 to -111':o<=109?'-110 to +109':'+110 or better';
const gOn=(e,g)=>g.counts!==undefined?g.counts:e.counts!==false;
const wl=(w,l,v)=>w+'-'+l+(v?'-'+v:'');
const pct=(w,l)=>w+l?Math.round(w/(w+l)*100)+'%':'n/a';
function drawRecord(){
 const T={nba:[0,0],nfl_plays:[0,0],nfl_td:[0,0],sam_fav:[0,0]},tiers={},days=new Set(),U={net:0,n:0,tier:{},day:[]};
 S.R.entries.forEach(e=>(e.groups||[]).forEach(g=>{if(!gOn(e,g))return;if(T[g.cat]){T[g.cat][0]+=g.w;T[g.cat][1]+=g.l}if(g.cat==='nba'&&g.units!=null&&g.uplays){U.net+=g.units;U.n+=g.uplays;U.day.push([e.date,g.units,g.uplays]);if(g.tu)Object.entries(g.tu).forEach(([k,v])=>{const t=U.tier[k]=U.tier[k]||[0,0];t[0]+=v[0];t[1]+=v[1]})}if(g.cat==='nba'&&g.tiers)Object.entries(g.tiers).forEach(([k,v])=>{const t=tiers[k]=tiers[k]||[0,0];t[0]+=v[0];t[1]+=v[1]});if(g.cat!=='sam_fav')days.add(e.date)}));
 const rows={market:{},band:{}};let tot=0;
 Object.entries(S.res).forEach(([d,r])=>{const p=r.__legs;if(!p)return;p.forEach(x=>{const v=r[x.id];if(v!=='W'&&v!=='L')return;if(x.tier!=='high'&&x.tier!=='medium')return;tot++;[['market',MKL[x.market]],['band',band(x.odds)]].forEach(([k,n])=>{const o=rows[k][n]=rows[k][n]||{w:0,l:0};v==='W'?o.w++:o.l++})})});
 const nb=T.nba,sf=T.sam_fav,known=Object.values(tiers).reduce((a,t)=>a+t[0]+t[1],0);
 const stat=(t,lab,sub)=>`<div class=stat><b>${wl(t[0],t[1])}</b><span>${lab} \u00b7 ${pct(t[0],t[1])}${sub?' \u00b7 '+sub:''}</span></div>`;
 const tn={high:'High',medium:'Medium',medium_low:'Medium-low',low:'Low'};
 const fu=v=>(v>=0?'+':'')+v.toFixed(2)+'u';const trs=['high','medium','medium_low','low'].filter(k=>tiers[k]).map(k=>`<tr><td>${tn[k]}<td class=n>${wl(tiers[k][0],tiers[k][1])}<td class=n>${pct(tiers[k][0],tiers[k][1])}<td class=n>${U.tier[k]?fu(U.tier[k][0])+' <span class=mut>('+U.tier[k][1]+')</span>':'<span class=mut>-</span>'}</tr>`).join('');
 U.day.sort((a,b)=>a[0]<b[0]?-1:1);let cu=0;const udr=U.day.map(d=>{cu+=d[1];return `<tr><td>${d[0]}<td class=n>${d[2]}<td class="n ${d[1]>=0?'pos':'neg'}">${fu(d[1])}<td class="n ${cu>=0?'pos':'neg'}">${fu(cu)}</tr>`}).join('');
  const tb=k=>Object.entries(rows[k]).map(([n,o])=>`<tr><td>${esc(n)}<td class=n>${o.w}-${o.l}<td class=n>${pct(o.w,o.l)}</tr>`).join('');
 const log=S.R.entries.map(e=>{const gs=e.groups||[];const sum=gs.filter(g=>g.cat!=='sam_fav'&&g.cat!=='pra').map(g=>esc(g.name)+' <b>'+wl(g.w,g.l,g.v)+'</b>'+(g.units!=null?' <span class=\"mut\">('+(g.units>=0?'+':'')+g.units+'u)</span>':'')).join('<br>')||'<span class=mut>Not graded yet</span>';
  const ex=gs.filter(g=>g.cat==='sam_fav'||g.cat==='pra').map(g=>esc(g.name)+' '+wl(g.w,g.l,g.v)+(g.units!=null?' ('+(g.units>=0?'+':'')+g.units+'u)':'')).join(' \u00b7 ');
  const det=gs.some(g=>g.legs)||e.note||e.lesson||ex?`<details><summary class=\"sm mut\" style=\"cursor:pointer\">Details</summary>${gs.filter(g=>g.legs).map(g=>`<div class=sm><b>${esc(g.name)}</b><ul style=\"margin:2px 0 6px;padding-left:18px\">${g.legs.map(l=>'<li>'+esc(l)).join('')}</ul></div>`).join('')}${ex?`<div class=sm>Also tracked: ${ex}</div>`:''}${e.note?`<div class=\"sm mut\">${esc(e.note)}</div>`:''}${e.lesson?`<div class=sm style=\"margin-top:4px\"><b>Takeaway:</b> ${esc(e.lesson)}</div>`:''}</details>`:'';
  const st=e.status==='pending'?'pending':e.counts===false?'excluded':'counts';
  return `<tr><td style=\"white-space:nowrap\">${e.date}<td>${e.sport}<td>${esc(e.card)}<td><span class=\"chip ${st==='counts'?'':'w'}\" title=\"${esc(e.reason||'')}\">${st}</span><td>${sum}${e.reason?`<div class=\"sm mut\">${esc(e.reason)}</div>`:''}${det}</tr>`}).join('');
 $('#main').innerHTML=`<div class=hero>${stat(nb,'NBA card props')}${U.n?`<div class=stat><b class="${U.net>=0?'pos':'neg'}">${fu(U.net)}</b><span>Net units \u00b7 ${(U.net/U.n*100>=0?'+':'')+(U.net/U.n*100).toFixed(1)}% ROI \u00b7 ${U.n} plays</span></div>`:''}${stat(T.nfl_plays,'NFL plays')}${stat(T.nfl_td,'NFL anytime TD, top 3/game')}<div class=stat><b>${days.size}</b><span>Days counted</span></div></div>
 <div class="mut sm" style="margin:8px 2px 0">High and Medium props only, flat 1u at the price on the card. Small samples, so read the trend and not any one day.</div>
 <details class=fold><summary>How this record is counted</summary><div class=sm><p>${esc(S.R.history_note||'')}</p><p>${esc(S.R.units_note||'')} Units cover ${U.n} of the ${nb[0]+nb[1]} counted NBA props.</p><p><b>For comparison:</b> Sam's favorites page went ${wl(sf[0],sf[1])} (${pct(sf[0],sf[1])}) on the three days I graded it. Those are his picks, not this card. That page includes unders and different lines, and it counts days when my card was excluded.</p></div></details>
 <div class=grid2 style="margin-top:12px">${U.n?`<div class=card><h2 style="margin-top:0">Units by card</h2><div class=tw><table class=tt><tr><th>Card<th class=n>Plays<th class=n>Units<th class=n>Running</tr>${udr}</table></div></div>`:''}
 <div class=card><h2 style="margin-top:0">NBA by tier</h2><table><tr><th>Tier<th class=n>Record<th class=n>Hit<th class=n>Units (plays)</tr>${trs||'<tr><td class=mut>No tiers saved yet.</tr>'}</table><div class="mut sm">Tier detail exists for ${known} of ${nb[0]+nb[1]} counted props. The early cards only saved some tiers.</div></div></div>
 ${tot?`<div class=grid2 style="margin-top:12px"><div class=card><h2 style="margin-top:0">By prop</h2><table>${tb('market')}</table></div><div class=card><h2 style="margin-top:0">By price band</h2><table>${tb('band')}</table></div></div>`:''}
 <h2>Daily log</h2><div class=card style="padding:0;overflow-x:auto"><table><tr><th>Date<th>Sport<th>Card<th>Status<th>Result</tr>${log}</table></div>
 <details class=fold><summary>Model checks: price vs closing line and calibration</summary><div>${quality()}</div></details>
 <p class="mut sm">${esc(S.R.tiers.note)}</p>`}

/* ---------- price and calibration checks ---------- */
function quality(){
 const av=a=>a.length?a.reduce((s,v)=>s+v,0)/a.length:null,f1=v=>v==null?'-':(v>=0?'+':'')+v.toFixed(1),sh=a=>a.length?Math.round(100*a.filter(v=>v>0).length/a.length)+'%':'-';
 const L=[];Object.entries(S.cl).forEach(([d,c])=>(c.__legs||[]).forEach(x=>{const g=c.legs[x.id];if(g)L.push({...g,tier:x.tier})}));
 const bk=L.filter(g=>g.clv_book!=null).map(g=>g.clv_book),ec=L.filter(g=>g.edge_cons!=null).map(g=>g.edge_cons);
 const cnt=k=>L.filter(g=>g.st===k).length;
 let clv;
 if(!L.length)clv=`<div class=card><h2>Price vs closing line</h2><div class="mut sm">Not started yet. Closing prices are pulled shortly before each tip starting with the Dec 29 card. Closing line value is the usual early test of an edge, because results alone take hundreds of bets to separate skill from luck.</div></div>`;
 else{
  const tr=['high','medium','hold','board'].map(t=>{const a=L.filter(g=>g.tier===t),b=a.filter(g=>g.clv_book!=null).map(g=>g.clv_book),e=a.filter(g=>g.edge_cons!=null).map(g=>g.edge_cons);return a.length?`<tr><td>${t}<td class=n>${a.length}<td class=n>${f1(av(b))}<td class=n>${f1(av(e))}</tr>`:''}).join('');
  clv=`<div class=card><h2>Price vs closing line</h2>
  <div class=strip><div class=stat><b>${f1(av(bk))}</b><span>Avg points vs close at same book \u00b7 n=${bk.length} \u00b7 beat it ${sh(bk)}</span></div>
  <div class=stat><b>${f1(av(ec))}</b><span>Avg points vs closing consensus \u00b7 n=${ec.length} \u00b7 beat it ${sh(ec)}</span></div></div>
  <table><tr><th>Tier<th class=n>Legs<th class=n>vs same book<th class=n>vs consensus</tr>${tr}</table>
  <div class="mut sm">${L.length} legs checked: ${cnt('matched')} matched, ${cnt('line_moved')} line moved, ${cnt('no_market')} not posted at close. Positive means the price taken beat the close, in percentage points of win chance. Same-book needs that book to still post the line, so Fanatics picks are not covered. A few days of this is noise. The signal is the average staying above zero across hundreds of legs.</div></div>`}
 const C=[];Object.values(S.res).forEach(r=>(r.__legs||[]).forEach(x=>{const v=r[x.id];if((v==='W'||v==='L')&&x.C!=null)C.push({x,y:v==='W'?1:0})}));
 let cal;
 if(!C.length)cal=`<div class=card><h2>Calibration</h2><div class="mut sm">Fills in after the first graded card with saved probabilities (Dec 29). When the model says 65%, about 65% of those props should hit. The Brier score below compares Sam, the data side, the blend and the break-even price on the same legs.</div></div>`;
 else{
  const br=k=>av(C.map(({x,y})=>{const p=(k==='be'?x.be:x[k])/100;return (p-y)*(p-y)})),base=(()=>{const m=av(C.map(c=>c.y));return m*(1-m)})();
  const bins=[[0,50],[50,55],[55,60],[60,65],[65,70],[70,101]].map(([a,b])=>{const z=C.filter(c=>c.x.C>=a&&c.x.C<b);return z.length?`<tr><td>${b>100?a+'%+':a+'-'+b+'%'}<td class=n>${z.length}<td class=n>${av(z.map(c=>c.x.C)).toFixed(0)}%<td class=n>${Math.round(100*av(z.map(c=>c.y)))}%</tr>`:''}).join('');
  const bs=[['Sam','S'],['Data side','U'],['Blend','C'],['Break-even price','be']].map(([n,k])=>`<tr><td>${n}<td class=n>${br(k).toFixed(3)}</tr>`).join('');
  cal=`<div class=card><h2>Calibration</h2><table><tr><th>Blend says<th class=n>Legs<th class=n>Predicted<th class=n>Hit</tr>${bins}</table>
  <table style="margin-top:8px"><tr><th>Brier score (lower is better)<th class=n></tr>${bs}<tr><td>Always the average hit rate<td class=n>${base.toFixed(3)}</tr></table>
  <div class="mut sm">${C.length} graded legs${C.length<150?', too few to read much into. Legs in the same game move together, so the real sample is smaller.':'.'} A blend that beats the break-even price is the sign of an edge. A blend that does not is the sign of overconfidence.</div></div>`}
 return `<div class=grid2>${clv}${cal}</div>`}

/* ---------- tools ---------- */
function drawTools(){$('#main').innerHTML=`<div class=grid2>
 <div class=card><h2>Odds converter</h2><div class=in2><input id=t1 placeholder="American odds, e.g. -140" style="width:100%"></div><div id=t1o class="sm mut">Enter odds to see decimal, break-even and payout.</div></div>
 <div class=card><h2>Edge check</h2><div class=in2><input id=t2a placeholder="Odds" style="width:48%"><input id=t2b placeholder="Your win %" style="width:48%"></div><div id=t2o class="sm mut">Shows expected value per 1 unit at your probability.</div></div>
 <div class=card><h2>Parlay price</h2><div class=in2><input id=t3 placeholder="Odds separated by commas" style="width:100%"></div><div id=t3o class="sm mut">Multiplies the legs. Same-game legs may be priced differently by the book.</div></div></div>`;
 const p=s=>parseFloat(String(s).replace('+',''));
 $('#t1').oninput=e=>{const o=p(e.target.value);if(!o||Math.abs(o)<100){$('#t1o').textContent='Enter odds like -140 or +120.';return}const d=dec(o);$('#t1o').textContent='Decimal '+d.toFixed(3)+' · break-even '+pc(100/d)+' · risk 1 to win '+(d-1).toFixed(2)};
 const ev=()=>{const o=p($('#t2a').value),q=p($('#t2b').value);if(!o||Math.abs(o)<100||!q){$('#t2o').textContent='Enter odds and your win probability.';return}const d=dec(o),e=q/100*(d-1)-(1-q/100);$('#t2o').textContent='Break-even '+pc(100/d)+' · edge '+(q-100/d).toFixed(1)+' pts · EV per unit '+(e>=0?'+':'')+e.toFixed(3)};$('#t2a').oninput=ev;$('#t2b').oninput=ev;
 $('#t3').oninput=e=>{const a=e.target.value.split(',').map(p).filter(x=>x&&Math.abs(x)>=100);if(!a.length){$('#t3o').textContent='Enter two or more odds.';return}const d=a.reduce((s,o)=>s*dec(o),1);$('#t3o').textContent=a.length+' legs · price '+am(d)+' · break-even '+pc(100/d)}}

function drawNews(){const N=S.N;if(!N){$('#main').innerHTML='<div class=card><h2>Injury news</h2><p class=mut>No news file for this date.</p></div>';return}
const cl=s=>/^out/i.test(s)?'':'w';
$('#main').innerHTML=`<div class="sm mut" style="margin-bottom:10px">Updated ${esc(N.updated)}. ${esc(N.sources)}.</div><div class="grid2 newsg">${N.games.map(g=>`<div class=card><h2>${esc(g.game.replace('@',' @ '))}</h2><div class="sm mut">${esc(g.tip)} ET, ${esc(g.spread)}</div>${g.teams.map(t=>`<h4>${esc(t.team)}</h4><div class=sm>${t.inj.length?t.inj.map(i=>`<div><span class="chip ${cl(i.s)}">${esc(i.s)}</span> ${esc(i.p)} <span class=mut>${esc(i.c)} ${esc(i.t)}</span></div>`).join(''):'<span class=mut>No one listed</span>'}</div>`).join('')}${g.ben.length?`<h4>Who benefits (average without)</h4><div class=tw><table class=tt><tr><th>Player<th>With him out<th class=n>Season<th class=n>Without<th class=n>Games</tr>${g.ben.map(b=>`<tr><td>${esc(b.p)}<td>${esc(b.out)} <span class=mut>${esc(b.stat)}</span><td class=n>${esc(b.base)}<td class=n>${esc(b.avg)}<td class=n>${b.n}</tr>`).join('')}</table></div>`:''}</div>`).join('')}</div><div class="card sm" style="margin-top:12px">${N.notes.map(n=>`<p>${esc(n)}</p>`).join('')}</div>`}
function drawMethod(){$('#main').innerHTML=`<div class=card style="max-width:780px"><h2>How the numbers are made</h2>
 <p><b>Inputs.</b> Sam The Model Man's projections (used with his permission), pbpstats totals and with/without-teammate splits, NBA.com tracking, FantasyPros defense vs position, ESPN box scores and injuries, RotoWire lineups and Presser Wire. Each card lists the age of every input. Stale inputs are refreshed first; if a refresh fails the card does not count toward the record.</p>
 <p><b>Data side.</b> Each player's rates per minute, shrunk toward his own season, times projected minutes. Points use his attempts and FG% by shot zone, rebounds use his rebound % by miss location, assists use his assist mix by zone plus a transition factor and the effect of teammates who are out. Minutes come from recent games, expected starters, who is out and the spread.</p>
 <p><b>Matchup.</b> Measured on game results, not on zone ratios. For each opponent, how much more or less than their usual numbers players have produced against it this season, and the same for players of his style. For points and threes, style is one of three groups (high-assist, high-rebound, other). For assists and rebounds it is one of ten groups built from box-score rates per 36 minutes (assists, rebounds, usage, three-point volume, blocks, steals, turnovers, points), such as rim-protecting rebounders, pass-first guards, or high-usage forwards and playmaking bigs, averaged over twelve groupings so no single cut decides it. The weights were tested on games the measure had not seen: all players count about 0.75 for points, 0.69 for rebounds, 0.68 for assists and 0.48 for threes. The extra for his style counts 0.25 for points, 0.40 for rebounds, 0.50 for assists and 0.20 for threes. On games it had not seen, the ten-group version carried a share of its effect of about 1.0 for assists and 0.7 for rebounds against 0.1 and 0.3 for the three groups, and did worse than the three groups for points, which is why points keep them. The evidence for the new groups is moderate, so the weights are set well below what was measured. How well his own mix fits the opponent's weak and strong zones counts at half weight, because that part only partly held up in testing. The factor is capped at x0.82 to x1.18 and runs about x0.92 to x1.09 on a normal slate. Zone shares under 12% of his total carry little weight.</p>
 <p><b>Matchup rank.</b> Every prop shows where its matchup factor sits among the players with a prop in the same stat tonight, 1 being the easiest, and again among players of his type. The Board can filter to the easiest or hardest 5, 10 or 15 and sort by it. Three-point matchups also use his split between corner and above-break threes against the split each opponent allows, shrunk toward average; box scores cannot test that part, so it carries half weight.</p>
 <p><b>History against the team.</b> Each prop lists his last meetings with tonight's opponent from any season, playoffs included, games with 10+ minutes. Strong means 85%+ of the last 5 to 7 went his way. A star marks strong history together with a top-third matchup and a qualified blend. History is not counted in the blend: on about 15,000 past meetings, once the team's overall effect and his own level that season are removed, his last 7 meetings explain almost none of the next one (slope 0.01 to 0.04). A 7 of 7 mostly means the line sits below his usual output or the team is weak, and the model already has both.</p>
 <p><b>Teammates out.</b> Shown against his season baseline. A teammate who has missed most of the season is already in his numbers, so only the gap to the baseline counts. New injuries are where this matters.</p>
 <p><b>Blend.</b> 60% Sam, 40% data. Points use a normal distribution, rebounds, assists and threes a negative binomial, with extra variance for bench players and a blowout mixture for starters.</p>
 <p><b>Both-clear rule.</b> Listed as an official play only if Sam and data each clear break-even by 2+ points and the blended edge is 6+ (3 points less at -150 or worse). Price between -200 and +130, sample 10+, bench players at 20+ minutes. At most 2 plays per team, 2 per player and 3 per game.</p>
 <p><b>Tiers.</b> High: starter, price -150 to +110, edge 12+, Sam 8+ and data 4+ over break-even. Medium: edge 9+. Everything else stays on the Board, and Board props are left out of the record. Players with an injury tag are included or left out on an estimated chance of playing (under 50% is left out), and teammates' props are weighted by the chance he sits. Combos (PRA, PR, PA, RA) and unders priced from the odds feed are shadow only and not counted. Plus-money alternate rungs are shrunk by hand.</p>
 <p><b>Slip.</b> Joint chance is the product of leg chances. Books price same-game parlays with their own correlation, so the displayed price is an estimate.</p>
 <p><b>Hit rate.</b> A prop's recent hit rate is shrunk toward the blend with a prior worth 10 games. The gap becomes a nudge of at most 3 points, and only when the matchup read (shot-zone or defense data) points the same way. A hot streak against a bad matchup gets no nudge. Each Breakdown shows the nudge and the reason, and the calibration check compares the blend with and without it.</p>
 <p><b>Odds page.</b> A separate snapshot of player-prop prices at eight books from The Odds API. It is not part of the model. Difference compares the best price with the next-best price by profit per $1 staked. Consensus averages the no-vig chance over books that list both sides.</p>
 <p><b>What the first graded days show.</b> Two cards are graded. On Dec 30 the six official plays went 5-1, but the whole board hit 54% against 47% predicted, and the blend's Brier score (0.2604) was worse than the break-even price (0.2458). The probabilities are too spread out: pulling each one halfway back toward break-even scored better on both days, and edges of 8+ went 12-15. Treat edge as a rough sort, not a measure. Books keep about 7% juice per prop (measured on 1,398 two-sided prices), so roughly 3.5 points of any edge shown against break-even is the book's margin.</p>
 <p><b>Still being tested.</b> The easiest-10 matchup filter was no better than the rest once the Houston game is taken out; the assist matchup read looks the most consistent. Sam-versus-data disagreement gave opposite answers on two days. Starter overs lost in 13+ point games while bench overs won, so the spread will be checked as a flag. A rule changes only when several days agree. Every graded leg is archived so these can be rerun on all days together.</p>
 <p><b>Board filters added Dec 31.</b> A star is a prop where Sam projects 22+ points, 7+ assists, 9+ rebounds or 3.2+ threes. The chip on a board row names the rule that kept it off the card: price (outside -200 to +130), S or U (Sam or the data side not 2+ points over break-even), edge (under 6, 3 less at -150 or worse), cap (it passes everything but the limit of 2 per team, 2 per player and 3 per game), or under (unders are tracked and not counted yet). Adj is the blended chance pulled halfway back toward break-even, which scored better on both graded days. On those days Sam ran about 1.6 above actual results on star props while the data side was close, so the data-side rule is kept for stars. Sample: 35 star legs on two days. The Board also hides the weaker side of each line (the side with the lower edge) and keeps one rung per player and prop type (the best edge) and shows at most 3 legs per prop type per team in a game, ranked by edge; official picks always stay. Tick show hidden to see everything (880 legs on Dec 31, 259 shown by default). The Lotto tab lists one long-shot over (about +500 to +1200) per game and prop type; they are not official plays and are not counted in the record.</p>
 <p class=mut><b>Limits.</b> Team-level plus shot-type matchup. Player-vs-opponent history and scheme checks were not run on the first cards. Prices are snapshots.</p></div>`}

/* ---------- router / events ---------- */
function drawOdds(){window.NBAOdds?NBAOdds.draw($('#main')):($('#main').textContent='The odds module did not load.')}
function draw(){document.body.classList.toggle('oddsTab',S.tab==='odds');drawHead();({picks:drawPicks,board:drawBoard,news:drawNews,odds:drawOdds,tracker:drawTracker,record:drawRecord,lotto:drawLotto,tools:drawTools,method:drawMethod})[S.tab]();drawSlip()}
function refresh(){drawHead();if(S.tab==='picks')drawPicks();else if(S.tab==='board')updTable();else if(S.tab==='lotto')drawLotto();drawSlip()}
function setTab(k){S.tab=k;history.replaceState(null,'','#'+k);draw();scrollTo(0,0)}
document.addEventListener('click',e=>{const t=e.target.closest('[data-act]');if(!t)return;const a=t.dataset.act,id=+t.dataset.id;
 if(a==='tab')return setTab(t.dataset.k);
 if(a==='tr'){if(window.NBATrends)NBATrends.open(byId(id),S.T[id]);return}
 if(a==='tog'){S.slip.has(id)?S.slip.delete(id):S.slip.add(id);saveSlip();return refresh()}
 if(a==='game'){S.f.game=t.dataset.g;S.f.tier='all';return setTab('board')}
 if(a==='clear'){S.slip.clear();saveSlip();return refresh()}
 if(a==='sug'){const r=suggest(t.dataset.k);if(!r)return toast('Not enough legs at that book for '+S.sg.n+' separate games.');S.slip=new Set(r.map(x=>x.id));saveSlip();refresh();return toast('Slip set to '+(S.sgFirst?'the ':'another ')+(t.dataset.k==='safe'?'high-chance':'high-edge')+' '+S.sg.n+'-leg ticket'+(S.sgFirst?'. Click again for a different one.':''))}
 if(a==='save'){const legs=slipLegs(),c=calc(legs);S.tickets.push({id:Date.now(),date:S.date,legs:legs.map(x=>({player:x.player,market:x.market,line:x.line,odds:x.odds,book:x.book,game:x.game})),price:am(c.d),dec:c.d,units:+($('#units').value)||0,pj:c.pj,status:'open'});store.set('tickets',S.tickets);drawHead();return toast('Ticket saved. Track it under My tickets.')}
 if(a==='copy'){const legs=slipLegs(),c=calc(legs);const txt=legs.map(x=>`${x.player} ${MKL[x.market]} ${x.side||'over'} ${x.line} ${fo(x.odds)} (${x.book})`).join('\n')+`\nParlay ${am(c.d)} · est. ${pc(c.pj*100)} vs break-even ${pc(c.be*100)}`;try{navigator.clipboard.writeText(txt);toast('Copied')}catch(x){toast('Copy not available here')}return}
 if(a==='share'){const u=location.href.split('#')[0]+'#slip='+[...S.slip].join('.');try{navigator.clipboard.writeText(u);toast('Link copied')}catch(x){toast(u)}return}
 if(a==='set'){const k=S.tickets.find(x=>x.id===id);if(k){k.status=t.dataset.k;store.set('tickets',S.tickets);drawHead();drawTracker()}return}
 if(a==='del'){S.tickets=S.tickets.filter(x=>x.id!==id);store.set('tickets',S.tickets);drawHead();return drawTracker()}});
document.addEventListener('change',e=>{const t=e.target;
 if(t.id==='ds'){S.date=t.value;S.slip.clear();return load(S.date)}
 if(t.dataset.f){const k=t.dataset.f;S.f[k]=t.type==='checkbox'?t.checked:k==='minEdge'?(+t.value||0):t.value;return updTable()}
 if(t.dataset.sg){S.sg[t.dataset.sg]=t.dataset.sg==='n'?+t.value:t.value}});
document.addEventListener('input',e=>{const t=e.target;if(t.dataset.f==='q'){S.f.q=t.value.toLowerCase();updTable()}});
$('#fab').onclick=()=>$('#slip').classList.toggle('open');


function tidy(L){const ed=x=>x.C-x.be,of=x=>x.tier==='high'||x.tier==='medium';const live=x=>!x.hide&&x.tier!=='lotto';
 const best={};L.forEach(x=>{if(!live(x))return;const k=x.player+'|'+x.market,b=best[k];if(!b||(of(x)&&!of(b))||(of(x)===of(b)&&ed(x)>ed(b)))best[k]=x});
 L.forEach(x=>{if(live(x)&&best[x.player+'|'+x.market]!==x&&!of(x))x.hide='weaker rung of the same prop (one rung per player and prop type)'});
 const PRA3=['pts','reb','ast'],CMB=['pra','pr','pa','ra'],bp={},bc={};
 L.forEach(x=>{if(!live(x))return;const t=CMB.includes(x.market)?bc:PRA3.includes(x.market)?bp:null;if(!t)return;const b=t[x.player];if(!b||(of(x)&&!of(b))||(of(x)===of(b)&&ed(x)>ed(b)))t[x.player]=x});
 L.forEach(x=>{if(!live(x)||of(x))return;if(CMB.includes(x.market)&&bc[x.player]!==x)x.hide='one combo per player';else if(PRA3.includes(x.market)&&bc[x.player]&&bp[x.player]!==x)x.hide='best single plus a combo per player (P/R/A props are correlated)'});
 const g={};L.filter(live).sort((a,b)=>(of(b)-of(a))||ed(b)-ed(a)).forEach(x=>{const k=x.game+'|'+x.team+'|'+x.market;g[k]=(g[k]||0)+1;if(g[k]>3&&!of(x))x.hide='cap: 3 per prop type per team in a game'})}
async function load(d){
 S.P=await j('data/'+d+'/picks.json');tidy(S.P.legs);S.date=d;S.T=(await j('data/'+d+'/trends.json',true))||{};S.N=(await j('data/'+d+'/news.json',true))||null;{const B=await j('data/'+d+'/bd.json',true);if(B&&window.NBATrends)NBATrends.GP=B.GP;if(B&&window.NBATrends&&NBATrends.build)S.P.legs.forEach(x=>{try{const t=NBATrends.build(x,B);if(!t)return;const s=S.T[x.id];if(!s){S.T[x.id]=t;return}if(t.mx)s.mx=t.mx;if(t.hist){s.hist=t.hist;s.hv=t.hv}if(!s.fresh){s.fresh=1;s.read=[t.rd0,s.read,t.rdT,t.rdH].filter(Boolean).join(' ')}if(s.adj&&s.adj.why)s.adj.why=s.adj.why.replace(/(Under blend|Blend) [\d.]+%/,(m,p)=>p+' '+(+x.C).toFixed(1)+'%');s.src=t.src}catch(e){}})}
 const stored=store.get('slip',null);const m=location.hash.match(/slip=([\d.]+)/);
 const ids=m?m[1].split('.').map(Number):(stored&&stored.date===d?stored.ids:[]);S.slip=new Set(ids.filter(i=>S.P.legs.some(l=>l.id===i)));
 draw()}
(async()=>{try{
 S.dates=await j('data/dates.json');S.R=await j('data/record.json');
 for(const d of S.dates){const r=await j('data/'+d+'/results.json',true);const p=await j('data/'+d+'/picks.json',true);if(r&&p){r.__legs=p.legs;S.res[d]=r}const c=await j('data/'+d+'/closing.json',true);if(c&&p){c.__legs=p.legs;S.cl[d]=c}}
 const h=location.hash.replace('#','').split('=')[0];if(TABS.some(t=>t[0]===h))S.tab=h;
 await load(S.dates[S.dates.length-1]);
}catch(e){$('#main').textContent='Could not load data: '+e.message+'. Serve this folder over http (python3 -m http.server) or open the GitHub Pages link.'}})();
})();
