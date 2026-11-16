# moca.camp

Il sito di moca//28, la prossima edizione del MOCA (Metro Olografix Camp). È un sito statico generato con [Hugo](https://gohugo.io/) e pubblicato su GitHub Pages a ogni push su `main`.

Per strategia, pubblico e vincoli si parte da [PRODUCT.md](PRODUCT.md).

## Lavorare in locale

Serve Hugo 0.162.1 o successivo (la versione usata in CI è scritta in `.github/workflows/hugo.yml`).

```sh
hugo server            # anteprima su http://localhost:1313, si aggiorna da sola
hugo --gc --minify     # build di produzione in public/
```

## Dove stanno le cose

| Percorso | Contenuto |
| --- | --- |
| `content/_index.md` | I testi della home: le battute iniziali e il blocco finale con il modulo per gli avvisi. |
| `data/history.yaml` | La cronologia delle edizioni, una tappa per anno. Ogni tappa diventa una scena, un'ancora e un punto del righello. |
| `content/<pagina>.md` | Le pagine di contenuto future (codice di condotta, logistica, FAQ…). Si creano con `hugo new content <pagina>.md`. |
| `hugo.toml` | Configurazione, voci della testata e indirizzo che riceve le iscrizioni (`params.signup.endpoint`). |
| `layouts/` | I template: `home.html` per la home a scene, `page.html` e `section.html` per le pagine di contenuto. |
| `assets/css/` | `base.css` è comune a tutte le pagine; `home.css` contiene le scene della home e `page.css` le pagine di contenuto. |
| `assets/js/home.js` | Lo script della home: scene, moka su canvas, modulo per gli avvisi. |
| `static/` | File copiati così come sono: font, foto delle edizioni, `og.jpg`, GSAP in `vendor/`, `CNAME`. |

## Anteprima social e favicon

`static/og.jpg` e le favicon non si disegnano a mano: le genera `scripts/brand-assets.sh` partendo dal sito stesso. L'anteprima è una foto del poster finale della home, scattata con Chromium da una build nell'ambiente `og`; le favicon sono la moka della home ridotta a pixel. Quando cambia il design della home si rilancia lo script e si fa commit dei file aggiornati. Servono Hugo, Python 3, Chromium e ImageMagick 7.

## Bozze

Una pagina nuova nasce come bozza (`draft: true`): `hugo server -D` la mostra in anteprima, e la build di produzione la pubblica solo quando si toglie quella riga.
