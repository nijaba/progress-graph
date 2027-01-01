// Interactive progress graph: a compact list, one line per task, one block per step.
// Set window.PG, add <div id="g"></div>, then load this file.
// PG = {now, last: 'YYYY-MM-DDTHH:MM', place, needs, since, base, tasks: [{n: name, u: link, now, next, w: [tasks it waits for, from 0], s: steps}]}
// base (optional) is put in front of every u. Only https links are shown.
// A step is [state, name, finish time]. State: d done, n in progress, y needs you, t to do.
{
const D=window.PG,css=document.createElement('style');
css.textContent=`
#g{position:relative;container-type:inline-size;color:var(--text-primary);font-size:14px;line-height:1.45}
#g *{box-sizing:border-box}
#g button{font:inherit;color:inherit;background:none;border:0;padding:0;margin:0;cursor:pointer;text-align:left}
#g :focus-visible{outline:2px solid var(--text-accent);outline-offset:2px;border-radius:3px}
#g .dim{color:var(--text-secondary)}
#g .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
#g a{color:var(--text-accent);text-decoration:none;white-space:nowrap}
#g a:hover{text-decoration:underline}
#g .hd{font-size:13px;margin-bottom:6px}
#g .hd>span{margin-right:14px}
#g .sw{display:inline-block;width:10px;height:8px;margin:0 3px 0 6px;border-radius:2px;border:1px solid var(--border);vertical-align:-1px}
#g .fl{display:flex;flex-wrap:wrap;align-items:center;gap:0 14px;font-size:13px}
#g .fl button{color:var(--text-secondary);padding:5px 0}
#g .fl button[aria-pressed=true]{color:var(--text-primary);font-weight:600;box-shadow:inset 0 -2px var(--text-accent)}
#g .fl button:disabled{opacity:.45;cursor:default}
#g .fl .all{margin-left:auto}
#g .lb{display:block;font-size:12px;margin-top:4px}
#g input{display:block;width:100%;height:18px;margin:0 0 6px;accent-color:var(--text-accent)}
#g .t{border-top:1px solid var(--border)}
#g .t:last-child{border-bottom:1px solid var(--border)}
#g .r{display:grid;grid-template-columns:minmax(6em,1fr) 110px 5em minmax(0,1.5fr) 3.6em;grid-template-areas:"h b c w o";align-items:center;column-gap:12px;min-height:34px;cursor:pointer}
#g .h{grid-area:h;display:flex;gap:6px;align-items:baseline;min-width:0;padding:6px 0}
#g .h>span{flex:none;width:10px;font-size:11px;color:var(--text-secondary)}
#g .h b{font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#g .bar{grid-area:b;display:flex;gap:2px}
#g .bar button{flex:1;min-width:0;padding:7px 0}
#g .bar i{display:block;height:8px;border-radius:2px;border:1px solid var(--border)}
#g .bar button:hover i,#g .bar button.on i{border-color:var(--text-primary)}
#g i.fu{background:var(--border)!important}
#g span.fu{color:var(--text-secondary)}
#g .c{grid-area:c;font-size:12px;white-space:nowrap;font-variant-numeric:tabular-nums}
#g .w{grid-area:w;min-width:0;font-size:13px;color:var(--text-secondary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#g .w.y{color:var(--text-accent)}
#g .o .w{white-space:normal;padding:6px 0}
#g .r>a{grid-area:o;justify-self:end;font-size:13px;padding:6px 0}
#g .x{font-size:12px;padding:0 0 10px 16px}
#g .x>div{margin-bottom:4px}
#g .j button{margin-left:8px;padding:1px 6px;border:1px solid var(--border);border-radius:4px}
#g .j button:hover{border-color:var(--text-primary)}
#g ol{list-style:none;margin:4px 0 0;padding:0;max-width:560px}
#g li{display:grid;grid-template-columns:10px minmax(0,1fr) auto;gap:8px;align-items:center;padding:2px 4px;border-radius:4px}
#g li.on{outline:1px solid var(--text-primary)}
#g li i{height:8px;border-radius:2px;border:1px solid var(--border)}
#g #gp{position:absolute;z-index:9;max-width:min(280px,100%);padding:6px 10px;border-radius:6px;font-size:13px;background:var(--text-primary);pointer-events:none}
#gp b,#gp div{color:var(--surface-1)}
@container (max-width:480px){
#g .r{grid-template-columns:minmax(0,1fr) 72px 4.6em 3.6em;column-gap:10px;grid-template-areas:"h b c o" "w w w w"}
#g .w,#g .o .w{white-space:normal;padding:0 0 6px 16px}
#g .w:empty{display:none}
}
`;
document.head.append(css);
const C={d:'var(--text-success)',n:'var(--text-warning)',y:'var(--text-accent)',t:'transparent'},
 W={d:'done',n:'in progress',y:'needs you',t:'to do'},g=document.getElementById('g'),
 e=x=>String(x??'').replace(/[&<>"]/g,c=>'&#'+c.charCodeAt()+';'),
 full=x=>x&&(x.length<6?D.now.slice(0,11)+x:x),
 day=x=>+x.slice(8,10)+' '+'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')[x.slice(5,7)-1]+', '+e(x.slice(11)),
 say=x=>x.slice(0,10)==D.now.slice(0,10)?e(x.slice(11)):day(x);
D.tasks.forEach(t=>t.s.forEach(s=>s[2]=full(s[2])));
const link=(i,l)=>{const t=D.tasks[i],u=t.u?(D.base||'')+t.u:'';return/^https:\/\//.test(u)?`<a href="${e(u)}" target="_blank" rel="noopener" aria-label="Open ${i+1}. ${e(t.n)}">${l} ↗</a>`:''};
const stops=[...new Set(D.tasks.flatMap(t=>t.s.map(s=>s[2]).filter(Boolean)))].sort(),
 kind=t=>t.s.some(s=>s[0]=='y')?'y':t.s.every(s=>s[0]=='d')?'d':t.s.some(s=>s[0]!='t')?'n':'t',
 F=[['a','All'],['y','Needs you'],['n','Under way'],['t','Not started'],['d','Finished']],
 open=new Set(D.tasks.flatMap((t,i)=>kind(t)=='y'?[i]:[]));
let f='a',at=stops.length,on='';
const vis=()=>D.tasks.flatMap((t,i)=>f=='a'||kind(t)==f?[i]:[]),anyOpen=()=>vis().some(i=>open.has(i));
const past=()=>at<stops.length,
 // A step's state as drawn: in look-back mode only steps finished by then count as done.
 st=s=>past()?(s[0]=='d'&&(!s[2]||s[2]<=stops[at])?'d':'t'):s[0],
 fu=s=>past()&&st(s)=='t'?' class="fu"':'';
g.innerHTML=`<div class="hd"><span><b style="color:var(--text-${D.needs?'accent':'success'})">Needs you:</b> ${e(D.needs||'nothing right now')} ${D.needs?D.tasks.map((t,i)=>kind(t)=='y'?link(i,'Open '+(i+1)):'').join(' '):''}</span>
<span class="dim">Last update: <b style="color:var(--text-primary)">${day(D.now)}</b>${D.place?` (${e(D.place)})`:''}</span>
${D.since?`<span><b>Since the last graph (${say(D.last)}):</b> ${e(D.since)}</span>`:''}
<span class="dim">One block per step:${['d','n','y','t'].map(k=>`<span style="white-space:nowrap"><i class="sw" style="background:${C[k]}"></i>${W[k]}</span>`).join('')}</span></div>
<div class="fl" id="gf"></div>
<label class="dim lb" for="gr" id="gl"></label><input type="range" id="gr" min="0" max="${stops.length}" value="${at}"><div id="gt"></div><div id="gp" role="tooltip" hidden></div>`;
const $=i=>document.getElementById(i);
function draw(){
 const P=past(),T=stops[at];
 $('gl').innerHTML=P?`Looking back: <b style="color:var(--text-primary)">${say(T)}</b>, finished steps only`:'Slide left to look back at earlier progress';
 $('gr').setAttribute('aria-valuetext',P?say(T):'now');
 $('gf').innerHTML=F.map(([k,l])=>{const c=k=='a'?D.tasks.length:D.tasks.filter(t=>kind(t)==k).length;return`<button data-f="${k}" aria-pressed="${f==k}"${c?'':' disabled'}>${l} ${c}</button>`}).join('')
  +`<button class="all" data-all>${anyOpen()?'Close all':'Open all'}</button>`;
 $('gt').innerHTML=D.tasks.map((t,i)=>{
  if(f!='a'&&kind(t)!=f)return'';
  const o=open.has(i),n=t.s.filter(s=>st(s)=='d').length,nw=P?0:t.s.filter(s=>s[2]>D.last).length,y=!P&&kind(t)=='y',
   now=P||!t.now?'':y?'Needs you: '+e(t.now):e(t.now);
  return`<div class="t${o?' o':''}" id="g${i}"><div class="r" data-r="${i}">
<button class="h" data-o="${i}" aria-expanded="${o}"><span aria-hidden="true">${o?'▾':'▸'}</span><b title="${e(t.n)}">${i+1}. ${e(t.n)}</b></button>
<div class="bar" role="group" aria-label="Steps">${t.s.map((s,j)=>`<button data-s="${i}-${j}"${on==i+'-'+j?' class="on"':''} aria-label="Step ${j+1}, ${W[st(s)]}: ${e(s[1])}"><i${fu(s)} style="background:${C[st(s)]}"></i></button>`).join('')}</div>
<span class="c"><span aria-hidden="true">${n}/${t.s.length}${nw?` <span style="color:var(--text-success)">+${nw}</span>`:''}</span><span class="sr">${n} of ${t.s.length} steps done${nw?`, ${nw} new`:''}</span></span>
<span class="w${y?' y':''}"${now?` title="${now}"`:''}>${now}</span>${link(i,'Open')}</div>
${o?`<div class="x">${!P&&t.next?`<div><span class="dim">Next:</span> ${e(t.next)}</div>`:''}
${t.w&&t.w.some(k=>D.tasks[k])&&!P?`<div class="j"><span class="dim">Waits for</span>${t.w.filter(k=>D.tasks[k]).map(k=>`<button data-j="${k}">${k+1}. ${e(D.tasks[k].n.split(', for ')[0])}</button>`).join('')}</div>`:''}
<ol aria-label="Steps of ${i+1}. ${e(t.n)}">${t.s.map((s,j)=>{const k=st(s);return`<li${on==i+'-'+j?' class="on"':''}><i${fu(s)} style="background:${C[k]}"></i><span${fu(s)}>${e(s[1])}</span><span class="dim">${k=='d'?(s[2]>D.last&&!P?'<span style="color:var(--text-success)">new</span> ':'')+(s[2]?say(s[2]):'done'):W[k]}</span></li>`}).join('')}</ol></div>`:''}</div>`}).join('');
}
g.addEventListener('click',v=>{if(v.target.closest('a'))return;
 const b=v.target.closest('button'),r=v.target.closest('[data-r]');if(!b&&(!r||getSelection().toString()))return;
 const d=b?b.dataset:{o:r.dataset.r};let q;
 if(d.f)f=d.f,q=`[data-f=${f}]`;
 else if('all'in d){const a=anyOpen();vis().forEach(i=>a?open.delete(i):open.add(i));on='';q='[data-all]'}
 else if(d.o)open.delete(+d.o)?on.startsWith(d.o+'-')&&(on=''):open.add(+d.o),q=`[data-o="${d.o}"]`;
 else if(d.s)open.add(+d.s.split('-')[0]),on=on==d.s?'':d.s,q=`[data-s="${d.s}"]`;
 else if(d.j)f='a',open.add(+d.j),q=`[data-o="${d.j}"]`;
 else return;
 draw();const x=g.querySelector(q);x.focus({preventScroll:true});if(d.j)$('g'+d.j).scrollIntoView({block:'nearest'})});
function tip(v){
 const b=v.target.closest?.('[data-s]'),p=$('gp');p.hidden=!b;if(!b)return;
 const[i,j]=b.dataset.s.split('-'),t=D.tasks[i],s=t.s[j],k=st(s);
 p.innerHTML=`<b>${e(s[1])}</b><div>Step ${+j+1} of ${t.s.length}, ${W[k]}${k=='d'&&s[2]?' at '+say(s[2]):''}</div>`;
 const G=g.getBoundingClientRect(),B=b.getBoundingClientRect(),y=B.top-G.top-p.offsetHeight-2;
 p.style.left=Math.max(0,Math.min(B.left-G.left+B.width/2-p.offsetWidth/2,G.width-p.offsetWidth))+'px';
 p.style.top=(y<0?B.bottom-G.top+2:y)+'px'}
g.addEventListener('pointerover',tip);g.addEventListener('focusin',tip);
g.addEventListener('pointerleave',()=>$('gp').hidden=true);g.addEventListener('focusout',()=>$('gp').hidden=true);
document.addEventListener('keydown',v=>{if(v.key=='Escape')$('gp').hidden=true});
$('gr').addEventListener('input',v=>{at=+v.target.value;draw()});
draw();
}
