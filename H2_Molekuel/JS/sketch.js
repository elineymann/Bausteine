/*
DIE BILDUNG DES H2-MOLEKÜLS

Grosser Kasten:      Energie-Abstands-Kurve (Morse-Funktion), Punkt verschiebbar,
                     H-Atome auf der x-Achse einblendbar.
Kasten oben rechts:  Elektronenwolken (aus zwei 1s-Orbitalen), die beim Annähern
                     zu einem bindenden Elektronenpaar verschmelzen.
Kasten unten rechts: Beschreibung der vier Zustände mit Virialsatz.

Alle Abstände in pm, alle Energien in kJ/mol.
*/

// Funktion für gestrichelte Linien (P5)
function setLineDash(list) {
    drawingContext.setLineDash(list)
}

// ----------- PHYSIK -----------

// Energie relativ zu zwei getrennten H-Atomen
function energy(rr) {
    let e = Math.exp(-aMorse * (rr - re))
    return De * ((1 - e) * (1 - e) - 1)
}

// Steigung dE/dr  (> 0: Anziehung, < 0: Abstossung)
function slope(rr) {
    let e = Math.exp(-aMorse * (rr - re))
    return 2 * De * aMorse * (1 - e) * e
}

function currentState(rr) {
    if (rr >= stateBounds.r1) return 1
    if (rr >= stateBounds.r2) return 2
    if (rr >= stateBounds.r3) return 3
    return 4
}

// Orbitalexponent: Die Elektronenwolke zieht sich beim Annähern zusammen
function zeta(rr) {
    return 1 + 0.69 * Math.exp(-rr / 52.7)
}

// Überlappungsintegral zweier 1s-Orbitale
function overlap(rr, z) {
    let p = z * rr / a0
    return Math.exp(-p) * (1 + p + p * p / 3)
}

// Wie stark die Elektronen schon ein gemeinsames Paar bilden (0 … 1)
function bondWeight(rr) {
    let t = constrain((overlap(rr, 1) - 0.06) / (0.55 - 0.06), 0, 1)
    return t * t * (3 - 2 * t)
}

// ----------- KOORDINATEN DES DIAGRAMMS -----------

function pxPerPm() {
    return (plot.x1 - plot.x0) / plot.rMax
}
function gx(rr) {
    return plot.x0 + rr * pxPerPm()
}
function gy(e) {
    return map(e, plot.eMax, plot.eMin, plot.yTop, plot.yBot)
}

// ----------- ELEKTRONENWOLKEN -----------

// Berechnet die Elektronendichte in einem Grafikpuffer.
// (ox, oy): linke obere Ecke des Puffers auf der Zeichenfläche
// (cx, cy): Mitte zwischen den Kernen, s: Pixel pro pm
function computeCloud(g, ox, oy, cx, cy, s, rr, alphaMax) {
    let W = g.width, H = g.height
    let z = zeta(rr)
    let z3 = z * z * z
    let w = bondWeight(rr)
    let S = overlap(rr, z)
    let k = z / a0
    let ax = -rr / 2, bx = rr / 2
    let vals = new Float32Array(W * H)
    g.loadPixels()
    for (let j = 0; j < H; j++) {
        let y = (oy + j * res - cy) / s
        let y2 = y * y
        for (let i = 0; i < W; i++) {
            let x = (ox + i * res - cx) / s
            let a = Math.exp(-k * Math.sqrt((x - ax) * (x - ax) + y2))
            let b = Math.exp(-k * Math.sqrt((x - bx) * (x - bx) + y2))
            let atoms = a * a + b * b
            let pair = (a + b) * (a + b) / (1 + S)
            let rho = z3 * ((1 - w) * atoms + w * pair)
            vals[j * W + i] = rho
            let idx = 4 * (j * W + i)
            g.pixels[idx] = 102
            g.pixels[idx + 1] = 153
            g.pixels[idx + 2] = 204
            g.pixels[idx + 3] = alphaMax * (1 - Math.exp(-2.2 * rho))
        }
    }
    g.updatePixels()
    return {vals: vals, W: W, H: H, ox: ox, oy: oy}
}

// Höhenlinien gleicher Dichte (Marching Squares)
function contour(field, level) {
    let {vals, W, H, ox, oy} = field
    let segs = []
    let t = (va, vb) => (level - va) / (vb - va)
    for (let j = 0; j < H - 1; j++) {
        for (let i = 0; i < W - 1; i++) {
            let v0 = vals[j * W + i], v1 = vals[j * W + i + 1]
            let v2 = vals[(j + 1) * W + i + 1], v3 = vals[(j + 1) * W + i]
            let c = (v0 > level ? 8 : 0) | (v1 > level ? 4 : 0) | (v2 > level ? 2 : 0) | (v3 > level ? 1 : 0)
            if (c == 0 || c == 15) continue
            let T = () => [i + t(v0, v1), j]
            let R = () => [i + 1, j + t(v1, v2)]
            let B = () => [i + t(v3, v2), j + 1]
            let L = () => [i, j + t(v0, v3)]
            let pairs = {
                1: [[L, B]], 2: [[B, R]], 3: [[L, R]], 4: [[T, R]], 5: [[T, L], [B, R]],
                6: [[T, B]], 7: [[T, L]], 8: [[T, L]], 9: [[T, B]], 10: [[T, R], [L, B]],
                11: [[T, R]], 12: [[L, R]], 13: [[B, R]], 14: [[L, B]]
            }[c]
            for (let [p, q] of pairs) {
                let P = p(), Q = q()
                segs.push([ox + P[0] * res, oy + P[1] * res, ox + Q[0] * res, oy + Q[1] * res])
            }
        }
    }
    return segs
}

function drawSegments(segs) {
    for (let sg of segs) line(sg[0], sg[1], sg[2], sg[3])
}

// Wolken im Kasten oben rechts (nur neu berechnen, wenn sich r ändert)
function updateBoxCloud() {
    if (cloudCache.box && Math.abs(cloudCache.box.r - r) < 0.05) return
    let field = computeCloud(cloudBox, ab.x, ab.y, mol.cx, mol.cy, mol.s, r, 190)
    cloudCache.box = {
        r: r,
        outer: contour(field, 0.04),
        mid: contour(field, 0.12),
        inner: contour(field, 0.6)
    }
}

// Wolken im Diagramm: Kern A im Nullpunkt, Kern B bei r auf der x-Achse
function updateGraphCloud() {
    if (cloudCache.graph && Math.abs(cloudCache.graph.r - r) < 0.05) return
    let s = pxPerPm()
    let cx = gx(r / 2), cy = gy(0)
    let field = computeCloud(cloudGraph, gb.x, gb.y, cx, cy, s, r, 100)
    cloudCache.graph = {r: r, mid: contour(field, 0.12)}
}

// Kerne und Elektronen. s: Pixel pro pm
function drawParticles(cx, cy, s, dotScale) {
    let w = bondWeight(r)
    let t = millis() / 1000
    let ax = cx - r / 2 * s, bx = cx + r / 2 * s

    // Elektronen: getrennt je bei «ihrem» Kern, gebunden als Paar in der Mitte
    let jit = (seed) => (noise(t * 0.6 + seed) - 0.5) * 0.35 * a0 * s
    let e1 = {
        x: lerp(ax - 0.3 * a0 * s, cx, w) + jit(1),
        y: cy + lerp(-0.5 * a0 * s, -0.2 * a0 * s, w) + jit(2)
    }
    let e2 = {
        x: lerp(bx + 0.3 * a0 * s, cx, w) + jit(3),
        y: cy + lerp(0.5 * a0 * s, 0.2 * a0 * s, w) + jit(4)
    }

    noStroke()
    fill(lightRed)
    circle(ax, cy, 10 * dotScale)
    circle(bx, cy, 10 * dotScale)
    fill(paleBlue)
    circle(e1.x, e1.y, 7 * dotScale)
    circle(e2.x, e2.y, 7 * dotScale)
}

// ----------- ZEICHENHILFEN -----------

function arrowHead(x, y, angle, size) {
    push()
    translate(x, y)
    rotate(angle)
    triangle(0, 0, -size, -size * 0.55, -size, size * 0.55)
    pop()
}

function signed(n) {
    n = Math.round(n)
    if (n > 0) return "+" + n
    if (n < 0) return "−" + Math.abs(n)
    return "0"
}

// Text mit *fett* und tiefgestellten Indizes (E_kin) – zerlegt ein Wort in Teile
function parseWord(word, st) {
    let runs = []
    let cur = ""
    let flush = () => { if (cur != "") runs.push({t: cur, bold: st.bold, sub: false}); cur = "" }
    for (let i = 0; i < word.length; i++) {
        let ch = word[i]
        if (ch == "*") { flush(); st.bold = !st.bold; continue }
        if (ch == "_") {
            flush()
            let sub = ""
            while (i + 1 < word.length && /[a-zäöü]/i.test(word[i + 1])) sub += word[++i]
            runs.push({t: sub, bold: st.bold, sub: true})
            continue
        }
        cur += ch
    }
    flush()
    return runs
}

function runWidth(run, size) {
    textStyle(run.bold ? BOLD : NORMAL)
    textSize(run.sub ? size * 0.72 : size)
    return textWidth(run.t)
}

function drawRich(str, x, y, maxW, size, leading) {
    textAlign(LEFT)
    let yy = y
    let st = {bold: false}
    for (let para of str.replace(/­/g, "").split("\n")) {
        let words = para.split(" ").filter(w => w != "").map(w => {
            let runs = parseWord(w, st)
            return {runs: runs, w: runs.reduce((s, rn) => s + runWidth(rn, size), 0)}
        })
        textStyle(NORMAL)
        textSize(size)
        let space = textWidth(" ")
        let lines = [[]], lw = 0
        for (let wd of words) {
            let cur = lines[lines.length - 1]
            if (cur.length > 0 && lw + space + wd.w > maxW) {
                lines.push([wd])
                lw = wd.w
            } else {
                lw += (cur.length > 0 ? space : 0) + wd.w
                cur.push(wd)
            }
        }
        for (let ln of lines) {
            let xx = x
            for (let wd of ln) {
                for (let rn of wd.runs) {
                    let rw = runWidth(rn, size)
                    text(rn.t, xx, yy + (rn.sub ? size * 0.28 : 0))
                    xx += rw
                }
                xx += space
            }
            yy += leading
        }
        yy += leading * 0.45
    }
    textStyle(NORMAL)
    return yy - y
}

// ----------- STEUERUNG -----------

function goTo(target) {
    let d = Math.abs(target - r)
    anim = {from: r, to: target, t0: millis(), dur: 400 + d * 5}
    vr = 0
}

function goToState(n) {
    goTo(states[n - 1].r)
}

function updateAnimation() {
    if (anim != null) {
        let t = constrain((millis() - anim.t0) / anim.dur, 0, 1)
        let e = 0.5 - 0.5 * Math.cos(Math.PI * t)
        r = lerp(anim.from, anim.to, e)
        if (t >= 1) anim = null
    }
}

// Ziel-Abstand aus der Mausposition
function mouseToR(mx) {
    if (drag.mode == "graph") return (mx - plot.x0) / pxPerPm()
    return drag.side * 2 * (mx - mol.cx) / mol.s
}

// Solange gezogen wird: Die Maus zieht wie eine Feder am Atom,
// gleichzeitig wirkt die Kraft zwischen den Atomen (−dE/dr).
function updateDrag(mx) {
    if (drag == null) return
    let target = mouseToR(mx) + drag.offset
    let steps = 20, dt = 1 / steps
    for (let i = 0; i < steps; i++) {
        let acc = springK * (target - r) - forceScale * slope(r) - damping * vr
        vr += acc * dt
        r += vr * dt
        if (r < rMin) { r = rMin; vr = 0 }
        if (r > rLimit) { r = rLimit; vr = 0 }
    }
}

// ----------- MOUSE FUNCTIONS -----------
// Touch wird von p5 automatisch auf diese Funktionen umgeleitet.
function mousePressed() {
    let mx = mouseX / scaleFactor
    let my = mouseY / scaleFactor

    for (let b of stepButtons) {
        if (b.contains(mx, my)) {
            goToState(b.state.n)
            return false
        }
    }
    if (atomsButton.contains(mx, my)) {
        showAtomsInGraph = !showAtomsInGraph
        return false
    }

    let hit = hitTest(mx, my)
    if (hit != null) {
        anim = null
        vr = 0
        drag = hit
        drag.offset = r - mouseToR(mx)
        return false
    }
}

function mouseReleased() {
    if (drag != null) {
        drag = null
        vr = 0
        return false
    }
}

// Was liegt unter der Maus? Punkt/Atom im Diagramm oder Atom im Kasten
function hitTest(mx, my) {
    if (dist(mx, my, gx(r), gy(energy(r))) < 22) return {mode: "graph"}
    if (showAtomsInGraph && dist(mx, my, gx(r), gy(0)) < 26) return {mode: "graph"}

    let ax = mol.cx - r / 2 * mol.s, bx = mol.cx + r / 2 * mol.s
    let dA = dist(mx, my, ax, mol.cy), dB = dist(mx, my, bx, mol.cy)
    if (Math.min(dA, dB) < 34) {
        let side = dB < dA ? 1 : (dA < dB ? -1 : (mx >= mol.cx ? 1 : -1))
        return {mode: "box", side: side}
    }
    return null
}

// ----------- P5 SETUP  -----------
function setup() {

    textFont('Open Sans')

    // create P5 canvas
    createStageCanvas(canvasWidth, canvasHeight)

    cloudBox = createGraphics(Math.ceil(ab.w / res), Math.ceil(ab.h / res))
    cloudBox.pixelDensity(1)
    cloudGraph = createGraphics(Math.ceil(gb.w / res), Math.ceil(gb.h / res))
    cloudGraph.pixelDensity(1)

    for (let s of states) stepButtons.push(new StepButton(s))

    atomsButton = new TextButton("H-ATOME IM DIAGRAMM ZEIGEN",
        gb.x, bt.y, bt.w, bt.h, () => showAtomsInGraph)

    r = states[0].r
} // END OF SETUP

// ----------- P5 DRAW LOOP  -----------
function draw() {

    // Zeichenfläche an den freien Platz anpassen (siehe sidebar.js)
    scaleFactor = fitCanvas(canvasWidth, canvasHeight)
    scale(scaleFactor)
    let mx = mouseX / scaleFactor
    let my = mouseY / scaleFactor

    updateAnimation()
    updateDrag(mx)

    // -----------  GRAPHIKELEMENTE  -----------
    background(colBG)

    // Surrounding Rectangle
    stroke(255)
    strokeWeight(1)
    noFill()
    setLineDash([1, 2])
    rect(0, 0, canvasWidth, canvasHeight)

    drawGraph(mx, my)
    drawMoleculeBox(mx, my)
    drawStateBox()

    atomsButton.show(mx, my)

    // Cursor
    let cursorType = ARROW
    if (drag != null) cursorType = "grabbing"
    else if (hitTest(mx, my) != null) cursorType = "grab"
    for (let b of stepButtons.concat([atomsButton])) {
        if (b.contains(mx, my)) cursorType = HAND
    }
    cursor(cursorType)

} // END OF DRAW LOOP

// ----------- GROSSER KASTEN: ENERGIE-ABSTANDS-KURVE -----------

function drawGraph(mx, my) {
    noStroke()
    fill(colLine)
    textAlign(CENTER)
    textStyle(NORMAL)
    textSize(txt.heading)
    text("ENERGIE UND ABSTAND", gb.x + gb.w / 2, 40)

    stroke(colLine)
    strokeWeight(1)
    setLineDash([1, 2])
    noFill()
    rect(gb.x, gb.y, gb.w, gb.h)

    let y0 = gy(0)

    // H-Atome auf der x-Achse
    if (showAtomsInGraph) {
        updateGraphCloud()
        image(cloudGraph, gb.x, gb.y, cloudGraph.width * res, cloudGraph.height * res)
        stroke(lightBlue)
        strokeWeight(1)
        setLineDash([])
        drawSegments(cloudCache.graph.mid)
    }

    // Hilfslinien
    stroke(darkGrey)
    strokeWeight(1)
    setLineDash([1, 4])
    for (let rr = 100; rr <= 300; rr += 100) line(gx(rr), plot.yTop, gx(rr), plot.yBot)
    for (let e = -400; e <= 400; e += 200) if (e != 0) line(plot.x0, gy(e), plot.x1, gy(e))

    // Achsen
    setLineDash([])
    stroke(colLine)
    strokeWeight(1.5)
    line(plot.x0, plot.yBot, plot.x0, plot.yTop - 10)
    line(plot.x0, y0, plot.x1 + 10, y0)
    noStroke()
    fill(colLine)
    arrowHead(plot.x0, plot.yTop - 14, -HALF_PI, 9)
    arrowHead(plot.x1 + 14, y0, 0, 9)

    textSize(txt.body)
    textAlign(LEFT)
    text("E in kJ/mol", plot.x0 + 12, plot.yTop - 6)
    textAlign(RIGHT)
    text("r in pm", plot.x1 + 14, y0 + 22)

    // Beschriftung der Achsen
    fill(lightGrey)
    textSize(11)
    textAlign(CENTER)
    for (let rr = 100; rr <= 300; rr += 100) {
        stroke(colLine); strokeWeight(1.5); line(gx(rr), y0 - 4, gx(rr), y0 + 4); noStroke()
        text(rr, gx(rr), y0 - 9)
    }
    textAlign(RIGHT)
    for (let e = -400; e <= 400; e += 200) {
        stroke(colLine); strokeWeight(1.5); line(plot.x0 - 4, gy(e), plot.x0 + 4, gy(e)); noStroke()
        text(e == 0 ? "0" : signed(e), plot.x0 - 9, gy(e) + 4)
    }

    // Minimum: Bindungslänge und Bindungsenergie
    stroke(darkGrey)
    strokeWeight(1)
    setLineDash([4, 4])
    line(gx(re), gy(-De), gx(re), y0)
    line(plot.x0, gy(-De), gx(re), gy(-De))
    setLineDash([])
    noStroke()
    fill(darkGrey)
    textSize(11)
    textAlign(RIGHT)
    text("−436", plot.x0 - 9, gy(-De) + 4)
    textAlign(CENTER)
    text("74", gx(re), y0 - 9)

    // Kurve
    noFill()
    stroke(colLine)
    strokeWeight(2)
    beginShape()
    for (let rr = 20; rr <= plot.rMax; rr += 1) {
        let e = energy(rr)
        if (e > plot.eMax + 15) continue   // oben abschneiden, die Kurve geht steil weiter
        vertex(gx(rr), gy(e))
    }
    endShape()

    // Kerne und Elektronen im Diagramm
    if (showAtomsInGraph) {
        drawParticles(gx(r / 2), y0, pxPerPm(), 0.9)
    }

    // Nummern 1–4
    let st = currentState(r)
    for (let b of stepButtons) b.show(mx, my, b.state.n == st)

    // Punkt auf der Kurve
    let px = gx(r), py = gy(energy(r))
    stroke(lightYellow)
    strokeWeight(1)
    setLineDash([2, 3])
    line(px, py, px, y0)
    setLineDash([])

    // Hinweis: Punkt lässt sich verschieben (Doppelpfeil parallel zur Kurve)
    if (drag == null && anim == null) {
        let ang = Math.atan2(gy(energy(r + 1)) - gy(energy(r - 1)), gx(r + 1) - gx(r - 1))
        push()
        translate(px, py)
        rotate(ang)
        translate(0, Math.abs(r - re) < 25 ? -22 : 22)   // beim Minimum oberhalb, sonst unterhalb
        stroke(lightYellow)
        strokeWeight(1.5)
        line(-24, 0, 24, 0)
        noStroke()
        fill(lightYellow)
        arrowHead(28, 0, 0, 7)
        arrowHead(-28, 0, PI, 7)
        pop()
    }

    // Beim Ziehen: Verbindung zur Maus («Feder»)
    if (drag != null && drag.mode == "graph") {
        stroke(colLine)
        strokeWeight(1)
        setLineDash([3, 4])
        line(px, py, mx, my)
        setLineDash([])
    }

    let hover = drag == null && dist(mx, my, px, py) < 22
    stroke(colBG)
    strokeWeight(2)
    fill(lightYellow)
    circle(px, py, drag != null || hover ? 20 : 16)

    // Ablesewerte
    noStroke()
    fill(lightYellow)
    textSize(txt.body)
    textAlign(RIGHT)
    text("r = " + Math.round(r) + " pm     E = " + signed(energy(r)) + " kJ/mol",
        gb.x + gb.w - 15, gb.y + 22)
}

// ----------- KASTEN OBEN RECHTS: ELEKTRONENWOLKEN -----------

function drawMoleculeBox(mx, my) {
    noStroke()
    fill(colLine)
    textAlign(CENTER)
    textStyle(NORMAL)
    textSize(txt.heading)
    text("ELEKTRONENWOLKEN", ab.x + ab.w / 2, 40)

    stroke(colLine)
    strokeWeight(1)
    setLineDash([1, 2])
    noFill()
    rect(ab.x, ab.y, ab.w, ab.h)
    setLineDash([])

    // Wolken und Höhenlinien gleicher Elektronendichte
    updateBoxCloud()
    image(cloudBox, ab.x, ab.y, cloudBox.width * res, cloudBox.height * res)
    noFill()
    strokeWeight(1)
    stroke(102, 153, 204, 110)
    drawSegments(cloudCache.box.outer)
    stroke(102, 153, 204, 200)
    drawSegments(cloudCache.box.mid)
    stroke(paleBlue)
    drawSegments(cloudCache.box.inner)

    drawParticles(mol.cx, mol.cy, mol.s, 1)

    let ax = mol.cx - r / 2 * mol.s, bx = mol.cx + r / 2 * mol.s

    // Kraft zwischen den Atomen
    let F = slope(r)    // > 0: Anziehung
    let L = 14 * Math.log(1 + Math.abs(F) / 0.3)
    let showForce = L > 14
    if (showForce) {
        let dir = F > 0 ? 1 : -1      // +1: Pfeil von A nach rechts (zu B hin)
        stroke(lightYellow)
        strokeWeight(2.5)
        line(ax + dir * 7, mol.cy, ax + dir * (7 + L), mol.cy)
        line(bx - dir * 7, mol.cy, bx - dir * (7 + L), mol.cy)
        noStroke()
        fill(lightYellow)
        arrowHead(ax + dir * (L + 10), mol.cy, dir > 0 ? 0 : PI, 9)
        arrowHead(bx - dir * (L + 10), mol.cy, dir > 0 ? PI : 0, 9)
    }
    noStroke()
    textSize(11)
    textAlign(LEFT)
    if (showForce) {
        fill(lightYellow)
        text(F > 0 ? "KRAFT: ANZIEHUNG" : "KRAFT: ABSTOSSUNG", ab.x + 12, ab.y + 20)
    } else {
        fill(darkGrey)
        text(r > re + 30 ? "KAUM KRAFT" : "KRÄFTE IM GLEICHGEWICHT", ab.x + 12, ab.y + 20)
    }

    // Beim Ziehen: Verbindung zur Maus («Feder»)
    if (drag != null && drag.mode == "box") {
        stroke(colLine)
        strokeWeight(1)
        setLineDash([3, 4])
        line(drag.side > 0 ? bx : ax, mol.cy, mx, my)
        setLineDash([])
    }

    // Abstand als Massstab (Doppelpfeil)
    let ly = mol.cy + 85
    stroke(lightGrey)
    strokeWeight(1)
    line(ax, ly - 5, ax, ly + 5)
    line(bx, ly - 5, bx, ly + 5)
    if (bx - ax > 14) {
        line(ax + 2, ly, bx - 2, ly)
        noStroke()
        fill(lightGrey)
        arrowHead(ax + 1, ly, PI, 6)
        arrowHead(bx - 1, ly, 0, 6)
    }
    noStroke()
    fill(lightGrey)
    textAlign(CENTER)
    textSize(11)
    text("r = " + Math.round(r) + " pm", mol.cx, ly + 18)

    // Beschriftung des Zustands
    fill(colLine)
    textSize(txt.body)
    text(boxCaptions[currentState(r) - 1], mol.cx, ab.y + ab.h - 14)

    // Legende
    textSize(10)
    textAlign(LEFT)
    let lx = ab.x + ab.w - 72, ly2 = ab.y + ab.h - 33
    fill(lightRed)
    circle(lx, ly2 - 4, 8)
    text("Kern", lx + 10, ly2)
    fill(paleBlue)
    circle(lx, ly2 + 11, 6)
    text("Elektron", lx + 10, ly2 + 15)
}

// ----------- KASTEN UNTEN RECHTS: ZUSTÄNDE -----------

function drawStateBox() {
    let st = currentState(r)

    noStroke()
    fill(colLine)
    textAlign(CENTER)
    textStyle(NORMAL)
    textSize(txt.heading)
    text("ZUSTAND", tb.x + tb.w / 2, tb.y - 15)

    stroke(colLine)
    strokeWeight(1)
    setLineDash([1, 2])
    noFill()
    rect(tb.x, tb.y, tb.w, tb.h)
    setLineDash([])

    // Titel mit Nummer
    let pad = 16
    stroke(lightYellow)
    strokeWeight(1)
    fill(darkYellow)
    rect(tb.x + pad, tb.y + pad, 26, 26)
    noStroke()
    fill(colLine)
    textStyle(BOLD)
    textSize(14)
    text(st, tb.x + pad + 13, tb.y + pad + 18)
    textAlign(LEFT)
    textSize(16)
    text(states[st - 1].title, tb.x + pad + 38, tb.y + pad + 19)
    textStyle(NORMAL)

    // Beschreibung
    let t = stateTexts[st - 1]
    let w = tb.w - 2 * pad
    fill(colLine)
    let y = tb.y + 66
    y += drawRich(t.intro, tb.x + pad, y, w, 12, 16.5) + 4

    // Was mit den Energien passiert
    let rows = [
        {label: "Potenzielle Energie E_p", text: t.ep, c: colEp},
        {label: "Kinetische Energie E_k", text: t.ek, c: colEk},
        {label: "Gesamtenergie E_gesamt", text: t.eges, c: colEgesamt}
    ]
    for (let row of rows) {
        let y0 = y
        noStroke()
        fill(row.c)
        drawRich("*" + row.label + "*", tb.x + pad + 12, y, w - 12, 12, 16.5)
        fill(colLine)
        y += 17
        y += drawRich(row.text, tb.x + pad + 12, y, w - 12, 12, 16.5)
        // farbiger Strich links neben dem Abschnitt
        stroke(row.c)
        strokeWeight(2)
        line(tb.x + pad, y0 - 11, tb.x + pad, y - 12)
        y += 4
    }
}
