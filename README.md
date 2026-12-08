# Olympic Athletes & Global Inequality: Sports Migration
**lcg-infodesign-2026-2027-group-work-group-2**

### Dataset

Il dataset scelto è **"Olympic Athletes & Global Inequality: A Historical Dataset (1896-2024)"** di Gijsbert Oonk, raccolto nel 2026.

Gijsbert Oonk è professore ordinario di Migration, Citizenship, and Identity in a Globalizing World e direttore della ricerca presso il dipartimento di Storia della Erasmus School of History, Culture and Communication (ESHCC) dell'Università Erasmus di Rotterdam.

**Citazione:** Oonk, G. (2026). Olympic Athletes & Global Inequality: A Historical Dataset (1896-2024) (Version V1) [Data set]. DataverseNL. https://doi.org/10.34894/Q4KJSW


### Modifiche al dataset

Il nostro sito analizza il fenomeno della migrazione sportiva, non il singolo atleta. Per questo abbiamo modificato il dataset come segue.

**Colonne rimosse**\
Abbiamo eliminato tutte le colonne relative ai dati personali degli atleti, mantenendo solo paese di provenienza e di partecipazione:\
`unknown_id`, `id`, `gender`, `height_in_cm`, `weight_in_kg`, `birth_date`, `birth_date_Olympedia`, `age`, `age_Olympedia`, `death_date`, `birth_country`, `birth_country_Olympedia`, `birth_country_full (2024 imported too)`, `birth_region_2024`, `birth_region_Olympedia`, `birth_city_Olympedia`, `latitude`, `longitude`, `sport`, `team`, `event`, `place`, `tied`, `event_unmodified`, `GDP total`, `PPP (constant 2021 international $)`, `GDP per capita growth (%)`, `Gini`, `Roles`, `Born`, `Died`, `NOC`, `Affiliations`, `Nick/petnames`, `Title(s)`, `Other names`, `Nationality`, `Original name`, `Name order`

**Colonne aggiunte**\
Abbiamo aggiunto le colonne dei continenti, per aggregare i paesi nella prima visualizzazione:\
`continent_destination`, `continent_origin`, `continent_origin_olympedia`

**Intestazioni**\
Abbiamo modificato le intestazioni in modo che non contengano lettere maiuscole né spazi.

**Righe rimosse**\
tutte le righe con `year` precedente al 2008;\
tutte le righe in cui `season` non è `Summer Olympics`.\
Come ci ha spiegato il professor Oonk, nelle edizioni precedenti bisogna tenere in considerazione anche le modifiche dei confini geografici.

**Correzioni nella colonna `birth_country_full`**\
Abbiamo modificato `Crete` a `Greece`, questo ci è apparso come una svista, dato che Creta fa parte della Grecia da inizio XX sec e `SIN` a `Singapore`, qui pensiamo sia stata una svista tra Codice della squadra e Nome del paese.

**Dati integrati**\
Abbiamo aggiunto i valori di `population` e `gdp_per_capita_ppp` per `Aruba`, `Bermuda`, `British` `Virgin Islandsv`, `Cayman Islands`, `Cook Islands`, `Eritrea`, `Guam`, `Hong Kong SAR China`, `Kosovo`, `Liechtenstein`, `Netherlands Antilles`, `Puerto Rico`, `South Sudan`, `Virgin Islands`, assenti nella fonte originale. Le fonti consultate sono:\
[Statistics Times, popolazione](https://statisticstimes.com/demographics/country/hong-kong-population.php)\
[World Bank, PIL pro capite (PPP)](https://data.worldbank.org/indicator/NY.GDP.PCAP.PP.CD?locations=HK)\
[UNdata, PIL pro capite (PPP)](https://data.un.org/Default.aspx)


### Obiettivi di conoscenza

**Introduzione**\
L'utente capisce cos'è il fenomeno della migrazione sportiva.

**Pagina Global**\
Riconosce i maggiori flussi migratori globali.\
Osserva che in tutte le cinque edizioni analizzate l'Europa è il continente da cui parte e in cui arriva il maggior numero di atleti, mentre l'Oceania è quello con il minor numero di partenze e arrivi.\
Osservando i flussi intra- ed extra-continentali, riconosce che la maggior parte degli atleti che migra nelle Americhe va negli Stati Uniti.\
Comprende che questi flussi variano per le nazioni coinvolte, ma restano stabili nel tempo per numerosità.

**Pagina Comparison**\
Confronta PIL pro capite, popolazione e numero di medaglie vinte tra paese di nascita e nazione rappresentata.\
Nota quante persone hanno compiuto questa migrazione, confrontandole con il numero totale di atleti della nazione di partecipazione.

**Conclusione della visita**\
Dopo aver visitato l'intero sito, l'utente è in grado di constatare che: solo poco più della metà degli atleti migra verso un paese più ricco; più della metà migra verso un paese meno popoloso; poco più della metà migra verso un paese con meno medaglie vinte.\
Ne ricava che questi fattori non bastano a spiegare il fenomeno complesso della migrazione sportiva.


### Scelte progettuali
Per spiegare il fenomeno della migrazione sportiva abbiamo deciso di utilizzare un breve paragrafo nell’introduzione, che è possibile saltare solo dopo alcuni secondi, per dare il tempo di leggerlo. Dato che noi vogliamo evidenziare dei flussi migratori, abbiamo scelto due visualizzazioni principali, Chord e Sankey Diagram, questi permettono di comprendere in un’unica visualizzazione paese/continente di provenienza e arrivo e anche di confrontare la numerosità dei flussi tra loro. Per permettere un confronto immediato tra i valori come PIL, popolazione e numero di medaglie vinte abbiamo invece optato per una rappresentazione molto più semplice, ovvero dei grafici a barre, che rendono immediato il confronto.

Abbiamo invece scelto una rappresentazione con ogni singolo pallino che corrisponde a un unico atleta, questi hanno colori rispettivi al continente e sono di opacità diverse, perché così saltano all’occhio subito gli atleti migrati. I punti sono disposti in una matrice rettangolare per massimizzare la leggibilità.

Dato che le pagine che mostriamo vanno sempre più nello specifico, abbiamo deciso di integrare in alto un breadcrumb, utile anche se si dovesse condividere il link di una pagina, così la persona che lo apre comprende più facilmente dove si trova.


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