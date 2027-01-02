const SCALA_OMINO = 1.7;

const MEMBRI_TEAM = [
  { nome: "Maria Giulia\nTumedei", ruolo: "Visual Design and\nWireframe", disegno: drawTiroConArco },
  { nome: "Vera\nNicoli", ruolo: "Visual Design and\nWireframe", disegno: drawTennis },
  { nome: "Matilde\nSciumè", ruolo: "Coding and\ndebugging", disegno: drawCiclismo },
  { nome: "Alba\nDe Battista", ruolo: "Coding and\nData Visualization", disegno: drawDanza },
  { nome: "Lavinia\nGiorgis", ruolo: "Animations and\nPrototyping", disegno: drawCorsa },
  { nome: "Lucia\nLizier", ruolo: "Coding and\ndebugging", disegno: drawNuoto },
];

const LICENZA =
  "© 2027 The authors. Unless otherwise noted, the content of this website is licensed under a Creative Commons Attribution 4.0 International license (CC BY 4.0).";

let altezzaColophonCorrente = 260;
let imgDensity, imgPolitecnico;

//Genera, se non esiste già, un logo come <img> HTML fisso e bianco sopra il canvas
function creaLogoDom(id, src) {
  let el = document.getElementById(id);
  if (!el) {
    el = document.createElement("img");
    el.id = id;
    el.src = src;
    el.alt = id;
    Object.assign(el.style, {
      position: "fixed",
      pointerEvents: "none",
      zIndex: "5",
      objectFit: "contain",
      filter: "brightness(0) invert(1)",
    });
    document.body.appendChild(el);
  }
  return el;
}

//Aggiorna posizione, dimensione e visibilità di un logo DOM in base allo scroll verticale
function posizionaLogoDom(el, x, yCanvas, w, h) {
  const ySchermo = yCanvas - scrollY;
  const visibile = ySchermo + h >= 0 && ySchermo <= windowHeight;
  el.style.display = visibile ? "block" : "none";
  if (!visibile) return;
  Object.assign(el.style, { left: `${x}px`, top: `${ySchermo}px`, width: `${w}px`, height: `${h}px` });
}

function maxScrollCorrente() {
  const fineReale = max(layoutTeam().totaleAltezza + altezzaColophonCorrente, height);
  return max(0, fineReale - windowHeight);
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

  const maxScroll = maxScrollCorrente();
  scrollY = constrain(scrollY, 0, maxScroll);

  push();
  translate(0, -scrollY);
  disegnaTitolo();
  disegnaTeam();
  disegnaColophon();
  pop();

  disegnaHeaderSticky();
  scrollY = disegnaBarraScorrimento(20, height - 20, scrollY, maxScroll);
  aggiornaCursore();
}

//Sezione Team: colonne, spaziature, dimensioni delle card e altezza totale 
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

//Griglia dei membri del team (omino scalato, nome e ruolo)
function disegnaTeam() {
  const { margine, cols, gapX, gapY, colW, rowH, startY } = layoutTeam();

  for (let i = 0; i < MEMBRI_TEAM.length; i++) {
    const membro = MEMBRI_TEAM[i];
    const x = margine + (i % cols) * (colW + gapX);
    const y = startY + floor(i / cols) * (rowH + gapY);

    push();
    translate(x + 75, y + rowH / 2);
    scale(SCALA_OMINO);
    membro.disegno(COLORI_OPACITA);
    pop();

    noStroke();
    fill(255);
    textFont(workSans);
    textSize(22);
    textLeading(26);
    textAlign(LEFT, TOP);
    text(membro.nome, x + 165, y + 32);

    fill(225);
    textFont("Trebuchet MS");
    textSize(18);
    textLeading(23);
    text(membro.ruolo, x + 165, y + 92);
  }
}

//Blocco di testo di cui restituisce l'altezza 
function disegnaBlocco(titolo, corpo, x, y, w) {
  textFont(workSans);
  text(titolo, x, y);
  textFont("Trebuchet MS");
  text(corpo, x, y + 20, w);
  const righe = ceil(textWidth(corpo) / max(1, w)) + (corpo.split("\n").length - 1);
  return 20 + max(1, righe) * 19 + 14;
}

//Linea separatrice
function disegnaColophon() {
  const { margine } = griglia();
  const fineTeam = layoutTeam().totaleAltezza;
  const yLinea = fineTeam + 64;
  const yTop = yLinea + 24;

  stroke(255, 65);
  strokeWeight(1);
  line(margine, yLinea, width - margine, yLinea);

  //Imposta lo stile di testo in base al numero di colonne responsive
  const disponibile = width - 2 * margine;
  const cols = width < 700 ? 1 : width < 1120 ? 2 : 3;
  const gap = 36;
  const colW = (disponibile - gap * (cols - 1)) / cols;

  noStroke();
  fill(255);
  textAlign(LEFT, TOP);
  textSize(12);
  textLeading(19);

  const course =
    "Bachelor's Degree in Communication Design\nComputer Graphics Lab – Information Design Section\nAcademic Year 2026/2027";
  const projectBy =
    "Alba De Battista, Lavinia Giorgis, Lucia Lizier, Vera Nicoli, Matilde Sciumè, Maria Giulia Tumedei";
  const faculty = "Michele Mauri, Michele Zanella";
  const ta = "Alessandra Facchin, Gabriele Giusti";

  let y1 = yTop;
  let y2 = yTop;
  let y3 = yTop;

  //Layout a 3 colonne 
  if (cols === 3) {
    y1 += disegnaBlocco("Politecnico di Milano", course, margine, y1, colW);
    y1 += disegnaBlocco("Project by", projectBy, margine, y1, colW);

    y2 += disegnaBlocco("Faculty", faculty, margine + colW + gap, y2, colW);
    y2 += disegnaBlocco("Teaching Assistants", ta, margine + colW + gap, y2, colW);

    y3 = disegnaLoghiELicenza(margine + (colW + gap) * 2, yTop, colW, 74);
  } else {
    const testoW = cols === 2 ? disponibile * 0.58 : disponibile;

    y1 += disegnaBlocco("Politecnico di Milano", course, margine, y1, testoW);
    y1 += disegnaBlocco("Project by", projectBy, margine, y1, testoW);
    y1 += disegnaBlocco("Faculty", faculty, margine, y1, testoW);
    y1 += disegnaBlocco("Teaching Assistants", ta, margine, y1, testoW);

    y3 =
      cols === 2
        ? disegnaLoghiELicenza(margine + testoW + gap, yTop, disponibile - testoW - gap, 74)
        : disegnaLoghiELicenza(margine, y1 + 8, disponibile, 64);
  }

  //Aggiorna l'altezza del colophon per lo scroll
  altezzaColophonCorrente = max(y1, y2, y3) - fineTeam + 20;
}

function disegnaLoghiELicenza(x, y, w, hLogo) {
  const gapLogo = 20;
  const wLogo = (w - gapLogo) * 0.48;
  posizionaLogoDom(imgDensity, x, y, wLogo, hLogo);
  posizionaLogoDom(imgPolitecnico, x + wLogo + gapLogo, y, wLogo, hLogo);
  textFont("Trebuchet MS");
  text(LICENZA, x, y + hLogo + 18, w);
  return y + hLogo + 18 + ceil(textWidth(LICENZA) / max(1, w)) * 19; //y finale
}

//Gestione dello scorrimento verticale nei limiti consentiti
function mouseWheel(event) {
  scrollY = constrain(scrollY + event.delta, 0, maxScrollCorrente());
  return false;
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}