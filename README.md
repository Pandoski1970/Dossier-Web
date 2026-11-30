# DOSSIER — sito web

Sito statico (HTML, CSS, JavaScript, nessuna dipendenza) dell'app Dossier – True Crime.

## File
- `index.html` — pagina principale (hero con torcia UV, fascicoli, laboratorio forense, bacheca, schermate, stili e icone, fonti)
- `styles.css` — identità visiva e tre stili (`data-theme`: standard, splatter, natale)
- `script.js` — interazioni: torcia UV, vista esplosa dell'arma, impronte generate, bacheca, esploratore di fascicoli, neve e luci
- `i18n.js` — traduzioni italiano/inglese (si cambia lingua dal pulsante IT/EN; all'inizio segue la lingua del browser)
- `cases-data.js` — 12 fascicoli dell'app usati dal sito (testi e fonti dal catalogo)
- `privacy.html` — informativa sulla privacy (IT/EN), da indicare in App Store Connect
- `404.html`, `robots.txt`, `sitemap.xml`
- `assets/` — icona, sei icone alternative dell'app, cinque schermate

## Note
- Il tema Natale si attiva da solo dal 1° dicembre al 6 gennaio; la scelta dell'utente resta in `localStorage`.
- Le illustrazioni del laboratorio (arma, impronte, DNA, reperti) sono schemi generici, non operativi.
- Le schermate in `assets/screenshots/` sono quelle precedenti: vanno rifatte con la nuova grafica dell'app.
- La cartella `Dossier-Website/` è una copia più vecchia del sito e può essere eliminata.

## Anteprima in locale
```bash
python3 -m http.server 8000
```
poi apri http://localhost:8000

## Pubblicazione
GitHub Pages dal ramo `main`, cartella radice.
