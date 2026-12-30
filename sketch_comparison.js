let tabella;

let conteggi = {};
let continenteDi = {};
let totale = 0;
let nMigrati = 0;
let paeseDa, paeseA;
let datiDa, datiA;
let colA, colDa;
let maxMedaglie, maxPop, maxGdp;
let scorri = 0;
let fineContenutoY = 0; //esattamente dove finisce il contenuto
const SOGLIA_LARGHEZZA = 1024;
let finePalliniY = 0;

//dizionario per la formattazione dei numeri delle barre con le relative unità di misura
const FORMATI = {
  gdp: {
    formatta: (valore) => ({
      testo: migliaia(String(round(valore))),
      unita: "$"
    })
  },
  pop: {
    formatta: (valore) => formattaPopolazione(valore)
  },
  medaglie: {
    formatta: (valore) => ({
      testo: String(round(valore)),
      unita: "medals"
    })
  }
};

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
  const sottoSoglia = width < SOGLIA_LARGHEZZA;
  const x0 = margine; //partenza da sinistra
  const y0 = 272; //partenza dall'alto
  const larghezza = sottoSoglia ? width - margine * 2 : width * 0.43;
  const passo = min(larghezza / COLONNE_PALLINI, 25);
  const diametro = passo * 0.75;
  


  for (let i=0; i < totale; i++) {
    const colonna = i % COLONNE_PALLINI;
    const riga = floor(i / COLONNE_PALLINI); 
    ultimaRiga = riga;

    const cx = x0 + colonna * passo + passo / 2; //centro pallino x
    const cy = y0 + riga * passo + passo / 2; //centro pallino y
    
    const eMigrato = i < nMigrati;
    let c;
    if (eMigrato) {
      c = color(colDa);
    } else {
      c = color(colA);
      c.setAlpha(127);
    }

    fill(c);
    circle(cx, cy, diametro);

  }
  finePalliniY = totale > 0 ? y0 + (ultimaRiga + 1) * passo : y0;
}

function decimaliConVirgola(numero, divisore) {
  const arrotondato = round((numero / divisore) * 10) / 10;
  return String(arrotondato).replace(".", ",");
}

//assegno alla popolazione un'unità di misura diversa in base alla cifra 
function formattaPopolazione(valore) {
  if (valore >= 1000000000) {
    return {
      testo: decimaliConVirgola(valore, 1000000000),
      unita: "billion"
    };
  }
  if (valore >= 1000000) {
    return {
      testo: decimaliConVirgola(valore, 1000000),
      unita: "million"
    };
  }
  if (valore >= 1000) {
    return {
      testo: migliaia(String(round(valore))),
      unita: "thousand"
    };
  }
}


function disegnaRiquadro (x, y, w, h, titolo, valDa, valA, massimo, unita, rientro = 0) {
  //titolo box
  noStroke();
  fill(255);
  textFont(workSans);
  textSize(24);
  textAlign(LEFT, CENTER);
  text(titolo, x + rientro, y + 12);

  disegnaRiga(x + rientro, y + 50, y + 80, 18, w * 0.8, paeseDa, valDa, massimo, colDa, unita); //per paese di partenza
  disegnaRiga(x + rientro, y + 110, y + 140, 18, w * 0.8, paeseA, valA, massimo, colA, unita);//per paese di arrivo
}

//mette per gdp il puntino delle migliaia dopo 3 cifre a partire da destra 
function migliaia(testo) {
  let risultato = "";
  let contatore = 0;

  for (let i = testo.length - 1; i >= 0; i--) {
    risultato = testo[i] + risultato;
    contatore++;
    if (contatore === 3 && i > 0) { //non mette il puntino per i valori con meno di 3 cifre
      risultato = "." + risultato;
      contatore = 0;
    }
  }

  return risultato;
}

function disegnaRiga(x, yNome, yBarra, spessore, lunghMax, nome, valore, massimo, colore, tipo) {
  const cfg = FORMATI[tipo] || {
    formatta: (v) => ({ testo: String(round(v)), unita: "" })
  };

  //nome del paese 
  noStroke();
  fill(255);
  textFont("Trebuchet MS");
  textSize(20);
  textAlign(LEFT, CENTER);
  text(nome, x, yNome);

  //lunghezza barre
  let lunghezza = (valore / massimo) * lunghMax;
  if (valore > 0) lunghezza = max(lunghezza, spessore); //anche se ha un valore bassissimo vedo almeno un pallino

  //disegni barre
  fill(colore);
  rect(x, yBarra - spessore / 2, lunghezza, spessore, spessore / 2);

  //valore numerico e unità di misura
  const mancaDato = valore === null || valore === undefined;
  const formattato = mancaDato ? { testo: "-", unita: "" } : cfg.formatta(valore);
  const valoreTesto = formattato.testo;
  const testoUnita = formattato.unita;

  const xValore = x + lunghezza + 10;
  fill(255);
  textFont(workSans);
  textSize(20);
  textAlign(LEFT, CENTER);
  text(valoreTesto, xValore, yBarra);

  const larghezzaNumero = textWidth(valoreTesto); //mi serve per capire quanto dopo posizionare l'unità di misura

  //unità di misura
  if (testoUnita) {
    textFont("Trebuchet MS");
    textSize(18);
    text(testoUnita, xValore + larghezzaNumero + 5, yBarra);
  }
}

function disegnaRiquadri() {
  const { margine, h } = griglia();
  const gap = margine * 0.7;                          
  const hBox = 155;           
  const sottoSoglia = width < SOGLIA_LARGHEZZA;

  const x = sottoSoglia ? margine : width * 0.48;
  const w = sottoSoglia ? width - margine * 2 : width - margine - x;
  const alto = sottoSoglia ? finePalliniY + 45 : 170;

  const rientro = sottoSoglia ? 0 : w * 0.05;

  fineContenutoY = max(finePalliniY, alto + 3 * hBox + 2 * gap+35);

  disegnaRiquadro(x, alto, w, hBox, "GDP per capita", datiDa.gdp, datiA.gdp, maxGdp, "gdp", rientro);
  disegnaRiquadro(x, alto + hBox + gap, w, hBox, "Population", datiDa.pop, datiA.pop, maxPop, "pop", rientro);
  disegnaRiquadro(x, alto + 2 * (hBox + gap), w, hBox, "Medals", datiDa.medaglie, datiA.medaglie, maxMedaglie, "medaglie", rientro);

  push();
  stroke(255);
  strokeWeight(0.5);
  for (let i = 0; i < 2; i++) {
    const yLinea = alto + (i + 1) * (hBox + gap) - gap * 0.5;
    line(x + rientro, yLinea, x + w, yLinea);
  }
  pop();
}

function disegnaIntestazione() {
  const { margine} = griglia();
  push();
  noStroke();
  textAlign(LEFT, CENTER);
  let x = margine;
  //testo sopra paese...atleti
  const genitivo = paeseA.endsWith("s") ? "'" : "'s"; //controllo sul genitivo sassone
  fill(255);
  textFont(workSans);
  textSize(24);
  text(paeseA + genitivo + " Athletes", margine, 185);
  //numero totale atleti
  fill(255);
  textFont(workSans);
  textSize(24);
  text((totale), x, 240);
  x += textWidth((totale)) + 6; //sposto la coordinata x verso destra 
  //scritta athleths
  textFont("Trebuchet MS");
  textSize(20);
  text("athletes", x, 240);
  x += textWidth("athletes") + 40; //sposto la coordinata x verso destra 
  //numero atleti migrati
  fill(colDa);
  textFont(workSans);
  textSize(24);
  text((nMigrati), x, 240);
  x += textWidth((nMigrati)) + 6; //sposto la coordinata x verso destra 
  //scritta born in 
  fill(255);
  textFont("Trebuchet MS");
  textSize(20);
  text("born in " + paeseDa, x, 240);
  pop();
}

function draw() {
  background(BG);
  if (gestisciSchermoPiccolo()) return; // schermo piccolo (da ricorrenti.js)
  if (!tabella) return;
  
  //da ricorrenti.js
  disegnaNav();
  disegnaBreadCrumb();
  disegnaTitolo(); // "Migration flow" + paesi cliccati (ricorrenti.js)

  const { margine, h } = griglia();
  const yTop = 165;
  const yBottom = height - margine * 0.5 - h - 20;
  const scorriMax = max(0, fineContenutoY - yBottom-30);
  scorri = constrain(scorri, 0, scorriMax);

  push();
  drawingContext.save();
  drawingContext.beginPath();
  drawingContext.rect(0, yTop, width, yBottom - yTop);
  drawingContext.clip();
  translate(0, -scorri);
  disegnaPallini();
  disegnaIntestazione();
  disegnaRiquadri();
  drawingContext.restore();
  pop();

  if (scorri < scorriMax) disegnaSfumato(yTop, yBottom, scorriMax);
  scorri = disegnaBarraScorrimento(yTop, yBottom, scorri, scorriMax); //da ricorrenti (barra di scorrimento)

  disegnaBottoni();

  aggiornaCursore(); // da ricorrenti.js
}

//scorrimento con la rotella del mouse
function mouseWheel(event) {
  scorri += event.delta;
  return false;
}

//funzione per aggiungere lo sfumato quando è necessario scorrere
function disegnaSfumato(yTop, yBottom, scorriMax) {
  const altezzaBordo = 45;
  const yInizio = yBottom - altezzaBordo;
  const yFine = yBottom + 16;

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

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}