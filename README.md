# DOSSIER — Sito ufficiale

Landing page statica e responsive per Dossier, costruita sulla base del progetto SwiftUI originale.

## Avvio locale

```bash
python3 -m http.server 8000
```

Apri http://localhost:8000.

## Pubblicazione con GitHub Pages

Il workflow in `.github/workflows/pages.yml` pubblica automaticamente il contenuto del repository quando viene eseguito un push sul branch `main`.

Nel repository GitHub abilita **Settings → Pages → Build and deployment → Source: GitHub Actions**.

## Design system verificato nel progetto iOS

I token sono ripresi da `Dossier/Design/Theme.swift`:

- Background: `#0E0E10`
- Surface: `#1A1A1E`
- Surface raised: `#24242A`
- Ink: `#EDE6D6`
- Ink dim: `#9A9488`
- Hairline: `#33333A`
- Accent crimson: `#C8102E`
- Display font: DM Serif Display
- Typewriter font: Special Elite

L'icona in `assets/dossier-icon.png` è estratta da `AppIconNoir` del progetto originale.

## Nota sui link di distribuzione

Il link App Store non è configurato perché non è stato trovato un URL pubblico verificato nel progetto. Non vengono inseriti link o contatti inventati.
