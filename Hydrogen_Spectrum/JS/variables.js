// ----------- SIZE & LAYOUT SETUP  -----------
let canvasWidth = 900;
let canvasHeight = 700;
let scaleFactor = 1;

// Geometry
let niveausXpos = 120;
let niveausSize = 200;

let spectrumXpos = 400;
let spectrumYpos = 300;

let spectrumDistance = 60;

let buttonXpos = 400;
let buttonYpos = 60;
let buttonSpacing = 30;
let buttonWidth = 200;
let buttonHeight = 22;

let legendeXpos = 700;
let legendeYpos = 30;
let legendeSpacing = 20;

// Graphic
let bandeThickness = 1.5;

let description = {
    x:400,
    y:480,
    max:450,
    text: "ANLEITUNG\n\n\Wenn bei den Aktionen «Energieniveaus verschieben» ausgewählt ist, kannst du die Energieniveaus links verschieben. Wenn «Übergänge zeichnen» ausgewählt ist, kannst du zwischen den Energieniveaus Übergänge zeichnen. Diese generieren im berechneten Spektrum entsprechende Banden. Mit «Übergänge löschen» kannst du sämtliche Übergänge löschen.\n\n\
    \n\
    Versuche, die Energieniveaus so anzuordnen, dass das berechnete Spektrum mit dem gemessenen Spektrum übereinstimmt."
}

// ---------- COLORS ----------
let colBG = "#201d19";
//let colBG = "#FBFEF9";
let colLine = "#FBFEF9";

// MEDIUM CONTRAST COLORS
let lightRed = "#ee99aa";
let darkRed = "#994455";
let paleRed = "#ffcccc"

let lightBlue = "#6699cc";
let darkBlue = "#004488";
let paleBlue = "#bbccee";

let lightYellow = "#eecc66";
let darkYellow = "#997700";
let paleYellow = "#eeeebb";

let lightGrey = "#d7d7d7"
let darkGrey = "#8e8e8e"

// MUTED COLOR SCHEME
let indigo = "#332288";
let cyan = "#88ccee";
let teal = "#44aa99";
let green = "#117733";
let olive = "#999933";
let sand = "#ddvv77";
let rose = "#cc6677";
let wine = "#882255";
let purple = "#aa4499";

let lightOrange = "#ee8866"


let col1 = "#ccddaa";
let col2 = "#ee99aa";
let col3 = "#6699cc";
let col4 = "#44bb99";
let col5 = "#aa4499";
let col6 = "#ee8866";
let col7 = "#eecc66";

let col = [lightRed, lightBlue, lightYellow, lightGrey, lightGrey, lightGrey, lightGrey]