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

//pagina aperta da "start exploring" (click o scroll)
const LINK_START = "index.html";

//apparizioni
let showArrow = 0; //visibilità di freccia e bottone
let showButton = 0;

//bottoni di navigazione
let bottoniNav = []; //posizione dei bottoni cliccabili

async function setup() {
  createCanvas(windowWidth, windowHeight);
  fontTitolo = await loadFont("assets/MontserratAlternates-Bold.ttf");
  workSans = await loadFont("assets/WorkSans-Bold.ttf");
}

function draw() {
  background("#190A32");

  //scroll
  scrollPos = lerp(scrollPos, scrollTarget, 0.035); //lerp(start, stop, amt): più basso = più lento
  const s = scrollPos; //0 = pagina 1, 1 = pagina 2, 2 = pagina 3

  //fasi dello scroll
  const alphaTitolo1 = 1 - map(s, 0, 0.5, 0, 1, true); //pagina 1: titolo sparisce tra 0 e 0.5

  //pagina 3: il titolo compare al centro e sale, poi compaiono paragrafo e bottone
  const fadeTitolo2 = map(s, 1, 1.08, 0, 1, true); //titolo compare al centro
  const shrink = map(s, 1.05, 1.35, 0, 1, true); //titolo sale tra 1.05 e 1.35
  const showP = map(s, 1.3, 1.45, 0, 1, true); //paragrafo compare tra 1.3 e 1.45
  showButton = map(s, 1.45, 1.6, 0, 1, true); //bottone compare tra 1.45 e 1.6

  //la freccia appare dopo 0.3 secondi in 0.25 secondi, resta su pagina 1 e 2, scompare quando inizia scroll verso pagina 3
  showArrow = constrain((millis() / 1000 - 0.3) / 0.25, 0, 1) * (1 - map(s, 1, 1.1, 0, 1, true));

  //pagina 1
  drawTitle("Can you guess how many", "Olympic athletes migrate?", height / 2, alphaTitolo1);

  //pagina 2 INSERIRE ANIMAZIONE

  //pagina 3
  const cy2 = lerp(height / 2, height * 0.42, shrink); //titolo sale, resta centrale
  const alpha2 = fadeTitolo2; //nessun oscuramento
  drawTitle("Did you guess it?", "Let’s discover this phenomenon", cy2, alpha2, 0.78); //0.78, più piccolo del titolo pagina 1
  drawParagraph(
    "Sport migration is the process of athletes, coaches, and other sports professionals relocating from one country or region to another in search of new opportunities in sport.",
    height * 0.61,
    showP
  );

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
  ultimoCambio = millis(); //ricorda quando è cambiata la pagina
}

//titolo: dimensione, si adatta alla riga più lunga
function titleSize(riga1, riga2) {
  let size = max(width * 0.045, 48);
  textFont(fontTitolo);
  textSize(size);
  const piuLarga = max(textWidth(riga1), textWidth(riga2));
  size *= min(1, (width * 0.9) / piuLarga);
  return size;
}

//titolo su due righe, centrato verticalmente in cy (scala: 1 = grandezza normale, meno di 1 = più piccolo)
function drawTitle(riga1, riga2, cy, show, scala = 1) {
  if (show <= 0) return;
  const size = titleSize(riga1, riga2) * scala;

  textFont(fontTitolo);
  textSize(size);
  noStroke();
  fill(255, 255 * show);
  textAlign(CENTER, BASELINE);

  text(riga1, width / 2, cy - size * 0.55); //prima riga
  text(riga2, width / 2, cy + size * 0.55); //seconda riga
}

//paragrafo centrato verticalmente in cy
function drawParagraph(txt, cy, show) {
  if (show <= 0) return;

  const size = max(16, min(width * 0.0158, height * 0.029)); //mai meno di 16px
  const w = max(width * 0.6, min(width * 0.9, 400)); //larghezza del blocco
  const h = size * 8; //altezza del riquadro

  noStroke();
  fill(255, 255 * show);
  textFont("Trebuchet MS");
  textStyle(NORMAL);
  textSize(size);
  textLeading(size * 1.2); //interlinea
  textAlign(CENTER, CENTER);
  textWrap(WORD); //va a capo tra una parola e l'altra
  text(txt, width / 2 - w / 2, cy - h / 2 + (1 - show) * 30, w, h);
}

//misure del bottone
function buttonLayout() {
  const margine = 48;
  const disponibile = width - 2 * margine;
  let w = disponibile * 0.19;
  let h = w / 5.5;

  //se la finestra si restringe, bottone non scende sotto misura testo
  let larghezzaTesto = 150; //stima, finché il font non è caricato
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
