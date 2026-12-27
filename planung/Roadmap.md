# Roadmap und Arbeitsplan

Die Reihenfolge folgt den Datenabhängigkeiten. Die Zeitangaben sind Planungshilfen für ein kleines Team. Eine Phase endet, wenn das Abnahmekriterium nachgewiesen ist.

| Meilenstein | Arbeit | Freigabekriterium |
|---|---|---|
| M0 · Vertrag, Woche 1 | Schema, Prüfdaten, Typregister, Fehlerkatalog, Lizenzinventar | Synthetischer Fall lesbar, definierte Fehler werden erkannt |
| M1 · Reader, Woche 2–4 | v2, GEDCOM 5.5.1 und 7, GEDZIP, Vergleich der Converter, Probelauf und Reimport | Vollständige Feldbilanz, kein stiller Verlust, keine Duplikate im Wiederholungstest |
| M2 · Erster Forschungsweg, Woche 5–7 | Lokale Speicherung, Abfragen, Topola, Cytoscape.js, Belege und einfache Zeitfilter | Elf Kinder, gemeinsamer Pate und zwei widersprüchliche Belege in einem durchgängigen Weg nachvollziehbar |
| M3 · Kontext, Woche 8–10 | Timeline, Fächer, 2D-Ortsgeschichte, Herkunft, begrenzter GEDCOM-Export | Auswahl bleibt erhalten, ungeklärte Anteile sichtbar, Export erneut lesbar |
| M4 · Private Beta | GEDCOM X JSON, Gramps, Markdown, eigene Projektarchive, Geschichten, Datenschutz und Offline-Pakete | Wiederherstellung auf zweitem Rechner und Abgleich mit unabhängigem Reader bestanden |
| M5 · Öffentliche Beta | Dokumentierte Erweiterungen, Beispieladapter, reale freiwillige Testexporte lokal prüfen, Barrierefreiheit und Lizenzbericht | Ein externer Beitrag funktioniert ohne Kernänderung. Keine privaten Daten im Release |
| Später | Globus, historische Grenzpolygone, weitere Herstellerdialekte, Vergleich alter Forschungsstände und lokale KI-Hilfe | Je Feature eigener Datensatz und messbare Abnahme vor Integration |

## Erste zehn Arbeitstage

| Tag | Verantwortungsbereich | Konkretes Ergebnis |
|---|---|---|
| 1 | Produkt und Datenmodell | Begriffe, Pflichtfelder, Sichtbarkeit und Richtung von Elternbeziehungen festhalten. Entscheidungsliste eröffnen |
| 2 | Datenmodell | Beispiel und Negativfälle gegen Form und Fachregeln prüfen. Semantisches Register anlegen |
| 3 | Test und Research | Künstliche Familie mit elf Kindern, zwei Namensvarianten, mehreren Paten und einer Abschrift als erwartetes Ergebnis definieren |
| 4 | Import | v2-Format anhand einer lokalen, schreibgeschützten Kopie erkennen. Nur aggregierte Unterschiede protokollieren |
| 5 | Import und Lizenzprüfung | Versionen der zwei Vergleichswerkzeuge festhalten. Test mit Zeichensätzen, unbekannten Tags und eingebetteten Medien. Entscheidung je Funktion dokumentieren |
| 6 | Import | Ersten vollständigen 5.5.1-Fall mit Vorwärtsverweisen und Quellen bis zum Snapshot überführen |
| 7 | Import | Inhaltlich gleichen 7-Fall prüfen, Unterschiede erklären und GEDZIP-Risiken abgrenzen |
| 8 | Persistenz | Externe IDs, Versionsprüfung und Vergleich B/L/N auf einer temporären Datenbank testen |
| 9 | Graph und Evidenz | Erste Abfragen für Abstammung, gemeinsame Patenschaft und Belegketten als Textresultat prüfen |
| 10 | Abnahme | Durchlauf ohne UI, Fehlerliste, offene Lizenzfragen und aktualisierte Schätzung für M1 vorlegen |

Die Rollen können von einer Person nacheinander übernommen werden. Bei paralleler Arbeit verantwortet genau eine Rolle Änderungen am Schema. Adapter schreiben in getrennte Zwischenbestände. Die abnehmende Rolle vergleicht erwartete Ergebnisse unabhängig vom jeweiligen Importer.

## Entscheidungen, die Messwerte brauchen

- **Reader wählen.** Deckt ein verfügbarer Adapter die Rohdatenanforderungen ab? Bei Verlust einzelner Zweige nur für Dekodierung oder Vergleich einsetzen.
- **Layout wählen.** Cytoscape.js zuerst mit eingebauten Layouts prüfen. elkjs erst ergänzen, wenn gerichtete Pfade oder Gruppen sonst nicht lesbar sind.
- **Speicher bewerten.** Auf 10.000 synthetischen Personen und 100.000 Aussagen die Zeit für zwei Nachbarschaftsschritte bei maximal 200 angezeigten Knoten messen. Vorläufiges Ziel p95 unter 500 ms für die lokale Abfrage bei warmem Cache. Hardware, Indizes und mindestens 30 Läufe dokumentieren. Browser-Rendering separat messen.
- **Projekt veröffentlichen.** Vorher Namen, Lizenz, Sicherheitskontakt, Beitragsregeln, Migrationsregeln und öffentliche Testdaten klären. Keine automatische Veröffentlichung aus der privaten Forschung.
