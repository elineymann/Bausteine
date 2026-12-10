const EL = RAW.map(a=>({z:a[0],sym:a[1],name:a[2],p:a[3],g:a[4],cls:a[5],r:a[6],ie:a[7],en:a[8],rumpf:a[9]}));

const SCALE = {r:260, ie:2500, en:4.0, rumpf:8};
/* Balkenfarbe: kleiner Wert = heller/weniger gesättigt, grosser Wert = dunkler/stärker gesättigt.
   Grundfarben: IE #ee99aa, EN #ccddaa (liegen etwa in der Mitte der Skala). */
const BAR = {
  ie:{light:[246,214,220], mid:[238,153,170], dark:[214,74,108]},
  en:{light:[230,238,214], mid:[204,221,170], dark:[146,186,74]}
};
function barColor(key, v){
  const vals = RAW.map(a=>a[key==='ie'?7:8]).filter(x=>x!=null);
  const lo=Math.min(...vals), hi=Math.max(...vals);
  const t=(v-lo)/(hi-lo), c=BAR[key];
  const mix=(a,b,u)=>a.map((x,i)=>Math.round(x+(b[i]-x)*u));
  const rgb = t<.5 ? mix(c.light,c.mid,t*2) : mix(c.mid,c.dark,(t-.5)*2);
  return `rgb(${rgb.join(',')})`;
}
const CLS_NAME = {m:'Metall',h:'Halbmetall',n:'Nichtmetall',u:'unbekannt'};
const ROMAN = {1:'I',2:'II',13:'III',14:'IV',15:'V',16:'VI',17:'VII',18:'VIII'};
const fmt = (v,d=0)=> v==null ? '–' : v.toLocaleString('de-CH',{minimumFractionDigits:d,maximumFractionDigits:d});

const MODES = [
 {id:'base',  label:'Symbol & Ordnungszahl', title:'Symbol & Ordnungszahl', color:'var(--line)', key:'1', unit:'',
  scale:'',
  desc:'<p>Elementsymbol und <b>Ordnungszahl</b> (Anzahl Protonen im Atomkern).</p>'},
 {id:'radius',label:'Atomradius', title:'Atomradius', color:'var(--c4)', key:'2', unit:'Kovalenzradius in pm',
  scale:'Kreisdurchmesser ∝ Radius · grösster Kreis: 260 pm',
  desc:'<p>Der Durchmesser jedes Kreises ist proportional zum <b>Atomradius</b> des Elements (Kovalenzradius: halber Abstand zweier gebundener Atomkerne).</p><p>Alle Kreise sind im gleichen Massstab gezeichnet.</p>'},
 {id:'rumpf', label:'Rumpfladung', title:'Rumpfladung', color:'var(--c7)', key:'3', unit:'Anzahl positive Elementarladungen',
  scale:'gestrichelt: Nebengruppen (keine Angabe) · blass: vorhergesagte Werte (Z ≥ 113)',
  desc:'<p><b>Rumpfladung</b> = Kernladung − Elektronen der inneren Schalen. Sie entspricht der Anzahl Aussenelektronen (Valenzelektronen).</p><p>Bei den <b>Nebengruppen</b> ist keine Rumpfladung angegeben: Die äusserste und die zweitäusserste Schale liegen energetisch sehr nahe beieinander, und auch Elektronen der zweitäussersten Schale nehmen an Bindungen teil. Eine klare Trennung in «Rumpf» und «Aussenelektronen» ist deshalb kaum möglich – das Konzept wäre hier zu stark vereinfacht.</p><p>Für die Hauptgruppenelemente ab Z = 113 sind die Werte nur vorhergesagt (blass dargestellt).</p>'},
 {id:'ie',    label:'Ionisierungsenergie', title:'Ionisierungsenergie', color:'var(--c2)', key:'4', unit:'erste Ionisierungsenergie in kJ/mol',
  scale:'Balkenhöhe ∝ Energie · Skala 0 bis 2500 kJ/mol',
  desc:'<p>Die <b>erste Ionisierungsenergie</b> ist die Energie, die nötig ist, um einem Atom (im Gaszustand) das am schwächsten gebundene Elektron zu entfernen.</p>'},
 {id:'en',    label:'Elektronegativität', title:'Elektronegativität', color:'var(--c1)', key:'5', unit:'nach Pauling (ohne Einheit)',
  scale:'Balkenhöhe ∝ EN · Skala 0 bis 4',
  desc:'<p>Die <b>Elektronegativität</b> ist ein Mass dafür, wie stark ein Atom in einer Bindung die Bindungselektronen zu sich zieht.</p><p>Für He, Ne, Ar und Rn ist kein Wert festgelegt.</p>'}
];

/* ---------------- Zustand ---------------- */
const S = {mode:'base', sub:false, overlay:false, sym:false, val:false};

/* ---------------- Aufbau ---------------- */
const table = document.getElementById('table');
const stage = document.getElementById('stage');

// Modus-Buttons
const modesEl = document.getElementById('modes');
MODES.forEach(m=>{
  const b = document.createElement('button');
  b.className='btn'; b.dataset.mode=m.id; b.style.setProperty('--c',m.color);
  b.innerHTML=`<span class="sw"></span><span>${m.label}</span><span class="key">${m.key}</span>`;
  b.onclick=()=>setMode(m.id);
  modesEl.appendChild(b);
});

// Gruppen- und Periodenköpfe
const gheads = {};
for(let g=1; g<=18; g++){
  const h=document.createElement('div'); h.className='ghead';
  table.appendChild(h); gheads[g]=h;
}
const pheads = [];
for(let p=1;p<=7;p++){
  const h=document.createElement('div'); h.className='phead'; h.textContent=p;
  table.appendChild(h); pheads.push(h);
}

const isTM = e => e.g>=3 && e.g<=12;
// Zellen
EL.forEach(e=>{
  const c=document.createElement('div');
  c.className='cell cls-'+e.cls+(isTM(e)?' tm':'');
  const pct = v => (v/1).toFixed(2)+'%';
  const d = e.r!=null ? 0.92*e.r/SCALE.r*100 : 0;
  const hIE = e.ie!=null ? e.ie/SCALE.ie*100 : 0;
  const hEN = e.en!=null ? e.en/SCALE.en*100 : 0;
  const cIE = e.ie!=null ? barColor('ie', e.ie) : '';
  const cEN = e.en!=null ? barColor('en', e.en) : '';
  c.innerHTML = `
    <div class="lay lay-base"><span class="z">${e.z}</span><span class="sym">${e.sym}</span></div>
    <div class="lay lay-radius">${e.r!=null?`<div class="ball" style="--d:${pct(d)}"></div>`:'<span class="na">–</span>'}</div>
    <div class="lay lay-rumpf">${isTM(e)?'':`<span class="charge${e.cls==='u'?' pred':''}">+${e.rumpf}</span>`}</div>
    <div class="lay lay-ie">${e.ie!=null?`<div class="track"><div class="fill" style="--h:${pct(hIE)};--bc:${cIE}"></div></div>`:'<span class="na">–</span>'}</div>
    <div class="lay lay-en">${e.en!=null?`<div class="track"><div class="fill" style="--h:${pct(hEN)};--bc:${cEN}"></div></div>`:'<span class="na">–</span>'}</div>
    <span class="lab s">${e.sym}</span><span class="lab v"></span>`;
  // Werte-Beschriftung (pro Modus)
  c._val = c.querySelector('.lab.v');
  c.onmouseenter=()=>showInfo(e);
  c.onmouseleave=()=>showInfo(null);
  e.cell=c;
  table.appendChild(c);
});

/* ---------------- Layout ---------------- */
function colOf(e){
  if(S.sub) return e.g-1;
  if(e.g<=2) return e.g-1;
  if(e.g>=13) return e.g-11;
  return 1.5; // Nebengruppen verschwinden zwischen Gruppe II und III
}
function layout(){
  const W = stage.clientWidth, H = stage.clientHeight;
  const n = S.sub ? 18 : 8;
  const gap = Math.max(2, Math.min(6, Math.round(W/260)));
  const labelW = 26, headH = 34;
  let cs = Math.min((W-labelW-gap*(n-1))/n, (H-headH-gap*6)/7, 120);
  cs = Math.max(26, Math.floor(cs));
  const tw = labelW + n*cs + (n-1)*gap, th = headH + 7*cs + 6*gap;
  table.style.width = tw+'px'; table.style.height = th+'px';
  table.style.setProperty('--cs', cs+'px');

  EL.forEach(e=>{
    const c=e.cell, col=colOf(e);
    c.style.left = (labelW + col*(cs+gap))+'px';
    c.style.top  = (headH + (e.p-1)*(cs+gap))+'px';
    c.style.width = c.style.height = cs+'px';
    c.classList.toggle('hidden', !S.sub && isTM(e));
  });
  for(let g=1; g<=18; g++){
    const h=gheads[g], col = S.sub ? g-1 : (g<=2 ? g-1 : g>=13 ? g-11 : 1.5);
    h.style.left=(labelW + col*(cs+gap))+'px'; h.style.width=cs+'px';
    h.style.top='0px';
    const hidden = !S.sub && g>=3 && g<=12;
    h.classList.toggle('hidden', hidden);
    if(S.sub) h.innerHTML = ROMAN[g] ? `${g}<small>${ROMAN[g]}</small>` : `${g}<small>&nbsp;</small>`;
    else      h.innerHTML = ROMAN[g] ? `${ROMAN[g]}<small>&nbsp;</small>` : '';
  }
  pheads.forEach((h,i)=>{
    h.style.left='0px'; h.style.width=(labelW-4)+'px';
    h.style.top=(headH + i*(cs+gap))+'px'; h.style.height=cs+'px';
  });
}
new ResizeObserver(layout).observe(stage);

/* ---------------- Steuerung ---------------- */
function setMode(id){
  S.mode=id;
  const m = MODES.find(x=>x.id===id);
  MODES.forEach(x=>table.classList.remove('mode-'+x.id));
  table.classList.add('mode-'+id);
  document.querySelectorAll('#modes .btn').forEach(b=>b.classList.toggle('active', b.dataset.mode===id));
  const h1=document.getElementById('h1'); h1.textContent=m.title; h1.style.color = id==='base' ? 'var(--line)' : m.color;
  document.getElementById('unit').textContent=m.unit;
  document.getElementById('scale').textContent=m.scale;
  document.getElementById('desc').innerHTML=m.desc;
  document.getElementById('swSym').classList.toggle('disabled', id==='base');
  document.getElementById('swVal').classList.toggle('disabled', id==='base');
  // Werte-Beschriftung aktualisieren
  EL.forEach(e=>{
    let t='';
    if(id==='radius') t=fmt(e.r);
    if(id==='ie') t=e.ie!=null?fmt(Math.round(e.ie)):'–';
    if(id==='en') t=e.en!=null?fmt(e.en,2):'–';
    e.cell._val.textContent=t;
  });
}
function setSub(sub){
  S.sub=sub;
  document.querySelectorAll('#groups button').forEach(b=>b.classList.toggle('active', (b.dataset.sub==='1')===sub));
  layout();
  showInfo(null);
}
function setOverlay(on){
  S.overlay=on; document.getElementById('ovl').checked=on;
  table.classList.toggle('overlay',on);
  document.getElementById('ovlLegend').classList.toggle('hidden',!on);
}
function setSym(on){ S.sym=on; document.getElementById('chkSym').checked=on; table.classList.toggle('show-sym',on); }
function setVal(on){ S.val=on; document.getElementById('chkVal').checked=on; table.classList.toggle('show-val',on); }

function showInfo(e){
  const box=document.getElementById('info');
  if(!e || e.cell.classList.contains('hidden')){ box.classList.remove('show'); return; }
  const grp = ROMAN[e.g] ? `${e.g} (${ROMAN[e.g]}. Hauptgruppe)` : `${e.g} (Nebengruppe)`;
  const hl = id => S.mode===id ? ` style="color:${MODES.find(m=>m.id===id).color};font-weight:700"` : '';
  box.innerHTML = `
    <div class="big"><b>${e.sym}</b><span>${e.name}</span></div>
    <table>
      <tr><td class="muted">Ordnungszahl</td><td>${e.z}</td></tr>
      <tr><td class="muted">Gruppe</td><td>${grp}</td></tr>
      <tr><td class="muted">Periode</td><td>${e.p}</td></tr>
      <tr><td class="muted">Einteilung</td><td>${CLS_NAME[e.cls]}</td></tr>
      <tr${hl('radius')}><td>Atomradius</td><td>${e.r!=null?fmt(e.r)+' pm':'–'}</td></tr>
      <tr${hl('rumpf')}><td>Rumpfladung</td><td>${isTM(e)?'–':'+'+e.rumpf+(e.cls==='u'?' (vorh.)':'')}</td></tr>
      <tr${hl('ie')}><td>Ionisierungsenergie</td><td>${e.ie!=null?fmt(Math.round(e.ie))+' kJ/mol':'–'}</td></tr>
      <tr${hl('en')}><td>Elektronegativität</td><td>${e.en!=null?fmt(e.en,2):'–'}</td></tr>
    </table>`;
  // neben der Zelle platzieren (rechts, sonst links)
  const r=e.cell.getBoundingClientRect(), bw=box.offsetWidth, bh=box.offsetHeight;
  let x=r.right+10; if(x+bw>innerWidth-8) x=r.left-bw-10;
  let y=r.top; if(y+bh>innerHeight-8) y=innerHeight-bh-8;
  box.style.left=Math.max(8,x)+'px'; box.style.top=Math.max(8,y)+'px';
  box.classList.add('show');
}

document.querySelectorAll('#groups button').forEach(b=>b.onclick=()=>setSub(b.dataset.sub==='1'));
document.getElementById('ovl').onchange=ev=>setOverlay(ev.target.checked);
document.getElementById('chkSym').onchange=ev=>setSym(ev.target.checked);
document.getElementById('chkVal').onchange=ev=>setVal(ev.target.checked);
document.getElementById('toggle').onclick=()=>document.body.classList.toggle('collapsed');

// Tastaturkürzel: 1–5 Anzeige, M Überlagerung, N Nebengruppen, S Symbole, W Werte
document.addEventListener('keydown',ev=>{
  if(ev.ctrlKey||ev.metaKey||ev.altKey) return;
  const k=ev.key.toLowerCase();
  const m=MODES.find(x=>x.key===k); if(m){ setMode(m.id); return; }
  if(k==='m') setOverlay(!S.overlay);
  if(k==='n') setSub(!S.sub);
  if(k==='s' && S.mode!=='base') setSym(!S.sym);
  if(k==='w' && S.mode!=='base') setVal(!S.val);
});

// Start
setMode('base'); setSub(false); setOverlay(false);
// Tastenkürzel-Hinweis für Nebengruppen
document.querySelector('#groups').title='Taste N';
