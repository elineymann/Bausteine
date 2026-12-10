/*
VERHÄLTNISFORMELN VON SALZEN

Ionen werden als Kärtchen dargestellt: Breite = 1 unit, Höhe = |Ladung| × unit.
Kationen rot, Anionen blau. Stimmt die Verhältnisformel, werden alle Kärtchen
und die Formel grün.
*/

// Funktion für gestrichelte Linien (P5)
function setLineDash(list) {
    drawingContext.setLineDash(list)
}

// ----------- HILFSFUNKTIONEN -----------

// Farben eines Kärtchens: [Füllung, Rand]
function returnColor(charge, correct) {
    if (correct) {
        return charge > 0 ? [darkGreen, lightGreen] : [darkGreen, paleGreen]
    }
    if (charge > 0) {
        return [darkRed, lightRed]
    } else {
        return [darkBlue, lightBlue]
    }
}

function chargeString(charge) {
    if (charge == 0) return ""
    let sign = charge > 0 ? "+" : "−"
    return Math.abs(charge) == 1 ? sign : Math.abs(charge) + sign
}

function signedNumber(n) {
    if (n > 0) return "+" + n
    if (n < 0) return "−" + Math.abs(n)
    return "0"
}

// Breite eines Ionen-Symbols inkl. hochgestellter Ladung
function ionWidth(symbol, charge, size) {
    textStyle(BOLD)
    textSize(size)
    let w = textWidth(symbol)
    textStyle(NORMAL)
    textSize(size * 0.6)
    return w + textWidth(chargeString(charge)) + size * 0.05
}

// Zeichnet z.B. Al³⁺ – x ist der linke Rand, y die Grundlinie
function drawIon(symbol, charge, x, y, size, bold = true) {
    textAlign(LEFT)
    textStyle(bold ? BOLD : NORMAL)
    textSize(size)
    text(symbol, x, y)
    let w = textWidth(symbol)
    textStyle(NORMAL)
    textSize(size * 0.6)
    text(chargeString(charge), x + w + size * 0.05, y - size * 0.4)
}

function drawIonCentered(symbol, charge, cx, y, size, bold = true) {
    drawIon(symbol, charge, cx - ionWidth(symbol, charge, size) / 2, y, size, bold)
}

// Verhältnisformel mit tiefgestellten Zahlen, z.B. Al₂O₃
function formulaWidth(parts, size) {
    let w = 0
    for (let p of parts) {
        textSize(size)
        w += textWidth(p.symbol)
        if (p.n > 1) {
            textSize(size * 0.6)
            w += textWidth(String(p.n)) + size * 0.04
        }
    }
    return w
}

function drawFormula(parts, cx, y, size) {
    let x = cx - formulaWidth(parts, size) / 2
    textAlign(LEFT)
    for (let p of parts) {
        textSize(size)
        text(p.symbol, x, y)
        x += textWidth(p.symbol)
        if (p.n > 1) {
            textSize(size * 0.6)
            text(String(p.n), x + size * 0.02, y + size * 0.22)
            x += textWidth(String(p.n)) + size * 0.04
        }
    }
}

// Mehrere Terme, z.B. «2 FeS + Fe₂S»
function termsWidth(terms, size) {
    let w = 0
    for (let i = 0; i < terms.length; i++) {
        textStyle(NORMAL)
        textSize(size * 0.8)
        if (i > 0) w += textWidth("  +  ")
        textStyle(BOLD)
        textSize(size)
        if (terms[i].coef > 1) w += textWidth(terms[i].coef + " ")
        w += formulaWidth(terms[i].parts, size)
    }
    return w
}

function drawTerms(terms, cx, y, size) {
    let x = cx - termsWidth(terms, size) / 2
    textAlign(LEFT)
    for (let i = 0; i < terms.length; i++) {
        if (i > 0) {
            textStyle(NORMAL)
            textSize(size * 0.8)
            text("  +  ", x, y)
            x += textWidth("  +  ")
        }
        textStyle(BOLD)
        textSize(size)
        if (terms[i].coef > 1) {
            text(terms[i].coef + " ", x, y)
            x += textWidth(terms[i].coef + " ")
        }
        let w = formulaWidth(terms[i].parts, size)
        drawFormula(terms[i].parts, x + w / 2, y, size)
        x += w
    }
}

// Zeilenumbruch für Fliesstext (unterstützt \n)
function wrapLines(str, maxW) {
    let lines = []
    for (let para of str.replace(/­/g, "").split("\n")) {
        let words = para.split(" ")
        let line = ""
        for (let w of words) {
            let test = line == "" ? w : line + " " + w
            if (textWidth(test) > maxW && line != "") {
                lines.push(line)
                line = w
            } else {
                line = test
            }
        }
        lines.push(line)
    }
    return lines
}

function drawWrapped(str, x, y, maxW, leading) {
    let lines = wrapLines(str, maxW)
    for (let i = 0; i < lines.length; i++) {
        text(lines[i], x, y + i * leading)
    }
    return lines.length * leading
}

function gcd(a, b) {
    return b == 0 ? a : gcd(b, a % b)
}

function rectsOverlap(a, b) {
    return a.x < b.x + b.w - 0.5 && a.x + a.w > b.x + 0.5 &&
           a.y < b.y + b.h - 0.5 && a.y + a.h > b.y + 0.5
}

function insideWorkspace(r) {
    return r.x >= ws.x - 0.5 && r.y >= ws.y - 0.5 &&
           r.x + r.w <= ws.x + ws.w + 0.5 && r.y + r.h <= ws.y + ws.h + 0.5
}

// Ist dieser Platz frei? (ignore: Kärtchen, das nicht berücksichtigt wird)
function isFree(r, ignore) {
    for (let c of cards) {
        if (c != ignore && rectsOverlap(r, c)) return false
    }
    return true
}

// ----------- KÄRTCHEN -----------

function spawnCard(key) {
    let ion = ions[key]
    let w = unit
    let h = Math.abs(ion.charge) * unit
    let gap = 15
    // Kationen von links, Anionen von rechts einsetzen
    let xs = []
    for (let x = ws.x + 20; x + w <= ws.x + ws.w - 20; x += w + gap) xs.push(x)
    if (ion.charge < 0) xs.reverse()
    for (let y = ws.y + 20; y + h <= ws.y + ws.h - 20; y += unit + gap) {
        for (let x of xs) {
            let r = {x: x, y: y, w: w, h: h}
            // etwas Abstand lassen, damit nichts von selbst zusammenklebt
            let padded = {x: x - 5, y: y - 5, w: w + 10, h: h + 10}
            if (isFree(padded, null)) {
                cards.push(new Card(key, x, y))
                return
            }
        }
    }
    // Kein Platz mehr: einfach irgendwo hinlegen
    cards.push(new Card(key, ws.x + random(ws.w - w), ws.y + random(ws.h - h)))
}

// Sucht die nächste Position, an der das Kärtchen magnetisch einrastet
function findSnap(card) {
    let best = null
    let bestD = snapDistance
    for (let b of cards) {
        if (b == card) continue
        let cands = []
        // links und rechts daneben (vertikal im Raster von b ausgerichtet)
        let yGrid = b.y + Math.round((card.y - b.y) / unit) * unit
        cands.push({x: b.x + b.w, y: yGrid})
        cands.push({x: b.x - card.w, y: yGrid})
        // oberhalb und unterhalb (horizontal im Raster von b ausgerichtet)
        let xGrid = b.x + Math.round((card.x - b.x) / unit) * unit
        cands.push({x: xGrid, y: b.y + b.h})
        cands.push({x: xGrid, y: b.y - card.h})

        for (let c of cands) {
            let r = {x: c.x, y: c.y, w: card.w, h: card.h}
            // muss b tatsächlich berühren (nicht nur über Eck)
            let touchesX = r.x < b.x + b.w && r.x + r.w > b.x
            let touchesY = r.y < b.y + b.h && r.y + r.h > b.y
            if (!touchesX && !touchesY) continue
            let d = dist(card.x, card.y, c.x, c.y)
            if (d < bestD && insideWorkspace(r) && isFree(r, card)) {
                bestD = d
                best = c
            }
        }
    }
    return best
}

function inTrash(card) {
    let cx = card.x + card.w / 2
    let cy = card.y + Math.min(card.h, unit) / 2
    return cx > tr.x && cx < tr.x + tr.w && cy > tr.y && cy < tr.y + tr.h
}

// ----------- AUSWERTUNG -----------

// Berühren sich zwei Kärtchen an einer Kante? (= eingerastet)
function touching(a, b) {
    let eps = 1
    let vOver = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) > eps
    let hOver = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > eps
    let sideX = Math.abs(a.x + a.w - b.x) < eps || Math.abs(b.x + b.w - a.x) < eps
    let sideY = Math.abs(a.y + a.h - b.y) < eps || Math.abs(b.y + b.h - a.y) < eps
    return (sideX && vOver) || (sideY && hOver)
}

// Zusammenhängende Bausteine finden; einzelne Kärtchen werden ignoriert
function findGroups(list) {
    let groups = []
    let seen = new Set()
    for (let start of list) {
        if (seen.has(start)) continue
        let group = []
        let queue = [start]
        seen.add(start)
        while (queue.length > 0) {
            let c = queue.shift()
            group.push(c)
            for (let o of list) {
                if (!seen.has(o) && touching(c, o)) {
                    seen.add(o)
                    queue.push(o)
                }
            }
        }
        if (group.length >= 2) groups.push(group)
    }
    return groups
}

function analyseGroup(group, cat, an) {
    let g = {nc: 0, na: 0, pos: 0, neg: 0, net: 0, parts: []}
    for (let c of group) {
        if (c.charge > 0) { g.nc++; g.pos += c.charge }
        else { g.na++; g.neg += c.charge }
    }
    g.net = g.pos + g.neg
    if (g.nc > 0) g.parts.push({symbol: cat.symbol, n: g.nc})
    if (g.na > 0) g.parts.push({symbol: an.symbol, n: g.na})
    g.key = g.parts.map(p => p.symbol + p.n).join("")
    g.ok = g.nc > 0 && g.na > 0 && g.net == 0 && gcd(g.nc, g.na) == 1
    return g
}

function groupMessage(g) {
    if (g.na == 0) return "Ein Salz besteht aus Kationen und Anionen. Es fehlen noch die Anionen."
    if (g.nc == 0) return "Ein Salz besteht aus Kationen und Anionen. Es fehlen noch die Kationen."
    if (g.net > 0) return "Die positive Ladung überwiegt um " + g.net + ". Ein Salz ist aber elektrisch neutral. Füge Anionen hinzu oder entferne Kationen."
    if (g.net < 0) return "Die negative Ladung überwiegt um " + Math.abs(g.net) + ". Ein Salz ist aber elektrisch neutral. Füge Kationen hinzu oder entferne Anionen."
    return "Die Ladungen gleichen sich aus – aber das geht auch mit weniger Ionen. Die Verhältnisformel gibt das kleinste ganzzahlige Verhältnis an. Kannst du kürzen?"
}

// Formel als Text mit tiefgestellten Unicode-Ziffern (für Rückmeldungen)
function plainFormula(parts) {
    let sub = "₀₁₂₃₄₅₆₇₈₉"
    return parts.map(p => p.symbol + (p.n > 1 ? String(p.n).split("").map(d => sub[d]).join("") : "")).join("")
}

function computeStatus() {
    let s = {correct: false, terms: [], nc: 0, na: 0, pos: 0, neg: 0, net: 0,
             counted: new Set(), loose: 0, message: ""}
    if (currentSalt == null) {
        s.message = "Wähle links ein Salz aus, dessen Verhältnisformel du herleiten möchtest."
        return s
    }
    let cat = ions[currentSalt.cation]
    let an = ions[currentSalt.anion]

    // Das Kärtchen, das gerade gezogen wird, zählt nicht
    let placed = cards.filter(c => c != draggedCard)
    let groups = findGroups(placed).map(g => {
        let info = analyseGroup(g, cat, an)
        info.cards = g
        return info
    })
    for (let g of groups) {
        s.nc += g.nc; s.na += g.na; s.pos += g.pos; s.neg += g.neg
        for (let c of g.cards) s.counted.add(c)
    }
    s.net = s.pos + s.neg
    s.loose = placed.length - s.counted.size

    // Gleiche Bausteine zusammenfassen: z.B. 2 FeS + Fe₂S
    for (let g of groups) {
        let t = s.terms.find(t => t.key == g.key)
        if (t) t.coef++
        else s.terms.push({key: g.key, parts: g.parts, coef: 1})
    }
    s.terms.sort((a, b) => b.coef - a.coef)

    let looseNote = s.loose > 0 ? "\n\nEinzelne Ionen, die nicht eingerastet sind, werden nicht gezählt." : ""

    if (cards.length == 0) {
        s.message = "Klicke auf die Ionen-Knöpfe, um Kationen und Anionen für " + currentSalt.name + " zu erzeugen."
        return s
    }
    if (groups.length == 0) {
        s.message = "Schiebe die Ionen zusammen, bis sie einrasten. Erst eingerastete Ionen werden für die Verhältnisformel gezählt."
        return s
    }
    let wrong = groups.find(g => !g.ok)
    if (wrong) {
        s.message = (groups.length > 1 ? "Einer deiner Bausteine ist noch nicht fertig: " : "") + groupMessage(wrong) + looseNote
        return s
    }

    // Alle Bausteine korrekt (und damit alle gleich)
    s.correct = true
    let k = groups.length
    let f = plainFormula(groups[0].parts)
    let g = groups[0]
    if (k == 1) {
        s.message = "Richtig! " + currentSalt.name + " enthält " + cat.name + "en und " + an.name +
            "en im Verhältnis " + g.nc + " : " + g.na + ". So gleichen sich die Ladungen genau aus: " +
            signedNumber(g.pos) + " und " + signedNumber(g.neg) + "."
    } else {
        s.message = "Richtig – und sogar " + k + "-mal! Du hast " + k + " Formeleinheiten " + f +
            " gebaut, darum steht «" + k + " " + f + "». Die Verhältnisformel bleibt aber " + f +
            ": Sie gibt nur das Verhältnis der Ionen an. Ein echtes Salzkorn besteht aus unvorstellbar vielen solchen Einheiten."
    }
    if (!solved.includes(currentSalt.name)) solved.push(currentSalt.name)
    if (solved.length == salts.length) {
        s.message += "\n\nDu hast alle Salze gelöst!"
    } else {
        s.message += "\n\nWähle das nächste Salz."
    }
    s.message += looseNote
    return s
}

function selectSalt(salt) {
    if (currentSalt == salt) return
    currentSalt = salt
    cards = []
    ionButtons = [
        new IonButton(salt.cation, ig.x, ig.y),
        new IonButton(salt.anion, ig.x + ig.w + ig.gap, ig.y)
    ]
}

// ----------- MOUSE FUNCTIONS -----------
// Touch wird von p5 automatisch auf diese Funktionen umgeleitet.
function mousePressed() {
    let mx = mouseX / scaleFactor
    let my = mouseY / scaleFactor

    // Kärtchen (oberstes zuerst)
    for (let i = cards.length - 1; i >= 0; i--) {
        if (cards[i].contains(mx, my)) {
            draggedCard = cards[i]
            cards.splice(i, 1)
            cards.push(draggedCard) // nach oben legen
            draggedCard.startDrag(mx, my)
            return false
        }
    }
    for (let b of saltButtons) {
        if (b.contains(mx, my)) { selectSalt(b.salt); return false }
    }
    for (let b of ionButtons) {
        if (b.contains(mx, my)) { spawnCard(b.key); return false }
    }
    if (resetButton.contains(mx, my)) {
        cards = []
        return false
    }
}

function mouseReleased() {
    if (draggedCard == null) return
    let c = draggedCard
    if (inTrash(c)) {
        cards.splice(cards.indexOf(c), 1)
    } else if (snapTarget != null) {
        c.x = snapTarget.x
        c.y = snapTarget.y
    } else {
        // in die Arbeitsfläche zurückholen
        c.x = constrain(c.x, ws.x, ws.x + ws.w - c.w)
        c.y = constrain(c.y, ws.y, ws.y + ws.h - c.h)
        // nach dem Zurückholen doch noch einrasten?
        let s = findSnap(c)
        if (s != null) {
            c.x = s.x
            c.y = s.y
        } else if (!isFree(c, c)) {
            // überlappt: zurück an die letzte Position
            c.x = c.lastX
            c.y = c.lastY
        }
    }
    c.dragging = false
    draggedCard = null
    snapTarget = null
    return false
}

// ----------- P5 SETUP  -----------
function setup() {

    textFont('Open Sans')

    // create P5 canvas
    let myCanvas = createCanvas(windowWidth, windowHeight)
    myCanvas.parent("content_1")

    for (let i = 0; i < salts.length; i++) {
        saltButtons.push(new SaltButton(salts[i], sl.x, sl.y + i * (sl.h + sl.gap)))
    }
    resetButton = new TextButton("ALLE KÄRTCHEN ENTFERNEN", rb.x, rb.y, rb.w, rb.h)
} // END OF SETUP

function windowResized() {
    resizeCanvas(windowWidth, windowHeight)
}

// ----------- P5 DRAW LOOP  -----------
function draw() {

    scaleFactor = min(windowWidth / canvasWidth, windowHeight / canvasHeight) * 0.95
    scale(scaleFactor)
    let mx = mouseX / scaleFactor
    let my = mouseY / scaleFactor

    // -----------  GRAPHIKELEMENTE  -----------
    background(colBG)

    // Surrounding Rectangle
    stroke(255)
    strokeWeight(1)
    noFill()
    setLineDash([1, 2])
    rect(0, 0, canvasWidth, canvasHeight)

    // Kärtchen bewegen & Einrast-Position suchen
    snapTarget = null
    if (draggedCard != null) {
        draggedCard.updatePosition(mx, my)
        if (!inTrash(draggedCard)) snapTarget = findSnap(draggedCard)
    }

    // Auswertung
    status = computeStatus()
    for (let c of cards) {
        c.counted = status.counted.has(c)
        c.correct = status.correct && c.counted
    }

    // Hover
    hoverInfo = null
    let cursorType = ARROW
    if (draggedCard != null) {
        cursorType = "grabbing"
    } else {
        for (let i = cards.length - 1; i >= 0; i--) {
            if (cards[i].contains(mx, my)) {
                hoverInfo = cards[i].key
                cursorType = "grab"
                break
            }
        }
        for (let b of saltButtons.concat(ionButtons, [resetButton])) {
            if (b.contains(mx, my)) {
                cursorType = HAND
                if (b.key) hoverInfo = b.key
            }
        }
    }
    cursor(cursorType)

    // ----- LINKE SPALTE -----
    noStroke()
    fill(colLine)
    textAlign(CENTER)
    textStyle(NORMAL)
    textSize(txt.heading)
    text("SALZ WÄHLEN", sl.x + sl.w / 2, 40)
    for (let b of saltButtons) {
        b.show(mx, my)
    }

    noStroke()
    fill(colLine)
    textAlign(CENTER)
    textSize(txt.heading)
    text("IONEN ERZEUGEN", sl.x + sl.w / 2, ig.y - 15)
    if (ionButtons.length == 0) {
        for (let i = 0; i < 2; i++) {
            stroke(darkGrey)
            setLineDash([1, 2])
            noFill()
            rect(ig.x + i * (ig.w + ig.gap), ig.y, ig.w, ig.h)
            noStroke()
            fill(darkGrey)
            textAlign(CENTER)
            textSize(txt.body)
            text(i == 0 ? "Kation" : "Anion", ig.x + i * (ig.w + ig.gap) + ig.w / 2, ig.y + ig.h / 2 + 4)
        }
    }
    for (let b of ionButtons) {
        b.show(mx, my)
    }

    // Anleitung
    noStroke()
    fill(colLine)
    textAlign(LEFT)
    textStyle(NORMAL)
    textSize(11)
    drawWrapped(description.text, description.x, description.y, description.max, 15)

    // ----- ARBEITSFLÄCHE -----
    noStroke()
    fill(colLine)
    textAlign(CENTER)
    textSize(txt.heading)
    text("ARBEITSFLÄCHE", ws.x + ws.w / 2, 40)
    stroke(colLine)
    strokeWeight(1)
    setLineDash([1, 2])
    noFill()
    rect(ws.x, ws.y, ws.w, ws.h)

    // ----- RECHTE SPALTE -----
    drawFormulaBox()
    drawBalance()

    // Rückmeldung
    noStroke()
    fill(status.correct ? paleGreen : colLine)
    textAlign(LEFT)
    textStyle(NORMAL)
    textSize(txt.body)
    drawWrapped(status.message, fb.x, fb.y, fb.max, 17)

    drawTrash()
    resetButton.show(mx, my)

    // ----- KÄRTCHEN -----
    for (let c of cards) {
        c.show(c.contains(mx, my) && draggedCard == null)
    }
    // Vorschau der Einrast-Position
    if (snapTarget != null) {
        stroke(colLine)
        strokeWeight(1.5)
        setLineDash([4, 3])
        noFill()
        rect(snapTarget.x, snapTarget.y, draggedCard.w, draggedCard.h)
    }

    // ----- TOOLTIP -----
    if (hoverInfo != null) {
        drawTooltip(ions[hoverInfo], mx, my)
    }

} // END OF DRAW LOOP

// ----------- ZEICHENFUNKTIONEN RECHTE SPALTE -----------

function drawFormulaBox() {
    noStroke()
    fill(colLine)
    textAlign(CENTER)
    textStyle(NORMAL)
    textSize(txt.heading)
    text("VERHÄLTNISFORMEL", fm.x + fm.w / 2, 40)

    setLineDash([])
    strokeWeight(status.correct ? 2 : 1)
    if (status.correct) {
        stroke(lightGreen)
        fill(darkGreen)
    } else {
        stroke(colLine)
        noFill()
    }
    rect(fm.x, fm.y, fm.w, fm.h)

    noStroke()
    textStyle(BOLD)
    if (status.terms.length == 0) {
        fill(darkGrey)
        textAlign(CENTER)
        textSize(44)
        text("–", fm.x + fm.w / 2, fm.y + 72)
    } else {
        // Schrift verkleinern, bis alles in die Box passt
        let size = 44
        while (size > 14 && termsWidth(status.terms, size) > fm.w - 24) size -= 2
        fill(status.correct ? paleGreen : colLine)
        drawTerms(status.terms, fm.x + fm.w / 2, fm.y + 58 + size * 0.32, size)
    }
    textStyle(NORMAL)
    textAlign(CENTER)
    textSize(txt.body)
    fill(status.correct ? paleGreen : darkGrey)
    if (currentSalt != null) {
        text((status.correct ? "✓  " : "") + currentSalt.name, fm.x + fm.w / 2, fm.y + fm.h - 18)
    }
}

function drawBalance() {
    noStroke()
    fill(colLine)
    textAlign(CENTER)
    textStyle(NORMAL)
    textSize(txt.heading)
    text("LADUNGSBILANZ", fm.x + fm.w / 2, lb.y)
    if (currentSalt == null) return

    let cat = ions[currentSalt.cation]
    let an = ions[currentSalt.anion]
    let rows = [
        {n: status.nc, ion: cat, sum: status.pos, col: lightRed},
        {n: status.na, ion: an, sum: status.neg, col: lightBlue}
    ]
    let y = lb.y + 26
    for (let r of rows) {
        fill(r.col)
        textStyle(NORMAL)
        textAlign(LEFT)
        textSize(txt.body)
        text(r.n + "  ×", lb.x + 10, y)
        drawIon(r.ion.symbol, r.ion.charge, lb.x + 50, y, 14)
        textStyle(NORMAL)
        textAlign(RIGHT)
        textSize(txt.body)
        text(signedNumber(r.sum), lb.x + fm.w - 10, y)
        y += 22
    }
    stroke(darkGrey)
    strokeWeight(1)
    setLineDash([])
    line(lb.x + 10, y - 13, lb.x + fm.w - 10, y - 13)
    noStroke()
    let neutral = status.net == 0 && status.nc > 0 && status.na > 0
    fill(neutral ? lightGreen : colLine)
    textAlign(LEFT)
    textStyle(BOLD)
    text("Gesamtladung", lb.x + 10, y + 4)
    textAlign(RIGHT)
    text(signedNumber(status.net), lb.x + fm.w - 10, y + 4)
    textStyle(NORMAL)
}

function drawTrash() {
    let active = draggedCard != null && inTrash(draggedCard)
    stroke(active ? lightRed : darkGrey)
    strokeWeight(active ? 2 : 1)
    setLineDash(active ? [] : [4, 4])
    noFill()
    rect(tr.x, tr.y, tr.w, tr.h)
    noStroke()
    fill(active ? lightRed : darkGrey)
    textAlign(CENTER)
    textStyle(NORMAL)
    textSize(txt.heading)
    text(active ? "LOSLASSEN ZUM ENTFERNEN" : "ENTFERNEN", tr.x + tr.w / 2, tr.y + tr.h / 2 - 4)
    textSize(11)
    if (!active) text("Kärtchen hierher ziehen", tr.x + tr.w / 2, tr.y + tr.h / 2 + 14)
}

function drawTooltip(ion, mx, my) {
    let w = 290
    let pad = 12
    textStyle(NORMAL)
    textSize(11)
    let lines = wrapLines(ion.info, w - 2 * pad)
    let h = pad + 22 + 22 + lines.length * 15 + pad

    let x = mx + 18
    let y = my + 18
    if (x + w > canvasWidth - 5) x = mx - w - 18
    if (y + h > canvasHeight - 5) y = canvasHeight - h - 5
    x = max(x, 5)
    y = max(y, 5)

    let cols = returnColor(ion.charge, false)
    setLineDash([])
    strokeWeight(1)
    stroke(cols[1])
    fill(colBG)
    rect(x, y, w, h)

    // Titel
    noStroke()
    fill(cols[1])
    textStyle(BOLD)
    textAlign(LEFT)
    textSize(txt.heading)
    text(ion.name, x + pad, y + pad + 12)
    drawIon(ion.symbol, ion.charge, x + w - pad - ionWidth(ion.symbol, ion.charge, 16), y + pad + 13, 16)

    // Elektronen pro Schale: Atom → Ion
    fill(colLine)
    textStyle(NORMAL)
    textSize(11)
    let yy = y + pad + 36
    let s = ion.element + "-Atom " + ion.shells[0] + "   →   Ion " + ion.shells[1]
    if (ion.noble != null) s += "  (wie " + ion.noble + ")"
    text(s, x + pad, yy)

    // Erklärung
    fill(lightGrey)
    for (let i = 0; i < lines.length; i++) {
        text(lines[i], x + pad, yy + 22 + i * 15)
    }
}

// Prevent dragging the page while drag-&-dropping
function preventBehavior(e) {
    e.preventDefault()
};

document.addEventListener("touchmove", preventBehavior, {passive: false})
