# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

La pagina parla alla pari a due pubblici, e nessuno viene prima dell'altro.

Il primo è chi ha già vissuto un MOCA: la comunità di Metro Olografix e chi ha partecipato alle edizioni passate. Queste persone riconoscono nomi, luoghi e riferimenti, e arrivano sul sito per sapere quando e dove si torna.

Il secondo è chi il MOCA non lo conosce: persone che fanno hacking o making, o semplicemente curiose, che arrivano da un link e devono capire in poco tempo che cos'è il camp e perché dovrebbe interessare loro.

Ne segue che la pagina non può dare nulla per scontato, ma nemmeno spiegare troppo a chi sa già.

## Product Purpose

moca.camp è il sito di moca//28, la prossima edizione del MOCA (Metro Olografix Camp), l'hacker camp organizzato dall'associazione Metro Olografix di Pescara.

Oggi il sito fa tre cose: dice che cos'è il MOCA, ne ripercorre la storia dal 1994 al 2024 e raccoglie le mail di chi vuole essere avvisato quando ci saranno novità sul 2028. Il successo, in questa fase, è che una persona capisca che cos'è il camp e lasci la propria mail.

## Positioning

Il MOCA si presenta come il più antico hacker camp italiano. La sua storia è documentata e continua: nasce da Metro Olografix, fondata a Pescara nel 1994 dopo l'Italian Crackdown, e ha avuto edizioni nel 2004, 2008, 2012, 2016 e 2024, più il ventennale dell'associazione nel 2014.

## Operating Context

Il camp dura tre giorni, si vive in campeggio e torna all'incirca ogni quattro anni. Chi sa una cosa la spiega, e le persone che si conoscono per nickname si incontrano di persona.

Il sito vive accanto a olografix.org, il sito dell'associazione, che ospita le gallerie fotografiche di ogni edizione e a cui la pagina rimanda.

## Capabilities and Constraints

Il sito è statico e senza build step: `index.html` contiene HTML, CSS e JavaScript, ed è pubblicato così com'è sul dominio moca.camp (file `CNAME`). Questo vincolo vale per tutto il lavoro futuro.

Il 16 novembre 2026 la regola "un solo file, tutto scritto a mano" è stata allentata di proposito: quello che una libreria matura fa già meglio non si riscrive. Le librerie si copiano nel repo, in `vendor/`, e non si caricano mai da un CDN. Oggi ci sono GSAP e ScrollTrigger (versione 3.15.1, licenza standard gratuita di gsap.com), che legano le scene allo scorrimento.

La pagina non carica nulla da terze parti: nessun tracker, nessun analytics, nessun CDN e nessun font remoto. Tutto ciò che serve, compresi i font in `fonts/`, vive nel repo. Anche questo vincolo vale per tutto il lavoro futuro.

Il modulo di iscrizione invia un POST con il campo `email` a un indirizzo configurato nella costante `ENDPOINT` di `index.html`. Oggi la costante è vuota, quindi il modulo non invia nulla e mostra un messaggio che dice che le iscrizioni non sono ancora attive.

Decisioni ancora aperte:

- Il servizio che riceverà le iscrizioni via mail non è stato scelto. Qualunque scelta dovrà rispettare il vincolo sulle terze parti, almeno per ciò che la pagina carica nel browser.
- Dell'edizione 2028 sono decisi soltanto l'anno e la regione, l'Abruzzo. Date, luogo, biglietti e programma non esistono ancora.
- La pagina è oggi in italiano. Una versione in un'altra lingua non è stata né decisa né esclusa.

## Brand Commitments

Il nome dell'edizione si scrive `moca//28`, in minuscolo e con la doppia barra. Il nome del camp è MOCA, sigla di Metro Olografix Camp, e l'associazione è Metro Olografix.

Il MOCA si è sempre tenuto in Abruzzo, tra Pescara e Pineto. Il testo non deve mai dire che il camp "torna in Abruzzo", perché non se n'è mai andato: torna il camp, non il luogo.

L'edizione 2024 si chiamava "Back to the r00t" ed era dedicata a manray: sono fatti storici e si riportano così come sono.

Il testo usa un linguaggio neutro rispetto al genere: niente maschile generico riferito alle persone. Si preferiscono "chi", "le persone", i nomi collettivi e i sostantivi astratti ("chi ha curiosità" invece di "chi è curioso", "tre giorni di campeggio" invece di "tre giorni accampati"). Vale per la pagina, per i messaggi del modulo e per i documenti del progetto.

Il testo attuale della pagina usa frasi brevi e asciutte, con un filo di ironia ("Torna ogni quattro anni. Più o meno."). È il tono osservato nella pagina e non è stato discusso come vincolo esplicito.

## Evidence on Hand

- La cronologia dal 1994 al 2024, con luoghi e date, è scritta in `index.html`.
- Le fotografie delle edizioni 2004, 2008, 2012, 2014, 2016 e 2024 sono in `foto/`, una per anno.
- Le gallerie complete di ogni edizione sono su olografix.org, ai link già presenti nella pagina.
- L'immagine per le anteprime social è `og.jpg`.

Non esistono, e quindi non vanno inventati: date e luogo del 2028, prezzi, programma, interventi in programma, numeri di presenze, sponsor, testimonianze e citazioni della stampa.

## Product Principles

1. La pagina dice soltanto ciò che è vero oggi. Sul 2028 esistono un anno e una regione, e il sito non lascia intendere nient'altro.
2. La storia è la prova. Trent'anni di edizioni documentate convincono più di qualunque aggettivo.
3. Chi torna e chi arriva per la prima volta leggono la stessa pagina, e la pagina deve far sentire a casa entrambe le persone.
4. Il sito non chiede a chi lo visita più di quanto serve: una mail, e niente che segua la persona altrove.
5. Il sito deve poter restare online per anni senza manutenzione, quindi resta un file che si apre e funziona.
