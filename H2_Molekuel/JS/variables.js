// ----------- SIZE & LAYOUT SETUP  -----------

let canvasWidth = 1200;
let canvasHeight = 700;

let gb = {x: 40, y: 55, w: 660, h: 550}          // Grosser Kasten: Energie-Abstands-Kurve
let ab = {x: 740, y: 55, w: 420, h: 235}         // Kasten oben rechts: Elektronenwolken
let tb = {x: 740, y: 330, w: 420, h: 324}        // Kasten unten rechts: Zustände
let mol = {cx: ab.x + ab.w / 2, cy: ab.y + 100, s: 0.75}  // Molekül im Kasten (s = Pixel pro pm)
let res = 2;                                     // Auflösung der Wolken (Pixel pro Rasterpunkt)
let bt = {y: 620, h: 34, w: 250, gap: 10}        // Buttons unter der Kurve

// Achsen des Diagramms
let plot = {
    x0: gb.x + 75,            // Pixel bei r = 0
    x1: gb.x + gb.w - 35,     // Pixel bei r = rMax
    yTop: gb.y + 35,          // Pixel bei E = eMax
    yBot: gb.y + gb.h - 45,   // Pixel bei E = eMin
    rMax: 350,                // pm
    eMax: 500,                // kJ/mol
    eMin: -560                // kJ/mol
}

let txt = {heading: 12, body: 12}

// ----------- PHYSIK  -----------
// Morse-Kurve für H2: E(r) = De·[(1 − e^(−a(r−re)))² − 1]
let De = 436;          // kJ/mol  (Bindungsenergie)
let re = 74;           // pm      (Bindungslänge)
let aMorse = 0.0194;   // 1/pm
let a0 = 52.9;         // pm      (Bohr-Radius, für die Elektronenwolken)
let rMin = 30;         // kleinster einstellbarer Abstand (pm)
let rLimit = 345;      // grösster einstellbarer Abstand (pm)

// Die vier Zustände: Zielabstand und Lage der Nummer im Diagramm
let states = [
    {n: 1, r: 310, title: "Nicht gebunden",          label: {r: 315, e: 330}},
    {n: 2, r: 150, title: "Sich anziehend",          label: {r: 185, e: 110}},
    {n: 3, r: 74,  title: "Bindend",                 label: {r: 74,  e: -515}},
    {n: 4, r: 45,  title: "Abstossung der Kerne",    label: {r: 58,  e: 330}}
]
// Grenzen der Zustände (pm): Zustand 1 ab r1, Zustand 2 ab r2, Zustand 3 ab r3
let stateBounds = {r1: 240, r2: 95, r3: 58}

// Simulierte Kraft beim Ziehen
let springK = 0.3;       // wie stark die Maus am Atom zieht (nur oben rechts)
let forceScale = 2.2;    // Verstärkung der Kraft zwischen den Atomen (nur fürs Gefühl)
let damping = 1.2;

// ----------- VARIABLES -----------
let r = 310;             // aktueller Kernabstand (pm)
let vr = 0;              // Geschwindigkeit beim Ziehen
let drag = null;         // {mode: "graph" | "box", side: ±1, offset}
let anim = null;         // {from, to, t0, dur}
let showAtomsInGraph = false;
let stepButtons = [];
let atomsButton;
let scaleFactor = 1;
let cloudBox, cloudGraph;          // Grafikpuffer für die Elektronenwolken
let cloudCache = {box: null, graph: null};

// ---------- COLORS ----------
let colBG = "#201d19";
let colLine = "#FBFEF9";

// MEDIUM CONTRAST COLORS
let lightRed = "#ee99aa";
let darkRed = "#994455";
let paleRed = "#ffcccc";

let lightBlue = "#6699cc";
let darkBlue = "#004488";
let paleBlue = "#bbccee";

let lightYellow = "#eecc66";
let darkYellow = "#997700";
let paleYellow = "#eeeebb";

let lightGrey = "#d7d7d7";
let darkGrey = "#8e8e8e";

let col1 = "#ccddaa";
let col2 = "#ee99aa";
let col3 = "#6699cc";
let col4 = "#44bb99";
let col5 = "#aa4499";
let col6 = "#ee8866";
let col7 = "#eecc66";

let col = [col1, col2, col3, col4, col5, col6, col7]

// Farben der Energieanteile
let colEp = col6;
let colEk = col4;
let colMarker = col1;          // Punkt auf der Kurve, Kästchen 1–4, Doppelpfeil
let colMarkerDark = "#117733"; // Füllung der ausgewählten Kästchen
let colForce = lightYellow;    // resultierende Kraft (oben rechts) …
let colEgesamt = colForce;     // … und Gesamtenergie (unten rechts) in derselben Farbe

// ----------- TEXTE DER ZUSTÄNDE  -----------
// *fett*  und  E_p  (tiefgestellt) werden beim Zeichnen umgesetzt
// intro: kurze Beschreibung, ep / ek / eges: was mit den Energien passiert
let stateTexts = [
    {
        intro: "Die beiden H-Atome sind weit voneinander entfernt und spüren einander nicht.",
        ep:   "Jedes Elektron wird nur von seinem eigenen Kern angezogen.",
        ek:   "Jedes Elektron bewegt sich im Raum um seinen eigenen Kern.",
        eges: "Das ist der Ausgangspunkt: Die Energie von zwei getrennten H-Atomen setzen wir gleich null."
    },
    {
        intro: "Die Elektronenwolken beginnen sich zu überlappen. Die Atome ziehen sich an.",
        ep:   "Jedes Elektron wird jetzt auch vom Kern des anderen Atoms angezogen.",
        ek:   "Die Elektronen können sich über beide Atome ausbreiten.",
        eges: "sinkt – die Atome kommen sich näher, so wie eine Kugel bergab rollt."
    },
    {
        intro: "Im Minimum der Kurve ist das Molekül am stabilsten: Anziehende und abstossende " +
               "Kräfte sind im Gleichgewicht. Die beiden Elektronen bilden ein *bindendes " +
               "Elektronenpaar.*",
        ep:   "sinkt: Beide Elektronen werden von zwei Kernen angezogen.",
        ek:   "steigt: Die Elektronen halten sich in einem kleineren Raum auf und bewegen sich schneller.",
        eges: "ist am tiefsten, weil E_p stärker sinkt, als E_k steigt. Das Molekül ist um " +
              "436 kJ/mol energieärmer als zwei H-Atome (Bindungsenthalpie)."
    },
    {
        intro: "Werden die Atome noch näher zusammengeschoben, steigt die Energie steil an.",
        ep:   "Die Kerne kommen sich sehr nahe und stossen sich immer stärker ab.",
        ek:   "steigt stark: Die Elektronen werden in einen noch kleineren Raum gedrängt.",
        eges: "steigt steil an – die Atome stossen sich ab und werden zurück zum Minimum gedrückt."
    }
]

let boxCaptions = [
    "zwei getrennte Elektronenwolken",
    "die Elektronenwolken überlappen",
    "bindendes Elektronenpaar",
    "die Kerne stossen sich ab"
]
