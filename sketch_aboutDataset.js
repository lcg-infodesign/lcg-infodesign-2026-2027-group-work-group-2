let workSans;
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

  //da ricorrenti.js
  disegnaTitolo();

  disegnaBottoneSheet(yBottone);

  pop();

  const maxScroll = max(0, yBottone + altezzaBottone() + 30 - windowHeight); // stesso calcolo di mouseWheel
  scrollY = constrain(scrollY, 0, maxScroll);
  scrollY = disegnaBarraScorrimento(20, height - 20, scrollY, maxScroll);

  aggiornaClickConScroll(); //aggiorna le coordinate cliccabili considerando la presenza dello scroll

  const bottoniSheet = [...bottoniNav];
  disegnaHeaderSticky();
  bottoniNav.push(...bottoniSheet);
}

function aggiornaClickConScroll() {
  for (const b of bottoniNav) {
    b.y -= scrollY;
  }
}

function mouseWheel(event) {
  const h = altezzaBottone();
  const yBottone = gestisciBlocchiTesto(false);
  const contenutoTotale = yBottone + h + 30; //30px di margine sotto al bottone finale per lasciare aria
  const maxScroll = max(0, contenutoTotale - windowHeight);

  scrollY = constrain(scrollY + event.delta, 0, maxScroll);
  return false;
}

function altezzaSfondo() {
  return max(width * 1.35, 1400); //spazio variabile dove disporre gli omini
}

//omini di sfondo
function disegnaSfondoOmini() {
  const hSf = altezzaSfondo();
  const scalaBase = constrain(width / 900, 1.3, 2.4); //scala legata alla larghezza, non a min(width, height)
  const spessoreTratto = 9;

  push();
  noFill();
  strokeCap(ROUND);
  strokeJoin(ROUND);
  strokeWeight(spessoreTratto);

  // Nuotatrice
  push();
  translate(width * 0.74, hSf * 0.15);
  scale(scalaBase * 2.5); 
  drawNuotatriceSfondo();
  pop();

  // Corridore
  push();
  translate(width * 0.2, hSf * 0.4);
  scale(scalaBase * 2.5);
  drawCorridoreSfondo();
  pop();

  // Ballerina
  push();
  translate(width * 0.86, hSf * 0.56);
  scale(scalaBase * 2.5);
  drawBallerinaSfondo();
  pop();

  // Tennista
  push();
  translate(width * 0.24, hSf * 0.75);
  scale(scalaBase * 2.5);
  drawTennistaSfondo();
  pop();

  // Ciclista
  push();
  translate(width * 0.68, hSf * 1);
  scale(scalaBase * 2.5);
  drawCiclistaSfondo();
  pop();

  pop();
}

// Arciere
function drawArciereSfondo() {
  stroke(COLORI_SFONDO.Oceania);
  ellipse(-15, -55, 16, 16); // testa
  stroke(COLORI_SFONDO.Asia);
  line(-15, -35, -15, 10); // busto
  stroke(COLORI_SFONDO.Africa);
  line(-32, -20, 22, -20); // bracci
  stroke(COLORI_SFONDO.Americas);
  arc(5, -20, 65, 85, -HALF_PI + 0.3, HALF_PI - 0.3); // arco
  line(-15, 10, -25, 35); // gambe
  line(-25, 35, -40, 48);
  stroke(COLORI_SFONDO.Europe);
  line(-15, 10, 5, 30);
  line(5, 30, 5, 52);
}

// Tennista
function drawTennistaSfondo() {
  stroke(COLORI_SFONDO.Oceania);
  ellipse(-15, -50, 16, 16); // testa
  stroke(COLORI_SFONDO.Asia);
  line(-15, -30, -15, 15);  // busto
  stroke(COLORI_SFONDO.Africa);
  line(-15, -20, 15, -22); // braccio
  stroke(COLORI_SFONDO.Americas);
  line(15, -22, 30, -35);
  stroke(COLORI_SFONDO.Europe);
  ellipse(38, -42, 16, 16);  // racchetta
  noStroke();
  fill(COLORI_SFONDO.Africa);
  ellipse(20, -70, 11, 11); // pallina
  noFill();
  stroke(COLORI_SFONDO.Europe);
  line(-15, 15, -30, 38);  // gambe
  line(-30, 38, -32, 60);
  stroke(COLORI_SFONDO.Americas);
  line(-15, 15, 2, 42);
  line(2, 42, 22, 55);
}

// Ciclista
function drawCiclistaSfondo() {
  stroke(COLORI_SFONDO.Oceania);
  ellipse(-42, 25, 42, 42); // ruote
  stroke(COLORI_SFONDO.Asia);
  ellipse(32, 25, 42, 42);
  stroke(COLORI_SFONDO.Oceania);
  ellipse(35, -35, 16, 16); // testa
  stroke(COLORI_SFONDO.Africa);
  line(-25, -22, 15, -22); // busto
  stroke(COLORI_SFONDO.Asia);
  line(15, -22, 26, 2); // braccio
  stroke(COLORI_SFONDO.Europe);
  line(2, -2, -5, 28); // gamba
  stroke(COLORI_SFONDO.Americas);
  line(-25, -22, 2, -2);
}

// Ballerina
function drawBallerinaSfondo() {
  stroke(COLORI_SFONDO.Asia);
  ellipse(-20, -55, 16, 16); // testa
  stroke(COLORI_SFONDO.Americas);
  line(-20, -35, -20, 5); // busto
  stroke(COLORI_SFONDO.Europe);
  arc(-20, -45, 65, 45, 0.25, PI - 0.25); // braccia
  stroke(COLORI_SFONDO.Oceania);
  line(-20, 5, -18, 55); // gambe
  stroke(COLORI_SFONDO.Africa);
  line(-20, 5, 25, -8);
}

// Corridore
function drawCorridoreSfondo() {
  stroke(COLORI_SFONDO.Asia);
  ellipse(5, -45, 16, 16); // testa
  stroke(COLORI_SFONDO.Americas);
  arc(-28, -18, 36, 32, PI, TWO_PI); // busto
  stroke(COLORI_SFONDO.Europe);
  arc(6, -22, 32, 28, 0, PI); // braccio
  stroke(COLORI_SFONDO.Africa);
  line(-10, -22, -62, 32); // gambe
  stroke(COLORI_SFONDO.Oceania);
  arc(-23, 18, 36, 38, 4.03, 7.26);
}

// Nuotatrice
function drawNuotatriceSfondo() {
  stroke(COLORI_SFONDO.Asia);
  ellipse(12, -20, 16, 16);  // testa
  stroke(COLORI_SFONDO.Americas);
  line(-18, -45, -5, -22); // braccio
  stroke(COLORI_SFONDO.Africa);
  line(-35, -20, -5, -20); // busto
  stroke(COLORI_SFONDO.Oceania);
  arc(-35, -5, 30, 30, -HALF_PI, HALF_PI + 0.3); // gambe
  stroke(COLORI_SFONDO.Europe);
  arc(-48, 32, 42, 42, 0, PI);  // onde
  stroke(COLORI_SFONDO.Oceania);
  arc(-6, 32, 42, 42, 0, PI);
  stroke(COLORI_SFONDO.Americas);
  arc(36, 32, 42, 42, 0, PI);
}

///tre blocchi di testo
function gestisciBlocchiTesto(disegna = true) {
  const { margine, h } = griglia();
  const col = (width - 2 * margine) / 12; //calcola larghezza di ogni singola colonna, togliendo dal conto i margini
  const wColonna = width < 850 ? width - 2 * margine : col * 5.8; //se la larghezza è inferiore di 850px usa tutta quella disponibile, altrimenti usa 5.8 colonne

  const inter = 1.45;
  const gap = 60;

  let y = margine * 1.7 + max(h * 0.8, TITOLO_MIN) + gap; //primo blocco di testo sotto l'intestazione

  for (const blocco of BLOCCHI) {
    const x = width < 850 ? margine : margine + col * blocco.colOffset;
    const yTesto = y + 24 * 1.4; //il ciclo disegna e calcola la corrdinata y di ognuno dei tre blocchi di testo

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

    y = yTesto + contaRighe(blocco.testo, wColonna, 20) * 20 * inter + gap; //aggiorna la coordinata y, sommando l'altezza del paragrafo appena fatto e il gap sottostante, prima di scrivere il nuovo paragrafo
  }
  return y;
}

//quante righe occupa un testo
function contaRighe(testo, larghezza, size) {
  textFont("Trebuchet MS");
  textStyle(NORMAL);
  textSize(size);
  let righe = 1; //contatore
  let riga = ""; //riga che si sta costruendo, variabile vuota che verrà riempita da parole testo
  for (const parola of testo.split(" ")) { //testo diviso in parole singole
    let prova = riga;
    if (riga !== "") { //controlla che riga non sia vuota
      prova += " "; //aggiunge spazio
    }
    prova += parola; //aggiunge parola successiva
    if (riga !== "" && textWidth(prova) > larghezza) {
      righe++; //se la parola non entra va a capo
      riga = parola;
    } else {
      riga = prova; //si aggiunge una parola alla volta per verificare che entri nello spazio disponibile
    }
  }
  return righe;
}

//altezza bottone
function altezzaBottone() {
  return max(griglia().h, 36);
}

//bottone in basso link a Google Sheets
function disegnaBottoneSheet(yBottone) {
  const g = griglia(); //misura griglia bottoni
  const h = altezzaBottone();

  //testo sempre a 20px: se finestra si restringe bottone non scende sotto misura del testo
  textFont(workSans);
  textSize(20);
  const lungo = "Discover the dataset";
  const ciSta = textWidth(lungo) + h * 0.6 <= g.w; //nome intero se ci sta nella larghezza della griglia, altrimenti solo "Dataset"
  const testo = ciSta ? lungo : "Dataset";
  const w = max(g.w, textWidth(testo) + h * 0.6);

  const x = width / 2 - w / 2; //colonna centrale della griglia, centrato orizzontalmente
  const y = yBottone; //sotto l'ultimo blocco alla stessa distanza tra i blocchi

  const mouseYScorretto = mouseY + scrollY;
  const sopra = mouseX > x && mouseX < x + w && mouseYScorretto > y && mouseYScorretto < y + h; //vero se mouse è su bottone

  noStroke();
  if (sopra) fill("#5c45d2");
  else fill("#281977");
  rect(x, y, w, h, h / 2);

  fill("#ffffff");
  textFont(workSans);
  textSize(20);
  textAlign(CENTER, CENTER);
  text(testo, x + w / 2, y + h / 2); //quando "Discover the dataset" non ci sta più, solo "Dataset"

  //click gestito da mousePressed di ricorrenti.js
  bottoniNav.push({ link: "https://docs.google.com/spreadsheets/d/1bBfkbnhPlMpUxN2Nf1iuXnHpjvYUomeceLQjjU1IGlI/edit?gid=1363528946#gid=1363528946", x, y, w, h });
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}