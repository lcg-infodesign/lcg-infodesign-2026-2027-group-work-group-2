// ordine dall'alto verso il basso (uguale su entrambi i lati)
const CONTINENTI = ["Americas", "Oceania", "Africa", "Asia", "Europe"];

const GAP_CENTRO = 0.20; // vuoto in alto e in basso tra i due semicerchi (radianti)
const GAP_CONTINENTI = 0.03; // spazio tra un continente e l'altro (arco)
const SOGLIA_LARGHEZZA = 1000; // se la finestra è più stretta di 1.5 volte la sua altezza, il cerchio si centra in alto

let tabella;
let flussi = {};         
let totNascita = {}; // totale per continente a sinistra
let totRappresentato = {}; // totale per continente a destra
let totale = 0; //per mantenere proporzione dei flussi
let archiSx = {}; 
let archiDx = {};
let nastri = []; 
let scorri = 0;

async function setup() {
  createCanvas(windowWidth, windowHeight);
  tabella = await loadTable("assets/olympic.csv", ",", true);
  calcolaRigheUniche(tabella);
  workSans = await loadFont("assets/WorkSans-Bold.ttf");
  fontTitolo = await loadFont("assets/MontserratAlternates-Bold.ttf");

  // se torno qui dalla pagina di un nastro, ritorno all'anno che stavo visualizzando (salvato in ricorrenti.js)
  const annoSalvato = getItem("anno");
  if (ANNI.some((a) => a.anno === annoSalvato)) annoScelto = annoSalvato;

  aggiornaDati();
}

//DA METTERE NELLA MASTRO
// ricalcola tutto per l'anno scelto: all'avvio e a ogni click
function aggiornaDati() { //ogni volta che utente filtra gli anni si aggiornano i dati
  contaFlussi();
  calcolaArchi();
  calcolaNastri();
}
//FINO A QUI

function contaFlussi() {
  // matrice 5x5 piena di zeri (5 come i continenti di partenza e di arrivo)
  for (const provenienza of CONTINENTI) {
    flussi[provenienza] = {};
    for (const arrivo of CONTINENTI) flussi[provenienza][arrivo] = 0;
    totNascita[provenienza] = 0;
    totRappresentato[provenienza] = 0;
  }
  totale = 0;

  //conto gli atleti che migrano
  const conteggio = {};
  for (const i of righeUniche) {
    if (tabella.getString(i, "year") !== annoScelto) continue;
    const provenienza = tabella.getString(i, "continent_ origin");
    const arrivo = tabella.getString(i, "continent_ destination");
    if (!CONTINENTI.includes(provenienza) || !CONTINENTI.includes(arrivo)) continue;

    //verifico di contare flussi migratori tra paesi di almeno due atleti
    let paeseNascita = tabella.getString(i, "birth_country_full");
    const paeseGara = tabella.getString(i, "gapminder_countryname");
    if (STESSO_PAESE[paeseNascita]) paeseNascita = STESSO_PAESE[paeseNascita]; 
    if (paeseNascita === "" || paeseGara === "") continue;
    if (paeseNascita === paeseGara) continue; // non è migrato

    const coppia = provenienza + "|" + arrivo + "|" + paeseNascita + "|" + paeseGara;
    conteggio[coppia] = (conteggio[coppia] || 0) + 1;
  }

  //sommo gli atleti che effettuano migrazione di ogni paese all'interno del continente
  for (const coppia in conteggio) {
    const [provenienza, arrivo] = coppia.split("|"); // mi servono solo i primi due pezzi
    const valore = conteggio[coppia];
    if (valore < MIN_ATLETI) continue; // salto flussi con solo 1 atleta

    flussi[provenienza][arrivo] += valore;
    totNascita[provenienza] += valore;
    totRappresentato[arrivo] += valore;
    totale += valore;
  }
}

function calcolaArchi() {
  // l'arco totale meno i vuoti tra i continenti
  const spazioUtile = 1 - (CONTINENTI.length - 1) * GAP_CONTINENTI;
  let uSx = 0;
  let uDx = 0;
  for (const c of CONTINENTI) {
    const lSx = (totNascita[c] / totale) * spazioUtile;
    const lDx = (totRappresentato[c] / totale) * spazioUtile;
    archiSx[c] = { u1: uSx, u2: uSx + lSx }; //u1 indica il punto di inizio dell'arco e u2 il punto di fine 
    archiDx[c] = { u1: uDx, u2: uDx + lDx }; 
    uSx += lSx + GAP_CONTINENTI; // += per indicare che si parte da quello che c'è già
    uDx += lDx + GAP_CONTINENTI; // il prossimo parte dopo questo arco + il vuoto 
  }
}

function calcolaNastri() {
  nastri = [];
  const spazioUtile = 1 - (CONTINENTI.length - 1) * GAP_CONTINENTI;

  // segnalibri: fin dove è già occupato ogni arco (partono dall'inizio dell'arco)
  const usatoSx = {};
  const usatoDx = {};
  for (const c of CONTINENTI) {
    usatoSx[c] = archiSx[c].u1;
    usatoDx[c] = archiDx[c].u1;
  }

  for (const provenienza of CONTINENTI) {
    for (const arrivo of CONTINENTI) {
      const valore = flussi[provenienza][arrivo];
      if (valore === 0) continue;
      const l = (valore / totale) * spazioUtile; // larghezza del nastro

      nastri.push({ da: provenienza, a: arrivo, valore, u1: usatoSx[provenienza], u2: usatoSx[provenienza] + l, v1: usatoDx[arrivo], v2: usatoDx[arrivo] + l,}); //push per scrivere infondo alla lista queste informazioni

      usatoSx[provenienza] += l; // sposto in giù il segnalibro a sinistra
      usatoDx[arrivo] += l;      // e quello a destra
    }
  }
}

function disegnaSfumato(yTop, yBottom, scorriMax) {
  const altezzaBordo = 50;
  const yInizio = yBottom - altezzaBordo;
  const yFine = yBottom + 20;

  const ctx = drawingContext;
  const grad = ctx.createLinearGradient(0, yInizio, 0, yFine);
  grad.addColorStop(0, "rgba(25, 10, 50, 0)");
  grad.addColorStop(0.8, "rgba(25, 10, 50, 0.85)");
  grad.addColorStop(1, "rgba(25, 10, 50, 1)");

  ctx.save();
  ctx.fillStyle = grad;
  ctx.fillRect(0, yInizio, width, yFine - yInizio);
  ctx.restore();
}

function draw() {
  background(BG);
  if (gestisciSchermoPiccolo()) return; // schermo piccolo (da ricorrenti.js)
  if (!tabella) return; // il csv si sta ancora caricando

  //da ricorrenti.js
  disegnaNav();
  disegnaBreadCrumb();
  disegnaTitolo();

  //posizione e grandezza del cerchio e dei box, tutto da disposizione()
  const L = disposizione();
  const r = L.r;
  const { margine } = griglia();
  const { yTop, yBottom } = areaGrafico();

  //punto più basso del contenuto
  const fondoCerchio = L.cy + r * 1.15 + dimTesto();
  const fondoTesto = L.testo ? L.testo.fondo : 0;
  const fineContenuto = max(fondoCerchio, fondoTesto);
  const scorriMax = L.stretto ? max(0, fineContenuto + margine * 0.5 - yBottom) : 0;
  scorri = constrain(scorri, 0, scorriMax);

  //hover nastri: mouse misurato dallo stesso centro del translate
  const mx = mouseX - L.cx;
  const my = mouseY - (L.cy - scorri);
  nastroSopra = null;
  for (const n of nastri) {
    n.punti = puntiNastro(n.u1, n.u2, n.v1, n.v2, r * 0.95);
    if (mouseY > yTop && mouseY < yBottom && dentroForma(mx, my, n.punti)) {
      nastroSopra = n;
    }
  }

  push();
  drawingContext.save();
  drawingContext.beginPath();
  drawingContext.rect(0, yTop, width, yBottom - yTop);
  drawingContext.clip();

  push();
  translate(0, -scorri);// torno alle coordinate normali (annulla il translate)
  disegnaBox(L);// i box: dopo resetMatrix e dopo aver creato L
  pop();
  
  push();
  translate(L.cx, L.cy - scorri);

  for (const n of nastri) {
    let opacita = 150;
    if (nastroSopra === n) opacita = 255;
    else if (nastroSopra) opacita = 100;
    disegnaNastro(n.punti, COLORI[n.da], opacita);
  }

  //Departure e Arrival
  noStroke();
  fill(255);
  textFont(workSans);
  textSize(dimScritte());
  textAlign(CENTER, CENTER);

  push();
  translate(-L.dScritte, 0);
  rotate(-HALF_PI);
  text("Departure", 0, 0);
  pop();

  push();
  translate(L.dScritte, 0);
  rotate(HALF_PI);
  text("Arrival", 0, 0);
  pop();

  for (const c of CONTINENTI) {
    disegnaArco("sinistra", archiSx[c].u1, archiSx[c].u2, r, COLORI[c]);
    disegnaArco("destra", archiDx[c].u1, archiDx[c].u2, r, COLORI[c]);
    disegnaEtichetta("sinistra", (archiSx[c].u1 + archiSx[c].u2) / 2, r, c);
    disegnaEtichetta("destra", (archiDx[c].u1 + archiDx[c].u2) / 2, r, c);
  }
  pop();

  drawingContext.restore();
  pop();

  if (scorri < scorriMax) disegnaSfumato(yTop, yBottom, scorriMax);
  scorri = disegnaBarraScorrimento(yTop, yBottom, scorri, scorriMax); //da ricorrenti (barra di scorrimento)

  disegnaBottoni();

  //riquadro info e manina sopra i box, così non vengono coperti
  if (nastroSopra) disegnaInfo(nastroSopra);

  aggiornaCursore(); // da ricorrenti.js
}

function angolo(lato, u) {
  const ampiezza = PI - 2 * GAP_CENTRO; // lunghezza di un semicerchio
  if (lato === "destra") {
    return -HALF_PI + GAP_CENTRO + u * ampiezza; // scende a destra
  } else {
    return PI + HALF_PI - GAP_CENTRO - u * ampiezza; // scende a sinistra
  }
}

function disegnaArco(lato, u1, u2, r, colore) {
  let a1 = angolo(lato, u1);
  let a2 = angolo(lato, u2);
  if (a1 > a2) { //per l'arco di sinistra devo disegnare in senso anti-orario
    const tmp = a1;
    a1 = a2;
    a2 = tmp; //per scambiarsi hanno bisogno di un contenitore vuoto
  }

  noFill();
  stroke(colore);
  strokeWeight(r * 0.05);
  strokeCap(ROUND);
  const accorcia = 0.01; //per far si che con round i rettangoli non sporgano così tanto
  arc(0, 0, r * 2, r * 2, a1 + accorcia, a2 - accorcia);
}

function mouseWheel(event) {
  scorri += event.delta;
  return false;
}

function dimTesto() {
  return 20;
}

function disegnaEtichetta(lato, u, r, testo) {
  const a = angolo(lato, u);
  const size = dimTesto();
  const rTesto = r * 1.05 + size * 0.5; // appena fuori dall'arco (l'arco è spesso r * 0.05)
  noStroke();
  fill(255);
  textFont("Trebuchet MS");
  textSize(size);
  textAlign(lato === "destra" ? LEFT : RIGHT, CENTER);
  const x = cos(a) * rTesto;
  const y = sin(a) * (rTesto + size * 0.4); // in alto sale, in basso scende: così non tocca l'arco
  text(testo, x, y);
}

function larghezzaEtichette() {
  textFont("Trebuchet MS");
  textSize(dimTesto());
  return max(CONTINENTI.map((c) => textWidth(c)));
}

function dimScritte() {
  return 24;
}

function ingombroLaterale() {
  return dimTesto() * 0.5 + larghezzaEtichette() + dimTesto() * 1.5 + dimScritte() * 1.2;
}

function distanzaScritte(r) {
  return r * 1.05 + ingombroLaterale() - dimScritte() * 0.6;
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

function puntoSulCerchio(lato, u, r) {
  const a = angolo(lato, u);
  return { x: cos(a) * r, y: sin(a) * r };
}

function puntoBezier(p0, p1, p2, t) {
  const a = (1 - t) * (1 - t); //polinomi associati ai punti della curva
  const b = 2 * (1 - t) * t;
  const c = t * t;
  return {
    x: a * p0.x + b * p1.x + c * p2.x,
    y: a * p0.y + b * p1.y + c * p2.y,
  };
}

function puntiNastro(u1, u2, v1, v2, r) {
  const centro = { x: 0, y: 0 };
  const passi = 60; // i passi suddividono la curva in un numero di linee rette. più passi = curva più morbida
  const punti = [];

  for (let i = 0; i <= passi; i++) {
    punti.push(puntoSulCerchio("sinistra", lerp(u1, u2, i / passi), r));
  }
  const inizioCurva = puntoSulCerchio("sinistra", u2, r);
  const fineCurva = puntoSulCerchio("destra", v2, r);
  for (let i = 1; i <= passi; i++) {
    punti.push(puntoBezier(inizioCurva, centro, fineCurva, i / passi));
  }
  for (let i = 1; i <= passi; i++) {
    punti.push(puntoSulCerchio("destra", lerp(v2, v1, i / passi), r));
  }
  const inizioCurva2 = puntoSulCerchio("destra", v1, r);
  const fineCurva2 = puntoSulCerchio("sinistra", u1, r);
  for (let i = 1; i < passi; i++) {
    punti.push(puntoBezier(inizioCurva2, centro, fineCurva2, i / passi));
  }
  return punti;
}

function disegnaNastro(punti, colore, opacita) {
  const c = color(colore);
  c.setAlpha(opacita);
  fill(c);
  noStroke();
  beginShape(); //traccia il contorno del nastro
  for (const p of punti) vertex(p.x, p.y);
  endShape(CLOSE);
}

function dentroForma(x, y, punti) {
  let dentro = false; //parto considerando che sono fuori
  for (let i = 0; i < punti.length; i++) {
    const a = punti[i];
    const b = punti[(i + 1) % punti.length]; // j è il punto prima di i: insieme formano un lato del contorno
    const attraversa = (a.y > y) !== (b.y > y) && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x; //se la y di a è > della y del mouse allora y di b deve essere minore
    if (attraversa) dentro = !dentro; //ogni attraversamento ribalta lo stato 
  }
  return dentro;
}

function disegnaInfo(n) {
  const dim = height * 0.02;
  const riga1 = "from " + n.da + " to " + n.a;
  const riga2 = n.valore + " athletes"; 

  textFont("Trebuchet MS");
  textSize(dim);
  const w1 = textWidth(riga1);
  textSize(dim);
  const w2 = textWidth(riga2);

  const pad = dim * 0.7;
  const w = max(w1, w2) + pad * 2;
  const h = dim * 2.3 + pad * 2;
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

const TESTI_ANNO = {
  "2008": "In *Beijing*, intercontinental flows highlight economic differences, with African and post-Soviet athletes moving to wealthier countries. *Swimming* saw the biggest rise in athlete migrations.",
  "2012": "In *London*, athletic flows follow postcolonial ties and rapid naturalizations from the Global South to Europe and the Americas. *Basketball* saw the biggest rise in athlete migrations.",
  "2016": "In *Rio*, the Refugee Olympic Team debuts, showing how geopolitical crises join economic factors in driving athlete mobility. *Athletics* saw the biggest rise in athlete migrations.",
  "2020": "In *Tokyo*, the pandemic slowed overall movement while confirming the continued flow of athletes toward nations with higher GDPs. *Baseball* saw the biggest rise in athlete migrations.",
  "2024": "In *Paris*, Europe and North America are no longer the sole hubs, as Gulf and Asian nations increasingly attract foreign-born talent. *Football* saw the biggest rise in athlete migrations.",
};

const INTERLINEA_BOX = 1.3;

function areaGrafico() {
  const { margine, h } = griglia();
  return { yTop: 165, yBottom: height - margine * 0.5 - h - 20 };
}

function disposizione() {
  const { margine, w, h, spazio } = griglia();
  const colonna = (w - spazio) / 2;
  const passo = colonna + spazio;
  const alto = margine * 0.5 + h * 2;
  const basso = 700;
  const fondo = basso - margine;

  if (width >= SOGLIA_LARGHEZZA) {
    const { yTop, yBottom } = areaGrafico();
    const cx = width / 3;
    const rMax = (cx - margine - ingombroLaterale()) / 1.05;
    const sporgenza = dimTesto() * 1.6;
    const rAltezza = ((yBottom - yTop) / 2 - sporgenza) / 1.05;
    const r = max(min(width * 0.22, 250, rMax, rAltezza), 20);
    const cy = constrain(430, yTop + r * 1.05 + sporgenza, yBottom - r * 1.05 - sporgenza);
    const dScritte = distanzaScritte(r);
    const x = max(margine + 7 * passo, cx + dScritte + dimScritte() * 0.6 + margine);
    return {
      r, cx, cy, dScritte,
      stretto: false,
      testo: { x, w: width - margine - x, fondo: min(fondo, yBottom - 8), limite: alto },
      omino: { x, y: cy - r, w: width - margine * 0.3 - x, h: r * 2 },
    };
  } else {
    const cx = width / 2;
    const rMax = (cx - margine - ingombroLaterale()) / 1.05;
    const r = max(min(width * 0.28, (basso - alto) * 0.25, rMax), 20);
    const dScritte = distanzaScritte(r);
    const wTesto = min(width - margine * 2, dimTesto() * 30);

    textFont("Trebuchet MS");
    textSize(dimTesto());
    const nRighe = righeDelTesto(TESTI_ANNO[annoScelto], wTesto).length;
    const hTesto = (nRighe - 1) * dimTesto() * INTERLINEA_BOX + dimTesto();

    const hGrafico = r * 2.6;
    const gapTesto = margine/4;
    const inizio = alto + margine * 3;
    const libero = fondo - inizio - (hGrafico + gapTesto + hTesto);
    const y0 = inizio + max(libero / 2, 0);

    const cy = y0 + r * 1.3;
    const sotto = cy + r * 1.3;
    return {
      r, cx, cy, dScritte,
      stretto: true,
      testo: { x: (width - wTesto) / 2, w: wTesto, fondo: sotto + gapTesto + hTesto, limite: sotto },
    };
  }
}

const SPESSORE_EXTRA_BOLD = 0.06; // contorno delle parole in bold, in proporzione al testo (più alto = più spesso)

function disegnaBox(L) {
  const T = L.testo;
  const size = dimTesto();
  const interlinea = size * INTERLINEA_BOX;

  textFont("Trebuchet MS");
  textSize(size);
  const righe = righeDelTesto(TESTI_ANNO[annoScelto], T.w);

  let y = T.fondo - (righe.length - 1) * interlinea - size;
  y = max(y, T.limite);

  if (!L.stretto) {
    const hTesto = (righe.length - 1) * interlinea + size;
    const basePiede = y + hTesto * SOVRAPPOSIZIONE_OMINO+130;
    disegnaOmino(annoScelto, { x: L.omino.x, y: basePiede - L.omino.h, w: L.omino.w, h: L.omino.h });
  }

  noStroke();
  fill(255);
  textFont("Trebuchet MS");
  textSize(size);
  textAlign(LEFT, TOP);

   const spazio = larghezzaSpazio();
  for (const riga of righe) {
    let x = T.x;
    for (const parola of riga) {
      for (const pezzo of parola) {
        if (pezzo.bold) {
          // extra bold: grassetto + contorno bianco che ispessisce le lettere
          textStyle(BOLD);
          stroke(255);
          strokeWeight(size * SPESSORE_EXTRA_BOLD);
        } else {
          textStyle(NORMAL);
          noStroke();
        }
        text(pezzo.t, x, y);
        x += larghezzaPezzo(pezzo);
      }
      x += spazio;
    }
    y += interlinea;
  }
  noStroke(); // il contorno non deve restare attivo per il resto del disegno
  textStyle(NORMAL);
}

function larghezzaSpazio() {
  textStyle(NORMAL);
  return textWidth("a a") - textWidth("aa");
}

function paroleDelTesto(testo) {
  const parole = [];
  let bold = false;
  let attacca = false;
  for (const pezzo of testo.split("*")) {
    const nomi = pezzo.split(" ");
    for (let i = 0; i < nomi.length; i++) {
      if (nomi[i] === "") continue;
      if (i === 0 && attacca && parole.length > 0) parole[parole.length - 1].push({ t: nomi[i], bold });
      else parole.push([{ t: nomi[i], bold }]);
    }
    attacca = !pezzo.endsWith(" ");
    bold = !bold;
  }
  return parole;
}

// larghezza di un pezzo di parola: il contorno dell'extra bold la allarga un po'
function larghezzaPezzo(pezzo) {
  textStyle(pezzo.bold ? BOLD : NORMAL);
  const extra = pezzo.bold ? textSize() * SPESSORE_EXTRA_BOLD : 0;
  return textWidth(pezzo.t) + extra;
}

function larghezzaParola(parola) {
  let w = 0;
  for (const pezzo of parola) w += larghezzaPezzo(pezzo);
  return w;
}

function righeDelTesto(testo, larghezza) {
  const spazio = larghezzaSpazio();
  const righe = [[]];
  let wRiga = 0;
  for (const parola of paroleDelTesto(testo)) {
    const w = larghezzaParola(parola);
    const riga = righe[righe.length - 1];
    if (riga.length > 0 && wRiga + spazio + w > larghezza) {
      righe.push([parola]);
      wRiga = w;
    } else {
      wRiga += (riga.length > 0 ? spazio : 0) + w;
      riga.push(parola);
    }
  }
  return righe;
}