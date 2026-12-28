const SCALA_OMINO = 1.7;

const MEMBRI_TEAM = [
  {
    nome: "Maria Giulia\nTumedei",
    ruolo: "Visual Design and\nWireframe",
    disegno: drawTiroConArco,
  },
  {
    nome: "Vera\nNicoli",
    ruolo: "Visual Design and\nWireframe",
    disegno: drawTennis,
  },
  {
    nome: "Matilde\nSciumè",
    ruolo: "Coding and\ndebugging",
    disegno: typeof drawCiclismo === "function" ? drawCiclismo : drawCorsa,
  },
  {
    nome: "Alba\nDe Battista",
    ruolo: "Coding and\nData Visualization",
    disegno: drawDanza,
  },
  {
    nome: "Lavinia\nGiorgis",
    ruolo: "Animations and\nPrototyping",
    disegno: drawCorsa,
  },
  {
    nome: "Lucia\nLizier",
    ruolo: "Coding and\ndebugging",
    disegno: drawNuoto,
  },
];

async function setup() {
  createCanvas(windowWidth, windowHeight);
  workSans = await loadFont("assets/WorkSans-Bold.ttf");
  fontTitolo = await loadFont("assets/MontserratAlternates-Bold.ttf");
}

function draw() {
  background(BG);

  const maxScroll = max(0, altezzaTeam() - windowHeight);
  scrollY = constrain(scrollY, 0, maxScroll);

  push();
  translate(0, -scrollY);
  disegnaTitolo();
  disegnaTeam();
  pop();

  disegnaHeaderSticky();
  scrollY = disegnaBarraScorrimento(20, height - 20, scrollY, maxScroll);

  aggiornaCursore(); // da ricorrenti.js
}

function layoutTeam() {
  const { margine } = griglia();
  const cols = width < 700 ? 1 : width < 1050 ? 2 : 3;
  const gapX = 48;
  const gapY = 64;
  const colW = (width - 2 * margine - gapX * (cols - 1)) / cols;
  const rowH = 190;
  const startY = yBaseTitolo + 70;
  const rows = ceil(MEMBRI_TEAM.length / cols);
  const totaleAltezza = startY + rows * rowH + (rows - 1) * gapY + 60;
  return { margine, cols, gapX, gapY, colW, rowH, startY, totaleAltezza };
}

function altezzaTeam() {
  return max(height, layoutTeam().totaleAltezza);
}

function disegnaTeam() {
  const { margine, cols, gapX, gapY, colW, rowH, startY } = layoutTeam();

  for (let i = 0; i < MEMBRI_TEAM.length; i++) {
    const membro = MEMBRI_TEAM[i];
    const col = i % cols;
    const row = floor(i / cols);
    const x = margine + col * (colW + gapX);
    const y = startY + row * (rowH + gapY);

    // Omino a sinistra
    push();
    translate(x + 75, y + rowH / 2);
    scale(SCALA_OMINO);
    membro.disegno(COLORI_OPACITA);
    pop();

    // Nome e ruolo a destra dell'omino
    const testoX = x + 165;

    noStroke();
    fill(255);
    textFont(workSans);
    textSize(22);
    textLeading(26);
    textAlign(LEFT, TOP);
    text(membro.nome, testoX, y + 32);

    fill(225);
    textFont("Trebuchet MS");
    textSize(18);
    textLeading(23);
    text(membro.ruolo, testoX, y + 92);
  }
}

function mouseWheel(event) {
  const maxScroll = max(0, altezzaTeam() - windowHeight);
  scrollY = constrain(scrollY + event.delta, 0, maxScroll);
  return false;
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}