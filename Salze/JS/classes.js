class Card {
    constructor(key, x, y) {
        let ion = ions[key]
        this.key = key,
        this.symbol = ion.symbol,
        this.charge = ion.charge,
        this.x = x,
        this.y = y,
        this.lastX = x,
        this.lastY = y,
        this.dx = 0,
        this.dy = 0,
        this.w = unit,
        this.h = Math.abs(ion.charge) * unit,
        this.dragging = false,
        this.correct = false,
        this.counted = false
    }
    show(mOver) {
        let cols = returnColor(this.charge, this.correct)
        // Nicht eingerastete Kärtchen etwas blasser: sie zählen (noch) nicht
        let loose = !this.counted && !this.dragging
        let fillCol = color(cols[0])
        let strokeCol = color(cols[1])
        if (loose) {
            fillCol.setAlpha(120)
            strokeCol.setAlpha(170)
        }
        setLineDash([])
        strokeWeight(mOver || this.dragging ? 2 : 1)
        stroke(strokeCol)
        fill(fillCol)
        rect(this.x, this.y, this.w, this.h)

        // Einteilung: ein Abschnitt pro Ladung (Höhe = Ladung)
        let n = Math.abs(this.charge)
        let sep = color(cols[1])
        sep.setAlpha(140)
        stroke(sep)
        strokeWeight(1)
        setLineDash([2, 3])
        for (let i = 1; i < n; i++) {
            line(this.x + 4, this.y + i * unit, this.x + this.w - 4, this.y + i * unit)
        }
        setLineDash([])
        noStroke()

        // Symbol mit Ladung (in einem Abschnitt, damit keine Linie durchläuft)
        let k = Math.floor((n - 1) / 2)
        fill(colLine)
        drawIonCentered(this.symbol, this.charge, this.x + this.w / 2, this.y + k * unit + unit / 2 + 6, 16)
        textStyle(NORMAL)
    }
    contains(mx, my) {
        return mx > this.x && mx < this.x + this.w && my > this.y && my < this.y + this.h
    }
    startDrag(mx, my) {
        this.lastX = this.x
        this.lastY = this.y
        this.dx = this.x - mx
        this.dy = this.y - my
        this.dragging = true
    }
    updatePosition(mx, my) {
        if (this.dragging) {
            this.x = mx + this.dx
            this.y = my + this.dy
        }
    }
}

class SaltButton {
    constructor(salt, x, y) {
        this.salt = salt,
        this.x = x,
        this.y = y,
        this.w = sl.w,
        this.h = sl.h
    }
    show(mx, my) {
        let selected = currentSalt == this.salt
        let mOver = this.contains(mx, my)
        setLineDash([])
        strokeWeight(1)
        stroke(lightYellow)
        if (selected || mOver) {
            fill(darkYellow)
        } else {
            noFill()
        }
        rect(this.x, this.y, this.w, this.h)
        noStroke()
        fill(selected || mOver ? colLine : lightYellow)
        textAlign(LEFT)
        textStyle(selected ? BOLD : NORMAL)
        textSize(txt.body + 1)
        text(this.salt.name, this.x + 12, this.y + this.h / 2 + 5)
        textStyle(NORMAL)
        if (solved.includes(this.salt.name)) {
            fill(lightGreen)
            textAlign(RIGHT)
            textStyle(BOLD)
            text("✓", this.x + this.w - 12, this.y + this.h / 2 + 5)
            textStyle(NORMAL)
        }
    }
    contains(mx, my) {
        return mx > this.x && mx < this.x + this.w && my > this.y && my < this.y + this.h
    }
}

class IonButton {
    constructor(key, x, y) {
        this.key = key,
        this.ion = ions[key],
        this.x = x,
        this.y = y,
        this.w = ig.w,
        this.h = ig.h
    }
    show(mx, my) {
        let cols = returnColor(this.ion.charge, false)
        let mOver = this.contains(mx, my)
        setLineDash([])
        strokeWeight(1)
        stroke(cols[1])
        if (mOver) {
            fill(cols[0])
        } else {
            noFill()
        }
        rect(this.x, this.y, this.w, this.h)
        noStroke()
        fill(mOver ? colLine : cols[1])
        textAlign(LEFT)
        textStyle(NORMAL)
        textSize(14)
        text("+", this.x + 8, this.y + 18)
        drawIonCentered(this.ion.symbol, this.ion.charge, this.x + this.w / 2, this.y + 29, 20)
        textStyle(NORMAL)
        textAlign(CENTER)
        textSize(10)
        text(this.ion.name, this.x + this.w / 2, this.y + this.h - 9)
    }
    contains(mx, my) {
        return mx > this.x && mx < this.x + this.w && my > this.y && my < this.y + this.h
    }
}

class TextButton {
    constructor(label, x, y, w, h) {
        this.label = label,
        this.x = x,
        this.y = y,
        this.w = w,
        this.h = h
    }
    show(mx, my) {
        let mOver = this.contains(mx, my)
        setLineDash([])
        strokeWeight(1)
        stroke(lightGrey)
        if (mOver) {
            fill(darkGrey)
        } else {
            noFill()
        }
        rect(this.x, this.y, this.w, this.h)
        noStroke()
        fill(mOver ? colLine : lightGrey)
        textAlign(CENTER)
        textStyle(NORMAL)
        textSize(txt.body)
        text(this.label, this.x + this.w / 2, this.y + this.h / 2 + 4)
    }
    contains(mx, my) {
        return mx > this.x && mx < this.x + this.w && my > this.y && my < this.y + this.h
    }
}
