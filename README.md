# TOMIC BAU – Website-Vorschau

Entwurf der Website für TOMIC BAU (Asphalt- und Kabelbau).

## Stand
- `index.html`: hochgeladen, enthält die Startseite, Leistungen, Referenzgalerie und ein Demo-Anfrageformular.
- `assets/`: Alle 14 Website-Bilddateien sind hochgeladen und überprüft.
- Firmendaten, Impressum und Datenschutz müssen vor regulärer Veröffentlichung ergänzt werden.
- Die Kontaktanfrage wird nicht versendet.

## Bildmaterial
Die 14 benötigten WebP-Dateien liegen vollständig im Ordner `assets/`.

## Vorschau mit GitHub Pages
Unter `Settings > Pages` die Quelle `GitHub Actions` verwenden. Der Workflow `.github/workflows/deploy-pages.yml` veröffentlicht die Website automatisch nach einem Push auf `main`.
Die Vorschau wird dann unter https://dlukic1312.github.io/tomic-bau/ abrufbar.

Achtung: GitHub Pages ist öffentlich. Fotos mit erkennbaren Personen, Kennzeichen oder fremden Logos vor Freigabe prüfen.

## Startseite ändern
Texte und Aufbau liegen in `quelle/startseite/`. Danach `node quelle/startseite/build.mjs` ausführen (nur Node nötig). Details stehen in `PROJECT_STATUS.md`.
