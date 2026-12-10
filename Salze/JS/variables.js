// ----------- SIZE & LAYOUT SETUP  -----------

let canvasWidth = 1200;
let canvasHeight = 700;

let unit = 50;          // Kärtchen: Breite = 1 unit, Höhe = |Ladung| × unit
let snapDistance = 30;  // Ab welcher Distanz rasten Kärtchen magnetisch ein

let sl = {x: 40, y: 55, w: 250, h: 34, gap: 8}           // Salz-Auswahl
let ig = {x: 40, y: 360, w: 120, h: 58, gap: 10}         // Ionen erzeugen
let ds = {x: 40, y: 460, max: 250}                       // Anleitung
let ws = {x: 330, y: 55, w: 530, h: 605}                 // Arbeitsfläche
let fm = {x: 890, y: 55, w: 270, h: 130}                 // Verhältnisformel
let lb = {x: 890, y: 225}                                // Ladungsbilanz
let fb = {x: 890, y: 330, max: 270}                      // Rückmeldung
let tr = {x: 890, y: 490, w: 270, h: 110}                // Entfernen-Zone
let rb = {x: 890, y: 620, w: 270, h: 34}                 // Button «alle entfernen»

let txt = {heading: 12, body: 12}

// ----------- VARIABLES -----------
let cards = [];
let saltButtons = [];
let ionButtons = [];
let resetButton;
let currentSalt = null;
let solved = [];
let draggedCard = null;
let snapTarget = null;
let hoverInfo = null;
let scaleFactor = 1;
let status = {};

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

// Farben für «korrekt»
let lightGreen = "#44bb99";
let darkGreen = "#117733";
let paleGreen = "#ccddaa";
