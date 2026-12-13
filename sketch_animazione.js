//ANIMAZIONE PAGINA 2: 952 pallini + contatore
//file separato: viene disegnato dentro draw() di sketch_introduction.js con disegnaAnimazione(s)
//tutti i nomi iniziano con "anim" per non scontrarsi con quelli di sketch_introduction.js

//dati
const ANIM_TOTALE = 952; //pallini = atleti
const ANIM_DIDASCALIA = "average Olympic athletes migrating per edition";

//griglia: due disposizioni, sempre 952 pallini
const ANIM_GRIGLIA_LARGA = { colonne: 56, righe: 17 }; //schermo orizzontale
const ANIM_GRIGLIA_ALTA = { colonne: 28, righe: 34 }; //schermo verticale (telefono)

//misure "piene" (schermo grande), poi rimpicciolite se non c'è spazio
const ANIM_DISTANZA = 20; //distanza tra i centri dei pallini
const ANIM_DIAMETRO = 17.3;
const ANIM_DIM_NUMERO = 110;
const ANIM_DIM_DIDASCALIA = 18;
const ANIM_DIM_NUMERO_MIN = 48; //su schermi piccoli il testo non scende sotto queste misure
const ANIM_DIM_DIDASCALIA_MIN = 14;
const ANIM_MARGINE = 48; //stesso margine dei bottoni del sito
const ANIM_ALTEZZA_MIN = 450; //stesse soglie delle altre pagine (ALTEZZA_MIN e LARGHEZZA_MIN in ricorrenti.js)
const ANIM_LARGHEZZA_MIN = 700; //sotto queste misure niente pallini: numero e didascalia al centro

//colori in ordine di comparsa e frequenza (somma 100)
const ANIM_COLORI = ["#00FE93", "#FF0051", "#ffffff", "#F2FF00", "#1600FF"];
const ANIM_FREQUENZE = [55, 25, 8, 8, 4];

//velocità: pallini che compaiono a ogni frame
const ANIM_VELOCITA_MIN = 0.5; //all'inizio e alla fine
const ANIM_VELOCITA_MAX = 3.5; //a metà

//stato
let animColoreCella = []; //colore di ogni cella (0..4), in ordine di lettura
let animOrdine = []; //celle nell'ordine in cui compaiono
let animColonneOrdine = 0; //colonne usate per calcolare animOrdine
let animQuanti = 0; //pallini comparsi finora
let animFrameFine = 0; //frame passati da quando sono comparsi tutti
let animPartita = false;

//sceglie un colore a caso rispettando le frequenze
function animScegliColore() {
  let estratto = random(100);
  for (let i = 0; i < ANIM_FREQUENZE.length; i++) {
    if (estratto < ANIM_FREQUENZE[i]) {
      return i;
    }
    estratto = estratto - ANIM_FREQUENZE[i];
  }
  return 0;
}

//ordine di comparsa: un colore alla volta, a serpentina
//righe pari da sinistra a destra, righe dispari da destra a sinistra
function animPreparaOrdine(colonne, righe) {
  animOrdine = [];
  for (let c = 0; c < ANIM_COLORI.length; c++) {
    for (let riga = 0; riga < righe; riga++) {
      for (let passo = 0; passo < colonne; passo++) {
        let colonna;
        if (riga % 2 === 0) {
          colonna = passo;
        } else {
          colonna = colonne - 1 - passo;
        }
        let cella = riga * colonne + colonna;
        if (animColoreCella[cella] === c) {
          animOrdine.push(cella);
        }
      }
    }
  }
  animColonneOrdine = colonne;
}

//misure e posizioni in base alla finestra
function animLayout() {
  let g;
  if (width >= height) {
    g = ANIM_GRIGLIA_LARGA;
  } else {
    g = ANIM_GRIGLIA_ALTA;
  }

  //spazio disponibile: sopra la freccia del sito
  let alto = ANIM_MARGINE;
  let basso = arrowY() - arrowSize() / 2 - 24;
  let larghezzaMax = width - 2 * ANIM_MARGINE;

  //scala: 1 = misure piene, meno di 1 se la griglia non entra in larghezza
  let scala = min(1, larghezzaMax / (g.colonne * ANIM_DISTANZA));
  let dimNumero = max(ANIM_DIM_NUMERO * scala, ANIM_DIM_NUMERO_MIN);
  let dimDidascalia = max(ANIM_DIM_DIDASCALIA * scala, ANIM_DIM_DIDASCALIA_MIN);

  //didascalia accanto al numero se ci sta, altrimenti sotto
  textFont(fontTitolo);
  textSize(dimNumero);
  let larghezzaNumero = textWidth(str(ANIM_TOTALE));
  textFont("Trebuchet MS");
  textSize(dimDidascalia);
  let larghezzaDidascalia = textWidth(ANIM_DIDASCALIA);
  let larghezzaGriglia = g.colonne * ANIM_DISTANZA * scala;
  let didascaliaSotto = larghezzaNumero + 14 + larghezzaDidascalia > larghezzaGriglia;

  //altezza del blocco testo + griglia
  let altezzaTesto = dimNumero * 0.75;
  if (didascaliaSotto) {
    altezzaTesto = altezzaTesto + dimDidascalia * 1.6;
  }
  let spazio = 24 * scala + 8;

  //se non entra in altezza, rimpicciolisco ancora la griglia
  let altezzaGrigliaMax = basso - alto - altezzaTesto - spazio;
  scala = min(scala, altezzaGrigliaMax / (g.righe * ANIM_DISTANZA));
  larghezzaGriglia = g.colonne * ANIM_DISTANZA * scala;
  let altezzaGriglia = g.righe * ANIM_DISTANZA * scala;

  //blocco centrato nello spazio disponibile
  let altezzaBlocco = altezzaTesto + spazio + altezzaGriglia;
  let sinistra = (width - larghezzaGriglia) / 2;
  let inizio = alto + (basso - alto - altezzaBlocco) / 2;

  return {
    colonne: g.colonne,
    righe: g.righe,
    passo: ANIM_DISTANZA * scala,
    diametro: ANIM_DIAMETRO * scala,
    sinistra: sinistra,
    numeroY: inizio + dimNumero * 0.75, //linea di base del numero
    grigliaY: inizio + altezzaTesto + spazio,
    dimNumero: dimNumero,
    dimDidascalia: dimDidascalia,
    larghezzaNumero: larghezzaNumero,
    didascaliaSotto: didascaliaSotto,
  };
}

//chiamata da draw() di sketch_introduction.js
//s = posizione dello scroll (0 = pagina 1, 1 = pagina 2, 2 = pagina 3)
function disegnaAnimazione(s) {
  //visibilità: compare tra 0.5 e 1, sparisce quando inizia la pagina 3 (come il titolo 3)
  let visibile = map(s, 0.5, 1, 0, 1, true) * (1 - map(s, 1, 1.08, 0, 1, true));

  //tornando alla prima pagina l'animazione si azzera e ripartirà
  if (s < 0.2) {
    animPartita = false;
    animQuanti = 0;
    animFrameFine = 0;
  }
  if (visibile <= 0) return;

  //prima volta: colori casuali delle celle
  if (animColoreCella.length === 0) {
    for (let i = 0; i < ANIM_TOTALE; i++) {
      animColoreCella.push(animScegliColore());
    }
  }

  let L = animLayout();

  //ordine di comparsa (ricalcolato se la griglia cambia disposizione)
  if (animColonneOrdine !== L.colonne) {
    animPreparaOrdine(L.colonne, L.righe);
  }

  //contatore: parte quando la pagina è quasi visibile
  if (visibile > 0.5) {
    animPartita = true;
  }
  if (animPartita) {
    if (animQuanti < ANIM_TOTALE) {
      //velocità che segue un seno: lenta all'inizio e alla fine, veloce a metà
      let velocita = ANIM_VELOCITA_MIN + (ANIM_VELOCITA_MAX - ANIM_VELOCITA_MIN) * sin(PI * animQuanti / ANIM_TOTALE);
      animQuanti = min(animQuanti + velocita, ANIM_TOTALE);
    } else {
      animFrameFine = animFrameFine + 1;
    }
  }
  let visibili = floor(animQuanti);
  let alpha = hex(round(255 * visibile), 2); //stesso metodo di sketch_introduction.js

  //schermo troppo piccolo: niente pallini, numero e didascalia al centro
  if (height < ANIM_ALTEZZA_MIN || width < ANIM_LARGHEZZA_MIN) {
    animTestoCentrato(visibili, visibile, L);
    return;
  }

  //pallini
  noStroke();
  for (let i = 0; i < visibili; i++) {
    let cella = animOrdine[i];
    let riga = floor(cella / L.colonne);
    let colonna = cella % L.colonne;
    fill(ANIM_COLORI[animColoreCella[cella]] + alpha);
    circle(L.sinistra + (colonna + 0.5) * L.passo, L.grigliaY + (riga + 0.5) * L.passo, L.diametro);
  }

  //numero
  let x = L.sinistra + (L.passo - L.diametro) / 2;//allineato al bordo del primo pallino
  fill(255, 255 * visibile);
  textFont(fontTitolo);
  textStyle(NORMAL);
  textSize(L.dimNumero);
  textAlign(LEFT, BASELINE);
  text(visibili, x, L.numeroY);

  //didascalia: compare in dissolvenza quando il numero arriva a 952
  if (visibili === ANIM_TOTALE) {
    let opacita = min(animFrameFine * 12, 255) * visibile;
    fill(255, opacita);
    textFont("Trebuchet MS");
    textSize(L.dimDidascalia);
    if (L.didascaliaSotto) {
      text(ANIM_DIDASCALIA, x, L.numeroY + L.dimDidascalia * 1.6);
    } else {
      text(ANIM_DIDASCALIA, x + L.larghezzaNumero + 14, L.numeroY);
    }
  }
}

//versione per schermi piccoli nuemero e dida al centro pallini via
function animTestoCentrato(visibili, visibile, L) {
  let centroX = width / 2;
  let centroY = (ANIM_MARGINE + arrowY() - arrowSize() / 2) / 2; //a metà tra il bordo in alto e la freccia
  let numeroY = centroY + (L.dimNumero * 0.75 - L.dimDidascalia * 1.6) / 2; //blocco numero + didascalia centrato

  textAlign(CENTER, BASELINE);
  textStyle(NORMAL);

  //numero
  fill(255, 255 * visibile);
  textFont(fontTitolo);
  textSize(L.dimNumero);
  text(visibili, centroX, numeroY);

  //didascalia: compare quando il numero arriva a 952
  if (visibili === ANIM_TOTALE) {
    fill(255, min(animFrameFine * 12, 255) * visibile);
    textFont("Trebuchet MS");
    textSize(L.dimDidascalia);
    text(ANIM_DIDASCALIA, centroX, numeroY + L.dimDidascalia * 1.6);
  }
}