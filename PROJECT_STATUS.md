# Project status
Date: 2026-12-01

Historical accepted Lean baseline: 0.2.0 (.governance-version). This fresh governance correction candidate starts from current main bff5c97faf2f6dc6d964afaa39c86093a847a104, including merged PR #4 and #5, their search-indexing content, robots.txt and sitemap.xml. All public Git content and the current 37-path manifest are preserved relative to that base. No blanket “website unchanged since November 26” claim is made.

The selected shared skills now use corrected central 0.2.10 candidate source 2385e66afc20df85335892e1e6cc13f4e5290771; exact hashes and both tool-convention copies are recorded in docs/GOVERNANCE_SKILL_PROVENANCE.md. Configuration is not proof of native skill execution. This branch is prepared and unmerged, not a production 0.2.10 release.

Decision on PR #4 interim gate: replace its permanent live-versus-PR-base comparison with the final three phases. Regular PR CI validates the staged candidate and compares browser regressions against the actual PR base, permitting intended content edits without a live-site dependency. Explicit manual migration checks unchanged approved public paths and live bytes. Deployment validates the exact staged artifact before upload and checks the same approved inventory after deployment with bounded propagation retries. The old fixed historical browser baseline and duplicate production-source/live PR gate are not retained.

Unlisted root public files still warn, excluding the publication manifest itself; missing referenced resources/navigation fail. Browser checks also open the existing JavaScript water gallery so its deferred image resources are checked. Actual verification and PR/head/run evidence are maintained centrally under docs/audits/evidence/2026-12-01-final-integration/tomic. No actual contact submission, merge, deployment, DNS or authentication change is part of this package. Physical-device acceptance and first productive postdeployment check remain open.

## SEO-Freigabe vom 27.11.2026

Die Änderung zur Prüfung aktiviert die Indexierung der Startseite sowie der Leistungsseiten für Asphalt- und Kabelbau. Die Sitemap enthält ihre drei kanonischen HTTPS-Adressen. Die Rechtstexte behalten ihre bisherigen Robots-Anweisungen. Die öffentliche Auslieferung und die Aufnahme in den Google-Index sind nach dem Merge separat zu prüfen.

## Auffindbarkeit für lokale Leistungsanfragen

Die Startseite beschreibt vorhandene Referenzfotos konkreter. Die Leistungsseiten beantworten typische Fragen zu privaten Einfahrten, kommunaler Asphaltinstandsetzung, Kabelgräben und der Wiederherstellung von Gehwegen. Die Angaben zum Einsatzgebiet und zur Zusammenarbeit beim Glasfaseranschluss beruhen auf den vorhandenen Leistungsbeschreibungen. Die Textänderungen sind in DE, EN, FR und HR berücksichtigt. Die Veröffentlichung erfolgt nach Review.

## Mobilmenü zum Vergleich

Die Vorschau für Variante 2 ist über `?menu=mobile` erreichbar. Der Parameter bleibt beim Seiten- und Sprachwechsel erhalten. Die reguläre URL zeigt weiterhin die sichtbare Navigation. Der vorherige Quellstand ist auf `backup/vor-mobilmenue` gesichert.

## Mobilansicht für Rechtstexte und Referenzen

Impressum und Datenschutz verwenden auf Mobilgeräten dieselbe feste Navigation und Kontaktleiste wie die übrigen Seiten. Die Referenzseite zeigt Kontaktlinks im Menü und in der Kontaktleiste. Der Anker zum Kontaktabschnitt sitzt direkt unter der Kopfleiste.

Die mobilen Menü- und Sprachschalter stehen rechts in gleich großen Feldern. Die Sprachauswahl zeigt im geschlossenen Zustand das Sprachkürzel und im nativen Auswahlmenü die vollständigen Namen.

Im mobilen Menü folgen Kontakt, Impressum und Datenschutz auf die vorhandenen Abschnittslinks. Impressum und Datenschutz bleiben zusätzlich über die Fußleiste erreichbar.

## Mobilmenü als Standard

Die freigegebene Variante ist auf allen veröffentlichten Seiten bei mobilen Bildschirmbreiten standardmäßig aktiviert. Ältere Vorschau-Links öffnen dieselbe Ansicht. Die bisherige Navigation ist weiterhin im gesicherten Quellstand verfügbar.

Im kompakten Mobilmenü stehen Leistungen, Referenzen und Kontakt in der ersten Zeile. „Über uns & mehr“ folgt mit den eingerückten Abschnittslinks. Auf der Unternehmensseite unterscheidet „Leistungen im Detail“ den Abschnitt vom Link zur Leistungsübersicht.

## Übersetzungen der mobilen Website

Die Übersetzungslisten decken die Überschriften, Referenztexte, Formularaktionen und Menüpunkte der aktuellen Startseite und die fehlenden Texte der Detailseiten ab. Die Prüfung umfasst Englisch, Französisch und Kroatisch.

Leistungsspezifische Anfrage-Links übergeben die Kategorie im URL-Parameter `leistung`. Beide Kontaktformulare übernehmen bekannte Kategorien als änderbare Vorauswahl. Allgemeine Links öffnen ein Formular mit leerer Leistungsauswahl.

## Direktversand mit Anhängen am 07.12.2026

Der getrennte TOMIC-Worker `tomic-anfragen` ist bereitgestellt. Resend hat `formular.tomic-bau.de` anhand der drei DNS-Einträge bei Goneo verifiziert. Produktionsgeheimnisse liegen im Worker. Der Live-Versandtest mit Turnstile und synthetischem PDF wurde im Resend-Protokoll als zugestellt an `info@tomic-bau.de` bestätigt. Die temporäre Testseite und ihre zusätzliche Turnstile-Freigabe wurden entfernt. Das Kontaktformular und die Datenschutzhinweise stehen vor der Veröffentlichung zur Prüfung. Bis zur Veröffentlichung bleibt Formspree der Live-Versandweg.

## Neue Startseite: Fahrt unter die Straße (28.12.2026)

Die Startseite zeigt eine Straße mit Baustelle und fährt beim Scrollen Ebene für Ebene nach unten: Stützwand, Pflaster, Asphalt, Glasfaser, Wasser, Schacht und zurück. Quelle ist `quelle/startseite/`, gebaut wird mit `node quelle/startseite/build.mjs` nach `index.html`, `en.html`, `fr.html` und `hr.html`. Generierte Seiten nicht von Hand ändern. Bilder, Stile und Skripte liegen in `assets/start/`.

- Jede Sprache der Startseite hat eine eigene Adresse mit `hreflang` und eigenem `canonical`. `index.html?lang=fr` leitet auf `fr.html` um, damit die Links der Unterseiten weiter funktionieren. Die Unterseiten übersetzen unverändert über `?lang=`.
- Anfragen laufen weiter über `kontakt.html` mit dem bestehenden Worker und Turnstile. Die Leistung wird über `?leistung=` vorausgewählt. Die Startseite selbst lädt keine fremden Dienste.
- Das ältere Formular auf `referenzen.html` sendete noch über Formspree, was die Datenschutzerklärung nicht nennt. Es ist durch den Link zum bestehenden Kontaktformular ersetzt. Es gibt nur noch ein Formular.
- Vier bisher unübersetzte Texte der Unterseiten (drei Suchbeschreibungen, ein Karrierehinweis) sind ergänzt.
- Rückweg: Der vorherige Stand liegt auf `backup/vor-neuer-startseite`. Der Pull Request lässt sich auf GitHub mit "Revert" zurücknehmen, das löst die Veröffentlichung des alten Stands aus.
- Die Kurzbewerbung öffnet nur das E-Mail-Programm.
- Straßenfoto, Texturen und Möbel stammen von Poly Haven (CC0), die Schrift Mona Sans steht unter OFL-1.1. Die Baustelle im Straßenbild ist gerendert und im Bild als Visualisierung gekennzeichnet. Alle Referenzfotos sind die vorhandenen Aufnahmen.
- Die Fahrt läuft auch bei „Bewegung reduzieren“ und lässt sich dort über „Ohne Bewegung ansehen“ abschalten.
- `check_site.py` und `check_staged_browser.cjs` prüfen die neue Startseite. Die Schritte für die alte Startseite sind entfernt, die Prüfungen der Unterseiten unverändert.

Offen: fachliche Prüfung von Schichten, Tiefen und Erklärtexten durch TOMIC BAU, muttersprachliche Prüfung der neuen Texte in EN, FR und HR, Test auf echten Geräten.

## Unterseiten an die Startseite angeglichen (28.12.2026)

Alle acht Unterseiten nutzen ein gemeinsames Stylesheet `assets/start/unterseiten.css`. Die einzelnen Stilblöcke in den HTML-Dateien sind entfernt. Kopf, Menü und Kontaktleiste kommen weiter aus `kontaktleiste.css`, `assets/site-chrome.css` und `navigation.js`.

- `referenzen.html` war inhaltlich die alte Startseite. Sechs Abschnitte standen wortgleich auf `leistungen-und-betrieb.html` und wurden hier entfernt. Die Seite zeigt jetzt direkt die Projekte, danach Kontakt mit Links je Leistung.
- `kontakt.html`: Formular, Worker, Turnstile und Feldnamen unverändert. Neu sind Telefon, E-Mail und WhatsApp neben dem Formular.
- Alle Fotos sind die vorhandenen Aufnahmen, jetzt in zwei Größen ausgeliefert. In der Großansicht der Referenzen bleiben die Originaldateien.
- Die langsamen Einblendungen auf `leistungen-und-betrieb.html` sind entfernt.

## Karriere zeigt Aufgaben (28.12.2026)

Auf Wunsch des Auftraggebers fragt der Karriereteil nicht mehr „Woran möchten Sie mitarbeiten?“, sondern zeigt fünf Tätigkeiten mit Foto und kurzer Beschreibung (Startseite und `karriere.html`, vier Sprachen). Die Angaben stammen aus den vorhandenen Leistungsbeschreibungen. Die Frage nach der Erfahrung bleibt. Außerdem behoben: seitlicher Überlauf der Startseite bis 375 px Breite durch lange Bildtitel.

## Bewehrung entfernt (28.12.2026)

TOMIC BAU bietet keine Bewehrungsarbeiten an (Angabe des Auftraggebers). Bewehrungskorb und Beschriftung sind aus der Fahrt entfernt, das Bild `bau.webp` wurde ohne sie neu gerendert.

## Fahrt technisch geprüft (28.12.2026)

- Tiefen bestätigt: Kabel und Glasfaser rund 0,6 m (badenovaNETZE: Strom mindestens 60 cm Überdeckung), Wasser rund 1,4 m (üblich 1,0 bis 1,8 m; badenovaNETZE nennt für Mehrsparten-Hausanschlüsse 1,0 bis 1,2 m), Schacht rund 3 m.
- Korrigiert: Verbau ragt jetzt mindestens 10 cm über die Straße (BG BAU Baustein C 470, ab 2 m Tiefe) und wird beim Verfüllen gezogen. Abwasserrohr von rund 6 % auf rund 4,5 % Gefälle.
- Vereinfachung: Vordere Verbauwand fehlt wegen des Schnitts.

## Pflaster auf dem Gehweg (28.12.2026)

Die Pflasterfläche lag mitten auf der Fahrbahn und auf dem Asphalt. Jetzt ist der Gehweg gepflastert: Betonsteine 8 cm, Bettung 4 cm, Tragschicht, Bordstein auf Betonfundament mit Rückenstütze. Ein Abschnitt zeigt die offene Bettung. Am Ende der Fahrt ist der Gehweg geschlossen. Die Walze bleibt auf der Fahrbahn. `werkzeug/gehweg.py` pflastert das Straßenfoto perspektivisch.

## Stationen und Asphaltkante (29.12.2026)

- Station 1 heißt „Stützwandbau“, Station 2 „Pflaster- und Wegebau“, damit Überschrift und Bild zusammenpassen.
- Der Bordstein im Straßenfoto ist so ausgerichtet, dass er auf den Bordstein im Schnitt trifft. Der neue Asphalt endet an seiner Außenkante.

## Bilder laden bei schwachem Netz erneut (29.12.2026)

`assets/start/bilder.js` läuft auf allen Seiten und lädt ein fehlgeschlagenes Bild nach 2, 6 und 15 Sekunden erneut, außerdem sobald das Gerät wieder Netz hat. Danach hört es auf. Ohne Fehler gibt es keinen zusätzlichen Abruf.

## Vorher und nachher: Rampe (29.12.2026)

Bildpaar vom Auftraggeber, Text von ihm bestätigt. Steht auf der Startseite und auf `referenzen.html` vor den übrigen Projekten, in vier Sprachen. Es gehört zur Kategorie „Pflaster“ und folgt den Filterknöpfen. Ausschnitte ohne Wohnhäuser, Metadaten entfernt. Bewusst nicht „barrierefrei“ genannt, weil die Steigung nicht geprüft ist.

## UX-Überarbeitung: direkter Weg und Tiefbau-Erlebnis (01.01.2027, Review-Kandidat)

- Die animierte Fahrt, Originalbilder, die Kontaktanfrage über den bestehenden Worker und alle Altanker bleiben erhalten. Zusätzlich sechs direkt erreichbare Leistungskarten (Kabelbau und Glasfaser getrennt), gefilterte Referenzen und korrekte Anfrageparameter. Navigation der Unterseiten führt ebenfalls zur Übersicht. Die Startseiten bleiben statisch erzeugt, vier Sprachen, kanonische URLs und hreflang unverändert.
- Einstieg mit sekundärer Übersicht-Schaltfläche und anklickbarem Pfeil; direkte Sprünge erfolgen ohne langes Abscrollen. Sprachwechsel orientiert sich am betrachteten Abschnitt bzw. der Station. Kompakte Menüschaltfläche und Rechtslinks auch auf der Startseite. Die Tiefbau-Fahrt startet auf ausdrücklichen Kundenwunsch immer mit allen Bewegungseffekten, unabhängig von der Betriebssystem-Einstellung. Die statische Ansicht bleibt freiwillig auswählbar.
- Test: Build der vier Startseiten, statische Prüfung und exakt freigegebenes Staging erfolgreich. Zusätzliche Browser-Assertions für Schnellzugang, Referenzfilter, Anfragevorauswahl. Keine Anfrage abgesendet; keine Änderung an DNS, Worker, Formularzustellung oder Produktion.
- Offen: CI-Browserprüfung und tatsächliche Mobil-/Desktop-Sichtprüfung des Kandidaten, muttersprachliche Prüfung, fachliche Abnahme sowie Freigabe zur Veröffentlichung. Keine subjektive 10/10-Abnahme ohne diese Prüfungen.

## Referenzgalerie: Rampe kompakt (02.01.2027)

- Auf Wunsch des Auftraggebers ist die Rampe ein kleineres Beispiel im normalen Referenzraster nach acht anderen Projekten statt einer hervorgehobenen Einleitung. Vorher und Nachher stehen in zwei gleich großen quadratischen Bildern nebeneinander, auch mobil. Die Bildbreite entspricht maximal einer regulären Rasterspalte; Überschrift und Bildtexte sind kompakt. Filter, Vergrößerung und vier Sprachfassungen bleiben erhalten.

## Direkte Referenzen aus der Tiefbaufahrt und Bildpaar-Hierarchie (02.01.2027)

- Jede Leistungsstation verlinkt direkt zu den passenden, bereits gefilterten Referenzen; die Anfrage bleibt separat. Die bisherige Textklappe ist mobil als dezente „Leistungsdetails“-Schaltfläche weiterhin verfügbar. Der Fahrtabschluss öffnet alle Projekte.
- Das Rampenpaar trägt kurze Bildkennzeichnungen „Vorher“ und „Nachher“; direkt nach den Fotos folgen die fettgedruckte Projektüberschrift und der Beschreibungstext. Die vollständigen Bildbeschreibungen bleiben als Alternativtexte und in der Vergrößerung erhalten.

## Animation jederzeit umschaltbar (02.01.2027)

- Der bisherige Visualisierungshinweis entfällt auf ausdrücklichen Kundenwunsch. „Ohne Animation“ ist während der gesamten Fahrt oben rechts erreichbar. Der Umschalter erhält die aktuelle Station in der statischen Ansicht; über „Mit Animation“ lässt sich dort auch die Fahrt am gleichen Punkt wieder aufnehmen. Standard bleibt die vollständige animierte Fahrt. Vier Sprachfassungen.

## Freigabe und Veröffentlichung (02.01.2027)

- Auftraggeber hat die Veröffentlichung freigegeben. PR #48 mit erfolgreichen Vorabprüfungen in main übernommen. Erster Produktionslauf stoppte vor Veröffentlichung, da die mobile Überschrift nach dem Wechsel der Bewegungsvoreinstellung und anschließendem Scrollen unmittelbar, noch vor dem nächsten Animationsframe, geprüft wurde. Die Prüfung wartet nun auf den vollständig sichtbaren ersten Stationsinhalt; die bestehende Sichtbarkeitsassertion und alle übrigen Prüfschranken bleiben erhalten. Kein Eingriff in öffentliche Inhalte, DNS, Worker oder Formularzustellung.
- Veröffentlichung erst nach erfolgreichem erneutem Produktionslauf einschließlich Abgleich der veröffentlichten Dateien bestätigt.

## Kroatische Abschlussüberschrift (02.01.2027)

- Nutzer meldete unschönen Umbruch von „zatvoreno“ in der letzten Tiefbau-Station. Ausschließlich für Kroatisch breitere Überschrift, angepasste responsive Schriftgröße und keine Trennung innerhalb des Wortes; Text und übrige Sprachversionen unverändert. Browser-Test prüft die tatsächliche Wortgeometrie auf Mobilgerät und Desktop.
