{
// Reihenfolge: nach Klasse (Säugetiere, Vögel, Fische, Amphibien, Reptilien, Wirbellose), darin nach Familie wie in data.js
const KO=['saeuger','voegel','fische','amphibien','reptilien','wirbellose'];
const GO=[...new Set(self.TIERE.map(f=>f.g))];
const ALL=self.TIERE.map((f,i)=>({f,i})).sort((x,y)=>KO.indexOf(x.f.k)-KO.indexOf(y.f.k)||GO.indexOf(x.f.g)-GO.indexOf(y.f.g)||x.i-y.i).map(x=>x.f);
// „Keine Spinnen“: Spinnen (sp:1 in data.js) werden aus D, der Liste aller angezeigten Tiere, herausgenommen.
// Gespeicherte Häkchen bleiben unberührt; ausgeblendete Tiere zählen nur nirgends mit.
const SKEY='wolpertinger-nospiders';
let nosp=localStorage.getItem(SKEY)==='1', D=ALL, DS=new Set();
function setD(){D=nosp?ALL.filter(f=>!f.sp):ALL;DS=new Set(D.map(f=>f.id))}
setD();
const EMO={saeuger:'🦊',voegel:'🐦',fische:'🐟',amphibien:'🐸',reptilien:'🦎',wirbellose:'🐙'};
const KEY='wolpertinger-seen-v1';
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const fmt=s=>{const [y,m,d]=String(s).split('-');return d?d+'.'+m+'.'+y:''};
let seen={};
try{seen=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
// „Wo gesehen?“: kurze Ortsnotiz je Tier, eigener Schlüssel (die Liste der gesehenen Tiere bleibt unverändert)
const WKEY='wolpertinger-where';
let where={};
try{where=JSON.parse(localStorage.getItem(WKEY))||{}}catch(e){}
const saveWhere=()=>{try{localStorage.setItem(WKEY,JSON.stringify(where))}catch(e){}};
// „Mein Erlebnis“: eigene Notiz je Tier, was bei der Sichtung besonders war ({id: Text}), eigener Schlüssel.
// Bleibt wie der Ort gespeichert, wenn ein Häkchen entfernt wird, und ist wieder da, sobald es neu gesetzt ist.
const MMKEY='wolpertinger-memo', MMAX=200;
let memo={};
const memoTxt=v=>String(v).replace(/\s+/g,' ').trim().slice(0,MMAX);
function readMemo(s){
 memo={};
 try{for(const [id,v] of Object.entries(JSON.parse(s)||{}))if(typeof v==='string'&&memoTxt(v))memo[id]=memoTxt(v)}catch(e){}
}
const saveMemo=()=>{try{localStorage.setItem(MMKEY,JSON.stringify(memo))}catch(e){}};
try{readMemo(localStorage.getItem(MMKEY))}catch(e){}
// Notizfeld wächst mit dem Text: neue Browser können das selbst, sonst die Höhe hier setzen
const memoCss=!!(self.CSS&&CSS.supports&&CSS.supports('field-sizing','content'));
function memoFit(t){if(!memoCss){t.style.height='auto';if(t.value&&t.scrollHeight)t.style.height=t.scrollHeight+'px'}}
// „Unterwegs“: aktueller Ort {p: Ort, d: letzter Tag mit Häkchen}; wird beim Abhaken als Ort eingetragen.
// Nach 14 Tagen ohne Häkchen endet er von selbst, damit später kein alter Ort bei neuen Tieren landet.
const TKEY='wolpertinger-trip', TDAYS=14;
let trip=null;
const autoWhere=new Map(); // automatisch eingetragene Orte seit dem Öffnen, damit ein versehentliches Häkchen keinen Ort hinterlässt
function readTrip(s){
 trip=null;
 try{const t=JSON.parse(s);if(t&&typeof t.p==='string'&&t.p&&/^\d{4}-\d{2}-\d{2}$/.test(t.d))trip={p:t.p.slice(0,60),d:t.d}}catch(e){}
}
function saveTrip(){try{trip?localStorage.setItem(TKEY,JSON.stringify(trip)):localStorage.removeItem(TKEY)}catch(e){}}
function tripPlace(){
 if(trip&&(new Date(today())-new Date(trip.d))/864e5>TDAYS){trip=null;saveTrip()}
 return trip?trip.p:'';
}
try{readTrip(localStorage.getItem(TKEY))}catch(e){}
// Merkliste: Tiere, die ich auf der nächsten Reise sehen will ({id: Datum}), eigener Schlüssel
const MKEY='wolpertinger-wish';
let wish={};
try{wish=JSON.parse(localStorage.getItem(MKEY))||{}}catch(e){}
const saveWish=()=>{try{localStorage.setItem(MKEY,JSON.stringify(wish))}catch(e){}};
// „Jahresziel“: wie viele Tiere ich in einem Jahr sehen will ({Jahr: Zahl}), eigener Schlüssel; Dialog und Anzeige weiter unten
const GLKEY='wolpertinger-goal';
let goals={};
function readGoals(s){
 goals={};
 try{for(const [y,n] of Object.entries(JSON.parse(s)||{}))if(/^\d{4}$/.test(y)&&Number.isInteger(n)&&n>0&&n<1e5)goals[y]=n}catch(e){}
}
const saveGoals=()=>{try{localStorage.setItem(GLKEY,JSON.stringify(goals))}catch(e){}};
try{readGoals(localStorage.getItem(GLKEY))}catch(e){}
const star='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z"/></svg>';
// „Neu dabei“: Tiere, die seit dem letzten Besuch dazugekommen sind. Neue Tiere werden in data.js immer hinten angehängt,
// deshalb genügt es, sich die Zahl der schon bekannten Tiere zu merken. Wer die App schon vor dieser Funktion hatte
// (Service Worker aktiv oder gespeicherte Daten), kannte 393 Tiere; beim allerersten Besuch gilt nichts als neu.
const NEWKEY='wolpertinger-known';
let known0=self.TIERE.length;
try{const k=localStorage.getItem(NEWKEY),old=!!(navigator.serviceWorker&&navigator.serviceWorker.controller)||Object.keys(localStorage).some(x=>x.startsWith('wolpertinger-'));
 if(/^\d+$/.test(k||''))known0=Math.min(+k,known0);else if(old)known0=Math.min(393,known0);
 localStorage.setItem(NEWKEY,known0)}catch(e){}
const NEW=new Set(self.TIERE.slice(known0).map(f=>f.id));
let newOpen=NEW.size>0; // Hinweis im Kopf noch nicht angetippt oder geschlossen
let view='all', grp='Alle';
// „Kurzliste“: jedes Tier als schmale Zeile mit Foto, Name und Häkchen; Antippen klappt die ganze Karte auf (cpOpen).
// Gemerkt wird nur, ob die Kurzliste an ist; welche Karten offen sind, gilt bis zum Neuladen.
const CPKEY='wolpertinger-compact';
let compact=localStorage.getItem(CPKEY)==='1';
const cpOpen=new Set();
// „Sortieren“: Reihenfolge der Liste. cls = nach Klasse und Familie (wie ALL), az = Name A–Z in der gewählten Sprache,
// seen = zuletzt gesehene zuerst (danach die offenen), new = zuletzt in die App aufgenommene zuerst. Gemerkt wird nur die Wahl.
const SOKEY='wolpertinger-sort', SORTS=['cls','az','seen','new'];
let sort=localStorage.getItem(SOKEY);if(!SORTS.includes(sort))sort='cls';
function sorted(){
 if(sort==='cls')return D;
 if(sort==='az'){const c=new Intl.Collator(lang),n=new Map(D.map(f=>[f,TR(f).n]));return [...D].sort((a,b)=>c.compare(n.get(a),n.get(b)))}
 if(sort==='new'){const n=new Map(self.TIERE.map((f,i)=>[f,i]));return [...D].sort((a,b)=>n.get(b)-n.get(a))}
 // Am selben Tag gesehene Tiere: das zuletzt abgehakte zuerst
 const o=new Map(Object.keys(seen).map((id,i)=>[id,i])),on=D.filter(f=>seen[f.id]);
 return [...on.sort((a,b)=>String(seen[b.id]).localeCompare(String(seen[a.id]))||o.get(b.id)-o.get(a.id)),...D.filter(f=>!seen[f.id])];
}
// Abzeichen: bdOn erst, wenn der Abzeichen-Teil unten geladen ist; bdToast = beim nächsten paint neue Abzeichen melden
let bdOn=false, bdToast=false;
// Regionen in der Reihenfolge, in der sie in data.js zuerst vorkommen; gewählte Region wird gemerkt
const RO=[...new Set(self.TIERE.map(f=>f.r))];
const REMO={ostasien:'🐼',mittelamerika:'🦜',neuseeland:'🥝',de:'🌳',alpen:'🏔️',rm:'🐠',mm:'🌊',ostafrika:'🦁',australien:'🦘',suedamerika:'🦥',aegypten:'🐪',suedostasien:'🦧',nordamerika:'🦬',indien:'🐅',madagaskar:'🌴',indonesien:'🌋',arktis:'❄️',suedafrika:'🦓'};
const RKEY='wolpertinger-region';
let reg=localStorage.getItem(RKEY);if(!RO.includes(reg))reg='Alle';
// Vergleich mit Freunden: cmp = {name, set} der gerade verglichenen Person, cview = both|me|them|'' (alle)
let cmp=null, cview='';
// --- Sprache ---
const LKEY='wolpertinger-lang', LANGS=['de','en'];
const PL={en:{Erwachsen:'Adult',Jungtier:'Juvenile',Weibchen:'Female','Männchen':'Male',Normal:'Normal','Gelbe Form':'Yellow form'}};
let lang=localStorage.getItem(LKEY); if(!LANGS.includes(lang))lang='de';
const U=k=>(self.UI[lang]&&self.UI[lang][k])||self.UI.de[k];
const LB=l=>(PL[lang]&&PL[lang][l])||l;
const GN=g=>(self.UI[lang].groups||{})[g]||g;
const KN=k=>(U('classes')||{})[k]||k;
const RN=r=>(U('regions')||{})[r]||r;
// Übersetzte Felder einer Art: [Name, Kurztext, Größe, Lebensraum, Nahrung, Verhalten, Warnung]
const TR=f=>{const t=lang!=='de'&&self.FT&&self.FT[lang]&&self.FT[lang][f.id];const p=f.p;
 return t?{n:t[0],note:t[1],size:t[2],hab:t[3],food:t[4],beh:t[5],warn:t[6]}:{n:f.de,note:f.note,size:p.size,hab:p.hab,food:p.food,beh:p.beh,warn:p.warn}};
const groups=KO.filter(k=>ALL.some(f=>f.k===k));
const gEl=$('groups');
const check='<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const credit=p=>`${esc(U('photo'))}: <a href="${esc(p.u)}" target="_blank" rel="noopener">${esc(p.a)}</a>, ${esc(p.c)}`;
function render(){
 const html=document.documentElement;html.lang=lang;html.dir='ltr';
 document.querySelectorAll('[data-t]').forEach(el=>el.textContent=U(el.dataset.t));
 document.querySelectorAll('[data-th]').forEach(el=>el.innerHTML=U(el.dataset.th));
 $('intro').textContent=U('intro').replace('{n}',D.length);
 $('of').textContent=U('of').replace('{n}',D.length);
 $('q').placeholder=U('search');$('q').setAttribute('aria-label',U('search_l'));
 document.querySelectorAll('#langbar button[data-lang]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.lang===lang));
 document.querySelectorAll('[data-ta]').forEach(el=>{el.title=U(el.dataset.ta);el.setAttribute('aria-label',U(el.dataset.ta))});
 drawCompact();
 if(!$('offline').hidden)$('offline').textContent=U('offline');
 gEl.innerHTML=groups.map((g,i)=>`<button id="g-${i}" aria-pressed="${g===grp}" data-g="${esc(g)}">${EMO[g]} ${esc(KN(g))}</button>`).join('');
 $('regions').innerHTML=RO.map(r=>`<button data-r="${esc(r)}" aria-pressed="${r===reg}"><span>${REMO[r]||'📍'} ${esc(RN(r))}</span><small class="rc"></small><i class="rbar" aria-hidden="true"><i></i></i></button>`).join('');
 $('r-all').setAttribute('aria-pressed',reg==='Alle');
 {const c=$('regions'),b=c.querySelector('[aria-pressed=true]');if(b)requestAnimationFrame(()=>c.scrollLeft+=b.getBoundingClientRect().left-c.getBoundingClientRect().left-8)}
 $('sortsel').innerHTML=SORTS.map(s=>`<option value="${s}"${s===sort?' selected':''}>${esc(U('so_'+s))}</option>`).join('');
 $('grid').innerHTML=sorted().map((f,fi)=>{
 const t=TR(f);
 const pics=!f.pics.length?`<figure class="nopic"><span aria-hidden="true">${EMO[f.k]}</span><figcaption>${esc(U('nopic'))}</figcaption></figure>`:f.pics.map(p=>`<figure>${p.l?`<figcaption>${esc(LB(p.l))}</figcaption>`:''}<img src="${esc(p.f)}" alt="${esc(t.n)}" ${fi>3?'loading="lazy"':''} decoding="async"></figure>`).join('');
 const vars=f.pics.length>1?`<div class="vars">${f.pics.map((p,i)=>`<button data-i="${i}" aria-pressed="${i===0}">${esc(LB(p.l))}</button>`).join('')}</div>`:'';
 return `<article class="card${cpOpen.has(f.id)?' open':''}" id="fish-${esc(f.id)}" data-id="${esc(f.id)}">
 <button class="wish" aria-pressed="false" aria-label="${esc(U('wish_add').replace('{t}',t.n))}">${star}</button>
 <button class="cprow" aria-expanded="${cpOpen.has(f.id)}" aria-label="${esc(U('cp_open').replace('{t}',t.n))}"></button>
 <div class="gal">${pics}</div>${vars}
 <div class="cred">${f.pics[0]?credit(f.pics[0]):''}</div>
 <div class="body">
  <div class="fam">${esc(GN(f.g))}<span class="region">${esc(RN(f.r))}</span>${NEW.has(f.id)?`<span class="newb">${esc(U('new_b'))}</span>`:''}<span class="fbadge" hidden></span></div>
  <h3>${esc(t.n)}</h3><div class="sci">${esc(f.sci)}</div>
  <p class="note">${esc(t.note)}</p>
  <details><summary>${esc(U('profile'))}</summary>
   <dl><dt>${esc(U('size'))}</dt><dd>${esc(t.size)}</dd><dt>${esc(U('hab'))}</dt><dd>${esc(t.hab)}</dd><dt>${esc(U('food'))}</dt><dd>${esc(t.food)}</dd><dt>${esc(U('beh'))}</dt><dd>${esc(t.beh)}</dd></dl>
   ${t.warn?`<div class="warn"><b>${esc(U('warn'))}</b> ${esc(t.warn)}</div>`:''}
  </details>
  <button class="tick" id="tick-${esc(f.id)}" aria-pressed="false"><span>${esc(U('seen'))}<br><small></small></span><span class="box">${check}</span></button>
  <label class="where" hidden><span aria-hidden="true">📍</span><input type="text" class="wherein" maxlength="60" list="wherelist" autocomplete="off" enterkeyhint="done" placeholder="${esc(U('where_ph'))}" aria-label="${esc(U('where_l').replace('{t}',t.n))}"></label>
  <label class="where when" hidden><span aria-hidden="true">📅</span><span class="whentxt">${esc(U('when'))}</span><input type="date" class="whenin" min="1900-01-01" max="${today()}" required aria-label="${esc(U('when_l').replace('{t}',t.n))}"></label>
  <label class="memo" hidden><span aria-hidden="true">✏️</span><textarea class="memoin" rows="1" maxlength="${MMAX}" autocomplete="off" enterkeyhint="done" placeholder="${esc(U('memo_ph'))}" aria-label="${esc(U('memo_l').replace('{t}',t.n))}"></textarea></label>
  <button class="pcbtn" hidden aria-label="${esc(U('pc_btn_l').replace('{t}',t.n))}">${esc(U('pc_btn'))}</button>
 </div></article>`}).join('')+'<datalist id="wherelist"></datalist>';
 bindGal();paint();
}
// Karten umsortieren, ohne sie neu aufzubauen. Passiert nur beim Wählen der Sortierung oder Ansicht, nicht beim Abhaken,
// damit ein gerade angetipptes Tier nicht unter dem Finger wegspringt.
function resort(){
 const g=$('grid'),els=sorted().map(f=>$('fish-'+f.id));
 if(els.every((el,i)=>g.children[i]===el))return;
 g.prepend(...els);
 // Beim Verschieben springen Fotos auf das erste Bild zurück: Knöpfe und Fotonachweis angleichen
 els.forEach(el=>{if(el.querySelector('.vars')){const x=el.querySelector('.gal');x.scrollLeft=0;x.dispatchEvent(new Event('scroll'))}});
}
$('sortsel').addEventListener('change',e=>{sort=e.target.value;try{localStorage.setItem(SOKEY,sort)}catch(_){}resort()});
function drawCompact(){
 $('grid').classList.toggle('compact',compact);
 const b=$('compact');b.setAttribute('aria-pressed',compact);b.title=U(compact?'cp_off':'cp_on');
}
// Karte in der Kurzliste auf- oder zuklappen; beim Zuklappen zeigt die Zeile wieder das erste Foto
function openCard(id,on){
 const el=$('fish-'+id);if(!el)return;
 if(on)cpOpen.add(id);else{cpOpen.delete(id);el.querySelector('.gal').scrollLeft=0}
 el.classList.toggle('open',on);el.querySelector('.cprow').setAttribute('aria-expanded',on);
}
$('compact').addEventListener('click',()=>{
 // Das oberste sichtbare Tier bleibt beim Umschalten an seiner Stelle, sonst springt die Liste
 const top=document.querySelector('.tools').getBoundingClientRect().bottom,g=$('grid'),
  a=g.getBoundingClientRect().top<top-20&&[...g.querySelectorAll('.card:not([hidden])')].find(c=>c.getBoundingClientRect().bottom>top+20);
 compact=!compact;try{compact?localStorage.setItem(CPKEY,'1'):localStorage.removeItem(CPKEY)}catch(_){}
 [...cpOpen].forEach(id=>openCard(id,false));g.querySelectorAll('.gal').forEach(x=>{if(x.scrollLeft)x.scrollLeft=0});
 drawCompact();
 if(a)scrollBy(0,a.getBoundingClientRect().top-document.querySelector('.tools').getBoundingClientRect().bottom-12);
});
function bindGal(){
 document.querySelectorAll('.gal').forEach(g=>g.addEventListener('scroll',()=>{
  const card=g.closest('.card'),f=ALL.find(x=>x.id===card.dataset.id),i=Math.round(g.scrollLeft/Math.max(1,g.clientWidth));
  card.querySelectorAll('.vars button').forEach((b,j)=>b.setAttribute('aria-pressed',j===i));
  if(f.pics[i])card.querySelector('.cred').innerHTML=credit(f.pics[i]);
 },{passive:true}));
}
$('langbar').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!b.dataset.lang||b.dataset.lang===lang)return;lang=b.dataset.lang;try{localStorage.setItem(LKEY,lang)}catch(_){}render()});

function paint(){
 let n=0;const c={both:0,me:0,them:0};
 for(const f of D){
  const el=$('fish-'+f.id), on=!!seen[f.id], fr=!!(cmp&&cmp.set.has(f.id));
  if(on)n++;
  if(cmp){if(on&&fr)c.both++;else if(on)c.me++;else if(fr)c.them++}
  const fb=el.querySelector('.fbadge');fb.hidden=!fr;
  if(fr){fb.textContent='👤 '+cmp.name+' ✓';fb.title=U('cmp_badge').replace('{f}',cmp.name)}
  el.classList.toggle('on',on);
  const wb=el.querySelector('.wish'),wo=!!wish[f.id];
  wb.setAttribute('aria-pressed',wo);wb.title=U(wo?'wish_del':'wish_add').replace('{t}',TR(f).n);wb.setAttribute('aria-label',wb.title);
  const t=el.querySelector('.tick');t.setAttribute('aria-pressed',on);
  t.querySelector('small').textContent=on?U('on').replace('{d}',fmt(seen[f.id])):'';
  const dl=el.querySelector('.when'),di=dl.querySelector('input');dl.hidden=!on;
  if(document.activeElement!==di)di.value=on?seen[f.id]:'';
  const w=el.querySelector('.where:not(.when)');w.hidden=!on;el.querySelector('.pcbtn').hidden=!on;
  const wi=w.querySelector('input');if(document.activeElement!==wi)wi.value=where[f.id]||'';
  const ml=el.querySelector('.memo'),mi=ml.querySelector('textarea'),mv=memo[f.id]||'';ml.hidden=!on;
  if(document.activeElement!==mi&&mi.value!==mv)mi.value=mv;
  if(on&&mv)memoFit(mi);
 }
 places();
 drawNew();
 $('cnt').textContent=n;
 // Merkliste: Zahl auf dem Knopf und kurzer Stand über der Liste
 const wl=D.filter(f=>wish[f.id]),ws=wl.filter(f=>seen[f.id]).length;
 $('wishn').textContent=wl.length||'';
 $('wishinfo').textContent=wl.length?U('wish_info').replace('{n}',wl.length).replace('{k}',ws):'';
 // Fortschritt je Region auf den Regions-Chips
 $('regions').querySelectorAll('button').forEach(b=>{const all=D.filter(f=>f.r===b.dataset.r),k=all.filter(f=>seen[f.id]).length;
  b.querySelector('.rc').textContent=k+'/'+all.length;b.querySelector('.rbar i').style.width=(k/Math.max(1,all.length)*100)+'%';
  b.title=U('reg_prog').replace('{r}',RN(b.dataset.r)).replace('{k}',k).replace('{n}',all.length);b.classList.toggle('done',k===all.length)});
 $('barfill').style.width=(n/D.length*100)+'%';
 $('cmpbar').hidden=!cmp;
 if(cmp){
  $('cmpwho').innerHTML=(cmp.a?`<span class="wpav">${self.WOLP.svg(self.WOLP.dec(cmp.a))}</span>`:'👥 ')+esc(U('cmp_with').replace('{f}',cmp.name));
  document.querySelectorAll('#cmpseg button').forEach(b=>{b.textContent=U('cmp_'+b.dataset.c).replace('{f}',cmp.name).replace('{n}',c[b.dataset.c]);b.setAttribute('aria-pressed',b.dataset.c===cview)});
 }
 filter();
 if(bdOn){bdUpdate();drawGoal()}
}
function filter(){
 const q=$('q').value.trim().toLowerCase();let vis=0;
 for(const f of D){
  const on=!!seen[f.id], fr=!!(cmp&&cmp.set.has(f.id));
  const ok=(grp==='Alle'||f.k===grp)&&(reg==='Alle'||f.r===reg)&&(!cmp||!cview||(cview==='both'?on&&fr:cview==='me'?on&&!fr:!on&&fr))&&(view==='all'||(view==='wish'?!!wish[f.id]:view==='new'?NEW.has(f.id):(view==='seen')===on))&&(!q||(f.de+' '+TR(f).n+' '+f.sci+' '+f.g+' '+GN(f.g)+' '+KN(f.k)+' '+RN(f.r)+' '+TR(f).note+' '+(on&&where[f.id]||'')+' '+(on&&memo[f.id]||'')).toLowerCase().includes(q));
  $('fish-'+f.id).hidden=!ok;if(ok)vis++;
 }
 $('empty').style.display=vis?'none':'block';
 $('sortbar').hidden=!vis;$('sortn').textContent=U(vis===1?'jn_a1':'jn_an').replace('{n}',vis);
 const wv=view==='wish',none=wv&&!D.some(f=>wish[f.id]);
 $('empty').textContent=U(none?'wish_empty':'empty');
 $('wishinfo').hidden=!wv||none;
 $('newinfo').hidden=view!=='new';
}
// Hinweis „20 neue Tiere seit deinem letzten Besuch“ im Kopf und Zeile über der Liste, wenn sie gerade angezeigt werden
function drawNew(){
 const nl=D.filter(f=>NEW.has(f.id)),n=nl.length;
 $('news').hidden=!newOpen||!n;
 if(!n)return;
 const one=n===1?'1':'n',rs=[...new Set(nl.map(f=>RN(f.r)))];
 $('newst').textContent=U('new_'+one).replace('{n}',n);
 $('newsr').textContent=rs.join(', ');
 $('newsp').innerHTML=nl.filter(f=>f.pics.length).slice(0,4).map(f=>`<img src="${esc(f.pics[0].f)}" alt="" decoding="async">`).join('');
 $('newinfot').textContent=U('new_info_'+one).replace('{n}',n).replace('{k}',nl.filter(f=>seen[f.id]).length);
}
// Als gesehen merken: beim nächsten Öffnen zählen nur Tiere, die danach dazukommen
function newKnown(){newOpen=false;try{localStorage.setItem(NEWKEY,self.TIERE.length)}catch(e){}}
function setView(v){view=v;document.querySelectorAll('.seg button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.f===v))}
function save(){try{localStorage.setItem(KEY,JSON.stringify(seen))}catch(e){}}
// Vorschläge für das Ortsfeld: schon benutzte Orte, die häufigsten zuerst
function places(){
 const c={};for(const v of Object.values(where))if(v)c[v]=(c[v]||0)+1;
 $('wherelist').innerHTML=Object.keys(c).sort((a,b)=>c[b]-c[a]||a.localeCompare(b)).slice(0,30).map(v=>`<option value="${esc(v)}">`).join('');
}
function setWhere(id,v){
 v=String(v).replace(/\s+/g,' ').trim().slice(0,60);
 if(v)where[id]=v;else delete where[id];
 saveWhere();
}
function setMemo(id,v){
 v=memoTxt(v);
 if(v)memo[id]=v;else delete memo[id];
 saveMemo();
}
// „Wann gesehen?“: Datum eines Häkchens nachträglich ändern. Nur echte Tage bis heute, sonst bleibt das alte Datum stehen.
function setWhen(id,d){
 if(!seen[id]||!/^\d{4}-\d{2}-\d{2}$/.test(d)||d<'1900-01-01'||d>today())return false;
 if(seen[id]!==d){seen[id]=d;save();bdToast=true;paint();bdToast=false}
 return true;
}
function toggleWish(id){
 if(wish[id])delete wish[id];else wish[id]=today();
 saveWish();paint();
}
function toggle(id){
 let auto='';const bg0=bgScore(id),gl0=glCount(glNow());
 if(seen[id]){
  delete seen[id];
  if(autoWhere.has(id)&&where[id]===autoWhere.get(id)){delete where[id];saveWhere()}
  autoWhere.delete(id);
 }else{
  seen[id]=today();
  const p=tripPlace();
  if(p){trip.d=today();saveTrip();if(!where[id]){where[id]=auto=p;autoWhere.set(id,p);saveWhere()}}
 }
 save();bdToast=true;paint();bdToast=false;
 trShow(auto,glWon(gl0)||bgWon(id,bg0));
}
$('grid').addEventListener('click',e=>{
 const t=e.target.closest('.tick');
 if(t){toggle(t.closest('.card').dataset.id);return}
 const r=e.target.closest('.cprow');
 if(r){const c=r.closest('.card');openCard(c.dataset.id,!c.classList.contains('open'));return}
 const w=e.target.closest('.wish');
 if(w){toggleWish(w.closest('.card').dataset.id);return}
 const v=e.target.closest('.vars button');
 if(v){const g=v.closest('.card').querySelector('.gal');g.scrollTo({left:g.clientWidth*(+v.dataset.i),behavior:'smooth'});}
});
$('grid').addEventListener('input',e=>{if(e.target.classList.contains('wherein'))setWhere(e.target.closest('.card').dataset.id,e.target.value)});
$('grid').addEventListener('change',e=>{if(e.target.classList.contains('wherein')){e.target.value=where[e.target.closest('.card').dataset.id]||'';places();if($('q').value.trim())filter();if(bdOn){bdToast=true;bdUpdate();bdToast=false}}});
$('grid').addEventListener('keydown',e=>{if(e.key==='Enter'&&/\b(wherein|whenin)\b/.test(e.target.className))e.target.blur()});
// „Mein Erlebnis“: bei jedem Zeichen speichern; Enter beendet die Eingabe, eingefügte Zeilenumbrüche werden zu Leerzeichen
$('grid').addEventListener('input',e=>{const t=e.target;if(t.classList.contains('memoin')){setMemo(t.closest('.card').dataset.id,t.value);memoFit(t)}});
$('grid').addEventListener('change',e=>{const t=e.target;if(t.classList.contains('memoin')){t.value=memo[t.closest('.card').dataset.id]||'';memoFit(t);if($('q').value.trim())filter()}});
$('grid').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing&&e.target.classList.contains('memoin')){e.preventDefault();e.target.blur()}});
// Datum erst beim Verlassen des Felds endgültig prüfen: Beim Tippen am PC sind Zwischenstände wie „0002“ normal
$('grid').addEventListener('focusin',e=>{if(e.target.classList.contains('whenin'))e.target.max=today()});
$('grid').addEventListener('change',e=>{if(e.target.classList.contains('whenin'))setWhen(e.target.closest('.card').dataset.id,e.target.value)});
$('grid').addEventListener('focusout',e=>{if(e.target.classList.contains('whenin'))e.target.value=seen[e.target.closest('.card').dataset.id]||''});
$('q').addEventListener('input',filter);
document.querySelectorAll('.seg button').forEach(b=>b.addEventListener('click',()=>{setView(b.dataset.f);resort();filter()}));
// „Neu dabei“: Ansehen zeigt nur die neuen Tiere (andere Filter zurückgesetzt), Fertig wieder alle
$('newsgo').addEventListener('click',()=>{
 newKnown();$('q').value='';cview='';setView('new');setGroup('Alle');setRegion('Alle');paint();
 const h=document.querySelector('header');scrollTo({top:h.offsetTop+h.offsetHeight-$('langbar').offsetHeight,behavior:'smooth'});
 $('newinfo').focus({preventScroll:true});
});
$('newsx').addEventListener('click',()=>{newKnown();drawNew()});
$('newdone').addEventListener('click',()=>{setView('all');filter();$('f-all').focus({preventScroll:true})});
// Klasse wählen; nochmal tippen wählt sie wieder ab (zurück zu „Alle“)
function setGroup(g){grp=g;$('g-all').setAttribute('aria-pressed',g==='Alle');gEl.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.g===g));filter()}
gEl.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;setGroup(grp===b.dataset.g?'Alle':b.dataset.g)});
$('g-all').addEventListener('click',()=>{setGroup('Alle');gEl.scrollTo({left:0,behavior:'smooth'})});
// Region wählen; nochmal tippen zeigt wieder alle Regionen
function setRegion(r){reg=r;try{localStorage.setItem(RKEY,r)}catch(_){}$('r-all').setAttribute('aria-pressed',r==='Alle');$('regions').querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x.dataset.r===r));filter()}
$('regions').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;setRegion(reg===b.dataset.r?'Alle':b.dataset.r)});
$('r-all').addEventListener('click',()=>{setRegion('Alle');$('regions').scrollTo({left:0,behavior:'smooth'})});
// Andere Tabs/Fenster derselben App synchron halten
addEventListener('storage',e=>{if(e.key===KEY){try{seen=JSON.parse(e.newValue)||{}}catch(_){seen={}}paint()}
 if(e.key===MKEY){try{wish=JSON.parse(e.newValue)||{}}catch(_){wish={}}paint()}
 if(e.key===WKEY){try{where=JSON.parse(e.newValue)||{}}catch(_){where={}}paint()}
 if(e.key===MMKEY){readMemo(e.newValue);paint()}
 if(e.key===TKEY){readTrip(e.newValue);drawTrip()}
 if(e.key===SKEY){nosp=e.newValue==='1';setD();render();if(typeof setInfo==='function')setInfo()}});
const lbh=()=>document.documentElement.style.setProperty('--lbh',$('langbar').offsetHeight+'px');
addEventListener('resize',lbh);lbh();
render();

// --- App-Installation & Offline ---
const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
let deferred=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;$('install').hidden=false});
$('install').addEventListener('click',async()=>{if(!deferred)return;deferred.prompt();await deferred.userChoice.catch(()=>{});deferred=null;$('install').hidden=true});
addEventListener('appinstalled',()=>{$('install').hidden=true});
const ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
if(ios&&!standalone)$('ioshint').hidden=false;
const off=$('offline');
if('serviceWorker' in navigator&&location.protocol!=='file:'){
 // Neue Version aktiv: einmal neu laden, damit neue Tiere und Fotos sofort erscheinen
 const hadSW=!!navigator.serviceWorker.controller;let reloaded=false;
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(hadSW&&!reloaded){reloaded=true;location.reload()}});
 navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(()=>navigator.serviceWorker.ready).then(()=>{
  off.hidden=false;off.textContent=U('offline');
 }).catch(()=>{});
}
// Browser bitten, die gespeicherten Daten nicht automatisch zu löschen
navigator.storage?.persist?.().catch(()=>{});
// Teilen: QR-Code mit Download-Link
const APPURL='https://murmelbieber.github.io/Wolpertinger/', dlg=$('qrdlg');
$('share').addEventListener('click',()=>{dlg.showModal?dlg.showModal():dlg.setAttribute('open','')});
$('qrclose').addEventListener('click',()=>dlg.close?dlg.close():dlg.removeAttribute('open'));
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
$('sharelink').addEventListener('click',async()=>{
 const b=$('sharelink');
 if(navigator.share){try{await navigator.share({title:'Wolpertinger',text:U('dl'),url:APPURL})}catch(_){}return}
 try{await navigator.clipboard.writeText(APPURL);b.textContent=U('copied');setTimeout(()=>b.textContent=U('sharelink'),2000)}catch(_){prompt('',APPURL)}
});
// --- Mit Freunden vergleichen (ohne Server: die Liste steckt als Bitfeld im Link) ---
// Bit i = Tier Nummer i in data.js. Deshalb neue Tiere in data.js immer nur ANHÄNGEN, nie einfügen oder umsortieren.
const FKEY='wolpertinger-friends', NKEY='wolpertinger-name', fdlg=$('frdlg');
let friends={};
try{friends=JSON.parse(localStorage.getItem(FKEY))||{}}catch(e){}
const saveFriends=()=>{try{localStorage.setItem(FKEY,JSON.stringify(friends))}catch(e){}};
const b64u=bytes=>btoa(String.fromCharCode(...bytes)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
function encSeen(){
 const b=new Uint8Array(Math.ceil(self.TIERE.length/8));
 self.TIERE.forEach((f,i)=>{if(seen[f.id])b[i>>3]|=1<<(i&7)});
 return b64u(b);
}
function decSeen(str){
 const set=new Set();
 try{const bin=atob(String(str).replace(/-/g,'+').replace(/_/g,'/'));
  self.TIERE.forEach((f,i)=>{if((i>>3)<bin.length&&(bin.charCodeAt(i>>3)>>(i&7))&1)set.add(f.id)})}catch(e){}
 return set;
}
const myName=()=>$('myname').value.trim().slice(0,24);
const myLink=()=>APPURL+'#f='+encodeURIComponent(myName()||U('cmp_anon'))+'&a='+self.WOLP.enc(av)+'&s='+encSeen();
function startCmp(name){
 const fr=friends[name];if(!fr)return;
 cmp={name,set:decSeen(fr.s),a:fr.a};cview='';
 if(fdlg.open)fdlg.close();
 paint();const h=document.querySelector('header');scrollTo({top:h.offsetTop+h.offsetHeight-$('langbar').offsetHeight,behavior:'smooth'});
}
function endCmp(){cmp=null;cview='';paint()}
function drawQR(){
 const url=myLink();
 try{const q=qrcode(0,'M');q.addData(url);q.make();$('myqr').innerHTML=q.createSvgTag({cellSize:4,margin:16,scalable:true})}catch(e){$('myqr').textContent=url}
 $('myqr').setAttribute('aria-label','QR-Code: '+url);
 $('mysum').textContent=U('cmp_mine').replace('{n}',Object.keys(seen).filter(id=>DS.has(id)).length);
}
function listFriends(){
 const names=Object.keys(friends).sort((a,b)=>a.localeCompare(b));
 $('frnone').hidden=names.length>0;
 $('frlist').innerHTML=names.map(nm=>`<li><span class="wpav">${self.WOLP.svg(self.WOLP.dec(friends[nm].a))}</span><span><b>${esc(nm)}</b><small>${esc(U('cmp_count').replace('{n}',[...decSeen(friends[nm].s)].filter(id=>DS.has(id)).length))} · ${esc(fmt(friends[nm].t))}</small></span>
  <button class="pill" data-go="${esc(nm)}">${esc(U('cmp_go'))}</button><button class="frdel" data-del="${esc(nm)}" title="${esc(U('cmp_del').replace('{f}',nm))}" aria-label="${esc(U('cmp_del').replace('{f}',nm))}">✕</button></li>`).join('');
}
function openFriends(){
 drawQR();listFriends();
 fdlg.showModal?fdlg.showModal():fdlg.setAttribute('open','');
}
$('myname').value=localStorage.getItem(NKEY)||'';
let qrT;
$('myname').addEventListener('input',()=>{try{localStorage.setItem(NKEY,myName())}catch(e){}$('meinput').value=$('myname').value;showMe();clearTimeout(qrT);qrT=setTimeout(drawQR,200)});
$('friends').addEventListener('click',openFriends);
$('frclose').addEventListener('click',()=>fdlg.close?fdlg.close():fdlg.removeAttribute('open'));
fdlg.addEventListener('click',e=>{
 if(e.target===fdlg){fdlg.close();return}
 const g=e.target.closest('[data-go]');if(g){startCmp(g.dataset.go);return}
 const d=e.target.closest('[data-del]');
 if(d){delete friends[d.dataset.del];saveFriends();if(cmp&&cmp.name===d.dataset.del)endCmp();listFriends()}
});
$('mylink').addEventListener('click',async()=>{
 const b=$('mylink'),url=myLink();
 if(navigator.share){try{await navigator.share({title:'Wolpertinger',text:U('cmp_text'),url})}catch(_){}return}
 try{await navigator.clipboard.writeText(url);b.textContent=U('copied');setTimeout(()=>b.textContent=U('cmp_send'),2000)}catch(_){prompt('',url)}
});
$('cmpseg').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;cview=cview===b.dataset.c?'':b.dataset.c;paint()});
$('cmpx').addEventListener('click',endCmp);
$('langbar').addEventListener('click',()=>setTimeout(()=>{if(fdlg.open){drawQR();listFriends()}},0));
// Link eines Freundes geöffnet (#f=Name&s=…): Liste speichern und gleich vergleichen. Die eigenen Häkchen bleiben unberührt.
function importFromHash(){
 const h=new URLSearchParams(location.hash.slice(1));
 if(!h.has('s'))return;
 const name=(h.get('f')||'').trim().slice(0,24)||U('cmp_anon');
 friends[name]={s:h.get('s'),t:today(),a:(h.get('a')||'').slice(0,8)};saveFriends();
 history.replaceState(null,'',location.pathname+location.search);
 startCmp(name);
}
// --- Eigenes Profil: Du bist ein Wolpertinger mit Namen und selbst gebautem Profilbild ---
// Der Name ist derselbe wie beim Freunde-Vergleich; das Bild steckt als kurzer Code (avatar.js) auch im Vergleichslink.
const AKEY='wolpertinger-avatar', medlg=$('medlg'), W=self.WOLP;
let av=W.dec(localStorage.getItem(AKEY));
function showMe(){$('meav').innerHTML=W.svg(av);$('melabel').textContent=myName()||U('me_title')}
const PARTS=[['form','forms'],['fur','furs'],['ant','ants'],['fang','fangs']];
function drawParts(){
 const wp=U('wp');
 $('mebig').innerHTML=W.svg(av);
 $('meparts').innerHTML=PARTS.map(([k,names])=>`<h3 class="meh3" id="mp-${k}">${esc(wp[k])}</h3><div class="opts" role="radiogroup" aria-labelledby="mp-${k}">`+
  Array.from({length:W.N[k]},(_,i)=>`<button role="radio" aria-checked="${av[k]===i}" data-k="${k}" data-v="${i}">${k==='fur'?`<span class="sw" style="background:${W.FUR[i]}"></span>`:W.svg({...av,[k]:i})}<span>${esc(wp[names][i]||'')}</span></button>`).join('')+'</div>').join('');
 // Gewähltes Teil in die Mitte der Reihe schieben (ohne den Dialog selbst zu scrollen)
 $('meparts').querySelectorAll('.opts').forEach(o=>{const b=o.querySelector('[aria-checked=true]');if(b)o.scrollLeft=b.offsetLeft-(o.clientWidth-b.offsetWidth)/2});
}
function setAv(a){av=a;try{localStorage.setItem(AKEY,W.enc(av))}catch(e){}showMe();drawParts();if(fdlg.open)drawQR()}
$('me').addEventListener('click',()=>{$('meinput').value=$('myname').value;drawParts();medlg.showModal?medlg.showModal():medlg.setAttribute('open','')});
$('meparts').addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(b)setAv({...av,[b.dataset.k]:+b.dataset.v})});
$('merand').addEventListener('click',()=>setAv(W.random()));
$('medone').addEventListener('click',()=>medlg.close?medlg.close():medlg.removeAttribute('open'));
medlg.addEventListener('click',e=>{if(e.target===medlg)medlg.close()});
$('meinput').addEventListener('input',()=>{$('myname').value=$('meinput').value;try{localStorage.setItem(NKEY,myName())}catch(e){}showMe()});
$('langbar').addEventListener('click',()=>setTimeout(()=>{showMe();if(medlg.open)drawParts()},0));
showMe();
addEventListener('hashchange',importFromHash);
importFromHash();
// --- Sicherung: Fortschritt als Datei speichern und wieder laden ---
// Die Datei enthält dieselben Daten wie der Browser-Speicher (gleiche Schlüssel bleiben gültig). Laden führt zusammen und löscht nie etwas.
const BKEY='wolpertinger-backup', bkdlg=$('bkdlg');
const known=()=>Object.keys(seen).filter(id=>DS.has(id)).length;
function bkInfo(){
 const last=localStorage.getItem(BKEY);
 $('bkinfo').textContent=U('bk_info').replace('{n}',known()).replace('{f}',Object.keys(friends).length)+' · '+(last?U('bk_last').replace('{d}',fmt(last)):U('bk_never'));
}
function bkMsg(t,err){const m=$('bkmsg');m.textContent=t;m.classList.toggle('err',!!err);m.hidden=false}
$('backup').addEventListener('click',()=>{$('bkmsg').hidden=true;bkInfo();bkdlg.showModal?bkdlg.showModal():bkdlg.setAttribute('open','')});
$('bkclose').addEventListener('click',()=>bkdlg.close?bkdlg.close():bkdlg.removeAttribute('open'));
bkdlg.addEventListener('click',e=>{if(e.target===bkdlg)bkdlg.close()});
$('bkexp').addEventListener('click',async()=>{
 const data={app:'wolpertinger',v:1,date:today(),seen,where,memo,wish,goals,name:myName(),avatar:localStorage.getItem(AKEY)||'',friends};
 const name=U('bk_file')+'-'+today()+'.json';
 const blob=new Blob([JSON.stringify(data,null,1)],{type:'application/json'});
 const done=()=>{try{localStorage.setItem(BKEY,today())}catch(_){}bkInfo();bkMsg(U('bk_done'))};
 // Auf dem Handy über „Teilen“ (Dateien, Mail, Cloud …), sonst als Download
 try{const file=new File([blob],name,{type:'application/json'});
  if(navigator.canShare&&navigator.canShare({files:[file]})&&matchMedia('(pointer:coarse)').matches){await navigator.share({files:[file],title:'Wolpertinger'});done();return}
 }catch(e){if(e&&e.name==='AbortError')return}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(a.href),4000);done();
});
$('bkimp').addEventListener('click',()=>$('bkfile').click());
const isDay=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d);
function bkImport(b){
 if(!b||b.app!=='wolpertinger'||!b.seen||typeof b.seen!=='object')throw new Error('bad');
 let n=0,fn=0;
 for(const [id,d] of Object.entries(b.seen)){
  if(!isDay(d)||!/^[a-z0-9-]{1,60}$/.test(id))continue;
  if(!seen[id]){seen[id]=d;if(DS.has(id))n++}
  else if(d<seen[id])seen[id]=d; // früheres Datum gewinnt
 }
 save();
 // Orte: vorhandene Notizen bleiben, fehlende kommen aus der Sicherung dazu
 if(b.where&&typeof b.where==='object'){for(const [id,v] of Object.entries(b.where))if(!where[id]&&typeof v==='string'&&v.trim()&&/^[a-z0-9-]{1,60}$/.test(id))where[id]=v.replace(/\s+/g,' ').trim().slice(0,60);saveWhere()}
 // Erlebnisse: eigene Notizen bleiben, fehlende kommen aus der Sicherung dazu
 if(b.memo&&typeof b.memo==='object'){for(const [id,v] of Object.entries(b.memo))if(!memo[id]&&typeof v==='string'&&memoTxt(v)&&/^[a-z0-9-]{1,60}$/.test(id))memo[id]=memoTxt(v);saveMemo()}
 // Merkliste: Einträge aus der Sicherung kommen dazu, nichts wird entfernt
 if(b.wish&&typeof b.wish==='object'){for(const [id,d] of Object.entries(b.wish))if(!wish[id]&&isDay(d)&&/^[a-z0-9-]{1,60}$/.test(id))wish[id]=d;saveWish()}
 // Jahresziele: das eigene Ziel bleibt, nur fehlende Jahre kommen dazu
 if(b.goals&&typeof b.goals==='object'){const own=goals;readGoals(JSON.stringify(b.goals));goals={...goals,...own};saveGoals()}
 if(b.friends&&typeof b.friends==='object')for(const [nm,fr] of Object.entries(b.friends)){
  if(!fr||typeof fr.s!=='string')continue;const k=String(nm).slice(0,24);
  const ok={s:fr.s.slice(0,400),t:isDay(fr.t)?fr.t:today(),a:String(fr.a||'').slice(0,8)};
  if(!friends[k]){friends[k]=ok;fn++}else if(ok.t>(friends[k].t||''))friends[k]=ok;
 }
 saveFriends();
 if(!myName()&&typeof b.name==='string'&&b.name.trim()){$('myname').value=b.name.trim().slice(0,24);try{localStorage.setItem(NKEY,myName())}catch(_){}}
 if(!localStorage.getItem(AKEY)&&typeof b.avatar==='string'&&b.avatar)setAv(W.dec(b.avatar.slice(0,8)));
 showMe();paint();bkInfo();
 return {n,fn};
}
$('bkfile').addEventListener('change',async e=>{
 const f=e.target.files&&e.target.files[0];e.target.value='';if(!f)return;
 try{const r=bkImport(JSON.parse(await f.text()));bkMsg(U('bk_ok').replace('{n}',r.n).replace('{f}',r.fn))}
 catch(_){bkMsg(U('bk_bad'),true)}
});
$('langbar').addEventListener('click',()=>setTimeout(()=>{if(bkdlg.open)bkInfo()},0));
// --- Einstellungen: „Keine Spinnen“ ---
const setdlg=$('setdlg'), nspIn=$('nosp');
function setInfo(){
 nspIn.checked=nosp;
 const n=ALL.filter(f=>f.sp).length,m=$('setmsg');
 m.hidden=!nosp;m.textContent=U('nosp_on').replace('{n}',n);
 $('settings').classList.toggle('act',nosp);
}
$('settings').addEventListener('click',()=>{setInfo();setdlg.showModal?setdlg.showModal():setdlg.setAttribute('open','')});
$('setclose').addEventListener('click',()=>setdlg.close?setdlg.close():setdlg.removeAttribute('open'));
setdlg.addEventListener('click',e=>{if(e.target===setdlg)setdlg.close()});
nspIn.addEventListener('change',()=>{
 nosp=nspIn.checked;try{nosp?localStorage.setItem(SKEY,'1'):localStorage.removeItem(SKEY)}catch(_){}
 setD();render();setInfo();
 if(fdlg.open){drawQR();listFriends()}
});
$('langbar').addEventListener('click',()=>setTimeout(()=>{if(setdlg.open)setInfo()},0));
setInfo();
// --- Reisetagebuch: alle gesehenen Tiere nach Tag geordnet (neueste zuerst), mit Ort und Foto ---
// Liest nur die vorhandenen Daten (Datum aus „gesehen“, Ort aus „Wo gesehen?“), speichert nichts Neues.
const jndlg=$('jndlg');
const PN=(k,n)=>U(k+(n===1?'1':'n')).replace('{n}',n);
const longDay=d=>{const [y,m,t]=d.split('-').map(Number);try{return new Date(y,m-1,t).toLocaleDateString(U('jn_loc'),{weekday:'long',day:'numeric',month:'long',year:'numeric'})}catch(_){return fmt(d)}};
const jnRow=(f,sub)=>{const t=TR(f),p=f.pics[0];
 return `<li><button data-id="${esc(f.id)}" aria-label="${esc(U('jn_go').replace('{t}',t.n))}">${p?`<img src="${esc(p.f)}" alt="" loading="lazy" decoding="async">`:`<span class="jnemo" aria-hidden="true">${EMO[f.k]}</span>`}<span><b>${esc(t.n)}</b><small>${esc(sub)}</small>${memo[f.id]?`<em class="jnmemo">✏️ ${esc(memo[f.id])}</em>`:''}</span></button></li>`};
let jnView='day'; // day = nach Tagen, place = „Meine Orte“
function drawJournal(){
 document.querySelectorAll('#jnseg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===jnView));
 const list=D.filter(f=>seen[f.id]),days={};
 for(const f of list)(days[seen[f.id]]=days[seen[f.id]]||[]).push(f);
 const keys=Object.keys(days).sort().reverse();
 const pl=new Set(list.map(f=>where[f.id]).filter(Boolean));
 $('jnsum').hidden=!list.length;$('jnnone').hidden=!!list.length;
 $('jnsum').textContent=PN('jn_a',list.length)+' '+PN('jn_d',keys.length)+(pl.size?' · 📍 '+PN('jn_o',pl.size):'');
 $('jnptip').hidden=jnView!=='place'||!pl.size;
 if(jnView==='place'){drawPlaces(list);return}
 $('jnlist').innerHTML=keys.map(d=>{
  const fs=days[d].sort((a,b)=>(where[a.id]||'').localeCompare(where[b.id]||'')||TR(a).n.localeCompare(TR(b).n));
  const dp=[...new Set(fs.map(f=>where[f.id]).filter(Boolean))];
  return `<section><h3 class="jnday">${esc(longDay(d))}<small>${esc(PN('jn_a',fs.length))}${dp.length?' · 📍 '+esc(dp.join(', ')):''}</small></h3><ul>`+fs.map(f=>jnRow(f,(where[f.id]?'📍 '+where[f.id]+' · ':'')+RN(f.r))).join('')+'</ul></section>'}).join('');
}
// „Meine Orte“: dieselben Tiere nach Ort geordnet, zuletzt besuchte zuerst, Tiere ohne Ort am Ende.
// Ein Ort lässt sich für alle seine Tiere auf einmal umbenennen; gibt es den neuen Namen schon, werden beide zusammengelegt.
let jpEdit=null, jpUndo=null; // jpEdit = Ort, der gerade umbenannt wird; jpUndo = {old:{id: Ort}, trip} der letzten Änderung
const spanDay=(a,b)=>a===b?fmt(a):fmt(a)+' – '+fmt(b);
function drawPlaces(list){
 const by=new Map();
 for(const f of list){const p=where[f.id]||'';if(!by.has(p))by.set(p,[]);by.get(p).push(f)}
 const pl=[...by].map(([p,fs])=>{fs.sort((a,b)=>seen[b.id].localeCompare(seen[a.id])||TR(a).n.localeCompare(TR(b).n));return {p,fs,to:seen[fs[0].id],from:seen[fs[fs.length-1].id]}})
  .sort((a,b)=>!a.p-!b.p||b.to.localeCompare(a.to)||a.p.localeCompare(b.p));
 if(jpEdit!==null&&!by.has(jpEdit))jpEdit=null;
 $('jnlist').innerHTML=pl.map(({p,fs,from,to})=>{
  const sm=`<small>${esc(PN('jn_a',fs.length))} · 📅 ${esc(spanDay(from,to))}</small>`;
  const head=!p?`<h3 class="jnday">${esc(U('jp_none'))}${sm}</h3>`
   :p===jpEdit?`<form class="jpform"><label class="frname"><span>${esc(U('jp_name'))}</span><input type="text" maxlength="60" list="wherelist" autocomplete="off" enterkeyhint="done" value="${esc(p)}"></label><p class="jphint" role="status" hidden></p><div class="qrbtns"><button class="pill">${esc(U('jp_save'))}</button><button type="button" class="pill ghost" data-jpx>${esc(U('jp_cancel'))}</button></div></form>`
   :`<div class="jphead"><h3 class="jnday"><span>📍 ${esc(p)}</span>${sm}</h3><button class="jpen" data-p="${esc(p)}" title="${esc(U('jp_edit').replace('{p}',p))}" aria-label="${esc(U('jp_edit').replace('{p}',p))}">✏️</button></div>`;
  return `<section>${head}<ul>`+fs.map(f=>jnRow(f,fmt(seen[f.id])+' · '+RN(f.r))).join('')+'</ul></section>'}).join('');
}
const cleanPlace=v=>String(v).replace(/\s+/g,' ').trim().slice(0,60);
function jpInfo(txt){$('jpmsgt').textContent=txt||'';$('jpmsg').hidden=!txt;$('jpundo').hidden=!jpUndo}
function jpApply(){
 saveWhere();saveTrip();drawTrip();
 bdToast=true;paint();bdToast=false;drawJournal();
}
function jpRename(p,v){
 const old={};
 // Auch ausgeblendete Spinnen und automatisch eingetragene Orte mitnehmen, damit der alte Name nirgends übrig bleibt
 for(const id of Object.keys(where))if(where[id]===p){old[id]=p;where[id]=v;if(autoWhere.get(id)===p)autoWhere.set(id,v)}
 const tr=!!trip&&trip.p===p;if(tr)trip.p=v;
 jpUndo={old,to:v,trip:tr?p:''};jpEdit=null;jpApply();
 jpInfo(U('jp_done').replace('{p}',()=>v));
}
function jpClose(p){
 jpEdit=null;drawJournal();
 const b=[...$('jnlist').querySelectorAll('.jpen')].find(x=>x.dataset.p===p);if(b)b.focus();
}
$('jnseg').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;jnView=b.dataset.v;jpEdit=null;jpUndo=null;jpInfo('');drawJournal();jndlg.scrollTop=0});
$('jnlist').addEventListener('click',e=>{
 if(e.target.closest('[data-jpx]')){jpClose(jpEdit);return}
 const b=e.target.closest('.jpen');if(!b)return;
 jpEdit=b.dataset.p;jpUndo=null;jpInfo('');drawJournal();
 const i=$('jnlist').querySelector('.jpform input');i.focus();i.setSelectionRange(i.value.length,i.value.length);
});
// Schon beim Tippen sagen, wenn der neue Name zu einem vorhandenen Ort gehört
$('jnlist').addEventListener('input',e=>{
 const h=e.target.closest('.jpform')?.querySelector('.jphint');if(!h)return;
 const v=cleanPlace(e.target.value),hit=v!==jpEdit&&D.some(f=>seen[f.id]&&where[f.id]===v);
 h.hidden=!hit;h.textContent=hit?U('jp_merge').replace('{p}',()=>v):'';
});
$('jnlist').addEventListener('submit',e=>{
 e.preventDefault();
 const i=e.target.querySelector('input'),v=cleanPlace(i.value),p=jpEdit;
 if(!v){i.focus();return}
 if(v===p){jpClose(p);return}
 jpRename(p,v);jpClose(v);
});
$('jnlist').addEventListener('keydown',e=>{if(e.key==='Escape'&&e.target.closest('.jpform')){e.preventDefault();e.stopPropagation();jpClose(jpEdit)}});
$('jpundo').addEventListener('click',()=>{
 const u=jpUndo;if(!u)return;
 // Nur zurücksetzen, was seitdem nicht von Hand geändert wurde
 for(const [id,p] of Object.entries(u.old))if(where[id]===u.to){where[id]=p;if(autoWhere.get(id)===u.to)autoWhere.set(id,p)}
 if(u.trip&&trip&&trip.p===u.to)trip.p=u.trip;
 jpUndo=null;jpApply();jpInfo(U('jp_undone'));
 $('jnseg').querySelector('[data-v=place]').focus();
});
function jump(id){
 const el=$('fish-'+id);if(!el)return;
 // Ist das Tier gerade ausgefiltert, alle Filter zurücksetzen, damit es sichtbar wird
 if(el.hidden){$('q').value='';setView('all');cview='';setGroup('Alle');setRegion('Alle');paint()}
 jndlg.close?jndlg.close():jndlg.removeAttribute('open');
 if(compact)openCard(id,true); // in der Kurzliste gleich die ganze Karte zeigen
 const top=el.getBoundingClientRect().top+scrollY-document.querySelector('.tools').offsetHeight-$('langbar').offsetHeight-12;
 scrollTo({top,behavior:'smooth'});
 el.classList.remove('flash');void el.offsetWidth;el.classList.add('flash');setTimeout(()=>el.classList.remove('flash'),1700);
}
$('journal').addEventListener('click',()=>{jpEdit=null;jpUndo=null;jpInfo('');drawJournal();jndlg.showModal?jndlg.showModal():jndlg.setAttribute('open','');$('jnlist').scrollTop=0});
$('jnclose').addEventListener('click',()=>jndlg.close?jndlg.close():jndlg.removeAttribute('open'));
jndlg.addEventListener('click',e=>{if(e.target===jndlg){jndlg.close();return}const b=e.target.closest('[data-id]');if(b)jump(b.dataset.id)});
$('langbar').addEventListener('click',()=>setTimeout(()=>{if(jndlg.open){jpUndo=null;jpInfo('');drawJournal()}},0));
addEventListener('storage',()=>{if(jndlg.open&&jpEdit===null)drawJournal()});
// --- Abzeichen: werden nur aus den vorhandenen Daten berechnet (gesehen + Datum, Ort), es wird nichts Neues gespeichert ---
// Ausgeblendete Spinnen zählen nicht mit (D statt ALL). Neue Abzeichen hier einfach in badges() ergänzen.
const bddlg=$('bddlg'), BIG5=['loewe','leopard','afrikanischerelefant','breitmaulnashorn','kaffernbueffel'];
const STEPS=[[1,'🥚'],[10,'🐣'],[25,'🦊'],[50,'🦌'],[100,'🦁'],[250,'🐉'],[500,'🌍'],[1000,'🚀']];
let earned=null, bdT;
function badges(){
 const list=D.filter(f=>seen[f.id]),n=list.length,B=[];
 const add=(id,ic,name,desc,k,need)=>B.push({id,ic,name,desc,k:Math.min(k,need),need,ok:k>=need});
 for(const [s,ic] of STEPS)if(s<D.length)add('n'+s,ic,s===1?U('bd_1'):U('bd_n').replace('{n}',s),s===1?U('bd_1_d'):U('bd_n_d').replace('{n}',s),n,s);
 add('cls','🌈',U('bd_cls'),U('bd_cls_d'),new Set(list.map(f=>f.k)).size,new Set(D.map(f=>f.k)).size);
 add('world','🧭',U('bd_world'),U('bd_world_d'),new Set(list.map(f=>f.r)).size,5);
 add('days','📅',U('bd_days'),U('bd_days_d'),new Set(list.map(f=>seen[f.id])).size,7);
 add('where','📍',U('bd_where'),U('bd_where_d'),new Set(list.map(f=>where[f.id]).filter(Boolean)).size,5);
 add('brave','⚠️',U('bd_brave'),U('bd_brave_d'),list.filter(f=>f.p.warn).length,5);
 if(BIG5.every(id=>DS.has(id)))add('big5','🦏',U('bd_big5'),U('bd_big5_d'),BIG5.filter(id=>seen[id]).length,5);
 for(const r of RO){const all=D.filter(f=>f.r===r);if(all.length)add('r-'+r,REMO[r]||'📍',U('bd_reg').replace('{r}',RN(r)),U('bd_reg_d').replace('{r}',RN(r)),all.filter(f=>seen[f.id]).length,all.length)}
 add('all','👑',U('bd_all'),U('bd_all_d'),n,D.length);
 return B;
}
// Zahl auf dem Knopf aktualisieren; nach einem Häkchen neu erreichte Abzeichen kurz unten einblenden
function bdUpdate(){
 const B=badges(),ok=B.filter(b=>b.ok),was=earned;
 earned=new Set(ok.map(b=>b.id));
 $('bdn').textContent=ok.length||'';
 const l=U('bd_btn_l').replace('{k}',ok.length).replace('{n}',B.length);$('badges').title=l;$('badges').setAttribute('aria-label',l);
 if(bdToast&&was){const nw=ok.filter(b=>!was.has(b.id));if(nw.length)bdShow(nw[nw.length-1])}
 if(bddlg.open)drawBadges();
}
function bdShow(b){
 const t=$('bdtoast'),txt=U('bd_new').replace('{b}',b.name);
 t.querySelector('.bdti').textContent=b.ic;t.querySelector('.bdtt').textContent=txt;t.title=U('bd_open');
 t.hidden=true;void t.offsetWidth;t.hidden=false;$('bdlive').textContent=txt;
 clearTimeout(bdT);bdT=setTimeout(()=>{t.hidden=true},4500);
}
function drawBadges(){
 const B=badges(),ok=B.filter(b=>b.ok);
 $('bdsum').textContent=U('bd_sum').replace('{k}',ok.length).replace('{n}',B.length);
 $('bdlist').innerHTML=[...ok,...B.filter(b=>!b.ok)].map(b=>`<li class="${b.ok?'ok':''}"><span class="bdic" aria-hidden="true">${b.ic}</span><span class="bdtx"><b>${esc(b.name)}</b><small>${esc(b.desc)}</small>${b.ok?`<em>✓ ${esc(U('bd_got'))}</em>`:`<i class="bdbar" aria-hidden="true"><i style="width:${(b.k/b.need*100).toFixed(1)}%"></i></i><em>${b.k}/${b.need}</em>`}</span></li>`).join('');
}
const openBadges=()=>{$('bdtoast').hidden=true;drawBadges();bddlg.showModal?bddlg.showModal():bddlg.setAttribute('open','');bddlg.scrollTop=0};
$('badges').addEventListener('click',openBadges);
$('bdtoast').addEventListener('click',openBadges);
$('bdclose').addEventListener('click',()=>bddlg.close?bddlg.close():bddlg.removeAttribute('open'));
bddlg.addEventListener('click',e=>{if(e.target===bddlg)bddlg.close()});
$('langbar').addEventListener('click',()=>setTimeout(bdUpdate,0));
bdOn=true;bdUpdate();
// --- Tier-Quiz: Foto zeigen, aus 4 Namen den richtigen wählen; 10 Fragen je Runde ---
// Fragen kommen aus D (ausgeblendete Spinnen nie), wahlweise aus allen Tieren, einer Region oder nur den gesehenen.
// Gespeichert wird nur die Bestleistung je Auswahl unter eigenem Schlüssel; Häkchen und alles andere bleiben unberührt.
const qzdlg=$('qzdlg'), QKEY='wolpertinger-quiz', QN=10;
let qbest={};
try{qbest=JSON.parse(localStorage.getItem(QKEY))||{}}catch(e){}
if(!qbest||typeof qbest!=='object')qbest={};
let qz=null; // {scope, qs:[{id, opts:[ids]}], i, ok, pick}
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const qPool=sc=>D.filter(f=>f.pics.length&&(sc==='all'||(sc==='seen'?seen[f.id]:f.r===sc)));
function qScopes(){
 const o=[['all','🌍 '+U('qz_all')+' ('+qPool('all').length+')']];
 const sn=qPool('seen').length;if(sn>=4)o.push(['seen','✓ '+U('qz_seen')+' ('+sn+')']);
 for(const r of RO){const n=qPool(r).length;if(n>=4)o.push([r,(REMO[r]||'📍')+' '+RN(r)+' ('+n+')'])}
 return o;
}
function qFill(sel){
 const o=qScopes();if(!o.some(x=>x[0]===sel))sel='all';
 $('qzsel').innerHTML=o.map(([v,t])=>`<option value="${esc(v)}"${v===sel?' selected':''}>${esc(t)}</option>`).join('');
 return sel;
}
function qStart(sc){
 sc=qFill(sc);
 const pool=qPool(sc),qs=shuffle(pool.slice()).slice(0,Math.min(QN,pool.length));
 // Falsche Antworten möglichst aus derselben Klasse, damit es nicht zu leicht wird; Namen dürfen sich nicht doppeln
 qz={scope:sc,qs:qs.map(f=>{
  const same=shuffle(D.filter(x=>x.id!==f.id&&x.k===f.k)),rest=shuffle(D.filter(x=>x.id!==f.id&&x.k!==f.k)),opts=[f.id],nm=new Set([f.de]);
  for(const x of [...same,...rest]){if(opts.length>=4)break;if(!nm.has(x.de)){nm.add(x.de);opts.push(x.id)}}
  return {id:f.id,opts:shuffle(opts)}}),i:0,ok:0,pick:null};
 qDraw();
}
const byId=id=>ALL.find(f=>f.id===id);
function qDraw(){
 const none=!qz||qz.qs.length<4;
 $('qznone').hidden=!none;$('qzplay').hidden=none||qz.i>=qz.qs.length;$('qzend').hidden=none||qz.i<qz.qs.length;
 if(none)return;
 if(qz.i>=qz.qs.length){
  const n=qz.qs.length,b=qbest[qz.scope]||0,r=qz.ok/n;
  $('qzbig').textContent=r===1?'🏆':r>=.7?'🎉':r>=.4?'👍':'🐾';
  $('qzres').textContent=U('qz_res').replace('{k}',qz.ok).replace('{n}',n);
  $('qzbest').textContent=qz.newBest?U('qz_newbest'):U('qz_best').replace('{k}',b).replace('{n}',n);
  return;
 }
 const q=qz.qs[qz.i],f=byId(q.id),p=f.pics[0],done=qz.pick!==null;
 $('qzpos').textContent=U('qz_pos').replace('{i}',qz.i+1).replace('{n}',qz.qs.length);
 $('qzscore').textContent='✓ '+qz.ok;
 const img=$('qzimg');if(img.getAttribute('src')!==p.f)img.src=p.f;
 img.alt=done?TR(f).n:U('qz_alt');
 $('qzcred').innerHTML=credit(p);
 $('qzans').innerHTML=q.opts.map(id=>{const x=byId(id),cls=!done?'':id===q.id?'ok':id===qz.pick?'no':'';
  return `<button data-id="${esc(id)}" class="${cls}"${done?' disabled':''}><span>${esc(TR(x).n)}</span>${cls==='ok'?'<b aria-hidden="true">✓</b>':cls==='no'?'<b aria-hidden="true">✗</b>':''}</button>`}).join('');
 const fb=$('qzfb');fb.className='qzfb'+(done?(qz.pick===q.id?' ok':' no'):'');
 fb.textContent=!done?'':qz.pick===q.id?U('qz_ok')+' '+TR(f).note:U('qz_no').replace('{t}',TR(f).n);
 $('qzgo').hidden=!done;$('qznext').hidden=!done;
 $('qznext').textContent=U(qz.i+1<qz.qs.length?'qz_next':'qz_fin');
 // Nächstes Foto schon vorladen, damit es offline wie online sofort da ist
 const nx=qz.qs[qz.i+1];if(nx){const im=new Image();im.src=byId(nx.id).pics[0].f}
}
$('qzans').addEventListener('click',e=>{
 const b=e.target.closest('button[data-id]');if(!b||!qz||qz.pick!==null)return;
 qz.pick=b.dataset.id;if(qz.pick===qz.qs[qz.i].id)qz.ok++;
 qDraw();$('qznext').focus();
});
$('qznext').addEventListener('click',()=>{
 qz.i++;qz.pick=null;
 if(qz.i>=qz.qs.length&&qz.ok>(qbest[qz.scope]||0)){qbest[qz.scope]=qz.ok;qz.newBest=true;try{localStorage.setItem(QKEY,JSON.stringify(qbest))}catch(_){}}
 qDraw();
 const f=qz.i<qz.qs.length?$('qzans').querySelector('button'):$('qzagain');if(f)f.focus();
});
$('qzgo').addEventListener('click',()=>{const id=qz.qs[qz.i].id;qzdlg.close?qzdlg.close():qzdlg.removeAttribute('open');jump(id)});
$('qzagain').addEventListener('click',()=>qStart(qz.scope));
$('qzsel').addEventListener('change',e=>qStart(e.target.value));
$('quiz').addEventListener('click',()=>{
 qStart(qz&&qz.scope||(reg!=='Alle'?reg:'all'));
 qzdlg.showModal?qzdlg.showModal():qzdlg.setAttribute('open','');
});
$('qzclose').addEventListener('click',()=>qzdlg.close?qzdlg.close():qzdlg.removeAttribute('open'));
qzdlg.addEventListener('click',e=>{if(e.target===qzdlg)qzdlg.close()});
$('langbar').addEventListener('click',()=>setTimeout(()=>{if(qzdlg.open&&qz){qFill(qz.scope);qDraw()}},0));
// --- Postkarte: ein gesehenes Tier als Bild zum Verschicken (Foto, Name, Ort, Datum, eigener Wolpertinger) ---
// Wird komplett auf dem Gerät gezeichnet (Canvas), funktioniert also offline; gespeichert wird nichts.
// Der Fotonachweis steht mit auf der Karte, weil die Lizenzen (CC BY, CC BY-SA) das verlangen.
const pcdlg=$('pcdlg'), pcC=$('pccan'), PW=1080, PH=1350;
let pc=null, pcRun=0, pcBlob=null, pcT; // pc = {id, i: gerade gezeigtes Foto}
const loadImg=src=>new Promise(ok=>{const im=new Image();im.onload=()=>ok(im);im.onerror=()=>ok(null);im.src=src});
// Schrift so weit verkleinern, bis der Text in die Breite passt; reicht das nicht, mit … kürzen
function pcText(c,txt,x,y,w,size,min,font){
 let s=size;const set=()=>{c.font=font.replace('#',s+'px')};set();
 while(s>min&&c.measureText(txt).width>w){s-=2;set()}
 if(c.measureText(txt).width>w){const a=[...txt];while(a.length&&c.measureText(a.join('')+'…').width>w)a.pop();txt=a.join('').trimEnd()+'…'}
 c.fillText(txt,x,y);
}
async function pcDraw(){
 if(!pc)return;
 const run=++pcRun,f=byId(pc.id),t=TR(f),p=f.pics[pc.i]||f.pics[0],place=where[f.id]||'',greet=$('pcmsg').value.replace(/\s+/g,' ').trim(),nm=myName();
 pcBlob=null;$('pcshare').disabled=$('pcsave').disabled=true;
 const [im,me]=await Promise.all([p?loadImg(p.f):null,loadImg('data:image/svg+xml,'+encodeURIComponent(W.svg(av).replace('<svg ','<svg width="400" height="400" '))),
  document.fonts?Promise.all(['700 60px Outfit','500 60px Inter'].map(x=>document.fonts.load(x))).catch(()=>{}):null]);
 if(run!==pcRun||!pc||!seen[f.id])return; // inzwischen neu gezeichnet, geschlossen oder Häkchen entfernt
 const c=pcC.getContext('2d'),SF='Inter,system-ui,sans-serif',HF='Outfit,Inter,system-ui,sans-serif';
 pcC.width=PW;pcC.height=PH;c.textBaseline='alphabetic';c.imageSmoothingQuality='high';
 c.fillStyle='#fffaf0';c.fillRect(0,0,PW,PH);
 // Foto im gleichen 4:3-Ausschnitt wie auf der Tierkarte
 const x=40,y=40,w=1000,h=750;
 c.save();c.beginPath();c.roundRect?c.roundRect(x,y,w,h,28):c.rect(x,y,w,h);c.clip();
 if(im){const s=Math.max(w/im.naturalWidth,h/im.naturalHeight),iw=im.naturalWidth*s,ih=im.naturalHeight*s;c.drawImage(im,x+(w-iw)/2,y+(h-ih)/2,iw,ih)}
 else{const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#0b86b0');g.addColorStop(1,'#063a52');c.fillStyle=g;c.fillRect(x,y,w,h);c.font='320px '+SF;c.textAlign='center';c.fillText(EMO[f.k],PW/2,y+h/2+110)}
 c.restore();
 // Stempel „Gesehen!“
 c.save();c.translate(872,742);c.rotate(-.14);c.font='700 46px '+HF;c.textAlign='center';
 const st='✓ '+U('pc_stamp'),sw=c.measureText(st).width+64;
 c.fillStyle='#ff5b3a';c.strokeStyle='#fffaf0';c.lineWidth=8;c.beginPath();c.roundRect?c.roundRect(-sw/2,-44,sw,88,20):c.rect(-sw/2,-44,sw,88);c.fill();c.stroke();
 c.fillStyle='#fff';c.fillText(st,0,16);c.restore();
 // Text links, eigener Wolpertinger rechts
 const tw=720;c.textAlign='left';
 c.fillStyle='#063a52';pcText(c,t.n,60,888,tw,76,44,'700 # '+HF);
 c.fillStyle='#4a6572';pcText(c,f.sci,60,938,tw,34,24,'italic 400 # '+SF);
 c.fillStyle='#0b2533';let ty=1010;
 if(place){pcText(c,'📍 '+place,60,ty,tw,40,28,'600 # '+SF);ty+=60}
 pcText(c,'📅 '+longDay(seen[f.id]),60,ty,tw,36,26,'500 # '+SF);
 if(greet){c.fillStyle='#b23a1e';pcText(c,(lang==='de'?'„':'“')+greet+(lang==='de'?'“':'”'),60,1172,960,50,30,'600 # '+HF)}
 if(me){const ax=820,ay=850,as=200;c.save();c.beginPath();c.roundRect?c.roundRect(ax,ay,as,as,44):c.rect(ax,ay,as,as);c.fillStyle='#0b86b0';c.fill();c.clip();c.drawImage(me,ax,ay,as,as);c.restore();
  if(nm){c.fillStyle='#063a52';c.textAlign='center';pcText(c,nm,ax+as/2,ay+as+42,240,32,22,'600 # '+SF);c.textAlign='left'}}
 // Fußzeile: App und Fotonachweis
 c.fillStyle='#d9e4e4';c.fillRect(60,1226,960,2);
 c.fillStyle='#0a6e93';pcText(c,'murmelbieber.github.io/Wolpertinger',60,1272,960,30,22,'600 # '+SF);
 if(p){c.fillStyle='#4a6572';pcText(c,U('photo')+': '+p.a+', '+p.c+', Wikimedia Commons',60,1312,960,24,18,'400 # '+SF)}
 pcC.setAttribute('aria-label',U('pc_alt').replace('{t}',t.n)+(place?', '+place:'')+', '+longDay(seen[f.id]));
 // Bild schon jetzt fertig machen: Teilen muss auf dem iPhone direkt auf das Tippen folgen
 pcC.toBlob(b=>{if(run!==pcRun||!b)return;pcBlob=b;$('pcshare').disabled=$('pcsave').disabled=false},'image/jpeg',.9);
}
function saveBlob(blob,name){
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(a.href),4000);
}
const pcFile=()=>new File([pcBlob],'wolpertinger-'+pc.id+'.jpg',{type:'image/jpeg'});
const pcCan=(()=>{try{return !!navigator.canShare&&navigator.canShare({files:[new File([''],'a.jpg',{type:'image/jpeg'})]})}catch(e){return false}})();
$('pcshare').hidden=!pcCan;$('pcsave').classList.toggle('ghost',pcCan);
$('grid').addEventListener('click',e=>{
 const b=e.target.closest('.pcbtn');if(!b)return;
 const card=b.closest('.card'),g=card.querySelector('.gal');
 pc={id:card.dataset.id,i:Math.round(g.scrollLeft/Math.max(1,g.clientWidth))};
 $('pcmsg').value='';pcC.width=PW;pcC.height=PH;pcDraw();
 pcdlg.showModal?pcdlg.showModal():pcdlg.setAttribute('open','');pcdlg.scrollTop=0;
});
$('pcmsg').addEventListener('input',()=>{pcRun++;$('pcshare').disabled=$('pcsave').disabled=true;clearTimeout(pcT);pcT=setTimeout(pcDraw,200)});
$('pcmsg').addEventListener('keydown',e=>{if(e.key==='Enter')e.target.blur()});
$('pcshare').addEventListener('click',async()=>{if(pcBlob)try{await navigator.share({files:[pcFile()]})}catch(_){}});
$('pcsave').addEventListener('click',()=>{
 if(pcBlob)saveBlob(pcBlob,'wolpertinger-'+pc.id+'.jpg');
});
$('pcclose').addEventListener('click',()=>pcdlg.close?pcdlg.close():pcdlg.removeAttribute('open'));
pcdlg.addEventListener('click',e=>{if(e.target===pcdlg)pcdlg.close()});
pcdlg.addEventListener('close',()=>{clearTimeout(pcT);pcRun++;pc=null});
$('langbar').addEventListener('click',()=>setTimeout(pcDraw,0));
// --- Vorsicht: gefährliche und giftige Tiere je Reiseziel, mit dem Warnhinweis aus dem Steckbrief ---
// v in data.js: 2 = gefährlich, 1 = beißt, sticht oder ist giftig, 0 = Hinweis dient nur dem Schutz des Tiers (steht hier nicht).
// r2 = weitere Regionen, in denen die Art ebenfalls vorkommt. Es wird nichts gespeichert.
const cadlg=$('cadlg');
let caReg='all';
const caPool=r=>D.filter(f=>f.v&&(r==='all'||f.r===r||(f.r2||[]).includes(r)));
function drawCaution(){
 const rs=RO.filter(r=>caPool(r).length);if(caReg!=='all'&&!rs.includes(caReg))caReg='all';
 $('casel').innerHTML=[['all',U('allreg')],...rs.map(r=>[r,(REMO[r]||'📍')+' '+RN(r)])].map(([v,t])=>`<option value="${esc(v)}"${v===caReg?' selected':''}>${esc(t)} (${caPool(v).length})</option>`).join('');
 const pool=caPool(caReg);
 $('canone').hidden=pool.length>0;
 $('calist').innerHTML=[2,1].map(v=>{
  const fs=pool.filter(f=>f.v===v);if(!fs.length)return '';
  return `<section class="l${v}"><h3 class="jnday">${v===2?'🔴':'🟠'} ${esc(U('ca_l'+v))} (${fs.length})<small>${esc(U('ca_l'+v+'_d'))}</small></h3><ul>`+fs.map(f=>{const t=TR(f),p=f.pics[0];
   return `<li><button data-id="${esc(f.id)}" title="${esc(U('jn_go').replace('{t}',t.n))}">${p?`<img src="${esc(p.f)}" alt="" loading="lazy" decoding="async">`:`<span class="jnemo" aria-hidden="true">${EMO[f.k]}</span>`}<span><b>${esc(t.n)}</b><small>${esc(KN(f.k))}${seen[f.id]?' · ✓ '+esc(U('seen')):''}</small><em>${esc(t.warn)}</em></span></button></li>`}).join('')+'</ul></section>'}).join('');
}
$('caution').addEventListener('click',()=>{caReg=reg==='Alle'?'all':reg;drawCaution();cadlg.showModal?cadlg.showModal():cadlg.setAttribute('open','');cadlg.scrollTop=0});
$('casel').addEventListener('change',e=>{caReg=e.target.value;drawCaution()});
$('caclose').addEventListener('click',()=>cadlg.close?cadlg.close():cadlg.removeAttribute('open'));
cadlg.addEventListener('click',e=>{if(e.target===cadlg){cadlg.close();return}const b=e.target.closest('[data-id]');if(b){cadlg.close?cadlg.close():cadlg.removeAttribute('open');jump(b.dataset.id)}});
$('langbar').addEventListener('click',()=>setTimeout(()=>{if(cadlg.open)drawCaution()},0));
// --- Unterwegs: aktuellen Ort einmal eintragen, danach bekommt ihn jedes neu abgehakte Tier (siehe toggle) ---
// Schon eingetragene Orte werden nie überschrieben. Der Ort des Tiers steht wie immer unter „Wo gesehen?“ und lässt sich dort ändern.
const trdlg=$('trdlg');
let trT;
function drawTrip(){
 const p=tripPlace(),b=$('trip');
 b.textContent=p?'📍 '+p:U('tr_btn');b.classList.toggle('act',!!p);
 b.title=p?U('tr_on').replace('{p}',p):U('tr_title');b.setAttribute('aria-label',b.title);
 $('tron').hidden=!p;$('tron').textContent=p?U('tr_on').replace('{p}',p):'';
 $('trgo').textContent=U(p?'tr_save':'tr_go');$('trend').hidden=!p;
 $('trin').placeholder=U('tr_ph');
}
// Kurz unten zeigen, dass es ein Bingo gab oder das Jahresziel erreicht ist (won) oder welcher Ort eingetragen wurde.
// Eine Meldung über ein neues Abzeichen hat Vorrang; ein Bingo kommt dann direkt danach.
function trShow(p,won){
 const t=$('trtoast'),show=()=>{t.hidden=false;t.textContent=won||U('tr_done').replace('{p}',p);trT=setTimeout(()=>{t.hidden=true},won?4000:2500)};
 clearTimeout(trT);t.textContent='';t.hidden=true;drawTrip();
 if($('bdtoast').hidden){if(won||p)show()}else if(won)trT=setTimeout(show,4700);
}
const trClose=()=>trdlg.close?trdlg.close():trdlg.removeAttribute('open');
$('trip').addEventListener('click',()=>{drawTrip();$('trin').value=tripPlace();trdlg.showModal?trdlg.showModal():trdlg.setAttribute('open','')});
$('trform').addEventListener('submit',e=>{
 e.preventDefault();
 const v=$('trin').value.replace(/\s+/g,' ').trim().slice(0,60);
 if(!v){$('trin').focus();return}
 trip={p:v,d:today()};saveTrip();drawTrip();trClose();
});
$('trend').addEventListener('click',()=>{trip=null;saveTrip();drawTrip();trClose()});
$('trclose').addEventListener('click',trClose);
trdlg.addEventListener('click',e=>{if(e.target===trdlg)trClose()});
$('langbar').addEventListener('click',()=>setTimeout(drawTrip,0));
drawTrip();
// --- Jahresrückblick: das eigene Tierjahr als Bild zum Teilen (Zahlen, Klassen, stärkster Tag) ---
// Wird nur aus den vorhandenen Daten berechnet (Datum und Ort der gesehenen Tiere), gespeichert wird nichts.
// Auf dem Bild sind bewusst keine Tierfotos, damit kein Fotonachweis nötig ist; die Fotos stehen in der Liste darunter.
const rvdlg=$('rvdlg'), rvC=$('rvcan');
let rvY='', rvRun=0, rvBlob=null;
const rvYears=()=>[...new Set(D.map(f=>seen[f.id]).filter(isDay).map(d=>d.slice(0,4)))].sort().reverse();
// Häufigster Wert einer Liste als [Wert, Anzahl]; bei Gleichstand der zuerst genannte
function topOf(a){const c=new Map();for(const v of a)c.set(v,(c.get(v)||0)+1);return [...c].reduce((m,x)=>!m||x[1]>m[1]?x:m,null)}
function rvStats(y){
 // Am selben Tag gesehene Tiere in der Reihenfolge, in der sie abgehakt wurden
 const ord=Object.keys(seen),inY=v=>D.filter(f=>isDay(seen[f.id])&&seen[f.id].startsWith(v+'-'));
 const list=inY(y).sort((a,b)=>seen[a.id].localeCompare(seen[b.id])||ord.indexOf(a.id)-ord.indexOf(b.id));
 const uniq=g=>new Set(list.map(g).filter(Boolean)).size,day=topOf(list.map(f=>seen[f.id]));
 return {list,n:list.length,days:uniq(f=>seen[f.id]),places:uniq(f=>where[f.id]),regs:uniq(f=>f.r),
  cls:KO.map(k=>[k,list.filter(f=>f.k===k).length]),day,dayPlace:day?(topOf(list.filter(f=>seen[f.id]===day[0]&&where[f.id]).map(f=>where[f.id]))||[''])[0]:'',
  reg:topOf(list.map(f=>f.r)),prev:inY(String(y-1)).length};
}
function rvLines(s){
 const L=['🔥 '+U('rv_day').replace('{d}',shortDay(s.day[0])).replace('{a}',PN('jn_a',s.day[1]))+(s.dayPlace?' · '+s.dayPlace:''),
  (REMO[s.reg[0]]||'📍')+' '+U('rv_reg').replace('{r}',RN(s.reg[0])).replace('{a}',PN('jn_a',s.reg[1]))];
 if(s.prev){const d=s.n-s.prev;L.push('📊 '+U(d>0?'rv_more':d<0?'rv_less':'rv_same').replace('{n}',Math.abs(d)).replace('{a}',PN('jn_a',Math.abs(d))).replace('{y}',rvY-1))}
 return L;
}
const shortDay=d=>{const [y,m,t]=d.split('-').map(Number);try{return new Date(y,m-1,t).toLocaleDateString(U('jn_loc'),{day:'numeric',month:'long'})}catch(_){return fmt(d)}};
async function rvDraw(){
 const run=++rvRun,ys=rvYears();
 if(!ys.includes(rvY))rvY=ys[0]||'';
 rvBlob=null;$('rvshare').disabled=$('rvsave').disabled=true;
 $('rvnone').hidden=!!ys.length;$('rvbox').hidden=!ys.length;
 if(!ys.length)return;
 $('rvsel').innerHTML=ys.map(y=>`<option${y===rvY?' selected':''}>${y}</option>`).join('');
 const y=rvY,s=rvStats(y),lines=rvLines(s),nm=myName(),lab=U('rv_tiles'),
  tiles=[s.n,s.days,s.places,s.regs].map((n,i)=>[n,lab[i][n===1?0:1]]);
 const pick=[[s.list[0],'rv_first'],[s.list[s.n-1],'rv_last']].slice(0,s.n>1?2:1);
 $('rvlist').innerHTML='<ul>'+pick.map(([f,k])=>{const t=TR(f),p=f.pics[0];
  return `<li><button data-id="${esc(f.id)}" aria-label="${esc(U('jn_go').replace('{t}',t.n))}">${p?`<img src="${esc(p.f)}" alt="" decoding="async">`:`<span class="jnemo" aria-hidden="true">${EMO[f.k]}</span>`}<span><small>${esc(U(k).replace('{y}',y))}</small><b>${esc(t.n)}</b><small>${esc(shortDay(seen[f.id]))}${where[f.id]?' · 📍 '+esc(where[f.id]):''}</small></span></button></li>`}).join('')+'</ul>';
 rvC.setAttribute('aria-label',U('rv_h')+' '+y+': '+tiles.map(t=>t.join(' ')).join(', ')+'. '+s.cls.filter(x=>x[1]).map(([k,n])=>KN(k)+' '+n).join(', ')+'. '+lines.map(l=>l.replace(/^\S+ /,'')).join('. '));
 const [me]=await Promise.all([loadImg('data:image/svg+xml,'+encodeURIComponent(W.svg(av).replace('<svg ','<svg width="400" height="400" '))),
  document.fonts?Promise.all(['700 60px Outfit','500 60px Inter'].map(x=>document.fonts.load(x))).catch(()=>{}):null]);
 if(run!==rvRun)return; // inzwischen neu gezeichnet oder geschlossen
 const c=rvC.getContext('2d'),SF='Inter,system-ui,sans-serif',HF='Outfit,Inter,system-ui,sans-serif';
 const box=(x,y,w,h,r,col)=>{c.fillStyle=col;c.beginPath();c.roundRect?c.roundRect(x,y,w,h,r):c.rect(x,y,w,h);c.fill()};
 rvC.width=PW;rvC.height=PH;c.textBaseline='alphabetic';c.imageSmoothingQuality='high';
 const g=c.createLinearGradient(0,0,0,PH);g.addColorStop(0,'#0b86b0');g.addColorStop(1,'#063a52');c.fillStyle=g;c.fillRect(0,0,PW,PH);
 // Kopf: Titel und Jahr links, eigener Wolpertinger rechts
 c.textAlign='left';c.fillStyle='#d6eef6';pcText(c,U('rv_h'),60,120,680,60,36,'600 # '+HF);
 c.fillStyle='#fff';c.font='700 190px '+HF;c.fillText(y,52,290);
 if(me){box(800,60,220,220,48,'rgba(255,255,255,.16)');c.save();c.beginPath();c.roundRect?c.roundRect(800,60,220,220,48):c.rect(800,60,220,220);c.clip();c.drawImage(me,800,60,220,220);c.restore();
  if(nm){c.fillStyle='#fff';c.textAlign='center';pcText(c,nm,910,322,270,34,22,'600 # '+SF)}}
 // Vier Zahlen
 c.textAlign='center';
 tiles.forEach(([n,l],i)=>{const x=60+i*245;box(x,360,225,170,28,i?'#fff':'#f5b301');
  c.fillStyle='#063a52';pcText(c,String(n),x+112,450,190,84,50,'700 # '+HF);pcText(c,l,x+112,503,200,32,22,'600 # '+SF)});
 // Balken je Klasse
 box(60,560,960,420,28,'rgba(255,255,255,.12)');
 const max=Math.max(...s.cls.map(x=>x[1]));
 s.cls.forEach(([k,n],i)=>{const yy=624+i*63;c.globalAlpha=n?1:.55;c.textAlign='left';c.fillStyle='#fff';
  c.font='36px '+SF;c.fillText(EMO[k],90,yy);pcText(c,KN(k),150,yy,230,32,22,'600 # '+SF);
  box(395,yy-25,520,28,14,'rgba(255,255,255,.18)');if(n)box(395,yy-25,Math.max(28,520*n/max),28,14,'#ff5b3a');
  c.fillStyle='#fff';c.textAlign='right';c.font='700 36px '+HF;c.fillText(n,990,yy+1);c.globalAlpha=1});
 c.textAlign='left';c.fillStyle='#fff';
 lines.forEach((l,i)=>pcText(c,l,60,1052+i*66,960,38,26,'600 # '+SF));
 c.fillStyle='rgba(255,255,255,.3)';c.fillRect(60,1250,960,2);
 c.fillStyle='#d6eef6';pcText(c,'murmelbieber.github.io/Wolpertinger',60,1302,960,30,22,'600 # '+SF);
 // Bild schon jetzt fertig machen: Teilen muss auf dem iPhone direkt auf das Tippen folgen
 rvC.toBlob(b=>{if(run!==rvRun||!b)return;rvBlob=b;$('rvshare').disabled=$('rvsave').disabled=false},'image/jpeg',.92);
}
const rvName=()=>'wolpertinger-'+rvY+'.jpg', rvClose=()=>rvdlg.close?rvdlg.close():rvdlg.removeAttribute('open');
$('rvshare').hidden=!pcCan;$('rvsave').classList.toggle('ghost',pcCan);
$('review').addEventListener('click',()=>{rvY='';rvDraw();rvdlg.showModal?rvdlg.showModal():rvdlg.setAttribute('open','');rvdlg.scrollTop=0});
$('rvsel').addEventListener('change',e=>{rvY=e.target.value;rvDraw()});
$('rvshare').addEventListener('click',async()=>{if(rvBlob)try{await navigator.share({files:[new File([rvBlob],rvName(),{type:'image/jpeg'})]})}catch(_){}});
$('rvsave').addEventListener('click',()=>{if(rvBlob)saveBlob(rvBlob,rvName())});
$('rvclose').addEventListener('click',rvClose);
rvdlg.addEventListener('click',e=>{if(e.target===rvdlg){rvClose();return}const b=e.target.closest('[data-id]');if(b){rvClose();jump(b.dataset.id)}});
rvdlg.addEventListener('close',()=>{rvRun++;rvBlob=null});
$('langbar').addEventListener('click',()=>setTimeout(()=>{if(rvdlg.open)rvDraw()},0));
addEventListener('storage',()=>{if(rvdlg.open)rvDraw()});
// --- Jahresziel: eine selbst gewählte Zahl von Tieren pro Jahr, mit Balken im Kopf ---
// Gezählt wird wie im Jahresrückblick nach dem Datum der gesehenen Tiere; gespeichert wird nur die Zahl je Jahr (goals).
const gldlg=$('gldlg');
let glY='';
function glNow(){return today().slice(0,4)}
const glMonth=()=>+today().slice(5,7);
function glCount(y){return D.filter(f=>isDay(seen[f.id])&&seen[f.id].startsWith(y+'-')).length}
// Dieses Jahr, ab Oktober (oder wenn schon ein Ziel gesetzt ist) auch das nächste
const glYears=()=>{const y=glNow(),nx=String(+y+1);return glMonth()>=10||goals[nx]?[y,nx]:[y]};
const glTxt=y=>U('gl_bar').replace('{y}',y).replace('{k}',glCount(y)).replace('{n}',goals[y]);
// Text, wenn das Ziel mit diesem Häkchen gerade erreicht wurde
function glWon(was){const y=glNow(),g=goals[y];return g&&was<g&&glCount(y)>=g?U('gl_toast').replace('{a}',PN('jn_a',g)).replace('{y}',y):''}
function glRest(y){
 const k=glCount(y),g=goals[y],left=g-k,mon=y>glNow()?12:13-glMonth();
 if(left<=0)return U(k>g?'gl_over':'gl_done').replace('{a}',PN('jn_a',k-g));
 return U(y>glNow()?'gl_next':mon>1&&left>mon?'gl_rest':'gl_last').replace('{a}',PN('jn_a',left)).replace('{m}',Math.ceil(left/mon)).replace('{y}',y);
}
function drawGoal(){
 const y=glYears().find(x=>goals[x]);
 $('goalbar').hidden=!y;
 if(y){
  const ok=glCount(y)>=goals[y];
  $('goalt').textContent=(ok?'🏆 ':'🏁 ')+glTxt(y);$('goalbar').title=U('gl_edit');
  $('goalbar').classList.toggle('done',ok);$('goalfill').style.width=Math.min(100,glCount(y)/goals[y]*100)+'%';
 }
 if(gldlg.open)glDraw();
}
function glDraw(){
 const ys=glYears(),y=ys.includes(glY)?glY:(glY=ys[0]),g=goals[y],v=$('glin').value;
 $('glseg').innerHTML=ys.map(x=>`<button type="button" data-y="${x}" aria-pressed="${x===y}">${x}</button>`).join('');
 $('glk').textContent=g?(glCount(y)>=g?'🏆 ':'')+glTxt(y):U('gl_none').replace('{y}',y);
 $('glbar').hidden=!g;if(g)$('glbar').firstElementChild.style.width=Math.min(100,glCount(y)/g*100)+'%';
 const prev=glCount(+y-1);
 $('glr').textContent=[g?glRest(y):y===glNow()?U('gl_sofar').replace('{a}',PN('jn_a',glCount(y))):'',prev?U('gl_prev').replace('{y}',y-1).replace('{a}',PN('jn_a',prev)):''].filter(Boolean).join(' ');
 $('gll').textContent=U('gl_l').replace('{y}',y);
 $('glopts').innerHTML=[10,25,50,100].map(n=>`<button type="button" data-n="${n}" aria-pressed="${+v===n}">${n}</button>`).join('');
 $('gldel').hidden=!g;
}
function glPick(y){glY=y;$('glin').value=goals[y]||'';$('glerr').hidden=true;glDraw()}
const glClose=()=>gldlg.close?gldlg.close():gldlg.removeAttribute('open');
function glOpen(){
 // Steht ein Ziel im Kopf, dieses zeigen; im Dezember sonst gleich das nächste Jahr vorschlagen
 const ys=glYears();glPick(ys.find(x=>goals[x])||(glMonth()===12?ys[1]:ys[0]));
 gldlg.showModal?gldlg.showModal():gldlg.setAttribute('open','');gldlg.scrollTop=0;
}
$('goal').addEventListener('click',glOpen);
$('goalbar').addEventListener('click',glOpen);
$('glseg').addEventListener('click',e=>{const b=e.target.closest('button');if(b){glPick(b.dataset.y);$('glseg').querySelector(`[data-y="${glY}"]`).focus()}});
$('glopts').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;$('glin').value=b.dataset.n;$('glerr').hidden=true;glDraw();$('glopts').querySelector(`[data-n="${b.dataset.n}"]`).focus()});
$('glin').addEventListener('input',()=>{$('glerr').hidden=true;glDraw()});
$('glform').addEventListener('submit',e=>{
 e.preventDefault();
 const n=Number($('glin').value);
 if(!Number.isInteger(n)||n<1||n>D.length){$('glerr').textContent=U('gl_err').replace('{n}',D.length);$('glerr').hidden=false;$('glin').focus();return}
 goals[glY]=n;saveGoals();$('glin').blur();drawGoal();gldlg.scrollTop=0;
});
$('gldel').addEventListener('click',()=>{delete goals[glY];saveGoals();drawGoal();glPick(glY);$('glh').focus()});
$('glclose').addEventListener('click',glClose);
gldlg.addEventListener('click',e=>{if(e.target===gldlg)glClose()});
$('langbar').addEventListener('click',()=>setTimeout(()=>{$('glerr').hidden=true;drawGoal()},0));
addEventListener('storage',e=>{if(e.key===GLKEY){readGoals(e.newValue);drawGoal()}});
drawGoal();
// --- Reise-Bingo: 9 noch nicht gesehene Tiere eines Reiseziels als 3×3-Karte; drei in einer Reihe sind ein Bingo ---
// Gespeichert werden nur die Karten je Region ({cur: Region, cards: {Region: [9 ids]}}). Ob ein Feld gefunden ist, steht
// in den normalen Häkchen (seen): Antippen hakt das Tier ab, ein Häkchen in der Liste füllt das Feld.
const bgdlg=$('bgdlg'), BGKEY='wolpertinger-bingo', BGL=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
let bg={cur:'',cards:{}}, bgPick='';
const bgMine=new Set(); // hier auf der Karte abgehakt, seit der Dialog offen ist: nur das lässt sich mit einem Tipp zurücknehmen
function bgRead(s){
 bg={cur:'',cards:{}};
 try{const o=JSON.parse(s);if(o&&typeof o==='object'){
  if(RO.includes(o.cur))bg.cur=o.cur;
  for(const r of RO){const c=o.cards&&o.cards[r];if(Array.isArray(c)&&c.length===9)bg.cards[r]=c.map(id=>ALL.some(f=>f.id===id)?id:null)}
 }}catch(e){}
}
const bgSave=()=>{try{localStorage.setItem(BGKEY,JSON.stringify(bg))}catch(e){}};
try{bgRead(localStorage.getItem(BGKEY))}catch(e){}
const bgPool=r=>D.filter(f=>f.r===r&&f.pics.length&&!seen[f.id]);
// Karte einer Region; ausgeblendete Spinnen werden durch ein anderes Tier ersetzt, notfalls durch ein freies Feld (null)
function bgCard(r){
 const c=bg.cards[r];if(!c)return null;
 if(c.some(id=>id&&!DS.has(id))){const p=shuffle(bgPool(r).filter(f=>!c.includes(f.id)));c.forEach((id,i)=>{if(id&&!DS.has(id))c[i]=p.length?p.pop().id:null});bgSave()}
 return c;
}
function bgNew(r){
 const p=bgPool(r);if(p.length<9)return false;
 bg.cards[r]=shuffle(p).slice(0,9).map(f=>f.id);bg.cur=r;bgPick='';bgMine.clear();bgSave();return true;
}
const bgHit=id=>!id||!!seen[id];
const bgRows=c=>BGL.filter(l=>l.every(i=>bgHit(c[i])));
// Stand der Karte, auf der das Tier steht: vor und nach dem Abhaken vergleichen, um ein neues Bingo zu melden
function bgScore(id){const f=byId(id),c=f&&bgCard(f.r);return c&&c.includes(id)?{n:bgRows(c).length,k:c.filter(bgHit).length}:null}
function bgWon(id,was){
 const now=was&&bgScore(id);if(!now||now.n<=was.n)return '';
 return U(now.k===9?'bg_toastf':'bg_toast').replace('{r}',RN(byId(id).r));
}
function drawBingo(){
 const rs=RO.filter(r=>bg.cards[r]||bgPool(r).length>=9),r=rs.includes(bg.cur)?bg.cur:rs[0];
 $('bgbox').hidden=!r;
 if(!r){$('bgnone').hidden=false;$('bgnew').hidden=true;return}
 bg.cur=r;if(!bg.cards[r])bgNew(r);
 const c=bgCard(r),rows=bgRows(c),k=c.filter(bgHit).length,win=new Set(rows.flat());
 $('bgsel').innerHTML=rs.map(x=>{const y=bg.cards[x];return `<option value="${esc(x)}"${x===r?' selected':''}>${REMO[x]||'📍'} ${esc(RN(x))}${y?' ('+y.filter(bgHit).length+'/9)':''}</option>`}).join('');
 const st=U(k===9?'bg_full':rows.length>1?'bg_bn':rows.length?'bg_b1':'bg_stat').replace('{k}',k).replace('{b}',rows.length);
 if($('bgstat').textContent!==st)$('bgstat').textContent=st;
 $('bgstat').classList.toggle('win',rows.length>0);
 const foc=bgdlg.contains(document.activeElement)&&document.activeElement.dataset.i;
 $('bggrid').innerHTML=c.map((id,i)=>{
  if(!id)return `<span class="on free${win.has(i)?' win':''}" aria-hidden="true">⭐</span>`;
  const f=byId(id),t=TR(f),on=!!seen[id];
  return `<button data-i="${i}" data-id="${esc(id)}" aria-pressed="${on}" class="${on?'on':''}${win.has(i)?' win':''}"><img src="${esc(f.pics[0].f)}" alt="" decoding="async"><span lang="${lang}">${esc(t.n)}</span>${on?`<i aria-hidden="true">${check}</i>`:''}</button>`}).join('');
 if(foc){const b=$('bggrid').querySelector(`[data-i="${foc}"]`);if(b)b.focus({preventScroll:true})}
 const p=c.includes(bgPick)&&seen[bgPick]?bgPick:'';
 $('bginfo').hidden=!p;if(p){$('bginfot').textContent=U('bg_done').replace('{t}',TR(byId(p)).n);$('bgundo').hidden=!bgMine.has(p)}
 const few=bgPool(r).length<9;$('bgnone').hidden=!few;$('bgnew').hidden=few;
}
const bgClose=()=>bgdlg.close?bgdlg.close():bgdlg.removeAttribute('open');
$('bingo').addEventListener('click',()=>{if(reg!=='Alle')bg.cur=reg;bgPick='';bgMine.clear();drawBingo();bgdlg.showModal?bgdlg.showModal():bgdlg.setAttribute('open','');bgdlg.scrollTop=0});
$('bggrid').addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const id=b.dataset.id;bgPick=id;if(!seen[id]){bgMine.add(id);toggle(id)}
 drawBingo();
});
$('bgundo').addEventListener('click',()=>{const id=bgPick;if(bgMine.has(id)&&seen[id]){bgMine.delete(id);toggle(id)}bgPick='';drawBingo();const b=$('bggrid').querySelector(`[data-id="${id}"]`);if(b)b.focus({preventScroll:true})});
$('bgshow').addEventListener('click',()=>{const id=bgPick;bgClose();jump(id)});
$('bgsel').addEventListener('change',e=>{bg.cur=e.target.value;bgPick='';bgSave();drawBingo()});
$('bgnew').addEventListener('click',()=>{bgNew(bg.cur);drawBingo()});
$('bgclose').addEventListener('click',bgClose);
bgdlg.addEventListener('click',e=>{if(e.target===bgdlg)bgClose()});
$('langbar').addEventListener('click',()=>setTimeout(()=>{if(bgdlg.open)drawBingo()},0));
addEventListener('storage',e=>{if(e.key===BGKEY)bgRead(e.newValue);if(bgdlg.open)drawBingo()});
}
