/* ==========================================================================
   SEITENLEISTE – in allen Bausteinen identisch
   --------------------------------------------------------------------------
   • Button ☰ / ✖ klappt die Seitenleiste ein und aus.
   • Soll eine Anwendung mit eingeklappter Seitenleiste starten:
     im index.html <body class="collapsed"> setzen.
   • Auf schmalen Bildschirmen (≤ 760px) liegt die Seitenleiste oberhalb des
     Inhalts, die Seite scrollt dann vertikal (siehe style.css).
   ========================================================================== */

const sidebarPanel  = document.getElementById('panel');
const sidebarToggle = document.getElementById('toggle');

function setCollapsed(collapsed) {
    document.body.classList.toggle('collapsed', collapsed);
    sidebarToggle.textContent = collapsed ? '☰' : '✖';
    sidebarToggle.setAttribute('aria-expanded', String(!collapsed));
}

sidebarToggle.addEventListener('click', () => {
    setCollapsed(!document.body.classList.contains('collapsed'));
});
setCollapsed(document.body.classList.contains('collapsed'));


/* ==========================================================================
   HILFSFUNKTIONEN FÜR p5-ANWENDUNGEN
   --------------------------------------------------------------------------
   Gezeichnet wird weiterhin in einem festen Koordinatensystem
   (canvasWidth × canvasHeight). Die Zeichenfläche wird so gross gemacht,
   wie im Hauptbereich (#main) Platz ist, und scale() rechnet das um.
   Mauskoordinaten im festen System: mouseX / scaleFactor, mouseY / scaleFactor
   ========================================================================== */

const STACKED_LAYOUT = '(max-width: 760px)';   // muss zu style.css passen

// In setup() statt createCanvas() verwenden
function createStageCanvas(cw, ch) {
    const c = createCanvas(cw, ch);
    c.parent('main');
    // Beim Ziehen auf der Zeichenfläche nicht die Seite scrollen –
    // ausserhalb der Zeichenfläche bleibt Scrollen (Mobile) möglich.
    c.elt.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
    return c;
}

// Am Anfang von draw() aufrufen; gibt den Skalierungsfaktor zurück
function fitCanvas(cw, ch) {
    const main = document.getElementById('main');
    const cs = getComputedStyle(main);
    const w = main.clientWidth  - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const h = main.clientHeight - parseFloat(cs.paddingTop)  - parseFloat(cs.paddingBottom);

    // Untereinander (Mobile): volle Breite nutzen, Höhe ergibt sich daraus.
    // Nebeneinander (Desktop): so gross wie möglich, ohne abzuschneiden.
    const stacked = window.matchMedia(STACKED_LAYOUT).matches;
    const s = Math.max(0.05, stacked ? w / cw : Math.min(w / cw, h / ch));

    const W = Math.floor(cw * s), H = Math.floor(ch * s);
    if (W !== width || H !== height) resizeCanvas(W, H);
    return s;
}
