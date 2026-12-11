// Nummern 1–4 im Diagramm: springen zum entsprechenden Zustand
class StepButton {
    constructor(state) {
        this.state = state,
        this.size = 28
    }
    get x() { return gx(this.state.label.r) - this.size / 2 }
    get y() { return gy(this.state.label.e) - this.size / 2 }

    show(mx, my, active) {
        let mOver = this.contains(mx, my)
        setLineDash([])
        strokeWeight(1)
        stroke(lightYellow)
        if (active || mOver) fill(darkYellow)
        else fill(colBG)
        rect(this.x, this.y, this.size, this.size)
        noStroke()
        fill(active || mOver ? colLine : lightYellow)
        textAlign(CENTER)
        textStyle(active ? BOLD : NORMAL)
        textSize(15)
        text(this.state.n, this.x + this.size / 2, this.y + this.size / 2 + 5)
        textStyle(NORMAL)
    }
    contains(mx, my) {
        return mx > this.x && mx < this.x + this.size && my > this.y && my < this.y + this.size
    }
}

// Einfacher Text-Button; mit isActive() wird er zum Umschalter
class TextButton {
    constructor(label, x, y, w, h, isActive) {
        this.label = label,       // Text oder Funktion, die den Text zurückgibt
        this.x = x,
        this.y = y,
        this.w = w,
        this.h = h,
        this.isActive = isActive
    }
    show(mx, my) {
        let mOver = this.contains(mx, my)
        let active = this.isActive ? this.isActive() : false
        setLineDash([])
        strokeWeight(1)
        stroke(lightGrey)
        if (active) fill(colLine)
        else if (mOver) fill(darkGrey)
        else noFill()
        rect(this.x, this.y, this.w, this.h)
        noStroke()
        if (active) fill(colBG)
        else fill(mOver ? colLine : lightGrey)
        textAlign(CENTER)
        textStyle(NORMAL)
        textSize(txt.body)
        let label = typeof this.label == "function" ? this.label() : this.label
        text(label, this.x + this.w / 2, this.y + this.h / 2 + 4)
    }
    contains(mx, my) {
        return mx > this.x && mx < this.x + this.w && my > this.y && my < this.y + this.h
    }
}
