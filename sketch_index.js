let fontTitolo;
let workSans;

const BG = "#190A32";

const TITOLO = "Can you guess how\u00a0many Olympic athletes migrate?";
const TITOLO_INTRO = "Did you guess it?\nLet’s discover this phenomenon";
const PARAGRAFO = "Olympic sport migration is the process of athletes relocating from one country to another in search of new opportunities in sport, and representing it at the Olympic\u00a0Games.";

//pagine
const PAGINA_TITOLO = 0;
const PAGINA_ANIMAZIONE = 1;
const PAGINA_INTRO = 2;

const SCROLL = {
  animazioneInizio: 0.5,
  animazioneFine: 1.5,
  introInizio: 1.5,
  introCompleta: 2,
};

//momento in cui ogni testo diventa attivo (per comparsa)
const inizioComparsa = { titolo: null, titoloIntro: null, paragrafo: null, didascalia: null, animazione: null, disegno: null };

let scrollTarget = PAGINA_TITOLO; //pagina da raggiungere
let scrollPos = 0; //posizione attuale, segue scrollTarget
let ultimoCambio = 0; //ultimo cambio pagina, per non saltarne una
let ultimoWheel = 0; //ultimo movimento rotellina

let inizioLettura = 0;
let opacitaFreccia = 0;
let opacitaBottone = 0;
//scorrimento testi
let scorri = 0;
let scorriMax = 0;

async function setup() {
  createCanvas(windowWidth, windowHeight);
  fontTitolo = await loadFont("assets/MontserratAlternates-Bold.ttf");
  workSans = await loadFont("assets/WorkSans-Bold.ttf");
}

function draw() {
  background(BG);

  scrollPos = lerp(scrollPos, scrollTarget, 0.035);
  const s = scrollPos;

  //comparsa testi
  const comparsaTitolo = comparsaTesto("titolo", s < SCROLL.animazioneInizio, 300);
  const comparsaTitoloIntro = comparsaTesto("titoloIntro", s > SCROLL.introInizio, 300);
  const comparsaParagrafo = comparsaTesto("paragrafo", s > SCROLL.introInizio, 700);

  //fasi scroll
  const frenoIntro = map(s, SCROLL.introInizio, SCROLL.introCompleta, 0, 1, true);
  const alphaTitolo = comparsaTitolo * map(s, 0, SCROLL.animazioneInizio, 1, 0, true);
  const alphaTitoloIntro = comparsaTitoloIntro * frenoIntro;
  const alphaParagrafo = comparsaParagrafo * frenoIntro;

  //comparsa bottone e freccia
  if (comparsaParagrafo < 1) inizioLettura = millis();
  opacitaBottone = constrain((millis() - inizioLettura - 800) / 250, 0, 1) * frenoIntro; //sfuma bottone anche tornando indietro
  opacitaFreccia = constrain((millis() - 1400) / 250, 0, 1) * map(s, PAGINA_ANIMAZIONE, SCROLL.animazioneFine, 1, 0, true);

  disegnaAnimazione(s);

  const L = disposizione(); //layout
  scorriMax = L.scorriMax;
  scorri = constrain(scorri, 0, scorriMax);

  //testi mai sotto yBottom
  push();
  beginClip();
  rect(0, 0, width, L.yBottom);
  endClip();
  disegnaTesto(L.titolo, L.yTitolo - scorri + scostamento(comparsaTitolo), alphaTitolo);
  disegnaTesto(L.titoloIntro, L.yTitoloIntro - scorri + scostamento(comparsaTitoloIntro), alphaTitoloIntro);
  disegnaTesto(L.paragrafo, L.yParagrafo - scorri + scostamento(comparsaParagrafo), alphaParagrafo);
  pop();

  //sfumatura sotto bottoni
  const suAnimazione = s > SCROLL.animazioneInizio && s < SCROLL.animazioneFine;
  if (suAnimazione || scorri < scorriMax) disegnaSfumato(L.yBottom);

  disegnaFreccia();
  disegnaBottone();

  if (sopraFreccia() || sopraBottone()) cursor(HAND);
  else cursor(ARROW);

  if (typeof aggiornaCursore === "function") aggiornaCursore(); //da ricorrenti.js
}


//comparsa testi
function comparsaTesto(nome, attivo, ritardo, durata = 600) {
  if (!attivo) {
    inizioComparsa[nome] = null;
    return 0;
  }
  if (inizioComparsa[nome] === null) inizioComparsa[nome] = millis();

  const t = constrain((millis() - inizioComparsa[nome] - ritardo) / durata, 0, 1);
  return 1 - pow(1 - t, 3); //parte veloce, rallenta alla fine
}

//quanto testo è più in basso della posizione finale: comparsa-risalita
function scostamento(comparsa) {
  return (1 - comparsa) * 30;
}

//testi adaptive
function schermoGrande() {
  return width / height >= 1.4 && width >= 1000;
}

//grandezze e posizioni testi
function disposizione() {
  const grande = schermoGrande();

  //dimensioni dei testi (? se vera, : se falsa(if...else))
  const titolo = misura(TITOLO, fontTitolo, grande ? 72 : 52, 1.1, width * 0.9);
  const titoloIntro = misura(TITOLO_INTRO, fontTitolo, grande ? 58 : 42, 1.1, width * 0.9);
  const paragrafo = misura(PARAGRAFO, "Trebuchet MS", grande ? 24 : 20, 1.3, max(width * 0.6, min(width * 0.9, 400)));

  const yBottom = misureBottone().y - 24;
  const gap = max(24, height * 0.04);

  //posizione iniziale testi
  const yTitolo = max(height / 2, 24 + titolo.h / 2);
  let yTitoloIntro = height * 0.42;
  let yParagrafo = height * 0.61;

  //se titolo-paragrafo si toccano: avvicinati al centro
  if (yParagrafo - paragrafo.h / 2 < yTitoloIntro + titoloIntro.h / 2 + gap) {
    const altezzaGruppo = titoloIntro.h + gap + paragrafo.h;
    const inizioCentrato = (height - altezzaGruppo) / 2;
    const inizioSopraBottone = yBottom - altezzaGruppo;
    const inizio = max(48, min(inizioCentrato, inizioSopraBottone));

    yTitoloIntro = inizio + titoloIntro.h / 2;
    yParagrafo = inizio + titoloIntro.h + gap + paragrafo.h / 2;
  }

  //spazio disponibile scorrimento
  let sporgenza = 0;

  if (scrollTarget === PAGINA_TITOLO) {
    sporgenza = max(0, yTitolo + titolo.h / 2 - yBottom);
  }

  if (scrollTarget === PAGINA_INTRO) {
    sporgenza = max(0, yParagrafo + paragrafo.h / 2 - yBottom);
  }

  return { titolo, titoloIntro, paragrafo, yTitolo, yTitoloIntro, yParagrafo, yBottom, scorriMax: sporgenza };
}


function stileTesto(t) {
  textFont(t.font);
  textSize(t.dim);
  textLeading(t.dim * t.interlinea);
}

//calcola altezza testo
function misura(testo, font, dim, interlinea, larghezza) {
  push();
  textFont(font);
  textSize(dim);
  textLeading(dim * interlinea);

  const altezza = fontBounds(testo, 0, 0, larghezza).h; //funzione p5, calcola spazio occupato da testo
  pop();

  return { testo, font, dim, interlinea, larghezza, h: altezza };
}

//testo centrato in (width / 2, cy)
function disegnaTesto(t, cy, opacita) {
  if (opacita <= 0) return;
  push();
  stileTesto(t);
  rectMode(CENTER);
  textAlign(CENTER, CENTER);
  noStroke();
  fill(255, 255 * opacita);
  text(t.testo, width / 2, cy, t.larghezza);
  pop();
}

//sfumatura fine pagina
function disegnaSfumato(yBottom) {
  const altezzaBordo = 50;
  const yInizio = yBottom - altezzaBordo;
  const yFine = yBottom + 20;

  const ctx = drawingContext;
  const grad = ctx.createLinearGradient(0, yInizio, 0, yFine);
  grad.addColorStop(0, BG + "00"); //ultime due cifre=opacità
  grad.addColorStop(0.8, BG + "D9");
  grad.addColorStop(1, BG);

  ctx.save();
  ctx.fillStyle = grad;
  ctx.fillRect(0, yInizio, width, height - yInizio); //dopo yFine è tutto BG
  ctx.restore();
}


//misure bottone "Start exploring"
function misureBottone() {
  const base = (width - 96) * 0.19;
  const h = max(base / 5.5, 36);

  push();
  textFont(workSans);
  textSize(20);
  const w = max(base, textWidth("Start exploring") + h * 0.6);
  pop();

  return { x: (width - w) / 2, y: height - 24 - h - height * 0.07, w, h };
}

function dimensioneFreccia() {
  return misureBottone().h * 1.15;
}

function yFreccia() {
  const b = misureBottone();
  return b.y + b.h / 2;
}

function sopraFreccia() {
  return opacitaFreccia > 0.2 && dist(mouseX, mouseY, width / 2, yFreccia()) < dimensioneFreccia() / 2;
}

function sopraBottone() {
  const b = misureBottone();
  return opacitaBottone > 0.2 && mouseX > b.x && mouseX < b.x + b.w && mouseY > b.y && mouseY < b.y + b.h;
}

//colori freccia e bottone
function colori(sopra, opacita) {
  let sfondo = "#281977";
  let segno = "#ffffff"; //freccia/testo bottone

  if (sopra) {
    sfondo = "#5c45d2";

    if (mouseIsPressed) {
      sfondo = "#ffffff";
      segno = "#281977";
    }
  }

  const coloreSfondo = color(sfondo);
  const coloreSegno = color(segno);
  coloreSfondo.setAlpha(255 * opacita);
  coloreSegno.setAlpha(255 * opacita);

  return [coloreSfondo, coloreSegno];
}

//disegna freccia
function disegnaFreccia() {
  if (opacitaFreccia <= 0) return;

  const dimensione = dimensioneFreccia();
  const [sfondo, segno] = colori(sopraFreccia(), opacitaFreccia);

  push();

  translate(width / 2, yFreccia());

  //cerchio sfondo
  noStroke();
  fill(sfondo);
  circle(0, 0, dimensione);

  //freccia
  stroke(segno);
  strokeWeight(dimensione * 0.05);
  line(0, -dimensione * 0.17, 0, dimensione * 0.17);
  line(-dimensione * 0.12, dimensione * 0.05, 0, dimensione * 0.17);
  line(dimensione * 0.12, dimensione * 0.05, 0, dimensione * 0.17);

  pop();
}

//disegna bottone
function disegnaBottone() {
  if (opacitaBottone <= 0) return;

  const b = misureBottone();
  const [sfondo, segno] = colori(sopraBottone(), opacitaBottone);

  push();

  //sfondo bottone
  noStroke();
  fill(sfondo);
  rect(b.x, b.y, b.w, b.h, b.h / 2);

  //testo bottone
  fill(segno);
  textFont(workSans);
  textSize(20);
  textAlign(CENTER, CENTER);
  text("Start exploring", b.x + b.w / 2, b.y + b.h / 2);

  pop();
}


//cambia pagina
function vaiAPagina(pagina) {
  if (millis() - ultimoCambio < 600) return;

  scrollTarget = pagina;
  scorri = 0;
  ultimoCambio = millis();
}

function paginaSuccessiva() {
  //se animazione non è finita, primo scorrimento la completa
  if (scrollTarget === PAGINA_ANIMAZIONE && animPalliniComparsi < ANIM_TOTALE) {
    if (millis() - ultimoCambio >= 600) {
      animPalliniComparsi = ANIM_TOTALE;
      inizioComparsa.animazione = null; //comparsa riparte
      inizioComparsa.disegno = 0; //sfondo già attenuato
      ultimoCambio = millis() + 1700; //blocco scorrimento, per vedere disegno
    }
    return;
  }

  if (scrollTarget < PAGINA_INTRO) {
    vaiAPagina(scrollTarget + 1);
  } else if (opacitaBottone > 0.2 && millis() - ultimoCambio >= 600) {
    window.location.href = "global.html";
  }
}

function paginaPrecedente() {
  if (scrollTarget > PAGINA_TITOLO) vaiAPagina(scrollTarget - 1);
}

function mouseWheel(event) {
  const nuovoGesto = millis() - ultimoWheel > 150;
  ultimoWheel = millis();

  //prima scorre testo, poi cambia pagina
  if ((event.delta > 0 && scorri < scorriMax) || (event.delta < 0 && scorri > 0)) {
    scorri += event.delta;
  } else if (nuovoGesto && event.delta > 0) {
    paginaSuccessiva();
  } else if (nuovoGesto && event.delta < 0) {
    paginaPrecedente();
  }
  return false;
}

//frecce tastiera: scorrono testo e cambiano pagina
function keyPressed() {
  if (key === "ArrowDown") {
    if (scorri < scorriMax) scorri += 60;
    else paginaSuccessiva();
    return false; //blocca scorrimento browser
  }
  if (key === "ArrowUp") {
    if (scorri > 0) scorri -= 60;
    else paginaPrecedente();
    return false;
  }
}

function mousePressed() {
  if (sopraFreccia()) paginaSuccessiva();
  if (sopraBottone()) window.location.href = "global.html";
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}



//ANIMAZIONE
const ANIM_TOTALE = 952;
const ANIM_DIDASCALIA = ["average Olympic athletes", "migrating per edition"];
const ANIM_COLORI = ["#00FE93", "#FF0051", "#ffffff", "#F2FF00", "#1600FF"];
const ANIM_PALLINI_PER_COLORE = [524, 238, 76, 76, 38]; //verde, rosso, bianco, giallo, blu (somma 952)
const ANIM_DISTANZA = 20; //distanza tra centri pallini
const ANIM_DIAMETRO = 17.3;
const ANIM_MARGINE = 48;

let animColoreCella = [];//colore di ogni pallino 
let animCellaDisegno = [];//true se pallino è nei cerchi
let animOrdine = [];
let animColonneOrdine = 0;
let animPalliniComparsi = 0; //pallini comparsi finora

//dimensioni testi animazione adaptive
function animDimNumero() {
  return schermoGrande() ? 110 : 80;
}

function animDimDidascalia() {
  return schermoGrande() ? 24 : 20;
}

//calcolato spazio occupato da pallini: si ridimensiona insieme a testi
//da cima numero a linea di base
function animAltezzaNumero() {
  return animDimNumero() * 0.75;
}

//tra riga di testo e successiva
function animInterlinea() {
  return animDimDidascalia() + 14;
}

function animFontNumero() {
  textFont(fontTitolo);
  textStyle(NORMAL);
  textSize(animDimNumero());
}

function animFontDidascalia() {
  textFont("Trebuchet MS");
  textStyle(NORMAL);
  textSize(animDimDidascalia());
}

//disegno cinque cerchi: colore e centro rispetto a centro griglia
const ANIM_RAGGIO = 3.35;
const ANIM_CERCHI = [
  { colore: 4, x: -8, y: -2 }, //blu
  { colore: 2, x: 0, y: -2 }, //bianco
  { colore: 1, x: 8, y: -2 }, //rosso
  { colore: 3, x: -4, y: 2 }, //giallo
  { colore: 0, x: 4, y: 2 }, //verde
];

//cerchio passa per punto (x, y), oppure null
//incroci: visibile primo della lista
function animCerchioIn(x, y) {
  for (const c of ANIM_CERCHI) {
    if (abs(dist(x, y, c.x, c.y) - ANIM_RAGGIO) <= 0.52) return c;
  }
  return null;
}

//colore di ogni pallino (prima assegnati a cerchi)
function animPreparaColori(colonne) {
  const righe = ANIM_TOTALE / colonne;
  //copia (indicata da ...), cosi non vengono sottratti pallini da lista originale
  const rimasti = [...ANIM_PALLINI_PER_COLORE]; //quanti pallini restano per colore
  animColoreCella = [];
  animCellaDisegno = [];

  for (let i = 0; i < ANIM_TOTALE; i++) {
    //posizione pallino rispetto a centro griglia
    const x = (i % colonne) + 0.5 - colonne / 2;
    const y = floor(i / colonne) + 0.5 - floor(righe / 2);
    const cerchio = animCerchioIn(x, y);
    animCellaDisegno[i] = cerchio !== null;
    if (cerchio !== null) {
      animColoreCella[i] = cerchio.colore;
      rimasti[cerchio.colore]--;
    }
  }

  let altri = [];
  for (let c = 0; c < ANIM_COLORI.length; c++) {
    for (let k = 0; k < rimasti[c]; k++) altri.push(c);
  }
  altri = shuffle(altri); //mescola colori rimasti

  //assegnati altri colori a pallini non dei cerchi
  for (let i = 0; i < ANIM_TOTALE; i++) {
    if (!animCellaDisegno[i]) animColoreCella[i] = altri.pop();
  }
}

//ordine comparsa un colore alla volta 
//righe pari da sinistra a destra, righe dispari da destra a sinistra
function animPreparaOrdine(colonne) {
  animOrdine = [];
  const righe = ANIM_TOTALE / colonne;
  for (let c = 0; c < ANIM_COLORI.length; c++) {
    for (let riga = 0; riga < righe; riga++) {
      for (let passo = 0; passo < colonne; passo++) {
        let colonna = passo;
        if (riga % 2 === 1) colonna = colonne - 1 - passo;
        const cella = riga * colonne + colonna;
        if (animColoreCella[cella] === c) animOrdine.push(cella);
      }
    }
  }
  animColonneOrdine = colonne;
}

//dimensioni e posizioni: griglia si rimpicciolisce per starci
function animLayout() {
  //griglia larga su schermo orizzontale, alta su schermo verticale
  let colonne = 56;
  let righe = 17;
  if (width < height) {
    colonne = 28;
    righe = 34;
  }

  //spazio disponibile da margine in alto fino sopra freccia
  const alto = ANIM_MARGINE;
  const basso = yFreccia() - dimensioneFreccia() / 2 - 24;
  const larghezzaMax = min(colonne * ANIM_DISTANZA, width - 2 * ANIM_MARGINE);

  //didascalia accanto a numero o sotto 
  animFontNumero();
  const larghezzaNumero = textWidth(str(ANIM_TOTALE));
  animFontDidascalia();
  const sotto = larghezzaNumero + 14 + textWidth(ANIM_DIDASCALIA.join(" ")) > larghezzaMax;

  let altezzaTesto = animAltezzaNumero();
  if (sotto) altezzaTesto = altezzaTesto + animInterlinea();
  const spazio = 32; //tra testo e griglia

  //distanza tra pallini la più grande che fa stare griglia sia in larghezza sia in altezza
  const passo = min(larghezzaMax / colonne, (basso - alto - altezzaTesto - spazio) / righe);

  //blocco testo + griglia centrato in verticale
  const inizio = alto + (basso - alto - (altezzaTesto + spazio + righe * passo)) / 2;

  return {
    colonne: colonne,
    passo: passo,
    diametro: passo * (ANIM_DIAMETRO / ANIM_DISTANZA),
    x: (width - colonne * passo) / 2,
    yNumero: inizio + animAltezzaNumero(),
    yGriglia: inizio + altezzaTesto + spazio,
    larghezzaNumero: larghezzaNumero,
    sotto: sotto,
  };
}

//s = scroll della pagina (0 = pagina 1, 1 = pagina 2, 2 = pagina 3)
function disegnaAnimazione(s) {
  //posizione scroll per sfumatura, tempo per comparsa
  const visibilitaScroll = map(s, SCROLL.animazioneInizio, 1, 0, 1, true) * (1 - map(s, 1, SCROLL.animazioneFine, 0, 1, true));
  const comparsaAnimazione = comparsaTesto("animazione", visibilitaScroll > 0, 300, 1000); //più lenta dei testi
  const visibile = visibilitaScroll * comparsaAnimazione;

  if (visibilitaScroll <= 0) { //animazione si azzera passando oltre
    animPalliniComparsi = 0;
    inizioComparsa.didascalia = null;
    inizioComparsa.disegno = null;
    return;
  }

  aggiornaContatore(visibile);
  const visibili = floor(animPalliniComparsi);
  const comparsaDidascalia = comparsaTesto("didascalia", visibili === ANIM_TOTALE, 300);

  if (height < 450 || width < 700) { //schermo piccolo no pallini
    animTestoCentrato(visibili, visibile, comparsaDidascalia, comparsaAnimazione);
    return;
  }

  const L = animLayout();
  const spostamento = scostamento(comparsaAnimazione);
  disegnaPallini(L, visibili, visibile, spostamento);
  disegnaNumero(L, visibili, visibile, comparsaDidascalia, spostamento);
}

//fa avanzare numero pallini comparsi
function aggiornaContatore(visibile) {
  //contatore parte quando pagina è quasi visibile
  if (visibile <= 0.5 && animPalliniComparsi === 0) return;

  if (animPalliniComparsi < ANIM_TOTALE) {
    const velocita = 1 + 6 * sin((PI * animPalliniComparsi) / ANIM_TOTALE); //lenta inizio e fine
    animPalliniComparsi = min(animPalliniComparsi + velocita, ANIM_TOTALE);
  }
}

function disegnaPallini(L, visibili, visibile, spostamento) {
  if (animColonneOrdine !== L.colonne) { //colori calcolati prima volta, o schermo ruotato (non ogni fotogramma)
    animPreparaColori(L.colonne);
    animPreparaOrdine(L.colonne);
  }

  //conteggio finito sfondo si attenua: in evidenza cerchi
  const comparsaDisegno = comparsaTesto("disegno", visibili === ANIM_TOTALE, 600); //dopo didascalia
  const attenuato = visibile * (1 - 0.8 * comparsaDisegno); //opacità sfondo

  //round: arrotonda, hex: cifre esadecimali
  const alphaPieno = hex(round(255 * visibile), 2);
  const alphaSfondo = hex(round(255 * attenuato), 2);
  noStroke();
  for (let i = 0; i < visibili; i++) {
    const cella = animOrdine[i];
    const riga = floor(cella / L.colonne);
    const colonna = cella % L.colonne;
    let alpha; //assegna diverse opacità
      if (animCellaDisegno[cella]) {
      alpha = alphaPieno;
      } else {
      alpha = alphaSfondo;
    }
    fill(ANIM_COLORI[animColoreCella[cella]] + alpha);
    circle(L.x + (colonna + 0.5) * L.passo, L.yGriglia + (riga + 0.5) * L.passo + spostamento, L.diametro);
  }
}

//numero sopra griglia e didascalia
function disegnaNumero(L, visibili, visibile, comparsaDidascalia, spostamento) {
  const x = L.x + (L.passo - L.diametro) / 2; //allineato a bordo primo pallino
  noStroke();
  fill(255, 255 * visibile);
  animFontNumero();
  textAlign(LEFT, BASELINE);
  text(visibili, x, L.yNumero + spostamento);

  if (visibili === ANIM_TOTALE) { //didascalia compare
    fill(255, 255 * comparsaDidascalia * visibile);
    animFontDidascalia();
    const didascalia = ANIM_DIDASCALIA.join(" ");
    const dy = scostamento(comparsaDidascalia);
    if (L.sotto) text(didascalia, x, L.yNumero + animInterlinea() + dy);
    else text(didascalia, x + L.larghezzaNumero + 14, L.yNumero + dy);
  }
}

//schermo piccolo: numero e dida una sotto l'altra pallini via 
function animTestoCentrato(visibili, visibile, comparsaDidascalia, comparsaAnimazione) {
  const x = width / 2;
  const centro = (ANIM_MARGINE + yFreccia() - dimensioneFreccia() / 2) / 2;
  const y = centro + (animAltezzaNumero() - 2 * animInterlinea()) / 2;

  textAlign(CENTER, BASELINE);
  fill(255, 255 * visibile);
  animFontNumero();
  text(visibili, x, y + scostamento(comparsaAnimazione));

  if (visibili === ANIM_TOTALE) {
    fill(255, 255 * comparsaDidascalia * visibile);
    animFontDidascalia();
    const dy = scostamento(comparsaDidascalia);
    text(ANIM_DIDASCALIA[0], x, y + animInterlinea() + dy);
    text(ANIM_DIDASCALIA[1], x, y + 2 * animInterlinea() + dy);
  }
}
