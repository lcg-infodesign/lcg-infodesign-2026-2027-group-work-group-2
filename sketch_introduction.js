//font
let fontTitolo;
let workSans; //bottoni

//scroll
let scrollTarget = 0;
let scrollPos = 0; //posizione, insegue scrollTarget lentamente
const NUM_PAGINE = 3; //pagina 0 = titolo, pagina 1 = animazione, pagina 2 = introduzione

//velocità di risposta dello scroll
const PAUSA_GESTO = 150; //millisecondi per considerare finita una scrollata
const PAUSA_CAMBIO = 600; //millisecondi minimi tra un cambio pagina e successivo
const SOGLIA_CLICK = 0.2; //freccia e bottone diventano cliccabili quando loro visibilità supera questo valore (da 0 a 1)

//pagina aperta da "start exploring" 
const LINK_START = "index.html";

//testi: due grandezze
//finestra stretta: testi vanno a capo, ridistribuiti
const SOGLIA_TESTI = 1.4; //se finestra è più stretta di 1.4 volte la sua altezza cambia disposizione e testi passano a grandezza piccola
const LARGHEZZA_TESTI_GRANDI = 1000; //sotto questa larghezza testi hanno grandezza piccola, anche se rapporto resta alto
const DIM_GRANDE = { titolo1: 72, titolo3: 58, paragrafo: 24 }; //schermo grande
const DIM_PICCOLA = { titolo1: 52, titolo3: 42, paragrafo: 20 }; //schermo più piccolo

//grandezza dei testi al momento
function dimTesti() {
  return width / height >= SOGLIA_TESTI && width >= LARGHEZZA_TESTI_GRANDI ? DIM_GRANDE : DIM_PICCOLA;
}

const INTERLINEA_TITOLO = 1.1; //in proporzione alla dimensione
const INTERLINEA_PARAGRAFO = 1.3;

const TITOLO_1 = ["Can you guess how many", "Olympic athletes migrate?"];
const TITOLO_3 = ["Did you guess it?", "Let’s discover this phenomenon"];
const TESTO_3 = "Olympic sport migration is the process of athletes relocating from one country to another in search of new opportunities in sport, and representing it at the Olympic Games.";

//comparsa del primo titolo all'apertura della pagina
const VELOCITA_LERP = 0.035; //stessa velocità per scroll e per comparsa titolo
const RISALITA_COMPARSA = 30; //pixel di risalita mentre compare 
let apertura = 0; //da 0 a 1 dopo apertura pagina

//tempo di lettura: i bottoni compaiono dopo i testi
const RITARDO_FRECCIA = 1.4; //secondi da apertura prima che compaia freccia 
const RITARDO_BOTTONE = 0.8; //da quando paragrafo è visibile prima di "start exploring" 
const DURATA_COMPARSA_BOTTONI = 0.25; //secondi che impiegano freccia e bottone a comparire
let inizioLettura = null; //momento in cui paragrafo pagina 3 è visibile

//apparizioni
let showArrow = 0; //visibilità di freccia e bottone
let showButton = 0;

//bottoni di navigazione
let bottoniNav = []; //posizione dei bottoni cliccabili

//finestra stretta, testi ritagliati: si scorrono
const SPAZIO_SOPRA_BOTTONI = 24; //distanza minima testi-bottoni
let scorriTestoTarget = 0; //di quanto i testi sono saliti
let scorriTesto = 0; 

async function setup() {
  createCanvas(windowWidth, windowHeight);
  fontTitolo = await loadFont("assets/MontserratAlternates-Bold.ttf");
  workSans = await loadFont("assets/WorkSans-Bold.ttf");
}

function draw() {
  background("#190A32");

  //scroll
  scrollPos = lerp(scrollPos, scrollTarget, VELOCITA_LERP); //lerp(start, stop, amt): più basso = più lento
  const s = scrollPos; //0 = pagina 1, 1 = pagina 2, 2 = pagina 3

  //apertura pagina: va da 0 a 1 con la stessa velocità dello scroll, fa comparire primo titolo
  apertura = lerp(apertura, 1, VELOCITA_LERP);
  const showT1 = map(apertura, 0.3, 0.64, 0, 1, true); //titolo compare tra 0.3 e 0.64

  //fasi dello scroll
  const alphaTitolo1 = showT1 * (1 - map(s, 0, 0.5, 0, 1, true)); //pagina 1: compare all'apertura, sparisce tra 0 e 0.5 di scroll

  //pagina 3: il titolo compare al centro e sale, poi compaiono paragrafo e bottone
  const fadeTitolo2 = map(s, 1, 1.08, 0, 1, true); //titolo compare al centro
  const shrink = map(s, 1.05, 1.35, 0, 1, true); //titolo sale tra 1.05 e 1.35
  const showP = map(s, 1.3, 1.45, 0, 1, true); //paragrafo compare tra 1.3 e 1.45

  //bottone compare dopo che paragrafo è visibile da RITARDO_BOTTONE secondi, se si torna indietro riparte il conteggio
  if (showP >= 0.99) {
    if (inizioLettura === null) inizioLettura = millis();
  } else {
    inizioLettura = null;
  }
  showButton = inizioLettura === null ? 0 : constrain(((millis() - inizioLettura) / 1000 - RITARDO_BOTTONE) / DURATA_COMPARSA_BOTTONI, 0, 1);

  //la freccia appare dopo RITARDO_FRECCIA secondi, resta su pagina 1 e 2, scompare quando inizia scroll verso pagina 3
  showArrow = constrain((millis() / 1000 - RITARDO_FRECCIA) / DURATA_COMPARSA_BOTTONI, 0, 1) * (1 - map(s, 1, 1.1, 0, 1, true));

  //testi troppo alti, scorrono dentro area sopra bottoni
  scorriTestoTarget = constrain(scorriTestoTarget, 0, scorriMaxPagina());
  scorriTesto = lerp(scorriTesto, scorriTestoTarget, 0.2);

  //pagina 1 
  const L1 = layoutPagina1();
  push();
  ritagliaTesti();
  drawTitle(L1.righe, dimTesti().titolo1, L1.cy - scorriTesto, alphaTitolo1, (1 - showT1) * RISALITA_COMPARSA);
  pop();
  disegnaSfumato(L1.scorriMax, alphaTitolo1);

  //pagina 2
  disegnaAnimazione(s);

  //pagina 3
  const L3 = layoutPagina3(); //finestra stretta: righe aumentano, ridistribuite
  const cy2 = lerp(height / 2, L3.cyT, shrink); //titolo sale
  const alpha2 = fadeTitolo2; //nessun oscuramento
  push();
  ritagliaTesti();
  drawTitle(L3.righeT, dimTesti().titolo3, cy2 - scorriTesto, alpha2);
  drawParagraph(L3.righeP, L3.cyP - scorriTesto, showP);
  pop();
  disegnaSfumato(L3.scorriMax, alpha2);

  drawArrow(showArrow);
  drawButton(showButton);

  if (overArrow(showArrow) || overButton(showButton)) { //|| significano oppure: basta che una delle due sia vera perché venga eseguito il blocco
    cursor(HAND);
  } else {
    cursor(ARROW);
  }
}

let ultimoCambio = 0; //ultimo istante in cui è cambiata pagina
let ultimoWheel = 0; //ultimo evento mouse rotellina

function cambiaPagina(direzione) {
  //ignora cambi pagina troppo ravvicinati (evita di saltare pagine)
  if (millis() - ultimoCambio < PAUSA_CAMBIO) return;
  //su ultima pagina, con bottone visibile, scrollare verso il basso equivale a cliccare "start exploring"
  if (direzione > 0 && scrollTarget === NUM_PAGINE - 1 && showButton > SOGLIA_CLICK) {
    window.location.href = LINK_START;
    return;
  }
  scrollTarget = constrain(scrollTarget + direzione, 0, NUM_PAGINE - 1);
  scorriTestoTarget = 0; //nella nuova pagina, testi partono dall'inizio
  ultimoCambio = millis(); //ricorda quando è cambiata la pagina
}

//area sopra freccia e bottone: testi non possono scendere oltre
function limiteTesti() {
  return buttonLayout().y - SPAZIO_SOPRA_BOTTONI;
}

function ritagliaTesti() {
  drawingContext.beginPath();
  drawingContext.rect(0, 0, width, limiteTesti());
  drawingContext.clip();
}

//sfumatura 
function disegnaSfumato(scorriMax, alpha) {
  if (scorriMax <= 0 || scorriTesto >= scorriMax - 1 || alpha <= 0) return;
  const yFine = limiteTesti();
  const yInizio = yFine - 50;
  const ctx = drawingContext;
  const grad = ctx.createLinearGradient(0, yInizio, 0, yFine);
  grad.addColorStop(0, "rgba(25, 10, 50, 0)");
  grad.addColorStop(0.8, "rgba(25, 10, 50, 0.85)");
  grad.addColorStop(1, "rgba(25, 10, 50, 1)");
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = grad;
  ctx.fillRect(0, yInizio, width, yFine - yInizio);
  ctx.restore();
}

//pagina 1, titolo mai sopra bordo alto della finestra
function layoutPagina1() {
  const size = dimTesti().titolo1;
  const righe = righeTitolo(TITOLO_1, size);
  const hT = altezzaTitolo(righe, size);
  const cy = max(height / 2, 24 + hT / 2);
  return { righe, cy, scorriMax: max(0, cy + hT / 2 - limiteTesti()) };
}

//quanto si possono scorrere testi pagina
function scorriMaxPagina() {
  if (!fontTitolo) return 0; //font non ancora caricati
  const pagina = round(scrollTarget);
  if (pagina === 0) return layoutPagina1().scorriMax;
  if (pagina === NUM_PAGINE - 1) return layoutPagina3().scorriMax;
  return 0;
}

//divide testo in righe che stanno nella larghezza massima: la dimensione resta fissa, il testo va solo a capo
function righeTesto(txt, size, font, maxW) {
  textFont(font);
  textStyle(NORMAL);
  textSize(size);
  const spazio = textWidth("a a") - textWidth("aa"); //misuro spazio per differenza
  const righe = [];
  let riga = "";
  let wRiga = 0;
  for (const parola of txt.split(" ")) {
    const w = textWidth(parola);
    if (riga === "") {
      riga = parola;
      wRiga = w;
    } else if (wRiga + spazio + w > maxW) {
      righe.push(riga); //non ci sta: va a capo
      riga = parola;
      wRiga = w;
    } else {
      riga += " " + parola;
      wRiga += spazio + w;
    }
  }
  if (riga !== "") righe.push(riga);
  return righe;
}

//titolo: ogni frase può andare a capo se non sta nella larghezza della finestra
function righeTitolo(frasi, size) {
  return frasi.flatMap((f) => righeTesto(f, size, fontTitolo, width * 0.9));
}

//paragrafo: stessa larghezza blocco di prima, ma dimensione fissa
function righeParagrafo(txt) {
  const w = max(width * 0.6, min(width * 0.9, 400)); //larghezza del blocco
  return righeTesto(txt, dimTesti().paragrafo, "Trebuchet MS", w);
}

//altezza di un blocco di righe
function altezzaTitolo(righe, size) {
  return righe.length * size * INTERLINEA_TITOLO;
}

function altezzaParagrafo(righe) {
  return righe.length * dimTesti().paragrafo * INTERLINEA_PARAGRAFO;
}

//posizione di titolo e paragrafo pagina 3: se con finestra stretta righe aumentano e si sovrappongono, vengono ridistribuiti
function layoutPagina3() {
  const righeT = righeTitolo(TITOLO_3, dimTesti().titolo3);
  const righeP = righeParagrafo(TESTO_3);
  const hT = altezzaTitolo(righeT, dimTesti().titolo3);
  const hP = altezzaParagrafo(righeP);
  const gap = max(24, height * 0.04); //spazio minimo tra titolo e paragrafo

  //posizioni di base
  let cyT = height * 0.42;
  let cyP = height * 0.61;

  //se si toccano, si dispongono uno sotto l'altro al centro della finestra
  if (cyP - hP / 2 - (cyT + hT / 2) < gap) {
    const gruppo = hT + gap + hP;
    const sopraBottone = buttonLayout().y - 24; //testo non deve scendere sul bottone
    const inizio = max(48, min(height / 2 - gruppo / 2, sopraBottone - gruppo));
    cyT = inizio + hT / 2;
    cyP = inizio + hT + gap + hP / 2;
  }
  return { righeT, righeP, cyT, cyP, scorriMax: max(0, cyP + hP / 2 - limiteTesti()) };
}

//titolo su più righe, centrato verticalmente in cy
function drawTitle(righe, size, cy, show, salita = 0) { //salita: di quanto è più in basso mentre compare (px)
  if (show <= 0) return;

  textFont(fontTitolo);
  textStyle(NORMAL);
  textSize(size);
  noStroke();
  fill(255, 255 * show);
  textAlign(CENTER, BASELINE);

  for (let i = 0; i < righe.length; i++) {
    const y = cy + (i - (righe.length - 1) / 2) * size * INTERLINEA_TITOLO + salita;
    text(righe[i], width / 2, y); //con due righe: -0.55 e +0.55 della dimensione
  }
}

//paragrafo centrato verticalmente in cy
function drawParagraph(righe, cy, show) {
  if (show <= 0) return;

  const interlinea = dimTesti().paragrafo * INTERLINEA_PARAGRAFO;

  noStroke();
  fill(255, 255 * show);
  textFont("Trebuchet MS");
  textStyle(NORMAL);
  textSize(dimTesti().paragrafo);
  textAlign(CENTER, CENTER);

  for (let i = 0; i < righe.length; i++) {
    const y = cy + (i - (righe.length - 1) / 2) * interlinea + (1 - show) * 30;
    text(righe[i], width / 2, y);
  }
}

//misure bottone
function buttonLayout() {
  const margine = 48;
  const disponibile = width - 2 * margine;
  let w = disponibile * 0.19;
  let h = w / 5.5;

  //se finestra si restringe, bottone non scende sotto misura testo
  let larghezzaTesto = 150; //stima, finché font non è caricato
  if (workSans) {
    push();
    textFont(workSans);
    textSize(20);
    larghezzaTesto = textWidth("Start exploring");
    pop();
  }
  h = max(h, 36);
  w = max(w, larghezzaTesto + h * 0.6);

  const x = width / 2 - w / 2; //centrato orizzontalmente
  const y = height - margine * 0.5 - h - height * 0.07; //angolo in alto a sinistra; il bottone sta più in alto del bordo di height * 0.07 (freccia segue questa posizione)
  return { x, y, w, h };
}

//freccia: diametro e posizione verticale
function arrowSize() {
  return buttonLayout().h * 1.15; //più piccola
}

function arrowY() {
  const b = buttonLayout();
  return b.y + b.h / 2; //stesso centro verticale del bottone "start exploring"
}

function drawArrow(show) {
  if (show <= 0) return;
  const d = arrowSize();
  const over = overArrow(show);
  const alpha = hex(round(255 * show), 2);

  push();
  translate(width / 2, arrowY());
  noStroke();

  //sfondo cerchio
  if (over && mouseIsPressed) {
    fill("#ffffff" + alpha);
  } else if (over) {
    fill("#5c45d2" + alpha);
  } else {
    fill("#281977" + alpha);
  }
  circle(0, 0, d);

  //disegno freccia
  if (over && mouseIsPressed) {
    stroke("#281977" + alpha);
  } else {
    stroke("#ffffff" + alpha);
  }
  strokeWeight(d * 0.05); //d è diametro cerchio
  line(0, -d * 0.17, 0, d * 0.17);
  line(-d * 0.12, d * 0.05, 0, d * 0.17);
  line(d * 0.12, d * 0.05, 0, d * 0.17);
  pop();
}

function drawButton(show) {
  bottoniNav = []; //si svuota a ogni frame: il bottone è cliccabile solo quando è visibile
  if (show <= 0) return;
  const b = buttonLayout();
  if (show > SOGLIA_CLICK) bottoniNav.push({ link: LINK_START, x: b.x, y: b.y, w: b.w, h: b.h });
  const over = overButton(show);
  const alpha = hex(round(255 * show), 2);

  noStroke();
  if (over && mouseIsPressed) {
    fill("#ffffff" + alpha);
  } else if (over) {
    fill("#5c45d2" + alpha);
  } else {
    fill("#281977" + alpha);
  }
  rect(b.x, b.y, b.w, b.h, b.h / 2);

  if (over && mouseIsPressed) {
    fill("#281977" + alpha);
  } else {
    fill("#ffffff" + alpha);
  }
  textFont(workSans);
  textSize(20); 
  textAlign(CENTER, CENTER);
  text("Start exploring", b.x + b.w / 2, b.y + b.h / 2);
}

function overArrow(show) {
  return show > SOGLIA_CLICK && dist(mouseX, mouseY, width / 2, arrowY()) < arrowSize() / 2;
}

function overButton(show) {
  const b = buttonLayout();
  return show > SOGLIA_CLICK && //visibilità bottone
    mouseX > b.x && mouseX < b.x + b.w &&
    mouseY > b.y && mouseY < b.y + b.h;
}

//interazione
function mouseWheel(event) {
  const nuovaScrollata = millis() - ultimoWheel > PAUSA_GESTO; //prima rotellina dopo pausa
  ultimoWheel = millis(); //aggiornato a ogni evento

  //se testi sono più alti dello spazio disponibile, rotellina li scorre prima di cambiare pagina
  const fermo = abs(scrollPos - scrollTarget) < 0.3; //non durante il cambio pagina
  const scorriMax = scorriMaxPagina();
  if (fermo && scorriMax > 0) {
    if (event.delta > 0 && scorriTestoTarget < scorriMax) {
      scorriTestoTarget = min(scorriTestoTarget + event.delta, scorriMax);
      return false;
    }
    if (event.delta < 0 && scorriTestoTarget > 0) {
      scorriTestoTarget = max(scorriTestoTarget + event.delta, 0);
      return false;
    }
  }

  if (nuovaScrollata && event.delta > 0) {
    cambiaPagina(1);
  }
  return false;
}

function mousePressed() {
  //freccia: passa alla schermata successiva
  if (overArrow(showArrow)) {
    cambiaPagina(1);
  }

  //bottone apre link
  for (const b of bottoniNav) {
    if (
      mouseX > b.x && mouseX < b.x + b.w &&
      mouseY > b.y && mouseY < b.y + b.h
    ) {
      window.location.href = b.link;
    }
  }
}

//ridurre la finestra
function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}



//ANIMAZIONE
const ANIM_TOTALE = 952;
const ANIM_DIDASCALIA = ["average Olympic athletes", "migrating per edition"];
const ANIM_COLORI = ["#00FE93", "#FF0051", "#ffffff", "#F2FF00", "#1600FF"];
const ANIM_FREQUENZE = [55, 25, 8, 8, 4]; //percentuale di pallini per colore
const ANIM_DISTANZA = 20; //distanza tra i centri dei pallini
const ANIM_DIAMETRO = 17.3;
const ANIM_MARGINE = 48;
const ANIM_ALTEZZA_NUMERO = 83; //dalla cima del numero alla sua linea di base
const ANIM_INTERLINEA = 38; //tra una riga di testo e la successiva

const animColoreCella = Array.from({ length: ANIM_TOTALE }, animScegliColore);
let animOrdine = [];
let animColonneOrdine = 0;
let animQuanti = 0; //pallini comparsi finora
let animFrameFine = 0; //frame passati da quando sono comparsi tutti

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

//sceglie un colore a caso rispettando le frequenze
function animScegliColore() {
  let n = Math.random() * 100;
  for (let i = 0; i < ANIM_FREQUENZE.length; i++) {
    n -= ANIM_FREQUENZE[i];
    if (n < 0) return i;
  }
  return 0;
}

//ordine di comparsa: un colore alla volta, a serpentina (righe pari verso destra, dispari verso sinistra)
function animPreparaOrdine(colonne) {
  const posizione = (cella) => {
    const riga = floor(cella / colonne);
    const colonna = cella % colonne;
    return riga * colonne + (riga % 2 === 0 ? colonna : colonne - 1 - colonna);
  };
  animOrdine = [...Array(ANIM_TOTALE).keys()].sort(
    (a, b) => animColoreCella[a] - animColoreCella[b] || posizione(a) - posizione(b)
  );
  animColonneOrdine = colonne;
}

//dimensioni e posizioni: la griglia si rimpicciolisce per starci, i testi restano fissi
function animLayout() {
  const [colonne, righe] = width >= height ? [56, 17] : [28, 34];
  const alto = ANIM_MARGINE;
  const basso = arrowY() - arrowSize() / 2 - 24;
  const larghezzaMax = min(colonne * ANIM_DISTANZA, width - 2 * ANIM_MARGINE);

  animFontNumero();
  const larghezzaNumero = textWidth(String(ANIM_TOTALE));
  animFontDidascalia();
  const sotto = larghezzaNumero + 14 + textWidth(ANIM_DIDASCALIA.join(" ")) > larghezzaMax; //didascalia sotto il numero se non ci sta accanto

  const altezzaTesto = ANIM_ALTEZZA_NUMERO + (sotto ? ANIM_INTERLINEA : 0);
  const spazio = 32; //tra testo e griglia
  const scala = min(larghezzaMax / (colonne * ANIM_DISTANZA), (basso - alto - altezzaTesto - spazio) / (righe * ANIM_DISTANZA));
  const passo = ANIM_DISTANZA * scala;
  const inizio = alto + (basso - alto - (altezzaTesto + spazio + righe * passo)) / 2; //blocco centrato

  return {
    colonne,
    passo,
    diametro: ANIM_DIAMETRO * scala,
    x: (width - colonne * passo) / 2,
    yNumero: inizio + ANIM_ALTEZZA_NUMERO,
    yGriglia: inizio + altezzaTesto + spazio,
    larghezzaNumero,
    sotto,
  };
}

//s = scroll della pagina (0 = pagina 1, 1 = pagina 2, 2 = pagina 3)
function disegnaAnimazione(s) {
  const visibile = map(s, 0.5, 1, 0, 1, true) * (1 - map(s, 1, 1.08, 0, 1, true));

  if (s < 0.2) { //tornando alla prima pagina l'animazione si azzera
    animQuanti = 0;
    animFrameFine = 0;
  }
  if (visibile <= 0) return;

  //il contatore parte quando la pagina è quasi visibile e poi non si ferma più
  if (visibile > 0.5 || animQuanti > 0) {
    if (animQuanti < ANIM_TOTALE) {
      const velocita = 0.5 + 3 * sin((PI * animQuanti) / ANIM_TOTALE); //lenta all'inizio e alla fine, veloce a metà
      animQuanti = min(animQuanti + velocita, ANIM_TOTALE);
    } else {
      animFrameFine++;
    }
  }
  const visibili = floor(animQuanti);

  if (height < 450 || width < 700) { //schermo piccolo: niente pallini
    animTestoCentrato(visibili, visibile);
    return;
  }

  const L = animLayout();
  if (animColonneOrdine !== L.colonne) animPreparaOrdine(L.colonne);

  const alpha = hex(round(255 * visibile), 2);
  noStroke();
  for (let i = 0; i < visibili; i++) {
    const cella = animOrdine[i];
    fill(ANIM_COLORI[animColoreCella[cella]] + alpha);
    circle(
      L.x + ((cella % L.colonne) + 0.5) * L.passo,
      L.yGriglia + (floor(cella / L.colonne) + 0.5) * L.passo,
      L.diametro
    );
  }

  const x = L.x + (L.passo - L.diametro) / 2; //allineato al bordo del primo pallino
  fill(255, 255 * visibile);
  animFontNumero();
  textAlign(LEFT, BASELINE);
  text(visibili, x, L.yNumero);

  if (visibili === ANIM_TOTALE) { //la didascalia compare in dissolvenza a numero completo
    fill(255, min(animFrameFine * 12, 255) * visibile);
    animFontDidascalia();
    const didascalia = ANIM_DIDASCALIA.join(" ");
    if (L.sotto) text(didascalia, x, L.yNumero + ANIM_INTERLINEA);
    else text(didascalia, x + L.larghezzaNumero + 14, L.yNumero);
  }
}

//schermo piccolo: numero e didascalia (su due righe) al centro
function animTestoCentrato(visibili, visibile) {
  const x = width / 2;
  const centro = (ANIM_MARGINE + arrowY() - arrowSize() / 2) / 2;
  const y = centro + (ANIM_ALTEZZA_NUMERO - 2 * ANIM_INTERLINEA) / 2;

  textAlign(CENTER, BASELINE);
  fill(255, 255 * visibile);
  animFontNumero();
  text(visibili, x, y);

  if (visibili === ANIM_TOTALE) {
    fill(255, min(animFrameFine * 12, 255) * visibile);
    animFontDidascalia();
    text(ANIM_DIDASCALIA[0], x, y + ANIM_INTERLINEA);
    text(ANIM_DIDASCALIA[1], x, y + 2 * ANIM_INTERLINEA);
  }
}