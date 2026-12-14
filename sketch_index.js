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
  if (nastroSopra) {
    disegnaInfo(nastroSopra);
    cursor(HAND);
  } else {
    cursor(ARROW);
  }
}

//p5 usa circonferenza goniometrica in senso orario (negativi sopra)
//u indica di quanto ci si sposta nell'arco con un intervallo da 0 a 1 (0 in alto, 1 in basso)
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

// larghezza del nome di continente più lungo
function larghezzaEtichette() {
  textFont("Trebuchet MS");
  textSize(dimTesto());
  return max(CONTINENTI.map((c) => textWidth(c)));
}
// grandezza di "Departure" e "Arrival"
function dimScritte() {
  return 24;
}

// spazio occupato di lato al cerchio, oltre il raggio: nomi dei continenti + margine fisso + scritta Departure/Arrival 
function ingombroLaterale() {
  return dimTesto() * 0.5 + larghezzaEtichette() + dimTesto() * 1.5 + dimScritte() * 1.2;
}

// distanza dal centro del cerchio al centro di "Departure"/"Arrival"
function distanzaScritte(r) {
  return r * 1.05 + ingombroLaterale() - dimScritte() * 0.6;
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

//per individuare tutti i punti di partenza e di arrivo dei nastri
function puntoSulCerchio(lato, u, r) {
  const a = angolo(lato, u);
  return { x: cos(a) * r, y: sin(a) * r };
}

// Bézier quadratica (3 punti)
function puntoBezier(p0, p1, p2, t) {
  const a = (1 - t) * (1 - t); //polinomi associati ai punti della curva
  const b = 2 * (1 - t) * t;
  const c = t * t;
  return {
    x: a * p0.x + b * p1.x + c * p2.x,
    y: a * p0.y + b * p1.y + c * p2.y,
  };
}

//serve sia per disegnare il nastro sia per capire se il mouse ci è dentro.
function puntiNastro(u1, u2, v1, v2, r) {
  const centro = { x: 0, y: 0 };
  const passi = 60; // i passi suddividono la curva in un numero di linee rette. più passi = curva più morbida
  const punti = [];

  // arco a sinistra (scende)
  for (let i = 0; i <= passi; i++) {
    punti.push(puntoSulCerchio("sinistra", lerp(u1, u2, i / passi), r));
  }
  //curva verso destra
  const inizioCurva = puntoSulCerchio("sinistra", u2, r);
  const fineCurva = puntoSulCerchio("destra", v2, r);
  for (let i = 1; i <= passi; i++) {
    punti.push(puntoBezier(inizioCurva, centro, fineCurva, i / passi));
  }
  // arco a destra (al contrario: sale)
  for (let i = 1; i <= passi; i++) {
    punti.push(puntoSulCerchio("destra", lerp(v2, v1, i / passi), r));
  }
  //curva di ritorno verso sinistra
  const inizioCurva2 = puntoSulCerchio("destra", v1, r);
  const fineCurva2 = puntoSulCerchio("sinistra", u1, r);
  for (let i = 1; i < passi; i++) {
    punti.push(puntoBezier(inizioCurva2, centro, fineCurva2, i / passi));
  }
  return punti;
}

// disegnaNastro unisce i punti già calcolati
function disegnaNastro(punti, colore, opacita) {
  const c = color(colore);
  c.setAlpha(opacita);
  fill(c);
  noStroke();
  beginShape(); //traccia il contorno del nastro
  for (const p of punti) vertex(p.x, p.y);
  endShape(CLOSE);
}

//verifica posizione
//da (x, y) tiro una linea orizzontale verso destra e conto quante volte attraversa il contorno. Dispari = sono dentro, pari = sono fuori.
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

//riquadro con flusso indicato e il numero di atleti, vicino al mouse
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
  // il riquadro sta in basso a destra del mouse, ma se esce dallo schermo lo sposto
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

//testo che varia i ogni edizione: * segnano grassetto
const TESTI_ANNO = {
  "2008": "In *Beijing*, intercontinental flows highlight economic differences, with African and post-Soviet athletes moving to wealthier countries. *Swimming* saw the biggest rise in athlete migrations.",
  "2012": "In *London*, athletic flows follow postcolonial ties and rapid naturalizations from the Global South to Europe and the Americas. *Basketball* saw the biggest rise in athlete migrations.",
  "2016": "In *Rio*, the Refugee Olympic Team debuts, showing how geopolitical crises join economic factors in driving athlete mobility. *Athletics* saw the biggest rise in athlete migrations.",
  "2020": "In *Tokyo*, the pandemic slowed overall movement while confirming the continued flow of athletes toward nations with higher GDPs. *Baseball* saw the biggest rise in athlete migrations.",
  "2024": "In *Paris*, Europe and North America are no longer the sole hubs, as Gulf and Asian nations increasingly attract foreign-born talent. *Football* saw the biggest rise in athlete migrations.",
};

const INTERLINEA_BOX = 1.3; // interlinea del testo del box (in proporzione alla dimensione)

//zona in cui si vede il grafico: sotto il titolo e sopra i bottoni degli anni
function areaGrafico() {
  const { margine, h } = griglia();
  return { yTop: 165, yBottom: height - margine * 0.5 - h - 20 };
}

//posizioni oggwtti
function disposizione() {
  const { margine, w, h, spazio } = griglia();
  // i bottoni degli anni occupano 2 colonne ciascuno: la griglia ha 10 colonne
  const colonna = (w - spazio) / 2;
  const passo = colonna + spazio; // dall'inizio di una colonna all'inizio della successiva
  const alto = margine * 0.5 + h * 2;
  const basso = 700; // sopra i bottoni degli anni
  const fondo = basso - margine; // il testo finisce qui, sopra i bottoni degli anni

  if (width >= SOGLIA_LARGHEZZA) {
        const { yTop, yBottom } = areaGrafico();
    const cx = width / 3;
    const rMax = (cx - margine - ingombroLaterale()) / 1.05;
    const sporgenza = dimTesto() * 1.6; // altezza delle etichette sopra e sotto il cerchio
    const rAltezza = ((yBottom - yTop) / 2 - sporgenza) / 1.05; // il cerchio deve starci in altezza
    const r = max(min(width * 0.22, 250, rMax, rAltezza), 20);
    const cy = constrain(430, yTop + r * 1.05 + sporgenza, yBottom - r * 1.05 - sporgenza);
    const dScritte = distanzaScritte(r);
    // il testo parte dall'ottava colonna, ma mai prima della scritta "Arrival"
    const x = max(margine + 7 * passo, cx + dScritte + dimScritte() * 0.6 + margine);
    return {
      r, cx, cy, dScritte,
      stretto: false,
      testo: { x, w: width - margine - x, fondo: min(fondo, yBottom - 8), limite: alto },
      // l'omino occupa la stessa altezza del cerchio e può arrivare quasi al bordo destro
      omino: { x, y: cy - r, w: width - margine * 0.3 - x, h: r * 2 },
    };
   } else {
    // finestra stretta il sankey è centrato in verticale
    const cx = width / 2;
    const rMax = (cx - margine - ingombroLaterale()) / 1.05;
    const r = max(min(width * 0.28, (basso - alto) * 0.25, rMax), 20);
    const dScritte = distanzaScritte(r);
    const wTesto = min(width - margine * 2, dimTesto() * 30); // righe non troppo lunghe

    textFont("Trebuchet MS");
    textSize(dimTesto());
    const nRighe = righeDelTesto(TESTI_ANNO[annoScelto], wTesto).length;
    const hTesto = (nRighe - 1) * dimTesto() * INTERLINEA_BOX + dimTesto();

    const hGrafico = r * 2.6;// cerchio + etichette dei continenti
    const gapTesto = margine/4; // spazio fisso tra grafico e testo
    const inizio = alto + margine * 3; //lascio spazio per il tiolo
    const libero = fondo - inizio - (hGrafico + gapTesto + hTesto);
    const y0 = inizio + max(libero / 2, 0);//centro grafico

    const cy = y0 + r * 1.3;
    const sotto = cy + r * 1.3; // sotto le etichette dei continenti
    return {
      r, cx, cy, dScritte,
      stretto: true,
      testo: { x: (width - wTesto) / 2, w: wTesto, fondo: sotto + gapTesto + hTesto, limite: sotto },
    };
  }
}

//omino (dietro) e testo dell'edizione scelta
function disegnaBox(L) {
  const T = L.testo;
  const size = dimTesto(); // stessa dimensione dei nomi dei continenti
   const interlinea = size * INTERLINEA_BOX;

  textFont("Trebuchet MS");
  textSize(size);
  const righe = righeDelTesto(TESTI_ANNO[annoScelto], T.w);

  // allineato in basso: parto da fondo e risalgo di tante righe quante ne servono
  let y = T.fondo - (righe.length - 1) * interlinea - size;
  y = max(y, T.limite); // se lo spazio non basta, non salgo sopra il grafico

  // omino solo in finestra larga: sotto la soglia tolgo
  // la base dell'omino sta a metà altezza del testo, così è in parte sovrapposto sotto le righe
  if (!L.stretto) {
    const hTesto = (righe.length - 1) * interlinea + size;
    const basePiede = y + hTesto * SOVRAPPOSIZIONE_OMINO; // y = inizio del testo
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
        textStyle(pezzo.bold ? BOLD : NORMAL);
        text(pezzo.t, x, y);
        x += textWidth(pezzo.t);
      }
      x += spazio;
    }
    y += interlinea;
  }
  textStyle(NORMAL); // rimetto il testo normale per il resto del disegno
}

// in p5 2.x textWidth(" ") dà 0: misuro lo spazio per differenza
function larghezzaSpazio() {
  textStyle(NORMAL);
  return textWidth("a a") - textWidth("aa");
}

// divide il testo in parole per poter realizzare i bold
function paroleDelTesto(testo) {
  const parole = [];
  let bold = false;
  let attacca = false; // il pezzo che segue continua l'ultima parola (nessuno spazio in mezzo)
  for (const pezzo of testo.split("*")) {
    const nomi = pezzo.split(" ");
    for (let i = 0; i < nomi.length; i++) {
      if (nomi[i] === "") continue;
      if (i === 0 && attacca && parole.length > 0) parole[parole.length - 1].push({ t: nomi[i], bold });
      else parole.push([{ t: nomi[i], bold }]);
    }
    attacca = !pezzo.endsWith(" ");
    bold = !bold; //ogni asterisco accende o spegne il grassetto
  }
  return parole;
}

function larghezzaParola(parola) {
  let w = 0;
  for (const pezzo of parola) {
    textStyle(pezzo.bold ? BOLD : NORMAL);
    w += textWidth(pezzo.t);
  }
  return w;
}

//gestione della largheza delle righe
function righeDelTesto(testo, larghezza) {
  const spazio = larghezzaSpazio();
  const righe = [[]];
  let wRiga = 0;
  for (const parola of paroleDelTesto(testo)) {
    const w = larghezzaParola(parola);
    const riga = righe[righe.length - 1];
    if (riga.length > 0 && wRiga + spazio + w > larghezza) {
      righe.push([parola]); // non ci sta: va a capo
      wRiga = w;
    } else {
      wRiga += (riga.length > 0 ? spazio : 0) + w;
      riga.push(parola);
    }
  }
  return righe;
}

//colori omini
const OM_ROSSO = "#FF0051";
const OM_VERDE = "#00FE93";
const OM_BLU = "#1600FF";
const OM_GIALLO = "#F2FF00";
const OM_BIANCO = "#FFFFFF";
const ALPHA_OMINO = 70;
const SPESSORE = 6;
const SOVRAPPOSIZIONE_OMINO = 0.5; // quanto il testo copre l'omino: 0 = la base dell'omino tocca l'inizio del testo, 1 = arriva alla fine del testo

//li disegno dentro una box
const OMINI = {
  "2008": { disegna: ominoNuoto, box: [-46, -36, 47, 36] },
  "2012": { disegna: ominoBasket, box: [-30, -46, 30, 38] },
  "2016": { disegna: ominoCorsa, box: [-31, -30, 31, 31] },
  "2020": { disegna: ominoBaseball, box: [-33, -40, 32, 41] },
  "2024": { disegna: ominoCalcio, box: [-33, -37, 33, 37] },
};

//imposto colore e trasparenza
function colore(hex) {
  const c = color(hex);
  c.setAlpha(ALPHA_OMINO);
  stroke(c);
  strokeWeight(SPESSORE);
}

//omini proporzionati
function disegnaOmino(anno, area) {
  const om = OMINI[anno];
  if (!om || area.w <= 0 || area.h <= 0) return;
  const [x1, y1, x2, y2] = om.box;

  // stessa scala per tutti gli omini: la calcolo sulla box più grande
  const tutte = Object.values(OMINI).map((o) => o.box);
  const larghezzaMax = max(tutte.map((b) => b[2] - b[0]));
  const altezzaMax = max(tutte.map((b) => b[3] - b[1]));
  const s = min(area.w / larghezzaMax, area.h / altezzaMax);
  
  push();
  translate(area.x + area.w / 2, area.y + area.h); // centro in orizzontale, fondo dell'area in basso
  scale(s);
  translate(-(x1 + x2) / 2, -y2); // il bordo inferiore dell'omino va sulla linea di base
  strokeCap(ROUND);
  noFill();
  om.disegna();
  pop();
}

//linea dritta
function tratto(hex, x1, y1, x2, y2) {
  colore(hex);
  line(x1, y1, x2, y2);
}

//linea curva con bezier
function curva(hex, x1, y1, cx, cy, x2, y2) {
  colore(hex);
  bezier(
    x1, y1,
    x1 + (2 / 3) * (cx - x1), y1 + (2 / 3) * (cy - y1),
    x2 + (2 / 3) * (cx - x2), y2 + (2 / 3) * (cy - y2),
    x2, y2
  );
}

//arco di cerchio
function arco(hex, x, y, d, a1, a2) {
  colore(hex);
  arc(x, y, d, d, a1, a2);
}

//cerchio vuoto
function anello(hex, x, y, d, spessore) {
  colore(hex);
  strokeWeight(spessore);
  circle(x, y, d);
}

function testa(x, y) {
  anello(OM_GIALLO, x, y, 10.5, 6);
}

function ominoNuoto() {
  arco(OM_VERDE, -28.3, 18.3, 29.3, 0, PI); // onde
  arco(OM_BLU, 0, 18.7, 29.3, 0, PI);
  arco(OM_ROSSO, 29, 19, 29.3, 0, PI);
  tratto(OM_BIANCO, -26, -11.3, -2.7, -11.3); // braccio
  arco(OM_BLU, -27.3, 1.3, 25.3, -HALF_PI, HALF_PI); // corpo
  tratto(OM_ROSSO, -16.7, -33, -2.7, -11.3); // braccio alzato
  testa(9.3, -11.7);
}

function ominoBasket() {
  tratto(OM_ROSSO, -4.4, -10.6, -2.4, 10); // busto
  curva(OM_BLU, -2.4, 10, -2.4, 32, 14.2, 33); // gambe 
  curva(OM_BIANCO, -2.4, 10, -16.3, 20, -16.7, 34.5);
  curva(OM_GIALLO, -4.4, -10.6, 11.4, -10.6, 18.7, -21.3); // braccia 
  curva(OM_VERDE, -4.4, -10.6, -15.2, -13.3, -26.6, 2.4);
  testa(-4.9, -25.3); // invariata
  anello(OM_ROSSO, 20.4, -36.2, 11.7, 6.7); // palla 
}

function ominoCorsa() {
  tratto(OM_BIANCO, -7.7, -10.9, 28.1, 25.2);
  arco(OM_VERDE, -18, -13.2, 21.6, 0.21, 2.7); // braccio
  arco(OM_ROSSO, 1.8, -7.8, 22.9, PI + 0.39, TWO_PI - 0.42); // braccio
  arco(OM_BLU, -0.2, 16.6, 29.8, 2.33, 5.2); // gamba
  testa(-18, -21.5);
}

function ominoBaseball() {
  tratto(OM_ROSSO, 3.3, -8.7, 14.4, 7.2); // busto
  tratto(OM_ROSSO, 14.4, 7.2, -3.8, 22); 
  tratto(OM_ROSSO, -3.8, 22, 1.4, 37.9); 
  curva(OM_BLU, -22.6, -14.1, -8.9, -1.2, 3.3, -8.7); // braccia
  curva(OM_VERDE, 13.9, 7.2, 6.75, 21.8, 28.3, 34.3); // gamba
  tratto(OM_ROSSO, -17.1, -20.4, -0.9, -37.3); // mazza
  tratto(OM_ROSSO, -29.6, -8.3, -27.7, -10.1); // mano
  testa(-2.6, -18.6);
  anello(OM_VERDE, -23.3, -32.4, 6.1, 3.1); // pallina
}

function ominoCalcio() {
  tratto(OM_ROSSO, -11.4, -15.3, -11.7, 8.6); // busto
  curva(OM_BLU, -11.4, -15.3, -21.2, -17.6, -29.5, -5.9); // braccia
  curva(OM_VERDE, -11.4, -15.3, -1.2, -11.4, 8.8, -20.3);
  curva(OM_BLU, -11.7, 8.6, -12.8, 30.8, -29.5, 33.6); //gambe
  curva(OM_BIANCO, -11.7, 8.6, 8.8, 7.4, 16.1, 20.2);
  testa(-9.5, -27.9);
  anello(OM_GIALLO, 26.8, 18, 5.9, 4.6); // pallone
}