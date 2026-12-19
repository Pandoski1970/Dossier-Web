# Dossier

Sito di presentazione dell’app per iPhone e iPad in italiano e inglese. La pagina è statica e non richiede una compilazione.

- La galleria usa otto schermate senza temi stagionali. Conservare lo stesso ordine per i testi e le miniature in `index.html`.
- Il metodo usa il comunicato FBI Seattle del 12 luglio 2016 come esempio di lettura. I fogli animati sono appunti editoriali.
- Il laboratorio contiene illustrazioni schematiche interattive. Le animazioni rispettano le preferenze di movimento ridotto.
- La pagina non carica il catalogo `cases-data.js`. Le statistiche aggregate sono nel markup.
- Le traduzioni sono in `i18n.js`, gli stili in `styles.css` e le interazioni in `script.js`.

Per una prova locale eseguire `python3 -m http.server 8000` dalla radice e aprire http://localhost:8000. GitHub Pages pubblica la radice di main su https://dossierarchive.eu/.

## Atlante e laboratorio

- Il file `atlas.js` contiene solo totali per paese, periodo e stato, ricavati dai 500 casi del catalogo. I punti sono indicativi a livello nazionale. La sagoma dei continenti è ricavata da [Natural Earth](https://www.naturalearthdata.com/), scala 1:110 milioni.
- `assets/scene.webp` è un’illustrazione generata con IA. Le posizioni dei sei pulsanti corrispondono alla composizione della scena.
- La dimostrazione di SHADOW usa due risposte editoriali predefinite, collegate al comunicato FBI Seattle del 12 luglio 2016.
