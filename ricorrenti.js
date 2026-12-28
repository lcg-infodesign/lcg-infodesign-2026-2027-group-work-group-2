const BG = "#190A32";
const MIN_ATLETI = 2; //i flussi con meno di 2 atleti vengono ignorati

//colore di ogni continente
const COLORI = {
  Americas: "#FF0051",
  Oceania: "#1600FF",
  Africa: "#FFFFFF",
  Asia: "#F2FF00",
  Europe: "#00FE93",
};
const OPACITA = 150;
//colore trasparenti
const COLORI_OPACITA = {
  Americas: [255, 0, 81, OPACITA],
  Oceania:  [22, 0, 255, OPACITA],
  Africa:   [255, 255, 255, OPACITA],
  Asia:     [242, 255, 0, OPACITA], 
  Europe:   [0, 254, 147, OPACITA], 
};

// opacità ridotta per gli omini decorativi di sfondo (es. pagina About Dataset e Global)
const OPACITA_SFONDO = 45;
const COLORI_SFONDO = {
  Americas: [255, 0, 81, OPACITA_SFONDO],
  Oceania:  [22, 0, 255, OPACITA_SFONDO],
  Africa:   [255, 255, 255, OPACITA_SFONDO],
  Asia:     [242, 255, 0, OPACITA_SFONDO],
  Europe:   [0, 254, 147, OPACITA_SFONDO],
};

// nomi storici che oggi corrispondono a un altro paese
const STESSO_PAESE = {
  "Federal Republic of Germany": "Germany",
  "German Democratic Republic": "Germany",
  "Bohemia": "Czech Republic",
  "Unified Team": "Russia",
  "Soviet Union": "Russia",
  "Yugoslavia": "Serbia",
};

const ANNI = [
  { anno: "2008", etichetta: "Beijing 2008" },
  { anno: "2012", etichetta: "London 2012" },
  { anno: "2016", etichetta: "Rio de Janeiro 2016" },
  { anno: "2020", etichetta: "Tokyo 2020" },
  { anno: "2024", etichetta: "Paris 2024" },
];

let annoScelto = "2008"; //quando apre sito si parte a vedere dati del 2008
let anniDisattivi = [];

function disegnaBottoni() {
  const g = griglia();
  const { margine } = g;
  const disponibile = width - 2 * margine;
  const y0 = margine * 0.5;

  textFont(workSans);
  textSize(20);
  textAlign(CENTER, CENTER);

  //testo sempre a 20px, bottone non scende sotto misura del testo
  const h = max(g.h, 36); // altezza minima
  const margineTesto = h * 0.6; //spazio interno ai lati testo
  const wNomi = max(ANNI.map((a) => textWidth(a.etichetta))) + margineTesto; //larghezza minima (con nome città)
  const wAnni = max(ANNI.map((a) => textWidth(a.anno))) + margineTesto; //larghezza minima (solo anno)

  //nome completo se bottoni ci stanno, altrimenti solo anno edizione
  const GAP_MIN = 12;
  const soloAnno = COLONNE * max(g.w, wNomi) + (COLONNE - 1) * GAP_MIN > disponibile;
  const w = max(g.w, soloAnno ? wAnni : wNomi);
  const spazio = max((disponibile - COLONNE * w) / (COLONNE - 1), 0);

  let x = margine;
  const y = height - y0 - h;

  bottoni = [];

  for (const a of ANNI) {
    const scelto = a.anno === annoScelto;
    const disattivo = anniDisattivi.includes(a.anno);
    const sopra = mouseX > x && mouseX < x + w && mouseY > y && mouseY < y + h;

    noStroke();
    if (disattivo) fill("#24203C"); //grigio
    else if (scelto) fill(255);
    else if (sopra) fill("#5c45d2");
    else fill("#281977");
    rect(x, y, w, h, h / 2);

    if (disattivo) fill("#7E7E7E");
    else if (scelto) fill("#281977");
    else fill(255);
    text(soloAnno ? a.anno : a.etichetta, x + w / 2, y + h / 2); // nome della città, o solo l'anno se non c'è spazio

    bottoni.push({ anno: a.anno, x, y, w, h, disattivo }); // salvo solo l'anno
    x += w + spazio;
  }
}

// pagine raggiungibili dai bottoni in alto
const PAGINE = [
  { etichetta: "About Us", link: "aboutUs.html" },
  { etichetta: "About Dataset", link: "aboutDataset.html" },
];
const COLONNE = 5;// stessa griglia dei bottoni degli anni
let bottoniNav = [];// posizione dei bottoni in alto
let bottoni = [];
let nastroSopra = null; // il nastro del chord sotto il mouse
let nastroPaeseSopra = null; // il nastro del sankey (pagina continent) sotto il mouse

// misure comuni a tutti i bottoni
function griglia() {
  const margine = 48;
  const disponibile = width - 2 * margine;
  const w = disponibile * 0.19;
  const h = w / 5.5;
  const spazio = (disponibile - COLONNE * w) / (COLONNE - 1);
  return { margine, w, h, spazio };
}

// BARRA DI SCORRIMENTO
const BARRA_LARGHEZZA = 6;
const BARRA_MARGINE_DX = 14; // distanza dal bordo destro
const BARRA_AREA_CLICK = 24; // zona sensibile attorno alla barra, 

const barra = { attiva: false, trascina: false, offset: 0, y: 0, yTop: 0, hFinestra: 0, hCursore: 0 };

function barraX() {
  return width - BARRA_MARGINE_DX - BARRA_LARGHEZZA;
}

// disegna la barra, gestisce il trascinamento e restituisce il nuovo scorrimento
function disegnaBarraScorrimento(yTop, yBottom, scorri, scorriMax) {
  barra.attiva = scorriMax > 0;
  if (!barra.attiva) {
    barra.trascina = false;
    return scorri;
  }

  const hFinestra = yBottom - yTop;
  const hCursore = max(30, (hFinestra * hFinestra) / (hFinestra + scorriMax));
  const corsa = max(hFinestra - hCursore, 1); // quanto può muoversi il cursore

  // se sto trascinando, la posizione del mouse decide lo scorrimento
  if (barra.trascina) {
    const t = constrain((mouseY - barra.offset - yTop) / corsa, 0, 1);
    scorri = t * scorriMax;
  }

  const y = yTop + corsa * (scorri / scorriMax);
  Object.assign(barra, { y, yTop, hFinestra, hCursore }); // li memorizzo per mousePressed

  noStroke();
  fill(255, 40);
  rect(barraX(), yTop, BARRA_LARGHEZZA, hFinestra, 4);
  fill(255, barra.trascina ? 255 : 180); 
  rect(barraX(), y, BARRA_LARGHEZZA, hCursore, 4);

  return scorri;
}

// true se il mouse è nella zona sensibile della barra
function sopraBarra() {
  if (!barra.attiva) return false;
  const dentroX = mouseX > barraX() - BARRA_AREA_CLICK / 2;
  const dentroY = mouseY > barra.yTop && mouseY < barra.yTop + barra.hFinestra;
  return dentroX && dentroY;
}

//true se il click è sulla barra
function barraPremuta() {
  if (!sopraBarra()) return false;

  const suCursore = mouseY >= barra.y && mouseY <= barra.y + barra.hCursore;
  barra.offset = suCursore ? mouseY - barra.y : barra.hCursore / 2; // click sul binario: il cursore salta lì
  barra.trascina = true;
  return true;
}

function mouseReleased() {
  barra.trascina = false;
}

// CURSORE: manina su tutto ciò che è cliccabile, freccia altrove
function sopraArea(b) {
  return mouseX > b.x && mouseX < b.x + b.w && mouseY > b.y && mouseY < b.y + b.h;
}

function aggiornaCursore() {
  const cliccabile =
    barra.trascina ||
    sopraBarra() ||
    nastroSopra !== null ||
    nastroPaeseSopra !== null ||
    (bottoneReverse !== null && anniReverse.includes(annoScelto) && sopraArea(bottoneReverse)) ||
    bottoni.some((b) => !b.disattivo && sopraArea(b)) || // i bottoni grigi restano con la freccia
    bottoniNav.some(sopraArea) ||
    bottoniBreadcrumb.some(sopraArea);

  cursor(cliccabile ? HAND : ARROW);
}

// schermo troppo piccolo
const LARGHEZZA_MIN = 700;

function gestisciSchermoPiccolo() {
  const pagina = fileCorrente();
  const troppoStretta = (pagina === "continent.html" || pagina === "index.html") && windowWidth < LARGHEZZA_MIN;

  if (!troppoStretta) return false;
  if (typeof workSans === "undefined" || !workSans) return true;

  // grafici non cliccabili
  bottoni = [];
  nastroSopra = null;
  nastroPaeseSopra = null;
  bottoneReverse = null; // il titolo non viene disegnato: bottone reverse non cliccabile
  barra.attiva = false; // la barra non viene disegnata
  barra.trascina = false;

  // nav e breadcrumb restano
  disegnaNav();
  disegnaBreadCrumb();
  aggiornaCursore();

  // messaggio al centro
  const titolo = "Screen too small";
  const sotto = "Please enlarge your window to view the charts.";
  noStroke();
  fill(255);
  textFont(workSans);
  textAlign(CENTER, CENTER);

  textSize(20);
  text(titolo, width / 2, height / 2 - 16);

  textSize(18);
  text(sotto, width / 2, height / 2 + 12);
  return true;
}

function disegnaNav() {
  const { margine, h } = griglia();
  const y = margine;
  const gap = width * 0.05;

  bottoniNav = [];
  textFont(workSans);
  textSize(20);
  textAlign(LEFT, CENTER);
  noStroke();

  // parto dal margine destro e vado verso sinistra
  let destra = width - margine;
  for (let i = PAGINE.length - 1; i >= 0; i--) {
    const p = PAGINE[i];
    const w = textWidth(p.etichetta); // area cliccabile larga quanto il testo
    const x = destra - w;
    const sopra = mouseX > x && mouseX < x + w && mouseY > y - h / 2 && mouseY < y + h / 2;

    noStroke();
    if (sopra) fill("#5c45d2");
    else fill("#ffffff");
    text(p.etichetta, x, y);

    bottoniNav.push({ link: p.link, x, y: y - h / 2, w, h });
    destra = x - gap; // la voce successiva va a sinistra, dopo il gap
  }
}

function mousePressed() {
  //barra di scorrimento
  if (barraPremuta()) return; 

  // bottone reverse (pagine continent e comparison)
  if (bottoneReverse && mouseX > bottoneReverse.x && mouseX < bottoneReverse.x + bottoneReverse.w && mouseY > bottoneReverse.y && mouseY < bottoneReverse.y + bottoneReverse.h) {
    invertiPaesi();
    return;
  }
  // bottoni degli anni
  for (const b of bottoni) {
    if (b.disattivo) continue; // bottone grigio: il click non fa niente
    if (mouseX > b.x && mouseX < b.x + b.w && mouseY > b.y && mouseY < b.y + b.h) {
      annoScelto = b.anno;
      storeItem("anno", annoScelto); // l'anno scelto vale per tutte le pagine
      aggiornaDati();
    }
  }

  // click su un nastro del chord apro la pagina di quel flusso
  // encodeURIComponent scrive i nomi in modo sicuro dentro l'indirizzo
  if (nastroSopra) {
    storeItem("anno", annoScelto); // per ritrovare lo stesso anno tornando indietro
    window.location.href =
      "continent.html?da=" + encodeURIComponent(nastroSopra.da) + "&a=" + encodeURIComponent(nastroSopra.a) + "&anno=" + annoScelto;
    return;
  }
 
  // click su un nastro del sankey apro la pagina comparison di quei due paesi
  if (nastroPaeseSopra) {
    storeItem("anno", annoScelto);
    window.location.href =
      "comparison.html?da=" + encodeURIComponent(nastroPaeseSopra.da) +
      "&a=" + encodeURIComponent(nastroPaeseSopra.a) +
      "&anno=" + annoScelto;
    return;
  }

  // bottoni di navigazione
  for (const b of bottoniNav) {
    if (mouseX > b.x && mouseX < b.x + b.w && mouseY > b.y && mouseY < b.y + b.h) {
      window.location.href = b.link; // apre la pagina
    }
  }

  // breadcrumb
  for (const b of bottoniBreadcrumb) {
    if (mouseX > b.x && mouseX < b.x + b.w && mouseY > b.y && mouseY < b.y + b.h) {
      window.location.href = b.link;
    }
  }
}

const PAGINE_SITO = {
  "introduction.html": "Introduction",
  "index.html": "Global",
  "continent.html": "Continents",
  "comparison.html": "Comparison",
  "aboutUs.html": "About Us",
  "aboutDataset.html": "About Dataset",
};

const PAGINE_ESCLUSE_BREADCRUMB = ["aboutUs.html", "aboutDataset.html"]; //le due pagine About non compaiono mai nel breadcrumb, all'interno delle pagine compare solo "Global"
let percorso = []; // file visitati in ordine
let bottoniBreadcrumb = []; // posizione delle voci cliccabili

//pagina corrente
function fileCorrente() {
  const file = window.location.pathname.split("/").pop(); //spiegato da Claude per segnare il percorso
  return file === "" ? "index.html" : file;
}

// ripulisce l'array tenendo solo pagine valide ed escludendo aboutUs e aboutDataset
function filtraPercorso(lista) {
  return lista.filter(p => PAGINE_SITO[p] && !PAGINE_ESCLUSE_BREADCRUMB.includes(p)); // rimuove pagine non censite o escluse
}

// mette sempre "Introduction" come prima voce del breadcrumb
function assicuraIntroductionInTesta(lista) {
  const senzaIntro = lista.filter(p => p !== "introduction.html"); //evita duplicati
  return ["introduction.html", ...senzaIntro]; //inserisce introduction all'inizio
}

// aggiorna il percorso all'apertura della pagina
function aggiornaPercorso() {
  const file = fileCorrente();
  if (!PAGINE_SITO[file]) return;

  if (PAGINE_ESCLUSE_BREADCRUMB.includes(file)) { //su aboutUs e aboutDataset non compare Introduction
    percorso = []; // azzera il percorso locale
    return; // non modifica il percorso salvato
  }
  percorso = filtraPercorso(getItem("percorso") || []);

  percorso = assicuraIntroductionInTesta(percorso); // assicura che Introduction sia sempre la prima voce

  const i = percorso.indexOf(file);
  if (i !== -1) percorso = percorso.slice(0, i + 1); //pagina già visitata o se torno in dietro, la pagina viene rimossa
  else percorso.push(file); //se è una pagina nuova viene aggiunta in fondo

  storeItem("percorso", percorso);
}
window.addEventListener("pageshow", () => { //riallinea quando si torna indietro con la freccia del browser
  aggiornaPercorso(); // aggiorna e ripulisce il percorso anche da cache
});

function disegnaVoceBreadcrumb(testo, link, x, y, h, cliccabile) { //disegna una voce del breadcrumb e gestisce il click
  const sopra = mouseX > x && mouseX < x + textWidth(testo) && mouseY > y - h / 2 && mouseY < y + h / 2; //controlla se il mouse è sopra il testo

  if (sopra) fill("#5c45d2"); //se c'è il mouse sopra usa il colore hover
  else fill(255); //altrimenti usa il bianco

  textSize(20); //imposta la dimensione del carattere
  text(testo, x, y); //disegna la stringa nella posizione indicata

  if (cliccabile) { //registra l'area cliccabile solo se la voce può aprire una pagina
    bottoniBreadcrumb.push({ link, x, y: y - h / 2, w: textWidth(testo), h }); //salva coordinate e link per mousePressed
  }

  return textWidth(testo); //restituisce la larghezza disegnata per spostare la x successiva
}

function disegnaBreadCrumb() {
  const file = fileCorrente(); // egge la pagina aperta

  if (PAGINE_ESCLUSE_BREADCRUMB.includes(file)) { //in aboutUs e aboutDataset viene mostrato sempre e solo global
    disegnaLinkGlobal(); //disegna il link verso Index
    return; //esce prima di disegnare il breadcrumb
  }

  if (windowWidth < 1000 || windowHeight < 400){
    disegnaLinkGlobal(); //disegna il link verso Index
    return; //esce prima di disegnare il breadcrumb
  }

  percorso = assicuraIntroductionInTesta(filtraPercorso(percorso)); //doppia sicurezza contro residui di pagine escluse

  const { margine, h } = griglia();
  let x = margine;
  const y = margine;
  const gap = margine * 0.2; //spazio prima e dopo il >

  bottoniBreadcrumb = [];
  textFont(workSans);
  textAlign(LEFT, CENTER);
  noStroke();

  for (let i = 0; i < percorso.length; i++) {
    const nome = PAGINE_SITO[percorso[i]];
    const ultima = i === percorso.length - 1;

    if (i > 0) { // per tutte le voci dopo la prima disegna la freccia separatrice
      fill(255);
      textSize(20); // imposta la dimensione della freccia
      text(">", x, y); // disegna il carattere separatore
      x += textWidth(">") + gap; // sposta x oltre la freccia e lo spazio
    }

    // sulla pagina corrente il link è l'indirizzo completo
    let link = percorso[i];
    if (ultima) {
      const url = new URL(window.location.href);
      if (url.searchParams.has("anno")) url.searchParams.set("anno", annoScelto); // mantiene l'anno selezionato
      link = url.href;
    }

    const wNome = disegnaVoceBreadcrumb(nome, link, x, y, h, true); // tutte le voci sono cliccabili
    x += wNome + gap; // spazio prima della voce successiva
  }
}

function disegnaLinkGlobal() {
  const { margine, h } = griglia();
  let x = margine;
  const y = margine;
  const nome = "Global";

  bottoniBreadcrumb = [];
  textFont(workSans);
  textAlign(LEFT, CENTER);
  noStroke();

  disegnaVoceBreadcrumb(nome, "index.html", x, y, h, true, false); //disegna Global sempre cliccabile e bianco
}

let righeUniche = [];
function calcolaRigheUniche(t) {
  righeUniche = [];
  const visti = {};
  for (let r = 0; r < t.getRowCount(); r++) {
    const verifica =
      t.getString(r, "year") + "|" +
      t.getString(r, "gapminder_countryname") + "|" +
      t.getString(r, "used_name");

    if (visti[verifica]) continue;
    visti[verifica] = true;
    righeUniche.push(r); 
  }
}

//titoli
//array con i continenti
const CONTINENTI_TITOLO = ["Americas", "Oceania", "Africa", "Asia", "Europe"];

let fontTitolo;
let WorkSans;

const TITOLO_FISSO = "Migration flow"; // prima parte, uguale in tutte le pagine
const TITOLO_MIN = 28; // dimensione minima del titolo
const SEPARATORE = " → "; // tra partenza e arrivo (per tornare al trattino: " - ")

// legge dall'indirizzo il flusso cliccato: continent.html?da=Europe&a=Americas
// restituisce null se manca o se i nomi non sono continenti veri
function flussoDaIndirizzo() {
  const parametri = getURLParams();
  const da = decodeURIComponent(parametri.da || "") || getItem("flussoDa");
  const a = decodeURIComponent(parametri.a || "") || getItem("flussoA");
  if (!CONTINENTI_TITOLO.includes(da) || !CONTINENTI_TITOLO.includes(a)) return null;
  return { da, a };
}

// legge dall'indirizzo i due paesi cliccati nel sankey: comparison.html?da=Brazil&a=Portugal
// restituisce null se ne manca uno
function paesiDaIndirizzo() {
  const parametri = getURLParams();
  const da = decodeURIComponent(parametri.da || "");
  const a = decodeURIComponent(parametri.a || "");
  if (da === "" || a === "") return null;
  return { da, a };
}

// seconda parte del titolo: cambia in base alla pagina e al flusso cliccato
function sottotitolo() {
  const file = fileCorrente();
  if (file === "comparison.html") {
    const paesi = paesiDaIndirizzo();
    if (!paesi) return ""; // indirizzo senza paesi: resta solo "Migration flow"
    return paesi.da + SEPARATORE + paesi.a; // es. Brazil → Portugal
  }
  if (file === "continent.html") {
    const flusso = flussoDaIndirizzo();
    if (!flusso) return ""; // indirizzo senza flusso valido: resta solo "Migration flow"
    return flusso.da + SEPARATORE + flusso.a; // es. Europe to Americas, anche Europe to Europe
  }

  if (file === "index.html") return "global overview";

  return "";
}

// titolo completo, "Migration flow Europe to Americas"
function testoTitolo() {
  if (fileCorrente() === "aboutUs.html") return "Discover the team"; // us
  if (fileCorrente() === "aboutDataset.html") return "Discover the dataset"; // dataset

  const resto = sottotitolo();
  return resto === "" ? TITOLO_FISSO : TITOLO_FISSO + " " + resto;
}

const yBaseTitolo = 115;

// disegna il titolo sotto il breadcrumb, allineato al margine sinistro
function disegnaTitolo() {
  if (!fontTitolo) return; // il font si sta ancora caricando
  // nella pagina comparison il titolo è "Paese [bottone] Paese", nella pagina continent "Continente [bottone] Continente"
  if ((fileCorrente() === "comparison.html" && paesiDaIndirizzo()) || (fileCorrente() === "continent.html" && flussoDaIndirizzo())) {
    disegnaTitoloContinentComparison();
    return;
  }

  const { margine, h } = griglia();
  const x = margine;
  const y = margine * 1.7;

  textFont(fontTitolo);
  let dimensione = max(h * 0.8, TITOLO_MIN);
  textSize(dimensione);

  // solo se il titolo esce dallo schermo (nomi di paesi lunghi) si rimpicciolisce per starci tra i due margini
  const larghezzaTitolo = textWidth(testoTitolo());
  if (larghezzaTitolo > width - 2 * margine) dimensione *= (width - 2 * margine) / larghezzaTitolo;

  noStroke();
  fill(255);
  textSize(dimensione);
  textAlign(LEFT, BASELINE);
  text(testoTitolo(), x, yBaseTitolo);
}

//titolo comparison con bottone reverse
let bottoneReverse = null; // posizione del bottone reverse
let anniReverse = null; // anni con dati nella comparison inversa (calcolati una volta sola)

// anni in cui la comparison inversa ha almeno MIN_ATLETI atleti (nati in "a" che gareggiano per "da")
function calcolaAnniReverse(da, a) {
  const conta = {}; // atleti per anno
  for (const r of righeUniche) {
    let nascita = tabella.getString(r, "birth_country_full");
    if (STESSO_PAESE[nascita]) nascita = STESSO_PAESE[nascita]; // come in conteggio()
    if (nascita === a && tabella.getString(r, "gapminder_countryname") === da) {
      const anno = tabella.getString(r, "year");
      conta[anno] = (conta[anno] || 0) + 1;
    }
  }
  return ANNI.map((x) => x.anno).filter((anno) => conta[anno] >= MIN_ATLETI);
}

function calcolaAnniReverseContinenti(da, a) {
  if (da === a) return []; // stesso continente: il flusso inverso è lo stesso
  const conta = {}; // atleti per "anno|paeseNascita|paeseGara"
  for (const r of righeUniche) {
    if (tabella.getString(r, "continent_ origin") !== a) continue;
    if (tabella.getString(r, "continent_ destination") !== da) continue;
    let nascita = tabella.getString(r, "birth_country_full");
    const gara = tabella.getString(r, "gapminder_countryname");
    if (STESSO_PAESE[nascita]) nascita = STESSO_PAESE[nascita];
    if (nascita === "" || gara === "" || nascita === gara) continue; // non è migrato
    const chiave = tabella.getString(r, "year") + "|" + nascita + "|" + gara;
    conta[chiave] = (conta[chiave] || 0) + 1;
  }
  return ANNI.map((x) => x.anno).filter((anno) => Object.keys(conta).some((k) => k.startsWith(anno + "|") && conta[k] >= MIN_ATLETI));
}

// i due nomi del titolo con bottone reverse: paesi (comparison) o continenti (continent)
function nomiReverse() {
  return fileCorrente() === "continent.html" ? flussoDaIndirizzo() : paesiDaIndirizzo();
}

//funzioni titolo comparison
// titolo "Japan [bottone] United States"
function disegnaTitoloContinentComparison() {
  const paesi = nomiReverse();
  const { margine, h } = griglia();
  const y = margine * 1.7;

  if (anniReverse === null) anniReverse = fileCorrente() === "continent.html" ? calcolaAnniReverseContinenti(paesi.da, paesi.a) : calcolaAnniReverse(paesi.da, paesi.a);

  textFont(fontTitolo);
  let dimensione = max(h * 0.8, TITOLO_MIN);
  let hB = dimensione * 1.1; // altezza bottone
  let wB = hB * 1.35; // larghezza bottone
  let gap = hB * 0.18; // spazio tra nome e bottone

  // se il titolo esce dallo schermo si rimpicciolisce tutto
  textSize(dimensione);
  const larghezza = textWidth(paesi.da) + wB + 2 * gap + textWidth(paesi.a);
  if (larghezza > width - 2 * margine) {
    const k = (width - 2 * margine) / larghezza;
    dimensione *= k;
    hB *= k;
    wB *= k;
    gap *= k;
  }

  const centro = yBaseTitolo - dimensione * 0.35; // nomi e bottone allineati sullo stesso centro
  let x = margine;

  noStroke();
  fill(255);
  textSize(dimensione);
  textAlign(LEFT, BASELINE);
  text(paesi.da, x, yBaseTitolo);
  x += textWidth(paesi.da) + gap;

  disegnaBottoneReverse(x, centro - hB / 2, wB, hB);
  x += wB + gap;

  noStroke();
  fill(255);
  textAlign(LEFT, BASELINE);
  text(paesi.a, x, yBaseTitolo);
}

// bottone
function disegnaBottoneReverse(x, y, w, h) {
  const attivo = anniReverse.includes(annoScelto);
  const sopra = mouseX > x && mouseX < x + w && mouseY > y && mouseY < y + h;

  noStroke();
  if (!attivo) fill("#24203C"); //grigio
  else if (sopra) fill("#5c45d2");
  else fill("#281977");
  rect(x, y, w, h, h / 2);

  // icona reverse
  const colore = attivo ? 255 : "#7E7E7E";
  const r = h * 0.24;
  for (const inizio of [200, 20]) { // arco in alto e arco in basso
    const fine = radians(inizio + 120);
    noFill();
    stroke(colore);
    strokeWeight(r * 0.32);
    arc(x + w / 2, y + h / 2, r * 2, r * 2, radians(inizio), fine);

    // punta alla fine dell'arco
    const px = x + w / 2 + cos(fine) * r;
    const py = y + h / 2 + sin(fine) * r;
    const p = r * 0.55;
    noStroke();
    fill(colore);
    triangle(
      px + cos(fine + HALF_PI) * p, py + sin(fine + HALF_PI) * p, // punta in avanti
      px + cos(fine) * p * 0.8, py + sin(fine) * p * 0.8, // base verso l'esterno
      px - cos(fine) * p * 0.8, py - sin(fine) * p * 0.8 // base verso l'interno
    );
  }

  bottoneReverse = { x, y, w, h };
}

// riapre la stessa pagina (comparison o continent) con i nomi invertiti
function invertiPaesi() {
  if (!anniReverse.includes(annoScelto)) return;

  const { da, a } = nomiReverse();
  const anno = anniReverse.includes(annoScelto) ? annoScelto : anniReverse[0]; // se l'anno non ha dati, il primo che li ha
  storeItem("anno", anno);
  window.location.href =
    fileCorrente() + "?da=" + encodeURIComponent(a) +
    "&a=" + encodeURIComponent(da) +
    "&anno=" + anno;
}

//Fascia sticky in alto 
function altezzaHeaderSticky() {
  const { margine, h } = griglia();
  return margine + h / 2 + 16; 
}

//Header fisso
function disegnaHeaderSticky() {
  const hHeader = altezzaHeaderSticky();

  noStroke();
  fill(BG);
  rect(0, 0, width, hHeader);

  disegnaBreadCrumb();
  disegnaNav();
}


//OMINI 
const ALTEZZA_OMINO_BASE = 100;  
const SCALA_SFONDO = 5;        //scala omini di "sfondo" (Global e About Dataset)
const SPESSORE_OMINO = 8;
const SPESSORE_PALLA = 5.5;      
const SOVRAPPOSIZIONE_OMINO = 0.5;

const DIAMETRO_TESTA = 14; //al fine di modulare le dimensioni degli omini
const DIAMETRO_PALLA = 9;

//Tiro con l'arco
function drawTiroConArco(palette = COLORI_OPACITA) {
  noFill();
  strokeCap(ROUND);
  strokeJoin(ROUND);

  stroke(palette.Oceania);
  strokeWeight(SPESSORE_OMINO);
  ellipse(-10, -42, DIAMETRO_TESTA, DIAMETRO_TESTA); // testa

  stroke(palette.Asia);
  strokeWeight(SPESSORE_OMINO);
  line(-10, -24, -10, 8); // busto

  stroke(palette.Africa);
  strokeWeight(SPESSORE_OMINO);
  line(-28, -13,9, -13); // braccia

  stroke(palette.Americas);
  strokeWeight(SPESSORE_OMINO);
  arc(9, -12, 40, 50, -HALF_PI + 0.3, HALF_PI - 0.3); // arco
  arc(-65, 8, 110, 110, 0, 0.52); // gamba sinistra

  stroke(palette.Europe);
  strokeWeight(SPESSORE_OMINO);
 arc(-10, 44, 34, 72, -HALF_PI, -HALF_PI + 1.05); // gamba destra
}

//Tennista
function drawTennis(palette = COLORI_OPACITA) {
  noFill();
  strokeCap(ROUND);
  strokeJoin(ROUND);

  stroke(palette.Oceania);
  strokeWeight(SPESSORE_OMINO);
  ellipse(-10, -40, DIAMETRO_TESTA, DIAMETRO_TESTA); //testa

  stroke(palette.Asia);
  strokeWeight(SPESSORE_OMINO);
  line(-10, -22, -10, 10); //busto

  stroke(palette.Africa);
  strokeWeight(SPESSORE_OMINO);
  line(-10, -14, 10, -16);
  noStroke(); //pallina

  fill(palette.Africa);
  ellipse(15, -42, DIAMETRO_PALLA, DIAMETRO_PALLA);
  noFill(); //braccio sx

  stroke(palette.Americas);
  strokeWeight(SPESSORE_OMINO);
  line(10, -16, 20, -25); //braccio dx

  arc(-10, 48, 34, 76, -HALF_PI, -HALF_PI + 1.05); // gamba destra

  stroke(palette.Europe);
  strokeWeight(SPESSORE_PALLA);
  ellipse(26, -30, DIAMETRO_PALLA, DIAMETRO_PALLA);
  strokeWeight(SPESSORE_OMINO); //racchetta

  arc(-65, 10, 110, 110, 0, 0.52); // gamba sinistra
}

//Ciclismo
function drawCiclismo(palette = COLORI_OPACITA) {
  noFill();
  strokeCap(ROUND);
  strokeJoin(ROUND);

  stroke(palette.Oceania);
  strokeWeight(SPESSORE_OMINO);
  ellipse(18, -34, DIAMETRO_TESTA, DIAMETRO_TESTA); // testa
  ellipse(-28, 18, 30, 30); // ruota anteriore

  stroke(palette.Asia);
  strokeWeight(SPESSORE_OMINO);
  ellipse(22, 18, 30, 30); // ruota posteriore
  line(10, -16, 18, 2); // braccio

  stroke(palette.Africa);
  strokeWeight(SPESSORE_OMINO);
  line(-18, -16, 10, -16); // telaio / busto

  stroke(palette.Europe);
  strokeWeight(SPESSORE_OMINO);
  line(1, -2, -4, 20); // gamba

  stroke(palette.Americas);
  strokeWeight(SPESSORE_OMINO);
  line(-18, -16, 1, -2); // gamba / telaio
}

//Danza
function drawDanza(palette = COLORI_OPACITA) {
  noFill();
  strokeCap(ROUND);
  strokeJoin(ROUND);

  stroke(palette.Asia);
  strokeWeight(SPESSORE_OMINO);
  ellipse(-12, -42, DIAMETRO_TESTA, DIAMETRO_TESTA); // testa

  stroke(palette.Americas);
  strokeWeight(SPESSORE_OMINO);
  line(-12, -24, -12, 4); // busto

  stroke(palette.Europe);
  strokeWeight(SPESSORE_OMINO);
  arc(-12, -30, 44, 30, 0.25, PI - 0.25); // braccia

  stroke(palette.Oceania);
  strokeWeight(SPESSORE_OMINO);
  line(-12, 4, -11, 38); // gamba d'appoggio

  stroke(palette.Africa);
  strokeWeight(SPESSORE_OMINO);
  line(-12, 4, 18, -6); // gamba sollevata
}

//Corsa 
function drawCorsa(palette = COLORI_SFONDO) {
  noFill();
  strokeCap(ROUND);
  strokeJoin(ROUND);

  stroke(palette.Asia);
  strokeWeight(SPESSORE_OMINO);
  ellipse(-17, -34, DIAMETRO_TESTA, DIAMETRO_TESTA); // testa

  stroke(palette.Africa);
  strokeWeight(SPESSORE_OMINO);
  line(-6, -18, 21, 26); // gamba

  stroke(palette.Europe);
  strokeWeight(SPESSORE_OMINO);
  arc(-18, -18.8, 24, 27, 0.05, 2.5); // braccio

  stroke(palette.Americas);
  strokeWeight(SPESSORE_OMINO);
  arc(6, -14, 26, 26, PI + 0.39, TWO_PI - 0.42); // busto / braccio

  stroke(palette.Oceania);
  strokeWeight(SPESSORE_OMINO);
  arc(0, 18, 32, 32, 2.33, 5.2); // gamba
}

//Nuoto 
function drawNuoto(palette = COLORI_SFONDO) {
  noFill();
  strokeCap(ROUND);
  strokeJoin(ROUND);

  stroke(palette.Asia);
  strokeWeight(SPESSORE_OMINO);
  ellipse(16, -22, DIAMETRO_TESTA, DIAMETRO_TESTA); // testa

  stroke(palette.Europe);
  strokeWeight(SPESSORE_OMINO);
  arc(-38, 22, 26, 24, 0, PI); // onda

  stroke(palette.Oceania);
  strokeWeight(SPESSORE_OMINO);
  arc(-12, 22, 26, 24, 0, PI); // onda

  arc(-36, -9.5, 25, 25, -HALF_PI, HALF_PI); // gamba

  stroke(palette.Americas);
  strokeWeight(SPESSORE_OMINO);
  arc(14, 22, 26, 24, 0, PI); // onda

  line(-20, -38, -2, -22); // braccio

  stroke(palette.Africa);
  strokeWeight(SPESSORE_OMINO);
  line(-36, -22, -2, -22); // braccio / busto
}

//Basket 
function drawBasket(palette = COLORI_SFONDO) {
  noFill();
  strokeCap(ROUND);
  strokeJoin(ROUND);

  stroke(palette.Asia);
  strokeWeight(SPESSORE_OMINO);
  ellipse(-4, -36, DIAMETRO_TESTA, DIAMETRO_TESTA); // testa
  bezier(-3, -18, 5, -18, 16, -28, 16, -28); // braccio destro

  stroke(palette.Americas);
  strokeWeight(SPESSORE_PALLA);
  ellipse(18, -42, DIAMETRO_PALLA, DIAMETRO_PALLA); // palla
  strokeWeight(SPESSORE_OMINO);
  line(-3, -18, -2, 6); // busto

  stroke(palette.Oceania);
  strokeWeight(SPESSORE_OMINO);
  bezier(-2, 6, -2, 24, 14, 34, 14, 34); // gamba destra

  stroke(palette.Africa);
  strokeWeight(SPESSORE_OMINO);
  bezier(-2, 6, -12, 16, -18, 36, -18, 36); // gamba sinistra

  stroke(palette.Europe);
  strokeWeight(SPESSORE_OMINO);
  bezier(-3, -18, -10, -20, -24, -4, -24, -4); // braccio sinistro
}

//Baseball 
function drawBaseball(palette = COLORI_SFONDO) {
  noFill();
  strokeCap(ROUND);
  strokeJoin(ROUND);

  stroke(palette.Asia);
  strokeWeight(SPESSORE_OMINO);
  ellipse(-3, -42, DIAMETRO_TESTA, DIAMETRO_TESTA); // testa

  stroke(palette.Europe);
  strokeWeight(SPESSORE_PALLA);
  ellipse(-33, -40, DIAMETRO_PALLA, DIAMETRO_PALLA); // palla

  stroke(palette.Americas);
  strokeWeight(SPESSORE_OMINO);
  line(-3, -24, -1, 6); // busto
  line(-44, -28, -30, -15); // mazza
  line(-14, -1, -13, 0); // dettaglio mazza

  stroke(palette.Oceania);
  strokeWeight(SPESSORE_OMINO);
  bezier(-3, -24, -14, -16, -22, -8, -22, -8); // braccio
  bezier(-1, 6, -1, 24, 15, 34, 15, 34); // gamba destra

  stroke(palette.Africa);
  strokeWeight(SPESSORE_OMINO);
  bezier(-1, 6, -12, 16, -18, 36, -18, 36); // gamba sinistra
}

//Calcio 
function drawCalcio(palette = COLORI_SFONDO) {
  noFill();
  strokeCap(ROUND);
  strokeJoin(ROUND);

  stroke(palette.Asia);
  strokeWeight(SPESSORE_OMINO);
  ellipse(-10, -38, DIAMETRO_TESTA, DIAMETRO_TESTA); // testa
  strokeWeight(SPESSORE_PALLA);
  ellipse(28, 26, DIAMETRO_PALLA, DIAMETRO_PALLA); // palla

  stroke(palette.Americas);
  strokeWeight(SPESSORE_OMINO);
  line(-10, -20, -11, 8); // busto

  stroke(palette.Oceania);
  strokeWeight(SPESSORE_OMINO);
  bezier(-10, -20, -18, -22, -28, -10, -28, -10); // braccio sinistro
  bezier(-11, 8, -12, 24, -28, 36, -28, 36); // gamba d'appoggio

  stroke(palette.Europe);
  strokeWeight(SPESSORE_OMINO);
  bezier(-10, -20, -4, -18, 8, -26, 8, -26); // braccio destro

  stroke(palette.Africa);
  strokeWeight(SPESSORE_OMINO);
  bezier(-11, 8, 2, 7, 16, 20, 16, 20); // gamba calciante
}

const OMINI_SPORT_PER_ANNO = {
  "2008": drawNuoto,
  "2012": drawBasket,
  "2016": drawCorsa,
  "2020": drawBaseball,
  "2024": drawCalcio,
};

function disegnaOmino(anno, area) {
  const fn = OMINI_SPORT_PER_ANNO[anno];
  if (!fn || !area || area.w <= 0 || area.h <= 0) return;

  push();
  translate(area.x + area.w / 2, area.y + area.h / 2);
  scale(SCALA_SFONDO);
  fn(COLORI_SFONDO);
  pop();
}