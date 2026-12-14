let scorri = 0;
const CELL_W_MAX = 420; // larghezza massima di una cella

//team
const TEAM = [
  { nome: "Maria Giulia\nTumedei", ruolo: "Visual Design and\nWireframe", disegno: drawArciere },
  { nome: "Vera\nNicoli",          ruolo: "Visual Design and\nWireframe",                         disegno: drawTennista },
  { nome: "Matilde\nSciumè",       ruolo: "Coding and\ndebugging",                 disegno: drawCiclista },
  { nome: "Alba\nDe Battista",     ruolo: "Coding and\nData Visualization",                                disegno: drawBallerina },
  { nome: "Lavinia\nGiorgis",      ruolo: "Animations and\nPrototyping",         disegno: drawCorridore },
  { nome: "Lucia\nLizier",         ruolo: "Coding and\ndebugging",                 disegno: drawNuotatrice }
];

// Dimensioni fisse per omini e celle 
const SCALA_OMINO = 1.3;
const CELL_H = 240;

async function setup() {
  createCanvas(windowWidth, windowHeight);
  workSans = await loadFont("assets/WorkSans-Bold.ttf");
  fontTitolo = await loadFont("assets/MontserratAlternates-Bold.ttf");
}

function draw() {
  background(BG);

  strokeCap(ROUND);
  strokeJoin(ROUND);

  if (!workSans || !fontTitolo) return;

  const scorriMax = max(0, calcolaLayout().altezzaNecessaria - height);
  scorri = constrain(scorri, 0, scorriMax);

  push();
  translate(0, -scorri);
  disegnaNav();
  disegnaLinkGlobal();
  disegnaTitolo();
  disegnaTeam();
  pop();

  //le coordinate cliccabili di nav e breadcrumb vanno corrette con lo scorrimento
  for (const b of bottoniNav) b.y -= scorri;
  for (const b of bottoniBreadcrumb) b.y -= scorri;

  scorri = disegnaBarraScorrimento(20, height - 20, scorri, scorriMax);
}

function mouseWheel(event) {
  scorri += event.delta;
  return false;
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

function calcolaLayout() {
  const { margine, h } = griglia();
  const yHeader = margine * 0.5 + h;
  const yInizio = yHeader + margine * 2.5;

  // 3 colonne desktop, 2 tablet, 1 schermi molto stretti
  const cols = windowWidth < 895 ? 1 : (windowWidth < 1270 ? 2 : 3);
  const rows = ceil(TEAM.length / cols);

  const gapX = margine * 0.7;
  const gapY = margine * 0.7;

  const altezzaGriglia = rows * CELL_H + gapY * (rows - 1);
  const altezzaNecessaria = yInizio + altezzaGriglia + margine;

  return { margine, yInizio, cols, rows, gapX, gapY, altezzaGriglia, altezzaNecessaria };
}

// Griglia team
function disegnaTeam() {
  const { margine, yInizio, cols, gapX, gapY, altezzaGriglia } = calcolaLayout();

  const cellW = max(380, min(CELL_W_MAX, (width - 2 * margine - gapX * (cols - 1)) / cols));
  const cellH = CELL_H; // questa riga mancava

  // larghezza totale della griglia e offset per centrarla orizzontalmente
  const larghezzaGriglia = cols * cellW + gapX * (cols - 1);
  const xInizio = (width - larghezzaGriglia) / 2;

  // Centra verticalmente solo se avanza spazio nella finestra
  const spazioLibero = windowHeight - yInizio - margine;
  const startY = yInizio + max(0, (spazioLibero - altezzaGriglia) * 0.2);

  for (let i = 0; i < TEAM.length; i++) {
    const col = i % cols;
    const row = floor(i / cols);

    const x = xInizio + col * (cellW + gapX);
    const y = startY + row * (cellH + gapY);

    disegnaPersona(TEAM[i], x, y, cellW, cellH, SCALA_OMINO); // omino sempre della stessa dimensione
  }
}

// Singola card persona
function disegnaPersona(persona, x, y, w, h, scalaOmino) {
  // omino a sinistra
  const xOmino = 90; 
  const xTestoFisso = 200; 

  push();
  translate(x + xOmino, y + h * 0.5);
  scale(scalaOmino);
  strokeWeight(12 / scalaOmino);
  noFill();
  persona.disegno();
  pop();

  // colonna di testo a destra
  const xTesto = x + xTestoFisso;

  // altezze fisse 
  const hNome = 56;
  const hRuolo = 48;
  const gapNomeRuolo = 10;
  const yTesto = y + (h - (hNome + gapNomeRuolo + hRuolo)) / 2;

  // nome
  fill(255);
  noStroke();
  textFont(workSans);
  textSize(24);
  textLeading(28);
  textAlign(LEFT, TOP);
  text(persona.nome, xTesto, yTesto);

  // ruolo
  textFont("Trebuchet MS");
  textSize(20);
  textLeading(24);
  textAlign(LEFT, TOP);
  text(persona.ruolo, xTesto, yTesto + hNome + gapNomeRuolo);
}

//omini
// Arciere (Mary)
function drawArciere() {
  stroke(COLORI_OPACITA.Oceania);
  ellipse(-15, -55, 16, 16); // testa
  stroke(COLORI_OPACITA.Asia);
  line(-15, -35, -15, 10); // busto
  stroke(COLORI_OPACITA.Africa);
  line(-32, -20, 22, -20); // bracci
  stroke(COLORI_OPACITA.Americas);
  arc(5, -20, 65, 85, -HALF_PI + 0.3, HALF_PI - 0.3); // arco
  line(-15, 10, -25, 35); // gambe
  line(-25, 35, -40, 48);
  stroke(COLORI_OPACITA.Europe);
  line(-15, 10, 5, 30);
  line(5, 30, 5, 52);
}

// Tennista (Vera)
function drawTennista() {
  stroke(COLORI_OPACITA.Oceania);
  ellipse(-15, -50, 16, 16); // testa
  stroke(COLORI_OPACITA.Asia);
  line(-15, -30, -15, 15);  // busto
  stroke(COLORI_OPACITA.Africa);
  line(-15, -20, 15, -22); // braccio
  stroke(COLORI_OPACITA.Americas);
  line(15, -22, 30, -35);
  stroke(COLORI_OPACITA.Europe);
  ellipse(38, -42, 16, 16);  // racchetta
  noStroke();
  fill(COLORI_OPACITA.Africa);
  ellipse(20, -70, 11, 11); // pallina
  noFill();
  stroke(COLORI_OPACITA.Europe);
  line(-15, 15, -30, 38);  // gambe
  line(-30, 38, -32, 60);
  stroke(COLORI_OPACITA.Americas);
  line(-15, 15, 2, 42);  
  line(2, 42, 22, 55);
}

// Ciclista (Mati)
function drawCiclista() {
  stroke(COLORI_OPACITA.Oceania);
  ellipse(-42, 25, 42, 42); // ruote
  stroke(COLORI_OPACITA.Asia);
  ellipse(32, 25, 42, 42);
  stroke(COLORI_OPACITA.Oceania);
  ellipse(35, -35, 16, 16); // testa
  stroke(COLORI_OPACITA.Africa);
  line(-25, -22, 15, -22); // busto
  stroke(COLORI_OPACITA.Asia);
  line(15, -22, 26, 2); // braccio
  stroke(COLORI_OPACITA.Europe);
  line(2, -2, -5, 28); // gamba
  stroke(COLORI_OPACITA.Americas);
  line(-25, -22, 2, -2);                 
}

// Ballerina (Alba)
function drawBallerina() {
  stroke(COLORI_OPACITA.Asia);
  ellipse(-20, -55, 16, 16); // testa
  stroke(COLORI_OPACITA.Americas);
  line(-20, -35, -20, 5); // busto
  stroke(COLORI_OPACITA.Europe);
  arc(-20, -45, 65, 45, 0.25, PI - 0.25); // braccia
  stroke(COLORI_OPACITA.Oceania);
  line(-20, 5, -18, 55); // gabme
  stroke(COLORI_OPACITA.Africa);
  line(-20, 5, 25, -8); 
}

// Corridore (Lavi)
function drawCorridore() {
  stroke(COLORI_OPACITA.Asia);
  ellipse(5, -45, 16, 16); // testa
  stroke(COLORI_OPACITA.Americas);
  arc(-28, -18, 36, 32, PI, TWO_PI); // busto
  stroke(COLORI_OPACITA.Europe);
  arc(6, -22, 32, 28, 0, PI); // braccio
  stroke(COLORI_OPACITA.Africa);
  line(-10, -22, -62, 32); // gambe
  stroke(COLORI_OPACITA.Oceania);
  arc(-23, 18, 36, 38, 4.03, 7.26); 
}

// Nuotatrice (Lu)
function drawNuotatrice() {
  stroke(COLORI_OPACITA.Asia);
  ellipse(12, -20, 16, 16);  // testa
  stroke(COLORI_OPACITA.Americas);
  line(-18, -45, -5, -22); // braccio 
  stroke(COLORI_OPACITA.Africa);
  line(-35, -20, -5, -20);// busto
  stroke(COLORI_OPACITA.Oceania);
  arc(-35, -5, 30, 30, -HALF_PI, HALF_PI + 0.3); // gambe
  stroke(COLORI_OPACITA.Europe);
  arc(-48, 32, 42, 42, 0, PI);  // onde
  stroke(COLORI_OPACITA.Oceania);
  arc(-6, 32, 42, 42, 0, PI);             
  stroke(COLORI_OPACITA.Americas);
  arc(36, 32, 42, 42, 0, PI);            
}