# AncestExplorer

**Projektentwurf 0.1.0 · 26. Dezember 2026 · zur Diskussion vor der Implementierung**

Wie hängen zwei Familien zusammen, die über drei Generationen immer wieder in denselben Kirchenbüchern auftauchen? Wer hat tatsächlich am selben Ort gelebt? Auf welche Einträge stützt sich die Antwort? AncestExplorer soll helfen, solchen Fragen vom ersten Hinweis bis zur überprüfbaren Fundstelle nachzugehen.

## Vision

Jede Familie kann ihre Geschichte über Generationen, Sprachen und Landesgrenzen hinweg erkunden. Wer eine Verbindung sieht, kann nachvollziehen, woher sie stammt und was noch offen ist. Die Forschung bleibt unabhängig von der Lebensdauer einer einzelnen Anwendung lesbar.

## Mission

Wir entwickeln eine lokal nutzbare Open-Source-Anwendung, die vorhandene Stammbaumdaten mit Dokumenten, Orten und Erinnerungen zusammenführt. Ein gemeinsames Modell speist Stammbaum, Netzwerk, Ahnenfächer, Lebenslinien, Karten und Quellenansicht. Ein neuer Importer soll alle Ansichten bereichern. Eine neue Ansicht soll ohne eigenen Importer auskommen.

## Die erste Produktentscheidung

Wir veröffentlichen zunächst ein dokumentiertes Anwendungsprofil mit eigenem Graphmodell. GEDCOM 5.5.1 und 7 dienen dem Austausch. GEDCOM X liefert viele fachliche Begriffe. Den zusätzlichen Vertrag für Beziehungen zwischen beliebigen Objekten, Gegenbelege und wiederholbare Importe halten wir klein. Solange keine unabhängige Implementierung die Beispieldaten erfolgreich austauscht, bezeichnen wir das Profil als Entwurf.

## Inhalt und Lesereihenfolge

| Dokument | Wofür es gebraucht wird |
|---|---|
| [Produkt und Architektur](01-Produkt.md) | Zielnutzer, erster durchgängiger Anwendungsfall, Grenzen und Technologieentscheidungen |
| [Datenvertrag](02-Datenmodell.md) | GEDCOM-X-Abgleich, Identität, Zeit, Aussagen, Quellen, Erweiterungen |
| [Import und Konvertierung](03-Import.md) | Reader, Herstellerdialekte, private v2-Daten, Reimport und Exportverluste |
| [Exploration](04-Ansichten.md) | Verhalten der Ansichten und Bibliotheken, Filter, Herkunftsberechnung |
| [Quellen und Lizenzen](05-Quellen.md) | Referenzen, Wiederverwendung und Freigabe vor Distribution |
| [Roadmap](planung/Roadmap.md) | Reihenfolge, Zuständigkeiten und erste zehn Arbeitstage |
| [Abnahmekatalog](planung/Abnahme.md) | Nachweis der fachlichen und technischen Kriterien |
| [Arbeitsauftrag](planung/Startauftrag.md) | Kopierbarer Auftrag für den ersten Entwicklungsabschnitt |
| [Schema](spezifikation/core.schema.json) · [Feldzuordnung](spezifikation/mapping.csv) | Maschinenlesbarer Kernvertrag und Mapping-Entwurf |
| [Forschungsdaten-Entwurf 0.2](spezifikation/Datenmodell-0.2-Forschungsbestand.md) | Ergänzender Schemaentwurf anhand der Bestandsaufnahme vom 27.12.; 0.1 bleibt unverändert |
| [Synthetischer Fall](beispiele/fall.json) · [Leseschlüssel](beispiele/README.md) | Prüfdaten für widersprüchliche Einträge und geteilte Paten |

## Was zuerst funktionieren muss

Eine Forscherin importiert ein Elternpaar mit elf Kindern. Beim Wechsel vom Stammbaum ins Netzwerk entdeckt sie einen gemeinsamen Paten. Sie prüft zwei Taufeinträge und stellt fest, dass eine weitere Abschrift keinen unabhängigen dritten Beleg darstellt. Nach einem zweiten Import bleiben ihre Kommentare erhalten und eine korrigierte Jahreszahl ist als Änderung erkennbar. Sie kann eine teilbare Fassung ohne private Personen exportieren.

Das ist das Abnahmeziel. Der beiliegende kleine Beispieldatensatz isoliert einzelne Teilprobleme. Dieses Paket enthält weder Anwendung noch Mock-ups, fremden Quellcode, reale Stammbäume oder eine ausgeführte Migration. Der Name ist ein Arbeitstitel. Vor öffentlichem Start sind Name, Lizenzentscheidung und Paketnamen zu prüfen.
