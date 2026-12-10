// ----------- IONEN -----------
// shells: Elektronen pro Schale (Atom → Ion)
// info: kurze Erklärung, warum das Ion diese Ladung trägt

let ions = {
    "Ca": {
        symbol: "Ca", charge: 2, name: "Calcium-Ion", element: "Calcium",
        protons: 20, shells: ["2·8·8·2", "2·8·8"], noble: "Argon",
        info: "Calcium steht in der 2. Hauptgruppe und hat 2 Valenz­elektronen. Gibt es diese ab, ist die nun äusserste Schale mit 8 Elektronen voll besetzt – wie beim Edelgas Argon. 20 Protonen, aber nur noch 18 Elektronen: Ladung 2+."
    },
    "Cl": {
        symbol: "Cl", charge: -1, name: "Chlorid-Ion", element: "Chlor",
        protons: 17, shells: ["2·8·7", "2·8·8"], noble: "Argon",
        info: "Chlor steht in der 7. Hauptgruppe und hat 7 Valenz­elektronen. Nimmt es 1 Elektron auf, ist die äusserste Schale mit 8 Elektronen voll besetzt – wie beim Edelgas Argon. 17 Protonen, aber 18 Elektronen: Ladung 1−."
    },
    "Al": {
        symbol: "Al", charge: 3, name: "Aluminium-Ion", element: "Aluminium",
        protons: 13, shells: ["2·8·3", "2·8"], noble: "Neon",
        info: "Aluminium steht in der 3. Hauptgruppe und hat 3 Valenz­elektronen. Gibt es diese ab, ist die nun äusserste Schale mit 8 Elektronen voll besetzt – wie beim Edelgas Neon. 13 Protonen, aber nur noch 10 Elektronen: Ladung 3+."
    },
    "O": {
        symbol: "O", charge: -2, name: "Oxid-Ion", element: "Sauerstoff",
        protons: 8, shells: ["2·6", "2·8"], noble: "Neon",
        info: "Sauerstoff steht in der 6. Hauptgruppe und hat 6 Valenz­elektronen. Nimmt es 2 Elektronen auf, ist die äusserste Schale mit 8 Elektronen voll besetzt – wie beim Edelgas Neon. 8 Protonen, aber 10 Elektronen: Ladung 2−."
    },
    "F": {
        symbol: "F", charge: -1, name: "Fluorid-Ion", element: "Fluor",
        protons: 9, shells: ["2·7", "2·8"], noble: "Neon",
        info: "Fluor steht in der 7. Hauptgruppe und hat 7 Valenz­elektronen. Nimmt es 1 Elektron auf, ist die äusserste Schale mit 8 Elektronen voll besetzt – wie beim Edelgas Neon. 9 Protonen, aber 10 Elektronen: Ladung 1−."
    },
    "Na": {
        symbol: "Na", charge: 1, name: "Natrium-Ion", element: "Natrium",
        protons: 11, shells: ["2·8·1", "2·8"], noble: "Neon",
        info: "Natrium steht in der 1. Hauptgruppe und hat 1 Valenz­elektron. Gibt es dieses ab, ist die nun äusserste Schale mit 8 Elektronen voll besetzt – wie beim Edelgas Neon. 11 Protonen, aber nur noch 10 Elektronen: Ladung 1+."
    },
    "N": {
        symbol: "N", charge: -3, name: "Nitrid-Ion", element: "Stickstoff",
        protons: 7, shells: ["2·5", "2·8"], noble: "Neon",
        info: "Stickstoff steht in der 5. Hauptgruppe und hat 5 Valenz­elektronen. Nimmt er 3 Elektronen auf, ist die äusserste Schale mit 8 Elektronen voll besetzt – wie beim Edelgas Neon. 7 Protonen, aber 10 Elektronen: Ladung 3−."
    },
    "S": {
        symbol: "S", charge: -2, name: "Sulfid-Ion", element: "Schwefel",
        protons: 16, shells: ["2·8·6", "2·8·8"], noble: "Argon",
        info: "Schwefel steht in der 6. Hauptgruppe und hat 6 Valenz­elektronen. Nimmt er 2 Elektronen auf, ist die äusserste Schale mit 8 Elektronen voll besetzt – wie beim Edelgas Argon. 16 Protonen, aber 18 Elektronen: Ladung 2−."
    },
    "Fe2": {
        symbol: "Fe", charge: 2, name: "Eisen(II)-Ion", element: "Eisen",
        protons: 26, shells: ["2·8·14·2", "2·8·14"], noble: null,
        info: "Eisen ist ein Nebengruppen­element – es erreicht keine Edelgas­konfiguration! Beim Eisen(II)-Ion gibt Eisen die 2 Elektronen der äussersten Schale (4s) ab. 26 Protonen, aber nur noch 24 Elektronen: Ladung 2+. Die römische Ziffer im Namen verrät die Ladung."
    },
    "Fe3": {
        symbol: "Fe", charge: 3, name: "Eisen(III)-Ion", element: "Eisen",
        protons: 26, shells: ["2·8·14·2", "2·8·13"], noble: null,
        info: "Eisen ist ein Nebengruppen­element – es erreicht keine Edelgas­konfiguration! Beim Eisen(III)-Ion gibt Eisen zusätzlich zu den 2 äussersten Elektronen (4s) noch eines aus der 3d-Unterschale ab. Diese ist dann genau halb besetzt (3d⁵) – das ist besonders stabil. 26 Protonen, 23 Elektronen: Ladung 3+."
    }
}

// ----------- SALZE -----------

let salts = [
    { name: "Calciumchlorid",    cation: "Ca",  anion: "Cl" },
    { name: "Aluminiumoxid",     cation: "Al",  anion: "O"  },
    { name: "Aluminiumfluorid",  cation: "Al",  anion: "F"  },
    { name: "Natriumnitrid",     cation: "Na",  anion: "N"  },
    { name: "Eisen(II)-sulfid",  cation: "Fe2", anion: "S"  },
    { name: "Eisen(III)-sulfid", cation: "Fe3", anion: "S"  }
]

let description = {
    x: ds.x,
    y: ds.y,
    max: ds.max,
    text: "ANLEITUNG\n\nWähle ein Salz aus. Klicke auf die Ionen-Knöpfe, um Ionen zu erzeugen, und schiebe die Kärtchen auf der Arbeits­fläche zusammen, bis sie einrasten – nur eingerastete Ionen werden gezählt. Die Höhe eines Kärtchens entspricht seiner Ladung. Fahre mit der Maus über ein Ion, um zu sehen, warum es diese Ladung trägt.\n\nWeitere Informationen zur Theorie findest du in der ausklappbaren Seitenleiste (☰)."
}
