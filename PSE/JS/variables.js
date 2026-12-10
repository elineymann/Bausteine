/* ==========================================================================
   DAS PERIODENSYSTEM – Einstellungen
   Skalen, Balkenfarben, Beschriftungen und die Anzeige-Modi (inkl. Texte
   für die Seitenleiste). Die Elementdaten stehen in data.js.
   ========================================================================== */

const SCALE = {r:260, ie:2500, en:4.0, rumpf:8};
/* Balkenfarbe: kleiner Wert = heller/weniger gesättigt, grosser Wert = dunkler/stärker gesättigt.
   Grundfarben: IE #ee99aa, EN #ccddaa (liegen etwa in der Mitte der Skala). */
const BAR = {
  ie:{light:[246,214,220], mid:[238,153,170], dark:[214,74,108]},
  en:{light:[230,238,214], mid:[204,221,170], dark:[146,186,74]}
};
const CLS_NAME = {m:'Metall',h:'Halbmetall',n:'Nichtmetall',u:'unbekannt'};
const ROMAN = {1:'I',2:'II',13:'III',14:'IV',15:'V',16:'VI',17:'VII',18:'VIII'};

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

