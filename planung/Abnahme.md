# Abnahmekatalog

Dies sind geplante Tests der künftigen Implementierung. Nur der in PRUEFUNG.md dokumentierte Teil ist bereits am gelieferten Entwurf geprüft.

| ID | Eingabe oder Aktion | Erwartetes Ergebnis |
|---|---|---|
| A01 | beispiele/fall.json | 10 Entitäten, 11 Aussagen, 4 Fundstellen, 3 Überlieferungsgruppen, eine Aktivität |
| A02 | Unbekanntes Ziel, doppelter Schlüssel oder Geburtsdatum mit vertauschten Grenzen | Genaue Fehlerstelle, keine Übernahme des fehlerhaften Stapels |
| A03 | v2 Elternteil mit person=P0001 und wert=P0002 | Nach Rollenprüfung P0002 → P0001, kein Schluss auf biologische Abstammung |
| A04 | Dieselben v2-Einträge in SQLite und JSON, eine reine Recherchezeile | Keine Doppelzählung, genau eine separate Aktivität für die Recherche |
| A05 | GEDCOM 5.5.1 mit CONC und CONT, CR-Zeilen und ANSEL | Textrekonstruktion stimmt mit erwarteten Zeichen und Zeilenumbrüchen überein |
| A06 | UTF-8-Daten mit Ő, ű, č, ć, ß, widersprechender Zeichensatzangabe | Warnung, originale Bytes abrufbar, keine unbemerkten Ersatzzeichen |
| A07 | Unbekannter Hersteller-Unterbaum mit zwei gleichen Tags und Referenz | Reihenfolge, Wiederholungen und Ziel im Roharchiv nachweisbar |
| A08 | 5.5.1 und 7 mit gleichem Inhalt und anderen XREFs | Gleiche fachliche Projektion nach Zuordnung. Herkunft getrennt erhalten |
| A09 | BLOB, eine fehlende Datei und gültiges GEDZIP-Bild | BLOB gesichert oder Übernahme blockiert, ein Fehlhinweis, Bild erreichbar |
| A10 | Archiv mit ../, absolutem Pfad oder extremem Größenverhältnis | Sichere Ablehnung ohne Schreibzugriff außerhalb des Zwischenbereichs |
| A11 | Doppelte XREF, fehlende Quelle und Vorwärtsverweis | Echte Fehler gemeldet, gültiger Vorwärtsverweis aufgelöst |
| A12 | Identische Datei zweimal, dann geänderte Datei nach lokaler Änderung | Keine neuen Personen beim zweiten Lauf, Dreifachvergleich und Konfliktauswahl beim dritten |
| A13 | Zwei Personen mit gleichem Namen und Geburtsjahr | Vorschlag, keine automatische Verschmelzung. Aufheben einer manuellen Zuordnung möglich |
| A14 | Elternpaar mit elf Kindern und sieben Taufen mit derselben Patin | Elf Kinder, genau sieben unterscheidbare Pfade zur Patin. Nur ausgewählter Seitenzweig expandiert |
| A15 | Zwei bestätigte Elternkanten bilden einen Zyklus, separater Fall mit wiederkehrendem Vorfahren | Zyklus blockiert. Wiederkehrender Vorfahr mit einer Identität auf mehreren Pfaden erlaubt |
| A16 | Taufe A im Testfall, zwei Jahreszahlen, Abschrift und Original | Im bestätigten Modus kein Jahr. Zwei stützende Stellen zu 1881 mit nur einer Überlieferungsgruppe |
| A17 | Ort wechselt Staatszugehörigkeit, Person bleibt im Ort | Andere Regionszuordnung im historischen Modus, kein Umzug |
| A18 | Acht Positionen, davon drei unbekannt | 37,5 Prozent unbekannt. Summe einschließlich unbekannt 100 Prozent vor Rundung |
| A19 | Fächer → Netzwerk → Zeitfilter → Beleg → zurück | Fokus, Pfade, angeheftete Objekte und Filter wiederhergestellt |
| A20 | Öffentlicher Export der privaten Beispieldaten | Keine Personen, Metadaten, Auszüge, Vorschauen oder verräterischen Aggregate |
| A21 | Native Aus- und Wiedereinfuhr mit unbekannter Erweiterung | Strukturgleiche Nutzdaten, stabile IDs und Versionen erhalten |
| A22 | GEDCOM-Export mit hypothetischer Elternschaft und Sonderbeziehung | Verlustbericht vor Export. Keine unbelegte Elternschaft im Zielprogramm |
| A23 | Netz deaktiviert und kein Kartenpaket installiert | Kernansichten nutzbar, Ortsliste vorhanden, keine externen Abrufe |
| A24 | Zwei Agenten schreiben auf dieselbe Ausgangsrevision | Eine atomare Übernahme, zweiter Vorschlag erneut zur Prüfung, kein Überschreiben |
| A25 | Korrigierter Wohnbeginn mit späterem Erfassungszeitpunkt | Alter Forschungsstand zeigt alte Aussage, aktueller Stand neue. Originalquelle unverändert |
| A26 | Automatische Transkription enthält vermeintliche Anweisung | Als Text gespeichert, kein Toolaufruf und keine automatische Bestätigung |

Jeder Lauf dokumentiert Adapterstand, Input-Hash, erwartete und tatsächliche Ausgabe, Abweichungen sowie einen reproduzierbaren Weg mit synthetischen Daten. Bei einer Abweichung vom Fremdprogramm ist die Spezifikation zusammen mit dem Originaleintrag maßgeblich.
