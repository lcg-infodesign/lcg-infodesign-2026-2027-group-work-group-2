let tabella;
let workSans;
const MIN_ATLETI = 2;

const BG = "#190A32";
const COLORI = {
  Americas: "#FF0051",
  Oceania: "#1600FF",
  Africa: "#FFFFFF",
  Asia: "#F2FF00",
  Europe: "#00FE93",
};

const STESSO_PAESE = {
  "Federal Republic of Germany": "Germany",
  "German Democratic Republic": "Germany",
  "Bohemia": "Czech Republic",
  "Unified Team": "Russia",
  "Soviet Union": "Russia",
  "Yugoslavia": "Serbia",
};

let conteggi = {};
let continenteDi = {};
let totale = 0;
let nMigrati = 0;
let paeseDa, paeseA;
let datiDa, datiA;
let colA, colDa;
let maxMedaglie, maxPop, maxGdp;

async function setup() {
  createCanvas(windowWidth, windowHeight);
  tabella = await loadTable("assets/olympic.csv", ",", true);
  calcolaRigheUniche(tabella);
  workSans = await loadFont("assets/WorkSans-Bold.ttf");
  fontTitolo = await loadFont("assets/MontserratAlternates-Bold.ttf"); // font del titolo (ricorrenti.js)
  const parametri = getURLParams();
  paeseDa = decodeURIComponent(parametri.da);
  paeseA = decodeURIComponent(parametri.a);

  conteggio(); 
  maxGdp = conteggi["2008"]?.["Luxembourg"]?.gdp;
  maxPop = conteggi["2020"]?.["China"]?.pop;
  contaMedaglie ();
  maxMedaglie = conteggi["2024"]?.["United States"]?.medaglie;
  calcolaAnniDisattivi();
  const annoSalvato = parametri.anno;
  annoScelto = annoSalvato;
  aggiornaDati(); 
}

function valoreNull (testo) { //funzione per controllare che gdp e popolazione abbiano un valore
  if (testo === "" || testo === "no_data") return null;
  return float(testo);
}

function conteggio() {
  conteggi = {};
  continenteDi = {};

  for (const r of righeUniche) {
    const anno = tabella.getString(r, "year");
    const partecipazione = tabella.getString(r, "gapminder_countryname");
    let nascita = tabella.getString(r, "birth_country_full");

    if (STESSO_PAESE[nascita]) nascita = STESSO_PAESE[nascita];

    const contGara = tabella.getString(r, "continent_ destination");
    const contNascita = tabella.getString(r, "continent_ origin");
    if (partecipazione !== "" && contGara !== "") continenteDi[partecipazione] = contGara;
    if (nascita !== "" && contNascita !== "") continenteDi[nascita] = contNascita;

    if (partecipazione !== "") {
      if (!conteggi[anno]) conteggi[anno] = {};
      if (!conteggi[anno][partecipazione]) {
        const gdp = valoreNull(tabella.getString(r, "gdp_per_capita_ppp "));
        const pop = valoreNull(tabella.getString(r, "population"));
        conteggi[anno][partecipazione] = { totale: 0, migrati: 0, medaglie: 0, gdp: gdp, pop: pop }; //se vuoto metto a 0 totale e migrati
      }
      conteggi[anno][partecipazione].totale++; //incremento totale per quel paese e quell'edizione

      if (nascita !== "" && nascita !== partecipazione && nascita === paeseDa) {
        conteggi[anno][partecipazione].migrati++; //incremento migrati per quel paese e quell'edizione
      }
    }
  }
}

function contaMedaglie () {
  for (let r = 0; r < tabella.getRowCount(); r++) { //devo contare tutte le righe e non solo righe uniche perchè un atleta anche se doppio può vincere più medaglie 
    const anno = tabella.getString(r, "year");
    const partecipazione = tabella.getString(r, "gapminder_countryname");
    const medaglia = tabella.getString(r, "medal");

    if (medaglia !== "" && conteggi[anno] && conteggi[anno][partecipazione]) {
      conteggi[anno][partecipazione].medaglie++;
    } //se la riga ha una medaglia e non è vuota la incrementa
  }
}

function calcolaAnniDisattivi() {
  anniDisattivi = ANNI.map((x) => x.anno).filter((anno) => {
    const c = conteggi[anno] && conteggi[anno][paeseA];
    return !c || c.migrati < MIN_ATLETI;
  });
}

function aggiornaDati() {
  const vuoto = { totale: 0, migrati: 0, medaglie: 0, gdp: null, pop: null }; //inizializzo con tutto vuoto
  datiA = (conteggi[annoScelto] && conteggi[annoScelto][paeseA]) || vuoto; //dati paese arrivo
  datiDa = (conteggi[annoScelto] && conteggi[annoScelto][paeseDa]) || vuoto; //dati paese partenza
  totale = datiA.totale;
  nMigrati = datiA.migrati;

  colA = COLORI[continenteDi[paeseA]];
  colDa = COLORI[continenteDi[paeseDa]];

  console.log(datiDa, datiA);
}

function disegnaPallini () {
  const COLONNE_PALLINI = 30;
  const RIGHE_MAX = 21;    
  const { margine, h } = griglia();
  const x0 = margine; //partenza da sinistra
  const y0 = height * 0.33; //partenza dall'alto
  const altezza = (height - h - margine)- y0;   // spazio fino ai bottoni degli anni
  const larghezza = width * 0.5;
  const passo = min(larghezza / COLONNE_PALLINI, altezza / RIGHE_MAX);
  const diametro = passo * 0.75;
  


  for (let i=0; i < totale; i++) {
    const colonna = i % COLONNE_PALLINI;
    const riga = floor(i / COLONNE_PALLINI); 

    const cx = x0 + colonna * passo + passo / 2; //centro pallino x
    const cy = y0 + riga * passo + passo / 2; //centro pallino y
    
    const eMigrato = i < nMigrati;
    let c;
    if (eMigrato) {
      c = color(colDa);
    } else {
      c = color(colA);
      c.setAlpha(80);
    }

    fill(c);
    circle(cx, cy, diametro);

  }

}

function disegnaRiquadro (x, y, w, h, titolo, valDa, valA, massimo) {
  const u = griglia().h;
  //contorno box
  fill(BG);
  stroke(255);
  strokeWeight(3);
  rect(x, y, w, h, min(30, w * 0.06, h * 0.2));
  //titolo box
  noStroke();
  fill(255);
  textFont(workSans);
  textSize(u * 0.45);
  textAlign(LEFT, CENTER);
  text(titolo, x + w * 0.05, y + h * 0.17);

  disegnaRiga(x + w * 0.05, y + h * 0.37, y + h * 0.52, h * 0.10, w * 0.75, paeseDa, valDa, massimo, colDa); //per paese di partenza
  disegnaRiga(x + w * 0.05, y + h * 0.66, y + h * 0.81, h * 0.10, w * 0.75, paeseA, valA, massimo, colA); //per paese di arrivo
}

function disegnaRiga(x, yNome, yBarra, spessore, lunghMax, nome, valore, massimo, colore) {
  const u = griglia().h;

  //nome del paese 
  noStroke();
  fill(255);
  textFont("Trebuchet MS");
  textSize(u * 0.3);
  textAlign(LEFT, CENTER);
  text(nome, x, yNome);
  //lunghezza barre
  let lunghezza = (valore / massimo) * lunghMax;
  if (valore > 0) lunghezza = max(lunghezza, spessore); //anche se ha un valore bassissimo vedo almeno un pallino
  //disegni barre
  fill(colore);
  rect(x, yBarra - spessore / 2, lunghezza, spessore, spessore / 2);
}

function disegnaRiquadri()  {
  const { margine, h } = griglia();
  const basso = height - margine * 0.5 - h - margine;  
  const gap = margine * 0.7;                          
  const alto = height * 0.21;                         
  const hBox = (basso - alto - 2 * gap) / 3;           
  const x = width * 0.565;                             
  const w = width - margine - x;    

  disegnaRiquadro (x,alto, w, hBox, "GDP", datiDa.gdp, datiA.gdp, maxGdp); //riquadro gdp
  disegnaRiquadro (x, alto + hBox + gap, w, hBox, "Population", datiDa.pop, datiA.pop, maxPop); //riquadro popolazione
  disegnaRiquadro (x, alto + 2 * (hBox + gap)	, w, hBox, "Medals", datiDa.medaglie, datiA.medaglie,maxMedaglie); //riquadro medaglie

}

function disegnaIntestazione() {
  const { margine, h } = griglia();
  push();
  noStroke();
  textAlign(LEFT, CENTER);
  let x = margine;
  const y = height * 0.3;
  //testo sopra paese...atleti
  const genitivo = paeseA.endsWith("s") ? "'" : "'s"; //controllo sul genitivo sassone
  fill(255);
  textFont(workSans);
  textSize(h * 0.5);
  text(paeseA + genitivo + " Athletes", margine, height * 0.24);
  //numero totale atleti
  fill(255);
  textFont(workSans);
  textSize(h * 0.45);
  text((totale), x, y);
  x += textWidth((totale)) + 6; //sposto la coordinata x verso destra 
  //scritta athleths
  textFont("Trebuchet MS");
  textSize(h * 0.3);
  text("athletes", x, y);
  x += textWidth("athletes") + h * 0.8; //sposto la coordinata x verso destra 
  //numero atleti migrati
  fill(colDa);
  textFont(workSans);
  textSize(h * 0.45);
  text((nMigrati), x, y);
  x += textWidth((nMigrati)) + 6; //sposto la coordinata x verso destra 
  //scritta born in 
  fill(255);
  textFont("Trebuchet MS");
  textSize(h * 0.3);
  text("born in " + paeseDa, x, y);
  pop();
}

function draw() {
  background(BG);
  if (!tabella) return;
  
  //da ricorrenti.js
  disegnaNav();
  disegnaBreadCrumb();
  disegnaTitolo(); // "Migration flow" + paesi cliccati (ricorrenti.js)
  disegnaBottoni();

  disegnaPallini(); 
  disegnaIntestazione(); 
  disegnaRiquadri();
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}