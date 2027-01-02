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

const LICENZA =
  "© 2027 The authors. Unless otherwise noted, the content of this website is licensed under a Creative Commons Attribution 4.0 International license (CC BY 4.0).";

let altezzaColophonCorrente = 260;
let imgDensity, imgPolitecnico;

function creaLogoDom(id, src) {
  let el = document.getElementById(id);
  if (!el) {
    el = document.createElement("img");
    el.id = id;
    el.src = src;
    el.alt = id;
    el.style.position = "fixed";
    el.style.pointerEvents = "none";
    el.style.zIndex = "5";
    el.style.objectFit = "contain";
    el.style.filter = "brightness(0) invert(1)";
    document.body.appendChild(el);
  }
  return el;
}

function posizionaLogoDom(el, x, yCanvas, w, h) {
  if (!el) return;
  const ySchermo = yCanvas - scrollY;
  if (ySchermo + h < 0 || ySchermo > windowHeight) {
    el.style.display = "none";
    return;
  }
  el.style.display = "block";
  el.style.left = `${x}px`;
  el.style.top = `${ySchermo}px`;
  el.style.width = `${w}px`;
  el.style.height = `${h}px`;
}

async function setup() {
  createCanvas(windowWidth, windowHeight);
  workSans = await loadFont("assets/WorkSans-Bold.ttf");
  fontTitolo = await loadFont("assets/MontserratAlternates-Bold.ttf");
  imgDensity = creaLogoDom("logo-density-dom", "assets/densitydesign.svg");
  imgPolitecnico = creaLogoDom("logo-politecnico-dom", "assets/politecnico.svg");
}

function draw() {
  background(BG);

  const fineReale = max(layoutTeam().totaleAltezza + altezzaColophonCorrente, height);
  const maxScroll = max(0, fineReale - windowHeight);
  scrollY = constrain(scrollY, 0, maxScroll);

  push();
  translate(0, -scrollY);
  disegnaTitolo();
  disegnaTeam();
  disegnaColophon();
  pop();

  disegnaHeaderSticky();
  scrollY = disegnaBarraScorrimento(20, height - 20, scrollY, maxScroll);

  aggiornaCursore(); // da ricorrenti.js
}

function layoutTeam() {
  const { margine } = griglia();
  const cols = width < 700 ? 1 : width < 1050 ? 2 : 3;
  const gapX = 48;
  const gapY = 44;
  const colW = (width - 2 * margine - gapX * (cols - 1)) / cols;
  const rowH = 190;
  const startY = yBaseTitolo + 70;
  const rows = ceil(MEMBRI_TEAM.length / cols);
  const totaleAltezza = startY + rows * rowH + (rows - 1) * gapY + 8;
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

function disegnaBlocco(titolo, corpo, x, y, w) {
  textFont(workSans);
  text(titolo, x, y);
  textFont("Trebuchet MS");
  text(corpo, x, y + 20, w);
  const righe = ceil(textWidth(corpo) / max(1, w)) + (corpo.split("\n").length - 1);
  return 20 + max(1, righe) * 19 + 14;
}

function disegnaColophon() {
  const { margine } = griglia();
  const fineTeam = layoutTeam().totaleAltezza;
  const yLinea = fineTeam + 64;
  const yTop = yLinea + 24;

  // Linea divisoria sottile orizzontale
  stroke(255, 65);
  strokeWeight(1);
  line(margine, yLinea, width - margine, yLinea);

  const disponibile = width - 2 * margine;
  const cols = width < 700 ? 1 : width < 1120 ? 2 : 3;
  const gap = 36;
  const colW = (disponibile - gap * (cols - 1)) / cols;

  noStroke();
  fill(255);
  textAlign(LEFT, TOP);
  textSize(14);
  textLeading(19);

  const course =
    "Bachelor's Degree in Communication Design\nComputer Graphics Lab – Information Design Section\nAcademic Year 2026/2027";
  const projectBy =
    "Alba De Battista, Lavinia Giorgis, Lucia Lizier, Vera Nicoli, Matilde Sciumè, Maria Giulia Tumedei";
  const faculty = "Michele Mauri, Michele Zanella";
  const ta = "Alessandra Facchin, Gabriele Giusti";

  let fineY = yTop;

  if (cols === 3) {
    let y1 = yTop;
    y1 += disegnaBlocco("Politecnico di Milano", course, margine, y1, colW);
    y1 += disegnaBlocco("Project by", projectBy, margine, y1, colW);

    let y2 = yTop;
    y2 += disegnaBlocco("Faculty", faculty, margine + colW + gap, y2, colW);
    y2 += disegnaBlocco("Teaching Assistants", ta, margine + colW + gap, y2, colW);

    const y3 = disegnaLoghiELicenza(margine + (colW + gap) * 2, yTop, colW, 74);
    fineY = max(y1, y2, y3);
  } else if (cols === 2) {
    const testoW = disponibile * 0.58;
    const loghiW = disponibile - testoW - gap;
    let yT = yTop;
    yT += disegnaBlocco("Politecnico di Milano", course, margine, yT, testoW);
    yT += disegnaBlocco("Project by", projectBy, margine, yT, testoW);
    yT += disegnaBlocco("Faculty", faculty, margine, yT, testoW);
    yT += disegnaBlocco("Teaching Assistants", ta, margine, yT, testoW);

    const yL = disegnaLoghiELicenza(margine + testoW + gap, yTop, loghiW, 74);
    fineY = max(yT, yL);
  } else {
    let yT = yTop;
    yT += disegnaBlocco("Politecnico di Milano", course, margine, yT, disponibile);
    yT += disegnaBlocco("Project by", projectBy, margine, yT, disponibile);
    yT += disegnaBlocco("Faculty", faculty, margine, yT, disponibile);
    yT += disegnaBlocco("Teaching Assistants", ta, margine, yT, disponibile);
    fineY = disegnaLoghiELicenza(margine, yT + 8, disponibile, 64);
  }

  altezzaColophonCorrente = fineY - fineTeam + 20;
}

function disegnaLoghiELicenza(x, y, w, hLogo) {
  const gapLogo = 20;
  const wLogo = (w - gapLogo) * 0.48;

  posizionaLogoDom(imgDensity, x, y, wLogo, hLogo);
  posizionaLogoDom(imgPolitecnico, x + wLogo + gapLogo, y, wLogo, hLogo);

  textFont("Trebuchet MS");
  text(LICENZA, x, y + hLogo + 18, w);
  return y + hLogo + 18 + ceil(textWidth(LICENZA) / max(1, w)) * 19;
}

function mouseWheel(event) {
  const fineReale = max(layoutTeam().totaleAltezza + altezzaColophonCorrente, height);
  const maxScroll = max(0, fineReale - windowHeight);
  scrollY = constrain(scrollY + event.delta, 0, maxScroll);
  return false;
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}