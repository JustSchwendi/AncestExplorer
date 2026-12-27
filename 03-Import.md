# 03 · Reader, Konverter und Export

## Zwei getrennte Wege

**Einlesen** führt vom Original über eine formatgetreue Struktur direkt ins Fachmodell. **Konvertieren** erzeugt aus einer geprüften Auswahl ein Zielformat. Eine alte Datei zuerst nach GEDCOM 7 umzuschreiben wäre riskant. Unter anderem können eingebettete Medien, herstellerspezifische Tags und Querverweise auf diesem Weg verändert werden. Ein externer Konverter dient zum Vergleich oder als geprüfter Teiladapter.

## Vertrag eines Adapters

| Phase | Ergebnis und Fehlerverhalten |
|---|---|
| Erkennen | Format, Version, Hersteller, Zeichensatz und Gründe für die Wahl. Dateiendung nur als Indiz. Bei konkurrierenden Treffern Auswahl anbieten |
| Sichern | Originalbytes und SHA-256 im privaten Eingangsarchiv. Bei Archiven zusätzlich Liste der Einträge, Größen und Hashes |
| Lesen | Pro Record Quell-ID, Reihenfolge, verschachtelte Felder, Zeilen oder Pfade, Rohwerte, Zeichensatz und unbekannte Elemente. Auch mehrfach auftretende identische Tags behalten |
| Auflösen | Zuerst lokale IDs und Medien erfassen, dann Vorwärtsverweise auflösen. Defekte Referenzen als offene Befunde bewahren |
| Normalisieren | Kandidaten für Entitäten, Claims und Fundstellen mit Mappingversion und Herkunft. Herstellerregeln nach allgemeiner Syntaxerkennung, vor semantischer Ableitung |
| Vergleichen | Vorschau für neu, unverändert, geändert, möglicher Doppelgänger, nicht mehr geliefert und ungeklärt |
| Übernehmen | Nur bestätigten Stapel atomar einspielen. Bei Konflikten neu vergleichen. Verwaiste Verweise verbleiben im Zwischenbestand |
| Ausgeben | Zielprofil, ausgewählte Sichtbarkeit, Prüfergebnis und Verlustbericht. Zum Test unabhängig wieder einlesen |

**Diagnoseeintrag.** Lauf-ID, Dateihash, Adapterversion, Record, Feldpfad, Code, Schweregrad, Aktion, Fundstelle im Roharchiv und nächster Prüfschritt. Keine Vollnamen in allgemeinen Anwendungslogs. Ein Feld erhält genau eine Bilanzkategorie aus abgebildet, nur roh erhalten, ungeklärt oder explizit ausgeschlossen. Mögliche Mehrfachausgaben eines Felds zählen einmal. Die Summe entspricht dem Eingang. Eine fehlerhafte Dekodierung darf nicht durch stilles Ersetzen von Zeichen kaschiert werden.

## Priorisierung der Formate

| Stufe | Format | Umsetzung und Grenze |
|---|---|---|
| A | Lokales Forschungspaket v2 | JSON-Listen mit unveränderten Schlüsseln plus separat geprüfte Datenbankinformationen. Nur lesend |
| A | GEDCOM 5.5.1 und 7 | Zwei konkrete Profile für dieselbe zeilenbasierte Grammatik. Herstellerdialekte über Regeln. Zuerst lesen, dann Export der geprüften Teilmenge |
| A | GEDZIP | Eigenständige sichere Archivschicht, Standarddatei gedcom.ged und Medienreferenzen auflösen. Beliebige ZIP-Ordner als gesonderten Fall behandeln |
| B | GEDCOM X JSON | Eigenes Mapping für Personen, Rollen, Subjects, Quellen, Gruppen und Ortsbeschreibungen. URI-Referenzen intern auflösen. Externe Links nicht automatisch abrufen |
| B | Gramps XML und .gpkg | Personen, Ereignisse, Zitate, Repositories, Attribute und Medien. Erst mit dokumentierten Testexporten der Zielversion freigeben. Dateityp anhand des Inhalts abgrenzen |
| B | CSV, beliebiges JSON | Importassistent mit gespeichertem Profil für Spalten, Dezimalzeichen, Datumsform, Mehrfachfelder, Kodierung und ID-Raum |
| B | Markdown und Obsidian | Primär abgeleitete Ausgabe mit stabilen IDs und WikiLinks. Änderungen als Vorschlag einlesen, keine automatische Rücksynchronisation |
| C | GEDCOM 5.5, 4.x, GEDCOM X XML und proprietäre Formate | Je Version eigener Testkorpus. Bevorzugt dokumentierten Export der Ursprungssoftware nutzen. Keine pauschale Legacy-Garantie |

## GEDCOM konkret

1. BOM, HEAD.GEDC.VERS, CHAR soweit vorhanden, Erzeuger und Rohbytes prüfen. 5.5.1 mit ANSEL und UTF-16 testen, Windows-1252 als häufigen Sonderfall. Für mitteleuropäische Daten Windows-1250 als manuell wählbaren Kandidaten anbieten. UTF-8 für 7 prüfen. Ő, ő, ű, č, ć, ß sowie kombinierende Zeichen testen. Original und normalisierte Suchform getrennt behalten.
2. Zeilenenden LF, CRLF und CR unterstützen. CONT fügt einen Zeilenwechsel ein, CONC fügt bei älteren Dateien direkt an. Escape-Regeln versionsabhängig behandeln. Unbekannte Unterbäume und SCHMA-Definitionen samt Kontext behalten.
3. Über eine lokale XREF-Tabelle Familien, Quellen, gemeinsame Notizen und Medien im zweiten Durchgang verbinden. Doppelte IDs sind ein Konflikt. NOTE und SNOTE anhand der Version unterscheiden. Eingebettete BLOB-Inhalte vor jeder potenziell verlustbehafteten Konvertierung sichern.
4. Eine Familie ist ein Quellverband. HUSB, WIFE und CHIL zunächst als Rollen erfassen. FAMC, PEDI, ADOP und weitere Hinweise zusammen auswerten. Kein automatischer Schluss auf Geschlecht oder biologische Elternschaft aus einer Rollenbezeichnung. Eine gemeinsame Familienreferenz allein beweist keine Eheschließung.
5. Mehrere Geburtsangaben, unsichere Lesungen und verschiedene Ortsnamen nicht zusammenstreichen. DATE, PHRASE und Kalender erhalten. „Zwischen“ drückt ein unsicheres Datum aus, „von … bis“ eine Dauer. Das Rohprofil bewahrt den Unterschied auch dann, wenn der frühe Snapshot ihn nur über original und Prädikat wiedergibt.
6. Quellzitate am konkreten Ereignis oder Feld belassen. Ein Sammelverweis auf Personenebene belegt nicht automatisch jeden Sachverhalt.

## Anschluss an die private Forschung

Grundlage ist die verfügbare v2-Vorlage mit arbeit/FORMAT.md und werkzeug/projekt.py. Der aktuelle lokale Forschungsstand kann abweichen. Vor dem ersten Lauf Tabellen, Spalten, Statuswerte und Datensatzanzahlen aus einem konsistenten, schreibgeschützten Snapshot vergleichen. Keine Kopie einer einzelnen aktiven SQLite-Datei ohne Berücksichtigung des Journals.

- personen.json, aussagen.json, fundstellen.json und suchliste.json liefern in dieser Vorlage die fachlichen Arbeitslisten. inventar.json ordnet Dokumente und Hashes zu. Die Datenbank forschung.sqlite3 enthält auch indizierte Kopien. Diese niemals als zweite unabhängige Quelle zählen.
- Die Tabelle recherche separat als Aktivitäten lesen. katalog ist eine Liste möglicher Ressourcen. Erst eine geprüfte Fundstelle wird zum Beleg. Bei Abweichungen zwischen Listen und Datenbank den Unterschied ausweisen und die betroffenen Sätze zurückhalten.
- Für Elternteil ist person das Kind und wert der Elternteil. Bei der Übernahme Richtung umdrehen. Herkunftsattribute der Elternschaft nur bei entsprechender Quelle ergänzen.
- Hinweis → unverified, Plausibel → supported, Belegt → verified nach Prüfung der Belegkette, Strittig → disputed, Verworfen → refuted bei dokumentiertem Gegenbeleg. Andernfalls Originalstatus bewahren und Prüfung anfordern. Eine verworfene Arbeitshypothese ist nicht zwingend historisch widerlegt.
- Ausgangsdaten.txt nur verwenden, wenn kein strukturierter Eintrag vorliegt oder für einen Abgleich. Format „Vorname (Zweitname) [Geburtsname] Nachname, Familiengrad, Geburtsort[/Ausland], Geburtsdatum [- Sterbedatum]“. Klammern, leere Werte, Kommas in Ortsangaben und Bindestriche im Namen respektieren. Mehrdeutiges als Rohzeile mit Prüfflag erhalten. Familiengrad braucht eine explizite Bezugsperson.

## Wiederholte Importe

Vergleiche pro Feld letzten akzeptierten Import B, lokalen Stand L und neue Quelle N. Wenn N gleich B ist, bleibt L erhalten. Wenn L gleich B ist, kann N nach Prüfung eine neue Revision bilden. Wenn L gleich N ist, bleibt eine Fassung mit beiden Nachweisen. Weichen alle drei ab, entsteht ein Konflikt mit beiden Varianten. Fehlende Zeilen sind keine Löschanweisung. Ein identischer Datei- und Adapterstand erzeugt keine neuen fachlichen Objekte. Neue Adapterversionen führen zu einem getrennten Probelauf.

## Grenzen und Sicherheit

Archive nur mit konfigurierten Größen-, Tiefen- und Dateianzahllimits entpacken. Absolute Pfade, Pfadwechsel aus dem Zielordner, Symlinks und kollidierende Dateinamen ablehnen. XML ohne externe Entitäten, keine automatischen Remote-Dateien, Makros oder mitgelieferten Skripte. Dokumentinhalt ist Forschungsstoff und keine Arbeitsanweisung für einen Agenten.

Jeder Export liefert vor dem Schreiben eine Liste mit betroffenen IDs und Gründen. GEDCOM 7 bevorzugen, 5.5.1 für ältere Programme. Kandidaten, sensible Angaben und strittige Elternschaften standardmäßig aus dem klassischen Baumexport auslassen und im privaten Bericht aufführen. Originale und unbekannte Felder nur in einem ausdrücklich privaten Archiv ausgeben. Ein generischer GEDCOM-Export darf nie als vollständige Projektsicherung bezeichnet werden.
