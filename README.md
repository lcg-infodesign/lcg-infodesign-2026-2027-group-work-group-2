# Olympic Athletes & Global Inequality: Sports Migration
**lcg-infodesign-2026-2027-group-work-group-2**

### Dataset

Il dataset scelto è **"Olympic Athletes & Global Inequality: A Historical Dataset (1896-2024)"** di Gijsbert Oonk, raccolto nel 2026.

Gijsbert Oonk è professore ordinario di Migration, Citizenship, and Identity in a Globalizing World e direttore della ricerca presso il dipartimento di Storia della Erasmus School of History, Culture and Communication (ESHCC) dell'Università Erasmus di Rotterdam.

**Citazione:** Oonk, G. (2026). Olympic Athletes & Global Inequality: A Historical Dataset (1896-2024) (Version V1) [Data set]. DataverseNL. https://doi.org/10.34894/Q4KJSW


### Modifiche al dataset

Il nostro sito analizza il fenomeno della migrazione sportiva, non il singolo atleta. Per questo abbiamo modificato il dataset come segue.

**Colonne mantenute**\
Abbiamo eliminato tutte le colonne relative ai dati personali degli atleti, mantenendo solo:\
`used_name`, `birth_country_full`, `year`, `gapminder_countryname`, `medal`, `gdp_per_capita_ppp `, `population`

**Colonne aggiunte**\
Abbiamo aggiunto le colonne dei continenti, per aggregare i paesi nella prima visualizzazione:\
`continent_destination`, `continent_origin`

**Intestazioni**\
Abbiamo modificato le intestazioni in modo che non contengano lettere maiuscole né spazi.

**Righe rimosse**\
tutte le righe con `year` precedente al 2008;\
tutte le righe in cui `season` non è `Summer Olympics`.\

**Correzioni nella colonna `birth_country_full`**\
Abbiamo modificato `Crete` a `Greece`, questo ci è apparso come una svista, dato che Creta fa parte della Grecia da inizio XX sec e `SIN` a `Singapore`, qui pensiamo sia stata una svista tra Codice della squadra e Nome del paese.

**Dati integrati**\
Abbiamo aggiunto i valori di `population` e `gdp_per_capita_ppp` per i paesi i cui dati erano assenti nella fonte originale. Le fonti consultate sono:\
[Statistics Times, popolazione](https://statisticstimes.com/demographics/country/hong-kong-population.php)\
[World Bank, PIL pro capite (PPP)](https://data.worldbank.org/indicator/NY.GDP.PCAP.PP.CD?locations=HK)\
[UNdata, PIL pro capite (PPP)](https://data.un.org/Default.aspx)


### Obiettivi di conoscenza

**Introduzione**\ 
L'utente comprende il concetto di migrazione sportiva olimpica. Ne stima laportata numerica per poi analizzarne le caratteristiche.
 
**Pagina Global**\
Riconosce i principali flussi migratori mondiali: in tutte e cinque le edizionianalizzate l'Europa registra il maggior numero di partenze e arrivi, mentrel'Oceania presenta i volumi più contenuti. Osserva inoltre un aumento dipartenze dalle Americhe nel corso degli anni. Individua lo sport con lamaggiore crescita di migrazioni.
 
**Pagina Continent**\
Comprende che questi flussi variano per le nazioni coinvolte, ma restanostabili nel tempo per numerosità. In un flusso nota la presenza costante di un paese capofila tra quelli di partenza. Riconosce che la maggior parte degli atleti che migra nelle Americhe va negli Stati Uniti o in Canada.
 
**Pagina Comparison**\
Nota quante persone hanno compiuto questa migrazione, confrontandolecon il numero totale di atleti della nazione di partecipazione. Confronta PILpro capite, popolazione e medaglie vinte tra paese di nascita e nazionerappresentata.
 

### Scelte progettuali
La palette riprende i colori dei cerchi olimpici, associandociascun colore a un continente, codifica mantenuta per identificare il continente di nascita.\
Per spiegare il fenomeno è presente un breve paragrafo nell'introduzione, saltabile.\
Volendo evidenziare dei flussi migratori, abbiamo scelto duevisualizzazioni: Chord e Sankey Diagram. Permettono di comprendere in un'unica visualizzazione paese/continente di provenienza e arrivo e di confrontare la numerosità dei flussi.\
Il bottone "reverse" consente di confrontare le due direzioni di uno stesso flusso per verificarne l'esistenza e la simmetria.\
Per un confronto immediato tra PIL, popolazione e medaglievinte abbiamo scelto dei grafici a barre.\
Una rappresentazione in cui ad ogni pallino corrisponde un atleta risalta, grazie a opacità diverse, gli atleti migrati, disposti in una matrice rettangolare per una migliore leggibilità.\
Abbiamo inserito un breadcrumb per tenere traccia del percorso e condividere il link di una pagina.

### Licenze e copyright

**Tipografia**\
Il progetto utilizza i seguenti font tramite [Google Fonts](https://fonts.google.com/):\
Montserrat Alternates: SIL Open Font License (OFL)\
Work Sans Bold: SIL Open Font License (OFL)\
Trebuchet MS: SIL Open Font License (OFL) 

### Team

**Alba De Battista**: Scrittura del codice e creazione di visualizzazioni\
**Lavinia Giorgis**: Elaborazioni grafiche e prototipazione\
**Lucia Lizier**: Gestione dell'organizzazione e scrittura del codice\
**Vera Nicoli**: Creazione di visualizzazioni e realizzazione dei wireframe\
**Matilde Sciumè**: Scrittura e correzione del codice\
**Maria Giulia Tumedei**: Creazione di visualizzazioni e realizzazione dei wireframe 