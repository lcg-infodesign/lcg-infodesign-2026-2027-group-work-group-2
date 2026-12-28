let scrollY = 0;

const BLOCCHI = [
  {
    titolo: "About dataset",
    colOffset: 1.1,
    testo:
      "In 2026, Gijsbert Oonk (Professor of Migration, Citizenship, and Identity and Director of Research in History at Erasmus University Rotterdam) created a dataset covering nearly all Olympic athletes since Athens 1896. The database records their birthplace, the nation they represented, the events they competed in, and their national context, aiming to analyze not only who wins, but the conditions that allow athletes to participate and succeed. Contrary to his initial hypothesis of an increase over time, the data shows that the percentage of migrant athletes has remained steady at around 8-12% throughout the history of the Games."
  },
  {
    titolo: "Methodology",
    colOffset: 3.3,
    testo:
      "The Website analyzes the Summer Olympic Games from 2008 onwards, the database was cleaned and standardized by removing irrelevant entries and adding geographical variables such as continents of origin and destination. The project's color palette adopts the Olympic rings' colors to map each continent, maintaining a consistent visual encoding to identify athletes' birth continents. A brief, skippable introductory paragraph provides context on sports migration before leading into the main visualizations: Chord and Sankey diagrams that display origins, destinations, and flow volumes in a single view, supported by a 'reverse' button to compare reciprocal paths and check for symmetry. Bar charts allow immediate comparisons of country-level metrics like GDP, population, and medal counts, while individual athletes are arranged as dots in a rectangular matrix for readability, using varying opacity levels to highlight migrated athletes. Finally, an integrated breadcrumb trail tracks the user's exploration path and enables direct link sharing."
  },
  {
    titolo: "Knowledge Objectives",
    colOffset: 1.1,
    testo:
      "Users grasp the concept and numerical scale of Olympic sports migration. Across the five analyzed editions, they identify Europe as the region with the highest volume of departures and arrivals, and Oceania as the lowest. They also observe rising departures from the Americas and identify the sport with the fastest migration growth. While participating countries vary, users recognize that overall flow volumes remain stable over time and are typically led by a single dominant origin country. Furthermore, they note that most athletes migrating to the Americas settle in the United States or Canada. Finally, users evaluate migrated athletes relative to a nation's total delegation, comparing GDP per capita, population, and medal counts between birth and represented countries."
  }
];

async function setup() {
  createCanvas(windowWidth, windowHeight);
  workSans = await loadFont("assets/WorkSans-Bold.ttf");
  fontTitolo = await loadFont("assets/MontserratAlternates-Bold.ttf");
}

function draw() {
  background("#190A32");
  bottoniNav = [];

  push();
  translate(0, -scrollY);

  disegnaSfondoOmini();
  const yBottone = gestisciBlocchiTesto(true);

  // da ricorrenti.js
  disegnaTitolo();

  disegnaBottoneSheet(yBottone);

  pop();

  const maxScroll = max(0, yBottone + altezzaBottone() + 30 - windowHeight); // stesso calcolo di mouseWheel
  scrollY = constrain(scrollY, 0, maxScroll);
  scrollY = disegnaBarraScorrimento(20, height - 20, scrollY, maxScroll);

  aggiornaClickConScroll(); // aggiorna le coordinate cliccabili considerando la presenza dello scroll

  const bottoniSheet = [...bottoniNav];
  disegnaHeaderSticky();
  bottoniNav.push(...bottoniSheet);
  
  aggiornaCursore(); // da ricorrenti.js
}

function aggiornaClickConScroll() {
  for (const b of bottoniNav) {
    b.y -= scrollY;
  }
}

function mouseWheel(event) {
  const h = altezzaBottone();
  const yBottone = gestisciBlocchiTesto(false);
  const contenutoTotale = yBottone + h + 30; // 30px di margine sotto al bottone finale per lasciare aria
  const maxScroll = max(0, contenutoTotale - windowHeight);

  scrollY = constrain(scrollY + event.delta, 0, maxScroll);
  return false;
}

function altezzaSfondo() {
  return max(width * 1.35, 1400); // spazio variabile dove disporre gli omini
}

// omini di sfondo
function disegnaSfondoOmini() {
  const hSf = altezzaSfondo();

  // Nuoto
  push();
  translate(width * 0.8, hSf * 0.18);
  scale(SCALA_SFONDO);
  drawNuoto(COLORI_SFONDO);
  pop();

  // Corsa
  push();
  translate(width * 0.16, hSf * 0.45);
  scale(SCALA_SFONDO);
  drawCorsa(COLORI_SFONDO);
  pop();

  // Danza
  push();
  translate(width * 0.87, hSf * 0.63);
  scale(SCALA_SFONDO);
  drawDanza(COLORI_SFONDO);
  pop();

  // Tennis
  push();
  translate(width * 0.24, hSf * 0.82);
  scale(SCALA_SFONDO);
  drawTennis(COLORI_SFONDO);
  pop();

  // Ciclismo
  push();
  translate(width * 0.68, hSf * 1.05);
  scale(SCALA_SFONDO);
  drawCiclismo(COLORI_SFONDO);
  pop();
}

// tre blocchi di testo
function gestisciBlocchiTesto(disegna = true) {
  const { margine, h } = griglia();
  const col = (width - 2 * margine) / 12; // calcola larghezza di ogni singola colonna, togliendo dal conto i margini
  const wColonna = width < 850 ? width - 2 * margine : col * 5.8; // se la larghezza è inferiore di 850px usa tutta quella disponibile, altrimenti usa 5.8 colonne

  const inter = 1.45;
  const gap = 60;

  let y = margine * 1.7 + max(h * 0.8, TITOLO_MIN) + gap; // primo blocco di testo sotto l'intestazione

  for (const blocco of BLOCCHI) {
    const x = width < 850 ? margine : margine + col * blocco.colOffset;
    const yTesto = y + 24 * 1.4; // il ciclo disegna e calcola la coordinata y di ognuno dei tre blocchi di testo

    if (disegna) {
      noStroke();
      fill(255);
      textFont(workSans);
      textSize(24);
      textAlign(LEFT, TOP);
      text(blocco.titolo, x, y);

      textFont("Trebuchet MS");
      textSize(20);
      textLeading(20 * inter);
      textWrap(WORD);
      text(blocco.testo, x, yTesto, wColonna);
    }

    y = yTesto + contaRighe(blocco.testo, wColonna, 20) * 20 * inter + gap; // aggiorna la coordinata y, sommando l'altezza del paragrafo appena fatto e il gap sottostante, prima di scrivere il nuovo paragrafo
  }
  return y;
}

// quante righe occupa un testo
function contaRighe(testo, larghezza, size) {
  textFont("Trebuchet MS");
  textStyle(NORMAL);
  textSize(size);
  let righe = 1; // contatore
  let riga = ""; // riga che si sta costruendo, variabile vuota che verrà riempita da parole testo
  for (const parola of testo.split(" ")) { // testo diviso in parole singole
    let prova = riga;
    if (riga !== "") { // controlla che riga non sia vuota
      prova += " "; // aggiunge spazio
    }
    prova += parola; // aggiunge parola successiva
    if (riga !== "" && textWidth(prova) > larghezza) {
      righe++; // se la parola non entra va a capo
      riga = parola;
    } else {
      riga = prova; // si aggiunge una parola alla volta per verificare che entri nello spazio disponibile
    }
  }
  return righe;
}

// altezza bottone
function altezzaBottone() {
  return max(griglia().h, 36);
}

// bottone in basso link a Google Sheets
function disegnaBottoneSheet(yBottone) {
  const g = griglia(); // misura griglia bottoni
  const h = altezzaBottone();

  // testo sempre a 20px: se finestra si restringe bottone non scende sotto misura del testo
  textFont(workSans);
  textSize(20);
  const lungo = "Discover the dataset";
  const ciSta = textWidth(lungo) + h * 0.6 <= g.w; // nome intero se ci sta nella larghezza della griglia, altrimenti solo "Dataset"
  const testo = ciSta ? lungo : "Dataset";
  const w = max(g.w, textWidth(testo) + h * 0.6);

  const x = width / 2 - w / 2; // colonna centrale della griglia, centrato orizzontalmente
  const y = yBottone; // sotto l'ultimo blocco alla stessa distanza tra i blocchi

  const mouseYScorretto = mouseY + scrollY;
  const sopra = mouseX > x && mouseX < x + w && mouseYScorretto > y && mouseYScorretto < y + h; // vero se mouse è su bottone

  noStroke();
  if (sopra) fill("#5c45d2");
  else fill("#281977");
  rect(x, y, w, h, h / 2);

  fill("#ffffff");
  textFont(workSans);
  textSize(20);
  textAlign(CENTER, CENTER);
  text(testo, x + w / 2, y + h / 2); // quando "Discover the dataset" non ci sta più, solo "Dataset"

  // click gestito da mousePressed di ricorrenti.js
  bottoniNav.push({
    link: "https://docs.google.com/spreadsheets/d/1bBfkbnhPlMpUxN2Nf1iuXnHpjvYUomeceLQjjU1IGlI/edit?gid=1363528946#gid=1363528946",
    x,
    y,
    w,
    h
  });
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}