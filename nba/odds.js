(()=>{
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fo=o=>o>0?'+'+o:String(o);
const ppu=o=>o>0?o/100:100/-o;
const MK={player_points:['PTS','Points'],player_rebounds:['REB','Rebounds'],player_assists:['AST','Assists'],player_threes:['3PM','Threes made'],
 player_points_rebounds_assists:['PRA','Points + rebounds + assists'],player_points_rebounds:['PR','Points + rebounds'],player_points_assists:['PA','Points + assists'],
 player_rebounds_assists:['RA','Rebounds + assists'],player_double_double:['DD','Double-double'],player_triple_double:['TD','Triple-double'],
 player_blocks:['BLK','Blocks'],player_steals:['STL','Steals'],player_blocks_steals:['B+S','Blocks + steals'],player_first_basket:['1st','First basket']};
const SIDE={O:'Over',U:'Under',Y:'Yes',N:'No'};
const OPP={O:'U',U:'O',Y:'N',N:'Y'};
const O={d:null,items:[],err:null,lim:150,open:new Set(),
 f:{mk:'all',game:'all',book:'all',bestAt:false,side:'all',q:'',minDiff:0,minB:2,arb:false,sort:'diff'}};
const short=n=>/Trail Blazers$/.test(n)?'Trail Blazers':n.split(' ').pop();
const bn=b=>esc(O.d.books[b]||b);

function build(d){
 const by=new Map();
 O.items=d.rows.map((r,i)=>{
  const pr=Object.entries(r.o).map(([b,o])=>({b,o,u:ppu(o)})).sort((a,c)=>c.u-a.u||a.b.localeCompare(c.b));
  const best=pr[0],nxt=pr[1]||null;
  const it={i,g:r.g,m:r.m,p:r.p,l:r.l,s:r.s,pr,best,nxt,n:pr.length,f:r.f==null?null:r.f,
   diff:nxt?(best.u/nxt.u-1)*100:null,ev:r.f==null?null:(r.f/100*(1+best.u)-1)*100,arb:0,pk:[r.g,r.m,r.p,r.l].join('|')};
  by.set(it.pk+'|'+r.s,it);return it});
 for(const it of O.items){const o=by.get(it.pk+'|'+OPP[it.s]);it.opp=o||null;
  if(o){const sum=1/(1+it.best.u)+1/(1+o.best.u);if(sum<1&&it.best.b!==o.best.b)it.arb=(1/sum-1)*100}}
}
async function load(){
 if(O.d||O.err)return;
 try{const r=await fetch((window.DB||'')+'data/odds.json',{cache:'no-store'});if(!r.ok)throw new Error('odds.json '+r.status);O.d=await r.json();build(O.d)}
 catch(e){O.err=e.message}
}
function filt(){
 const f=O.f;
 let a=O.items.filter(x=>(f.mk==='all'||x.m===f.mk)&&(f.game==='all'||String(x.g)===f.game)&&(f.side==='all'||x.s===f.side)
  &&(!f.q||x.p.toLowerCase().includes(f.q))&&x.n>=f.minB
  &&(f.book==='all'||(f.bestAt?x.best.b===f.book:x.pr.some(p=>p.b===f.book)))
  &&(!f.minDiff||(x.diff!=null&&x.diff>=f.minDiff))&&(!f.arb||x.arb>0));
 const nul=(v,d)=>v==null?-1e9:v;
 const S={diff:(p,q)=>nul(q.diff)-nul(p.diff),ev:(p,q)=>nul(q.ev)-nul(p.ev),pay:(p,q)=>q.best.u-p.best.u,name:(p,q)=>p.p.localeCompare(q.p)||p.m.localeCompare(q.m)};
 return a.sort(S[f.sort]||S.diff);
}
function ago(){const m=Math.max(0,Math.round((Date.now()-Date.parse(O.d.generated))/60000));return m<90?m+' min':(m/60).toFixed(1)+' h'}
function et(){return new Date(O.d.generated).toLocaleString('en-US',{timeZone:'America/New_York',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})+' ET'}
function row(x){
 const g=O.d.games[x.g],m=MK[x.m],op=O.open.has(x.i);
 const lineTxt=x.l!=null?`${SIDE[x.s]} ${x.l}`:SIDE[x.s];
 const nxt=x.nxt?`<b>${fo(x.nxt.o)}</b> <small class=mut>${bn(x.nxt.b)}</small>`:'<span class=mut>only one book</span>';
 const diff=x.diff==null?'<span class=mut>-</span>':x.diff<0.05?'<span class=mut>tied</span>':`<b class=pos>+${x.diff.toFixed(0)}%</b>`;
 const ev=x.ev==null?'<span class=mut>-</span>':`<span class="${x.ev>=0?'pos':'neg'}">${x.ev>=0?'+':''}${x.ev.toFixed(1)}%</span>`;
 let h=`<tr class="orow ${op?'op':''}" data-o=tog data-i=${x.i}><td><b>${esc(x.p)}</b><small class=mut>${short(g.away)} @ ${short(g.home)}</small>
  <td><span class=chip>${m[0]}</span> ${lineTxt}${x.arb>0?' <span class="chip w">arb</span>':''}
  <td class=n><b class=price>${fo(x.best.o)}</b><small class=mut>${bn(x.best.b)}</small>
  <td class=n>${nxt}
  <td class=n>${diff}
  <td class=n>${x.f==null?'<span class=mut>-</span>':x.f.toFixed(0)+'%'}
  <td class=n>${ev}
  <td class=n>${x.n}</tr>`;
 if(op){
  const chips=x.pr.map((p,k)=>`<span class="bkc ${p.o===x.best.o?'best':''}">${bn(p.b)} <b>${fo(p.o)}</b></span>`).join('');
  const per100=Math.round(x.best.u*100);
  let more=`<div class=sm>A $100 stake at ${fo(x.best.o)} returns $${per100} profit.`;
  if(x.nxt&&x.diff>=0.05)more+=` The next-best price (${fo(x.nxt.o)}) returns $${Math.round(x.nxt.u*100)}.`;
  more+='</div>';
  if(x.opp)more+=`<div class=sm>Other side: ${SIDE[x.opp.s]}${x.opp.l!=null?' '+x.opp.l:''} best ${fo(x.opp.best.o)} at ${bn(x.opp.best.b)}.${x.arb>0?` Best prices on both sides sit at different books and sum to under 100%, a gross margin of ${x.arb.toFixed(1)}% if both are still posted. Lines move and limits apply, so confirm both at the books.`:''}</div>`;
  if(x.f!=null)more+=`<div class="sm mut">Consensus chance ${x.f.toFixed(1)}% is the average no-vig chance across books that list both sides. It is a reference point, not a forecast.</div>`;
  h+=`<tr class=od><td colspan=8><div class=chips>${chips}</div>${more}</tr>`}
 return h}
function upd(){
 const el=document.getElementById('oo');if(!el)return;
 const a=filt(),shown=a.slice(0,O.lim);
 const arbs=O.items.filter(x=>x.arb>0&&(x.s==='O'||x.s==='Y')).length;
 el.innerHTML=`<p class="mut sm">${a.length} lines match${arbs?` · ${arbs} props where the best prices at two books add to under 100%`:''}. Tap a row for every book.</p>
 <div class=card style="padding:0;overflow-x:auto"><table class=ot><thead><tr><th>Player<th>Prop<th class=n>Best<th class=n>Next best<th class=n title="Extra profit per $1 staked at the best price compared with the next best price">Difference<th class=n title="Average no-vig chance across books that list both sides">Consensus<th class=n title="Expected return of the best price if the consensus chance is right">EV<th class=n>Books</tr></thead>
 <tbody>${shown.map(row).join('')||'<tr><td colspan=8 class=mut>Nothing matches these filters.'}</tbody></table></div>
 ${a.length>shown.length?`<p><button data-o=more>Show ${Math.min(150,a.length-shown.length)} more</button> <span class="mut sm">${shown.length} of ${a.length} shown</span></p>`:''}`}
function draw(main){
 if(O.err){main.innerHTML=`<div class=card>Could not load odds: ${esc(O.err)}. The odds file is data/odds.json.</div>`;return}
 if(!O.d){main.innerHTML='<div class=card>Loading odds</div>';load().then(()=>{if(document.getElementById('main')===main&&/^#odds/.test(location.hash||'#odds'))draw(main)});return}
 const f=O.f,d=O.d,sel=(k,opts,v)=>`<select data-oi=${k}>${opts.map(([a,b])=>`<option value="${esc(a)}" ${String(a)===String(v)?'selected':''}>${esc(b)}</option>`).join('')}</select>`;
 const age=Math.round((Date.now()-Date.parse(d.generated))/60000);
 main.innerHTML=`<h2>Odds comparison</h2>
 <div class=card style="margin-bottom:12px"><div class=sm><b>Snapshot from ${et()}</b> (${ago()} old). ${Object.keys(d.books).length} books: ${Object.values(d.books).map(esc).join(', ')}. ${age>60?'<span class="chip w">Prices are old, lines move</span> ':''}
 <br>Difference is how much more profit per $1 staked the best price pays than the next-best price. Consensus is the no-vig chance averaged over books that list both sides, and EV applies it to the best price. Odds data from The Odds API. Some props are posted at only one or two books, so a large difference can mean a stale or outlier price. Check it at the book before betting.</div></div>
 <div class=bar>${sel('mk',[['all','All props'],...Object.entries(MK).map(([k,v])=>[k,v[0]+' '+v[1]])],f.mk)}
 ${sel('game',[['all','All games'],...d.games.map((g,i)=>[String(i),short(g.away)+' @ '+short(g.home)])],f.game)}
 ${sel('side',[['all','Both sides'],['O','Over'],['U','Under'],['Y','Yes'],['N','No']],f.side)}
 ${sel('book',[['all','All books'],...Object.entries(d.books).sort((a,b)=>a[1].localeCompare(b[1]))],f.book)}
 <label class=sm><input type=checkbox data-oi=bestAt ${f.bestAt?'checked':''}> best price at this book</label>
 <input data-oi=q placeholder="Search player" value="${esc(f.q)}" style="width:150px">
 <label class=sm>min difference <input type=number data-oi=minDiff min=0 step=5 value=${f.minDiff} style="width:64px">%</label>
 ${sel('minB',[['1','Any books'],['2','2+ books'],['3','3+ books'],['4','4+ books'],['5','5+ books']],f.minB)}
 <label class=sm><input type=checkbox data-oi=arb ${f.arb?'checked':''}> two-book gaps only</label>
 ${sel('sort',[['diff','Sort: difference'],['ev','Sort: EV'],['pay','Sort: best payout'],['name','Sort: player']],f.sort)}
 <button data-o=reset class=ghost>Reset</button></div><div id=oo></div>`;
 upd()}
document.addEventListener('click',e=>{
 const t=e.target.closest('[data-o]');if(!t||!document.getElementById('oo'))return;
 if(t.dataset.o==='tog'){const i=+t.dataset.i;O.open.has(i)?O.open.delete(i):O.open.add(i);return upd()}
 if(t.dataset.o==='more'){O.lim+=150;return upd()}
 if(t.dataset.o==='reset'){Object.assign(O.f,{mk:'all',game:'all',book:'all',bestAt:false,side:'all',q:'',minDiff:0,minB:2,arb:false,sort:'diff'});O.lim=150;draw(document.getElementById('main'))}});
document.addEventListener('change',e=>{
 const t=e.target,k=t.dataset&&t.dataset.oi;if(!k||k==='q')return;
 O.f[k]=t.type==='checkbox'?t.checked:k==='minDiff'||k==='minB'?(+t.value||0):t.value;O.lim=150;upd()});
document.addEventListener('input',e=>{
 const t=e.target;if(t.dataset&&t.dataset.oi==='q'){O.f.q=t.value.toLowerCase().trim();O.lim=150;upd()}
 else if(t.dataset&&t.dataset.oi==='minDiff'){O.f.minDiff=+t.value||0;O.lim=150;upd()}});
window.NBAOdds={draw};
})();
