# lcg-infodesign-2026-2027-group-work-group-2
README
Dataset scelto
Il dataset scelto è “Olympic Athletes & Global Inequality : A Historical Dataset (1896-2024)” di Gijsbert Oonk. I seguenti dati sono stati raccolti nel 2026 da Gijsbert Oonk, professore ordinario di Migration, Citizenship, and Identity in a Globalizing World e direttore della ricerca presso il dipartimento di Storia della Erasmus School of History, Culture and Communication (ESHCC) dell'Università Erasmus di Rotterdam.
Oonk, G. (2026). Olympic Athletes & Global Inequality : A Historical Dataset (1896-2024) (Version V1) [Data set]. DataverseNL. https://doi.org/10.34894/Q4KJSW

Modifiche al dataset
Abbiamo rimosso tutte le colonne relative ai dati personali degli atleti, oltre a paese di provenienza e partecipazione, perché l’obiettivo del nostro sito è analizzare il fenomeno della migrazione sportiva e non andare nel dettaglio del singolo atleta: unknown_id, id, gender, height_in_cm, weight_in_kg, birth_date, birth_date_Olympedia, age, age_Olympedia, death_date, birth_country, birth_country_Olympedia, birth_country_full (2024 imported too), birth_region_2024, birth_region_Olympedia, birth_city_Olympedia, latitude, longitude, sport, team, event, place, tied, event_unmodified, GDP total, PPP (constant 2021 international $), GDP per capita growth (%), Gini, Roles, Born, Died, NOC, Affiliations, Nick/petnames, Title(s), Other names, Nationality, Original name, Name order.
Abbiamo aggiunto le colonne relative ai continenti, per aggregare i paesi per la prima visualizzazione: continent_ destination, continent_ origin, continent_ origin_olympedia.
Abbiamo modificato le intestazioni delle colonne in modo che non contengano lettere maiuscole o spazi.
Abbiamo rimosso tutte le righe in cui l''anno' ('year') era precedente al 2008, così come tutte le righe in cui la 'stagione' ('season') non era 'Summer Olympics', perché, come ci ha spiegato il professore Oonk, nelle edizioni precedenti a queste bisogna anche tenere in considerazione le modifiche dei confini geografici.
All'interno della colonna birth_country_full abbiamo modificato "Crete" a "Greece", questo ci è apparso come una svista, dato che Creta fa parte della Grecia da inizio XX sec e “SIN” a “Singapore”, qui pensiamo sia stata una svista tra Codice della squadra e Nome del paese.
Abbiamo aggiunto i valori di popolazione e pil pro capite per Hong Kong SAR China, dato che questi erano assenti nella fonte originale, per aggiungerli abbiamo consultato due fonti: 
https://statisticstimes.com/demographics/country/hong-kong-population.php#:~:text=Table_title%3A%20Hong%20Kong%20population%20projections%20Table_content%3A%20%7C,%7C%20%2D51%2C723%20%7C%20%2D2.486%20%7C%200.0204%20%7C
https://data.worldbank.org/indicator/NY.GDP.PCAP.PP.CD?locations=HK


Obiettivi di Conoscenza 
L’utente all’interno dell’introduzione capisce cosa è il fenomeno della migrazione sportiva.
Attraverso la pagina Global riconosce i maggiori flussi migratori globali e osserva che in tutte le cinque edizioni analizzate l’Europa è il continente da cui partono e arrivano il maggiore numero di atleti, mentre l'Oceania è il continente da cui partono e arrivono il minor numero di atleti. 
Osservando invece i flussi intra- ed extra-continentali riconosce che il maggiore numero di atleti che migra nelle Americhe va nello specifico negli Stati Uniti. Inoltre comprende come questi flussi variano per le nazioni interessate, ma rimangono stabili nel tempo per quanto riguarda la numerosità.
All’interno della pagina Comparison l’utente confronta pil pro capite, popolazione e numero di medaglie vinte tra paese di nascita e nazione rappresentata. Inoltre nota quante persone hanno effettuato questa migrazione, confrontandoli con il numero totale di atleti della nazione di partecipazione.
L’utente dopo aver visitato l’intero sito è capace di constatare che solo poco più della metà degli atleti migra verso un paese più ricco; più della metà degli atleti migra verso un paese meno popoloso; poco più della metà degli atleti migra verso un paese con meno medaglie vinte. Comprende quindi che questi fattori non giustificano il fenomeno complesso della migrazione sportiva. 

Scelte progettuali a sostegno degli obiettivi di conoscenza
Per spiegare il fenomeno della migrazione sportiva abbiamo deciso di utilizzare un breve paragrafo nell’introduzione, che è possibile saltare solo dopo alcuni secondi, per dare il tempo di leggerlo. Dato che noi vogliamo evidenziare dei flussi migratori, abbiamo scelto due visualizzazioni principali, Chord e Sankey Diagram, questi permettono di comprendere in un’unica visualizzazione paese/continente di provenienza e arrivo e anche di confrontare la numerosità dei flussi tra loro. Per permettere un confronto immediato tra i valori come PIL, popolazione e numero di medaglie vinte abbiamo invece optato per una rappresentazione molto più semplice, ovvero dei grafici a barre, che rendono immediato il confronto. 
Abbiamo invece scelto una rappresentazione con ogni singolo pallino che corrisponde a un unico atleta, questi hanno colori rispettivi al continente e sono di opacità diverse, perché così saltano all’occhio subito gli atleti migrati. I punti sono disposti in una matrice rettangolare per massimizzare la leggibilità.
Dato che le pagine che mostriamo vanno sempre più nello specifico, abbiamo deciso di integrare in alto un breadcrumb, utile anche se si dovesse condividere il link di una pagina, così la persona che lo apre comprende più facilmente dove si trova. 

Licenze e Copywright
Tipografia
Questo progetto utilizza i seguenti font tramite [Google Fonts](https://fonts.google.com/):
Montserrat Alternates (https://google.com) - Licenza: SIL Open Font License (OFL)
Work Sans Bold (https://google.com) - Licenza: SIL Open Font License (OFL)
Trebuchet MS (https://google.com) - Licenza: SIL Open Font License (OFL)


Ruoli del team
Alba De Battista: scrittura del codice e creazione di visualizzazioni
Lavinia Giorgis: elaborazioni grafiche e prototipazione
Lucia Lizier: gestione dell’organizzazione e scrittura codice
Vera Nicoli: creazione di visualizzazioni e realizzazione dei wireframe
Matilde Sciumè: scrittura e correzione del codice
Maria Giulia Tumedei: creazione di visualizzazioni e realizzazione dei wireframe