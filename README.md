# moca.camp

Il sito di moca//28, la prossima edizione del MOCA (Metro Olografix Camp). È un sito statico generato con [Hugo](https://gohugo.io/) e pubblicato su GitHub Pages a ogni push su `main`.

Per strategia, pubblico e vincoli si parte da [PRODUCT.md](PRODUCT.md).

## Lavorare in locale

Serve Hugo 0.170.0 o successivo: la 0.168.0 è la prima con `Language.Translate`, che la pagina 404 usa per parlare in tutte le lingue. La versione usata in CI è scritta in `.github/workflows/hugo.yml`. Se il pacchetto della propria distribuzione è più vecchio, il binario ufficiale si scarica dalle [release di Hugo](https://github.com/gohugoio/hugo/releases).

```sh
hugo server            # anteprima su http://localhost:1313, si aggiorna da sola
hugo --gc --minify     # build di produzione in public/
```

## Dove stanno le cose

| Percorso | Contenuto |
| --- | --- |
| `content/it/`, `content/en/` | I contenuti, una cartella per lingua. `_index.md` contiene i testi della home: le battute iniziali e il blocco finale con il modulo per gli avvisi. |
| `data/history.yaml` | La cronologia delle edizioni, una tappa per anno, con i testi in tutte e due le lingue. Ogni tappa diventa una scena, un'ancora e un punto del righello. |
| `content/*/grazie.md` | La pagina di ringraziamento dopo l'iscrizione (`/grazie/` e `/en/thanks/`), con i link al sito e ai social di `params.socials`. Su Keila, nelle impostazioni del form, la Success URL è `https://moca.camp/grazie/`: è una sola per tutte le lingue, per questo la pagina riporta anche il testo inglese. |
| `i18n/it.toml`, `i18n/en.toml` | Le parole dell'interfaccia: testata, etichette, messaggi del modulo, pagina 404. |
| `hugo.toml` | Configurazione, voci della testata e indirizzo che riceve le iscrizioni (`params.signup.endpoint`). |
| `layouts/` | I template: `home.html` per la home a scene, `page.html` e `section.html` per le pagine di contenuto. |
| `assets/css/` | `base.css` è comune a tutte le pagine; `home.css` contiene le scene della home e `page.css` le pagine di contenuto. |
| `assets/js/home.js` | Lo script della home: scene, moka su canvas, selettore di lingua che conserva la scena. Il modulo per gli avvisi è il form di Keila e non usa script nostri. |
| `static/` | File copiati così come sono: font, foto delle edizioni, `og.jpg`, favicon, GSAP in `vendor/`. |

## Lingue

Il sito è in italiano alla radice (`moca.camp/`) e in inglese sotto `/en/`. Una pagina e la sua traduzione stanno allo stesso percorso nelle due cartelle, e così Hugo sa che sono la stessa pagina: il selettore di lingua porta dall'una all'altra e i motori di ricerca ricevono i collegamenti `hreflang`. Se una pagina non ha ancora la traduzione, il selettore porta alla home dell'altra lingua.

Le pagine di contenuto future (codice di condotta, logistica, FAQ…) si creano così:

```sh
hugo new content content/it/codice-di-condotta.md
hugo new content content/en/codice-di-condotta.md   # stesso nome di file: è la traduzione
```

Una parola nuova dell'interfaccia va aggiunta in entrambi i file di `i18n/`.

## Anteprima social e favicon

`static/og.jpg` e le favicon le genera `scripts/brand-assets.sh` partendo dal sito stesso, quindi non vanno modificate a mano. L'anteprima è una foto del poster finale della home, scattata con Chromium da una build nell'ambiente `og`; le favicon sono la moka della home ridotta a pixel. Quando cambia il design della home si rilancia lo script e si fa commit dei file aggiornati. Servono Hugo, Python 3, Chromium e ImageMagick 7.

## Bozze

Una pagina nuova nasce come bozza (`draft: true`): `hugo server -D` la mostra in anteprima, e la build di produzione la pubblica solo quando si toglie quella riga.
