let fontTitolo;
let workSans;

const BG = "#190A32";
const LINK_START = "index.html";

const TITOLO_1 = "Can you guess how\u00a0many Olympic athletes migrate?";
const TITOLO_3 = "Did you guess it?\nLet’s discover this phenomenon";
const TESTO_3 = "Olympic sport migration is the process of athletes relocating from one country to another in search of new opportunities in sport, and representing it at the Olympic\u00a0Games.";

//pagine
const PAGINA_TITOLO = 0;
const PAGINA_ANIMAZIONE = 1;
const PAGINA_INTRO = 2;

//soglie scroll
const SCROLL = {
  animazioneInizio: 0.5,
  animazioneFine: 1.08,
  coperturaFine: 1.1,
  introInizio: 1.05,
  introPiena: 1.35, 
}; 

//tutti testi diventano attivi (per comparsa)
const inizioComparsa = { t1: null, t3: null, tP: null, tD: null };

let scrollTarget = PAGINA_TITOLO; 
let scrollPos = 0; 
//per non far saltare pagina
let ultimoCambio = 0; 
let ultimoWheel = 0;

let inizioLettura = 0;
let showArrow = 0;
let showButton = 0;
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
  if (!workSans) return; //font si stanno caricando

  scrollPos = lerp(scrollPos, scrollTarget, 0.035);
  const s = scrollPos;

  //comparsa testi
  const comparsa1 = comparsaTesto("t1", s < SCROLL.animazioneInizio, 300);
  const comparsa3 = comparsaTesto("t3", s > SCROLL.introInizio, 300);
  const comparsaP = comparsaTesto("tP", s > SCROLL.introInizio, 700);

  //fasi scroll
  const frenoIntro = map(s, SCROLL.introInizio, SCROLL.introPiena, 0, 1, true);
  const alpha1 = comparsa1 * map(s, 0, SCROLL.animazioneInizio, 1, 0, true);
  const alpha3 = comparsa3 * frenoIntro;
  const alphaP = comparsaP * frenoIntro;

  //comparsa bottone e freccia
  if (comparsaP < 1) inizioLettura = millis();
  showButton = constrain((millis() - inizioLettura - 800) / 250, 0, 1);
  showArrow = constrain((millis() - 1400) / 250, 0, 1) * map(s, PAGINA_ANIMAZIONE, SCROLL.coperturaFine, 1, 0, true);

  disegnaAnimazione(s);

  // sfumatura e rettangolo schermata animazione
  if (s > SCROLL.animazioneInizio && s < SCROLL.coperturaFine) {
    const yBottom = arrowY() - arrowSize() / 2 - 24;

    disegnaSfumato(yBottom);

    noStroke();
    fill(BG);
    rect(0, yBottom + 18, width, height - (yBottom + 18) + 1);
  }

  const L = disposizione(); //layout
  scorriMax = L.scorriMax;
  scorri = constrain(scorri, 0, scorriMax);

  //testi mai sotto yBottom
  push();
  beginClip();
  rect(0, 0, width, L.yBottom);
  endClip();
  disegnaTesto(L.t1, L.cy1 - scorri + scostamento(comparsa1), alpha1);
  disegnaTesto(L.t3, L.cy3 - scorri + scostamento(comparsa3), alpha3);
  disegnaTesto(L.tP, L.cyP - scorri + scostamento(comparsaP), alphaP);
  pop();

  if (scorri < scorriMax) disegnaSfumato(L.yBottom);

  drawArrow();
  drawButton();

  if (overArrow() || overButton()) cursor(HAND);
  else cursor(ARROW);
}


//comparsa testi
function comparsaTesto(nome, attivo, ritardo) {
  if (!attivo) {
    inizioComparsa[nome] = null;
    return 0;
  }
  if (inizioComparsa[nome] === null) inizioComparsa[nome] = millis();

    const t = constrain((millis() - inizioComparsa[nome] - ritardo) / 600, 0, 1); //durata 600 ms
  return 1 - pow(1 - t, 3); //parte veloce, rallenta alla fine
}

//quanto testo è più in basso della posizione finale
function scostamento(comparsa) {
  return (1 - comparsa) * 30;
}

//grandezze e posizioni testi
function disposizione() {
  const grande = width / height >= 1.4 && width >= 1000;

  //dimensioni dei testi
  const t1 = misura(TITOLO_1, fontTitolo, grande ? 72 : 52, 1.1, width * 0.9); //? è if..else
  const t3 = misura(TITOLO_3, fontTitolo, grande ? 58 : 42, 1.1, width * 0.9);
  const tP = misura(TESTO_3, "Trebuchet MS", grande ? 24 : 20, 1.3, max(width * 0.6, min(width * 0.9, 400)));

  const yBottom = buttonLayout().y - 24;
  const gap = max(24, height * 0.04);

  //posizione iniziale dei testi
  const cy1 = max(height / 2, 24 + t1.h / 2);
  let cy3 = height * 0.42;
  let cyP = height * 0.61;

  //se titolo-paragrafo si toccano: avvicinati al centro
  if (cyP - tP.h / 2 < cy3 + t3.h / 2 + gap) {
    const altezzaGruppo = t3.h + gap + tP.h;
    const inizioCentrato = (height - altezzaGruppo) / 2;
    const inizioSopraBottone = yBottom - altezzaGruppo;
    const inizio = max(48, min(inizioCentrato, inizioSopraBottone));

    cy3 = inizio + t3.h / 2;
    cyP = inizio + t3.h + gap + tP.h / 2;
  }

  //spazio disponibile scorrimento
  let sporgenza = 0;

  if (scrollTarget === PAGINA_TITOLO) {
    sporgenza = max(0, cy1 + t1.h / 2 - yBottom);
  }

  if (scrollTarget === PAGINA_INTRO) {
    sporgenza = max(0, cyP + tP.h / 2 - yBottom);
  }

  return { t1, t3, tP, cy1, cy3, cyP, yBottom, scorriMax: sporgenza };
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

  const altezza = fontBounds(testo, 0, 0, larghezza).h;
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
  grad.addColorStop(0, "rgba(25, 10, 50, 0)");
  grad.addColorStop(0.8, "rgba(25, 10, 50, 0.85)");
  grad.addColorStop(1, "rgba(25, 10, 50, 1)");

  ctx.save();
  ctx.fillStyle = grad;
  ctx.fillRect(0, yInizio, width, yFine - yInizio);
  ctx.restore();
}


//misure bottone "Start exploring"
function buttonLayout() {
  const h = max(((width - 96) * 0.19) / 5.5, 36);

  push();
  textFont(workSans);
  textSize(20);
  const w = max((width - 96) * 0.19, textWidth("Start exploring") + h * 0.6);
  pop();

  return { x: (width - w) / 2, y: height - 24 - h - height * 0.07, w, h };
}

function arrowSize() {
  return buttonLayout().h * 1.15;
}

function arrowY() {
  const b = buttonLayout();
  return b.y + b.h / 2;
}

function overArrow() {
  return showArrow > 0.2 && dist(mouseX, mouseY, width / 2, arrowY()) < arrowSize() / 2;
}

function overButton() {
  const b = buttonLayout();
  return showButton > 0.2 && mouseX > b.x && mouseX < b.x + b.w && mouseY > b.y && mouseY < b.y + b.h;
}

//colori freccia e bottone: [sfondo, segno]
function colori(sopra) {
  let sfondo = "#281977";
  let segno = "#ffffff"; //freccia/testo bottone

  if (sopra) {
    sfondo = "#5c45d2";

    if (mouseIsPressed) {
      sfondo = "#ffffff";
      segno = "#281977";
    }
  }

  return [sfondo, segno];
}

//disegna freccia
function drawArrow() {
  if (showArrow <= 0) return;

  const dimensione = arrowSize();
  const [sfondo, segno] = colori(overArrow());

  push();

  drawingContext.globalAlpha = showArrow;
  translate(width / 2, arrowY());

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
function drawButton() {
  if (showButton <= 0) return;

  const b = buttonLayout();
  const [sfondo, segno] = colori(overButton());

  push();

  drawingContext.globalAlpha = showButton;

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


function paginaSuccessiva() {
  if (millis() - ultimoCambio < 600) return;

  if (scrollTarget < PAGINA_INTRO) {
    scrollTarget++;
    scorri = 0;
    ultimoCambio = millis();
  } else if (showButton > 0.2) {
    window.location.href = LINK_START;
  }
}

function mouseWheel(event) {
  const nuovoGesto = millis() - ultimoWheel > 150;
  ultimoWheel = millis();

  //prima si scorre testo, poi cambia pagina
  if ((event.delta > 0 && scorri < scorriMax) || (event.delta < 0 && scorri > 0)) {
    scorri += event.delta;
  } else if (nuovoGesto && event.delta > 0) {
    paginaSuccessiva();
  }
  return false;
}

function mousePressed() {
  if (overArrow()) paginaSuccessiva();
  if (overButton()) window.location.href = LINK_START;
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

//ANIMAZIONE
const ANIM_TOTALE = 952;
const ANIM_DIDASCALIA = ["average Olympic athletes", "migrating per edition"];
const ANIM_COLORI = ["#00FE93", "#FF0051", "#ffffff", "#F2FF00", "#1600FF"];
const ANIM_PALLINI_PER_COLORE = [524, 238, 76, 76, 38]; //verde, rosso, bianco, giallo, blu (somma 952)
const ANIM_DISTANZA = 20; //distanza tra i centri dei pallini
const ANIM_DIAMETRO = 17.3;
const ANIM_MARGINE = 48;
const ANIM_ALTEZZA_NUMERO = 83;//dalla cima del numero alla sua linea di base
const ANIM_INTERLINEA = 38;//tra una riga di testo e la successiva

let animColoreCella = [];//colore di ogni pallino 
let animOrdine = [];
let animColonneOrdine = 0;
let animQuanti = 0; //pallini comparsi finora

function animFontNumero() {
  textFont(fontTitolo);
  textStyle(NORMAL);
  textSize(110);
}

function animFontDidascalia() {
  textFont("Trebuchet MS");
  textStyle(NORMAL);
  textSize(24);
}

//ordine di comparsa un colore alla volta 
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

//dimensioni e posizion la griglia si rimpicciolisce per starci
function animLayout() {
  //griglia larga su schermo orizzontale, alta su schermo verticale
  let colonne = 56;
  let righe = 17;
  if (width < height) {
    colonne = 28;
    righe = 34;
  }

  //spazio disponibile dal margine in alto fino sopra la freccia
  const alto = ANIM_MARGINE;
  const basso = arrowY() - arrowSize() / 2 - 24;
  const larghezzaMax = min(colonne * ANIM_DISTANZA, width - 2 * ANIM_MARGINE);

  //didascalia accanto al numero o sotto 
  animFontNumero();
  const larghezzaNumero = textWidth(str(ANIM_TOTALE));
  animFontDidascalia();
  const sotto = larghezzaNumero + 14 + textWidth(ANIM_DIDASCALIA.join(" ")) > larghezzaMax;

  let altezzaTesto = ANIM_ALTEZZA_NUMERO;
  if (sotto) altezzaTesto = altezzaTesto + ANIM_INTERLINEA;
  const spazio = 32; //tra testo e griglia

  //distanza tra i pallini la più grande che fa stare la griglia sia in larghezza sia in altezza
  const passo = min(larghezzaMax / colonne, (basso - alto - altezzaTesto - spazio) / righe);

  //blocco testo + griglia centrato in verticale
  const inizio = alto + (basso - alto - (altezzaTesto + spazio + righe * passo)) / 2;

  return {
    colonne: colonne,
    passo: passo,
    diametro: passo * (ANIM_DIAMETRO / ANIM_DISTANZA),
    x: (width - colonne * passo) / 2,
    yNumero: inizio + ANIM_ALTEZZA_NUMERO,
    yGriglia: inizio + altezzaTesto + spazio,
    larghezzaNumero: larghezzaNumero,
    sotto: sotto,
  };
}

//s = scroll della pagina (0 = pagina 1, 1 = pagina 2, 2 = pagina 3)
function disegnaAnimazione(s) {
  const visibile = map(s, 0.5, 1, 0, 1, true) * (1 - map(s, 1, 1.08, 0, 1, true));

  if (s < 0.2) { //tornando alla prima pagina l'animazione si azzera
    animQuanti = 0;
    inizioComparsa.tD = null;
  }
  if (visibile <= 0) return;

  //la prima volta: ogni colore inserito tante volte quanti sono i suoi pallini, poi mescolati
  if (animColoreCella.length === 0) {
    for (let c = 0; c < ANIM_COLORI.length; c++) {
      for (let k = 0; k < ANIM_PALLINI_PER_COLORE[c]; k++) animColoreCella.push(c);
    }
    animColoreCella = shuffle(animColoreCella);
  }

  //il contatore parte quando la pagina è quasi visibile 
  if (visibile > 0.5 || animQuanti > 0) {
    if (animQuanti < ANIM_TOTALE) {
      const velocita = 0.5 + 3 * sin((PI * animQuanti) / ANIM_TOTALE); //lenta all'inizio e alla fine
      animQuanti = min(animQuanti + velocita, ANIM_TOTALE);
    }
  }
  const visibili = floor(animQuanti);
  const comparsaD = comparsaTesto("tD", visibili === ANIM_TOTALE, 300); //didascalia

  if (height < 450 || width < 700) { //schermo piccolo no pallini
    animTestoCentrato(visibili, visibile, comparsaD);
    return;
  }

  const L = animLayout();
  if (animColonneOrdine !== L.colonne) animPreparaOrdine(L.colonne);

  const alpha = hex(round(255 * visibile), 2);
  noStroke();
  for (let i = 0; i < visibili; i++) {
    const cella = animOrdine[i];
    const riga = floor(cella / L.colonne);
    const colonna = cella % L.colonne;
    fill(ANIM_COLORI[animColoreCella[cella]] + alpha);
    circle(L.x + (colonna + 0.5) * L.passo, L.yGriglia + (riga + 0.5) * L.passo, L.diametro);
  }

  const x = L.x + (L.passo - L.diametro) / 2; //allineato al bordo del primo pallino
  fill(255, 255 * visibile);
  animFontNumero();
  textAlign(LEFT, BASELINE);
  text(visibili, x, L.yNumero);

  if (visibili === ANIM_TOTALE) {//la didascalia compare in dissolvenza a numero completo
    fill(255, 255 * comparsaD * visibile);
    animFontDidascalia();
    const didascalia = ANIM_DIDASCALIA.join(" ");
    const dy = scostamento(comparsaD);
    if (L.sotto) text(didascalia, x, L.yNumero + ANIM_INTERLINEA + dy);
    else text(didascalia, x + L.larghezzaNumero + 14, L.yNumero + dy);
    }
  }

//schermo piccolo: numero e dida una sotto l'altra pallini via 
function animTestoCentrato(visibili, visibile, comparsaD) {
  const x = width / 2;
  const centro = (ANIM_MARGINE + arrowY() - arrowSize() / 2) / 2;
  const y = centro + (ANIM_ALTEZZA_NUMERO - 2 * ANIM_INTERLINEA) / 2;

  textAlign(CENTER, BASELINE);
  fill(255, 255 * visibile);
  animFontNumero();
  text(visibili, x, y);

  if (visibili === ANIM_TOTALE) {
    fill(255, 255 * comparsaD * visibile);
    animFontDidascalia();
    const dy = scostamento(comparsaD);
    text(ANIM_DIDASCALIA[0], x, y + ANIM_INTERLINEA + dy);
    text(ANIM_DIDASCALIA[1], x, y + 2 * ANIM_INTERLINEA + dy);
  }
}
