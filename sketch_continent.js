const PX_ATLETA = 0.5; // altezza di 1 atleta
const NOME_PIU_LUNGO = "Bosnia and Herzegovina"; //nazione con nome più lungo

let scorri = 0; // di quanti pixel scende il grafico con la rotella

let tabella;

let parametri;
let continenteDa;
let continenteA;

let flussi = {}; // flussi[paeseNascita][paeseGara] = numero di atleti
let paesiSx = []; // paesi di nascita in ordine (dal più grande)
let paesiDx = []; // paesi di gara in ordine
let totSx = {};
let totDx = {};
let totale = 0;
let colonnaSx = {}; // { u1, u2 } per ogni paese a sinistra
let colonnaDx = {};
let nastri = [];

//bordo sfumato
function disegnaBordoSfumatoBasso(m) {
  const altezzaBordo = 50; //altezza della sfumatura
  const yInizio = m.yBottom - altezzaBordo;
  const yFine = m.yBottom + m.dimTesto;

  const ctx = drawingContext;
  const grad = ctx.createLinearGradient(0, yInizio, 0, yFine);

  grad.addColorStop(0, "rgba(25, 10, 50, 0)"); //opacità zero, trasparente
  grad.addColorStop(0.8, "rgba(25, 10, 50, 0.85)"); //regolazione delle sfumatura intermedia
  grad.addColorStop(1, "rgba(25, 10, 50, 1)"); //opacità 1, come colore dello sfondo

  ctx.save();
  ctx.fillStyle = grad; //colore come gradiente
  ctx.fillRect(0, yInizio, width, yFine - yInizio); //rettangolo che contiene la sfumatura
  ctx.restore();
}

async function setup() {
  parametri = getURLParams();
  continenteDa = parametri.da || getItem("flussoDa");
  continenteA = parametri.a || getItem("flussoA");

  if (parametri.da) storeItem("flussoDa", parametri.da);
  if (parametri.a) storeItem("flussoA", parametri.a);

  createCanvas(windowWidth, windowHeight);
  tabella = await loadTable("assets/olympic.csv", ",", true);
  calcolaRigheUniche(tabella);
  workSans = await loadFont("assets/WorkSans-Bold.ttf");
  fontTitolo = await loadFont("assets/MontserratAlternates-Bold.ttf");

  const annoSalvato = parametri.anno || getItem("anno");
  if (parametri.anno) storeItem("anno", parametri.anno);
  if (ANNI.some((a) => a.anno === annoSalvato)) annoScelto = annoSalvato;

  calcolaAnniDisattivi();
  if (anniDisattivi.includes(annoScelto)) {
    const primo = ANNI.find((a) => !anniDisattivi.includes(a.anno));
    if (primo) annoScelto = primo.anno;
  }

  aggiornaDati();
}

// per ogni edizione controllo se esiste almeno una coppia di paesi con minimo 2 atleti
function calcolaAnniDisattivi() {
  anniDisattivi = [];
  if (!continenteDa || !continenteA) return;

  for (const a of ANNI) {
    const conteggio = {};
    let trovato = false;

    for (const i of righeUniche) {
      if (tabella.getString(i, "year") !== a.anno) continue;
      if (tabella.getString(i, "continent_ origin") !== continenteDa) continue;
      if (tabella.getString(i, "continent_ destination") !== continenteA) continue;

      let paeseNascita = tabella.getString(i, "birth_country_full");
      const paeseGara = tabella.getString(i, "gapminder_countryname");
      if (STESSO_PAESE[paeseNascita]) paeseNascita = STESSO_PAESE[paeseNascita];
      if (paeseNascita === "" || paeseGara === "") continue;
      if (paeseNascita === paeseGara) continue;

      const coppia = paeseNascita + "|" + paeseGara;
      conteggio[coppia] = (conteggio[coppia] || 0) + 1;
      if (conteggio[coppia] >= MIN_ATLETI) {
        trovato = true;
        break;
      }
    }

    if (!trovato) anniDisattivi.push(a.anno);
  }
}

// da ricorrenti.js quando clicco un anno
function aggiornaDati() {
  if (!continenteDa || !continenteA) return;
  contaFlussi();
  scorri = 0;
}

function contaFlussi() {
  const conteggio = {};

  for (const i of righeUniche) {
    if (tabella.getString(i, "year") !== annoScelto) continue;
    if (tabella.getString(i, "continent_ origin") !== continenteDa) continue;
    if (tabella.getString(i, "continent_ destination") !== continenteA) continue;

    let paeseNascita = tabella.getString(i, "birth_country_full");
    const paeseGara = tabella.getString(i, "gapminder_countryname");
    if (STESSO_PAESE[paeseNascita]) paeseNascita = STESSO_PAESE[paeseNascita];
    if (paeseNascita === "" || paeseGara === "") continue;
    if (paeseNascita === paeseGara) continue;

    const coppia = paeseNascita + "|" + paeseGara;
    conteggio[coppia] = (conteggio[coppia] || 0) + 1;
  }

  flussi = {};
  totSx = {};
  totDx = {};
  totale = 0;
  for (const coppia in conteggio) {
    const [sx, dx] = coppia.split("|");
    const valore = conteggio[coppia];
    if (valore < MIN_ATLETI) continue;
    if (!flussi[sx]) flussi[sx] = {};
    flussi[sx][dx] = (flussi[sx][dx] || 0) + valore;
    totSx[sx] = (totSx[sx] || 0) + valore;
    totDx[dx] = (totDx[dx] || 0) + valore;
    totale += valore;
  }

  paesiSx = ordina(totSx);
  paesiDx = ordina(totDx);
}

// dal più grande al più piccolo
function ordina(totali) {
  return Object.keys(totali).sort((a, b) => totali[b] - totali[a]);
}

// ogni paese ha una y di inizio (u1) e di fine (u2) in pixel
function calcolaColonne(m) {
  colonnaSx = segmenti(paesiSx, totSx, m);
  colonnaDx = segmenti(paesiDx, totDx, m);
}

function segmenti(paesi, totali, m) {
  const risultato = {};
  let u = 0;
  for (const p of paesi) {
    const l = totali[p] * m.pxAtleta;
    risultato[p] = { u1: u, u2: u + l };
    u += l + m.gap;
  }
  return risultato;
}

// altezza totale di una colonna (paesi + spazi), serve per sapere quanto si può scorrere
function altezzaColonna(paesi, m) {
  return totale * m.pxAtleta + max(0, paesi.length - 1) * m.gap;
}

// larghezza del nome più lungo
function larghezzaNomi(paesi, continente, m) {
  let massimo = 0;
  textFont("Trebuchet MS");
  textSize(m.dimTesto);
  for (const p of paesi) massimo = max(massimo, textWidth(p));

  textFont(workSans);
  textSize(griglia().h * 0.4);
  massimo = max(massimo, textWidth(continente));
  return massimo;
}

// controllo dove finisce il nastro prima e quello successivo lo scrivo dopo
function calcolaNastri(m) {
  nastri = [];
  const usatoSx = {};
  const usatoDx = {};
  for (const p of paesiSx) usatoSx[p] = colonnaSx[p].u1;
  for (const p of paesiDx) usatoDx[p] = colonnaDx[p].u1;

  for (const sx of paesiSx) {
    for (const dx of paesiDx) {
      const valore = (flussi[sx] && flussi[sx][dx]) || 0;
      if (valore === 0) continue;
      const l = valore * m.pxAtleta;

      nastri.push({
        da: sx,
        a: dx,
        valore,
        u1: usatoSx[sx],
        u2: usatoSx[sx] + l,
        v1: usatoDx[dx],
        v2: usatoDx[dx] + l,
      });

      usatoSx[sx] += l;
      usatoDx[dx] += l;
    }
  }
}

// posizione del grafico
function misure() {
  const r = min(width, height) * 0.35;
  const { margine, h } = griglia();
  const yBottoni = height - margine * 0.5 - h;

  const m = {
    yTop: height * 0.3,
    yBottom: yBottoni - 16,
    spessore: r * 0.05,
    distacco: r * 0.025,
    dimTesto: 20,
  };
  m.gap = m.dimTesto * 0.9;
  m.pxAtleta = height * 0.01;

  const spazioTesto = m.dimTesto * 2;
  // grafico centrato, prende il nome più lingo
  textFont("Trebuchet MS");
  textSize(m.dimTesto);
  const nomi = textWidth(NOME_PIU_LUNGO);
  m.xSx = margine + nomi + spazioTesto + m.spessore;
  m.xDx = width - margine - nomi - spazioTesto - m.spessore;
  return m;
}

function draw() {
  background(BG);
  if (gestisciSchermoPiccolo()) return;
  if (!tabella) return;
  if (!continenteDa || !continenteA) return;

  disegnaNav();
  disegnaBreadCrumb();
  disegnaTitolo();

  const m = misure();

  noStroke();
  fill(255);
  textFont(workSans);
  textSize(m.dimTesto * 1.3);
  textAlign(RIGHT, CENTER);
  text(continenteDa, m.xSx - m.spessore - m.dimTesto * 2, m.yTop - m.dimTesto * 2.5);
  textAlign(LEFT, CENTER);
  text(continenteA, m.xDx + m.spessore + m.dimTesto * 2, m.yTop - m.dimTesto * 2.5);

  calcolaColonne(m);
  calcolaNastri(m);

  const altezza = max(altezzaColonna(paesiSx, m), altezzaColonna(paesiDx, m));
  const scorriMax = max(0, altezza - (m.yBottom - m.yTop));
  scorri = constrain(scorri, 0, scorriMax);

  const dentroFinestra = mouseY > m.yTop && mouseY < m.yBottom;
  nastroPaeseSopra = null;
  for (const n of nastri) {
    n.punti = puntiNastro(n, m);
    if (dentroFinestra && dentroForma(mouseX, mouseY, n.punti)) nastroPaeseSopra = n;
  }

  push();
  drawingContext.save();
  drawingContext.beginPath();
  drawingContext.rect(0, m.yTop - m.dimTesto, width, m.yBottom - m.yTop + m.dimTesto * 2);
  drawingContext.clip();

  for (const n of nastri) {
    let opacita = 150;
    if (nastroPaeseSopra === n) opacita = 255;
    else if (nastroPaeseSopra) opacita = 100;
    disegnaNastro(n.punti, COLORI[continenteDa], opacita);
  }

  for (const p of paesiSx) disegnaBarra("sinistra", colonnaSx[p], p, m);
  for (const p of paesiDx) disegnaBarra("destra", colonnaDx[p], p, m);

  drawingContext.restore();
  pop();

  disegnaBordoSfumatoBasso(m);

  if (scorriMax > 0) disegnaBarraScorrimento(m, altezza, scorriMax);

  disegnaBottoni();

  if (nastroPaeseSopra) {
    disegnaInfo(nastroPaeseSopra, m);
    cursor(HAND);
  } else {
    cursor(ARROW);
  }
}

// scorrimento solo del grafico
function mouseWheel(event) {
  scorri += event.delta;
  return false;
}

// barra di scorrimento
function disegnaBarraScorrimento(m, altezza, scorriMax) {
  const x = width * 0.97;
  const hFinestra = m.yBottom - m.yTop;
  const hCursore = hFinestra * (hFinestra / altezza);
  const y = m.yTop + (hFinestra - hCursore) * (scorri / scorriMax);
  noStroke();
  fill(255, 40);
  rect(x, m.yTop, 6, hFinestra, 4);
  fill(255, 180);
  rect(x, y, 6, hCursore, 4);
}

function yColonna(u, m) {
  return m.yTop + u - scorri;
}

// rettangoli di partenza e arrivo
function disegnaBarra(lato, seg, nome, m) {
  const y1 = yColonna(seg.u1, m);
  const y2 = yColonna(seg.u2, m);
  noStroke();
  fill(lato === "sinistra" ? COLORI[continenteDa] : COLORI[continenteA]);
  if (lato === "sinistra") rect(m.xSx - m.spessore, y1 - 3, m.spessore, y2 - y1 + 5, 10);
  else rect(m.xDx, y1 - 3, m.spessore, y2 - y1 + 5, 10);
  fill(255);

  textFont("Trebuchet MS");
  textSize(m.dimTesto);
  const yTesto = (y1 + y2) / 2;
  if (lato === "sinistra") {
    textAlign(RIGHT, CENTER);
    text(nome, m.xSx - m.spessore - m.dimTesto * 2, yTesto);
  } else {
    textAlign(LEFT, CENTER);
    text(nome, m.xDx + m.spessore + m.dimTesto * 2, yTesto);
  }
}

// Bézier cubica (4 punti)
function puntoBezier(p0, p1, p2, p3, t) {
  const a = (1 - t) * (1 - t) * (1 - t);
  const b = 3 * (1 - t) * (1 - t) * t;
  const c = 3 * (1 - t) * t * t;
  const d = t * t * t;
  return {
    x: a * p0.x + b * p1.x + c * p2.x + d * p3.x,
    y: a * p0.y + b * p1.y + c * p2.y + d * p3.y,
  };
}

// disegna la curva
function curva(punti, xDa, yDa, xA, yA, passi) {
  const xMezzo = (xDa + xA) / 2;
  const p0 = { x: xDa, y: yDa };
  const p1 = { x: xMezzo, y: yDa };
  const p2 = { x: xMezzo, y: yA };
  const p3 = { x: xA, y: yA };
  for (let i = 0; i <= passi; i++) punti.push(puntoBezier(p0, p1, p2, p3, i / passi));
}

function puntiNastro(n, m) {
  const passi = 60;
  const punti = [];
  const xInizio = m.xSx + m.distacco;
  const xFine = m.xDx - m.distacco;
  curva(punti, xInizio, yColonna(n.u1, m), xFine, yColonna(n.v1, m), passi);
  curva(punti, xFine, yColonna(n.v2, m), xInizio, yColonna(n.u2, m), passi);
  return punti;
}

function disegnaNastro(punti, colore, opacita) {
  const c = color(colore);
  c.setAlpha(opacita);
  fill(c);
  noStroke();
  beginShape();
  for (const p of punti) vertex(p.x, p.y);
  endShape(CLOSE);
}

// mouse dentro al nastro
function dentroForma(x, y, punti) {
  let dentro = false;
  for (let i = 0, j = punti.length - 1; i < punti.length; j = i++) {
    const a = punti[i];
    const b = punti[j];
    const attraversa = (a.y > y) !== (b.y > y) && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x;
    if (attraversa) dentro = !dentro;
  }
  return dentro;
}

// tooltip
function disegnaInfo(n, m) {
  const dim = min(width, height) * 0.022;
  const riga1 = "from " + n.da + " to " + n.a;
  const riga2 = n.valore + " athletes";

  textFont("Trebuchet MS");
  textSize(dim);
  const w1 = textWidth(riga1);
  textSize(dim);
  const w2 = textWidth(riga2);

  const pad = dim * 0.7;
  const w = max(w1, w2) + pad * 2;
  const h = dim * 2.4 + pad * 2;
  let x = mouseX + dim;
  let y = mouseY + dim;
  if (x + w > width) x = mouseX - dim - w;
  if (y + h > height) y = mouseY - dim - h;

  fill(BG);
  stroke(255);
  strokeWeight(1.5);
  rect(x, y, w, h, dim * 0.4);

  noStroke();
  textAlign(LEFT, TOP);
  fill(255);
  textSize(dim);
  text(riga1, x + pad, y + pad);
  fill(255);
  textSize(dim);
  text(riga2, x + pad, y + pad + dim * 1.4);
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}