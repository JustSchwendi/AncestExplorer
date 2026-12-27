# Arbeitsauftrag: Bestehende Forschungsdaten in AncestExplorer übernehmen

## Ziel und Geltungsbereich

Entwickle einen lokal ausführbaren, überprüfbaren Import für unseren **tatsächlich vorhandenen Forschungsbestand**. Überführe dessen Daten in den Datenvertrag von AncestExplorer und bereite ihre spätere gemeinsame Nutzung durch alle Ansichten vor. Die Quelldaten bleiben unverändert. Erfinde keine Strukturen oder Daten, wenn der Bestand vom Entwurf abweicht.

Dieser Auftrag betrifft zunächst den vorhandenen lokalen Forschungsbestand, nicht die Implementierung aller Genealogieformate. Der Importkern soll jedoch so geschnitten sein, dass später beispielsweise GEDCOM-Adapter ergänzt werden können.

## Verbindliche Projektgrundlagen

Lies zuerst diese Dateien vollständig und prüfe weitere einschlägige Projektanweisungen:

1. `README.md`, `02-Datenmodell.md`, `03-Import.md`
2. `spezifikation/core.schema.json` und `spezifikation/mapping.csv`
3. `beispiele/README.md` und `beispiele/fall.json`
4. `planung/Roadmap.md`, `planung/Abnahme.md` und `planung/Startauftrag.md`

Das aktuelle JSON-Schema ist der Zielvertrag für einen **Snapshot**, nicht automatisch ein vollständiges Datenbank-, Archiv- oder Austauschformat. AncestExplorer verwendet ein offenes eigenes Anwendungsprofil; ein gültiger Snapshot ist kein GEDCOM-X-Dokument. Bestehende Entwürfe und Beispiele sind kein Nachweis, dass der reale Forschungsbestand dieselbe Struktur besitzt.

## 1. Bestand sicher feststellen

- Ermittle, wo der aktuelle Forschungsbestand liegt. Nutze vorhandene, eindeutig zuordenbare lokale Projektinformationen. Wenn der Pfad nicht feststeht oder mehrere Bestände infrage kommen, frage nach dem Pfad; arbeite unabhängig davon mit synthetischen Testdaten weiter.
- Dokumentiere für jede Eingabe Dateityp, Rolle, Schema bzw. Felder, Version, Datensatzanzahl und gegebenenfalls Beziehungen. Prüfe, ob die in `03-Import.md` beschriebene v2-Vorlage tatsächlich zutrifft. Tabellen, Spalten und Statuswerte sind vor der Abbildung zu verifizieren.
- Originale ausschließlich lesend öffnen. Für SQLite einen konsistenten, schreibgeschützten Snapshot einschließlich WAL/Journal über einen geeigneten SQLite-Mechanismus verwenden; keine einzelne aktive Datenbankdatei blind kopieren.
- Stelle fest, welche Daten führend sind und welche lediglich Kopien oder Indizes darstellen. Widersprüche zwischen JSON und Datenbank getrennt ausweisen und betroffene Datensätze nicht still auflösen. Fehlt eine belastbare Entscheidung, bleiben die betreffenden Daten im Zwischenbestand zur Prüfung.
- Private Inhalte weder in das Repository noch in allgemeine Logs oder externe Dienste schreiben. Berichte nutzen standardmäßig aggregierte Zahlen, Feldpfade und technische IDs statt personenbezogener Inhalte. Tatsächliche Forschungsdaten nur lokal verarbeiten.

## 2. Zuordnungen konkretisieren

Erstelle vor der Übernahme eine nachvollziehbare Mapping-Tabelle für die tatsächlich vorhandenen Quellfelder: Quelle und Version, Record-Typ, Feldpfad, Bedeutung, Zieltyp und Zielpfad bzw. Prädikat, Transformation, Herkunft, Unsicherheiten und Behandlung nicht abbildbarer Inhalte. Ergänze die vorhandene Mappingdatei nur, wenn die Zuordnung geprüft ist; kennzeichne Entwürfe als solche. Überführe nicht allein anhand ähnlich klingender Feldnamen.

Berücksichtige insbesondere:

- Personen, Familien, Ereignisse, Orte, Quellen und Medien als passende Entitäten; stabile UUIDs im Projekt und externe IDs inklusive Quellkontext. Quell-IDs für sich allein sind nicht global eindeutig.
- Einzelne überprüfbare Aussagen als Claims mit Subjekt, Prädikat, einem Wert, Status, Aktivität und Belegzuordnung. Eine Beziehung ist ein Claim mit `value.target`; keine zweite unabhängig gepflegte Beziehungstabelle als fachliche Wahrheit.
- Quellen, konkrete Fundstellen und digitale Dateien unterscheiden. Ein Dokumentinventar oder eine Rechercheaktivität ist für sich genommen kein Beleg. Mehrfache Speicherung derselben Fundstelle nicht als unabhängige Evidenz zählen.
- Im beschriebenen v2-Profil steht bei `Elternteil` die Person für das Kind und der Wert für den Elternteil: Zielrichtung Elternteil → Kind. Prüfe zunächst, ob das im realen Bestand tatsächlich gilt. Ohne spezifische Evidenz keine biologische Elternschaft behaupten.
- Widersprüche, alternative Angaben, Originalschreibweisen, Datumsrohwerte, Unsicherheiten und Gegenbelege erhalten. Eine Arbeitshypothese oder ein importierter Status wird nicht automatisch zu einer fachlich bestätigten Tatsache; die Statusregeln in `03-Import.md` anwenden und im Zweifelsfall eine Prüfung vorsehen.
- Unbekannte oder nicht eindeutig abbildbare Felder zusammen mit Quellpfad und Rohwert privat erhalten und im Bericht ausweisen. Keine Daten still verwerfen und keine neuen Fakten ableiten. Rohdatenhaltung und spätere Archivform nicht als bereits durch das Snapshot-Schema genormt ausgeben.
- Sichtbarkeit restriktiv behandeln. Keine lebenden Personen oder privaten Inhalte automatisch öffentlich machen. `restricted` ohne bestätigten Freigabekontext wie privat behandeln.

## 3. Importablauf implementieren

Implementiere einen zunächst lokalen, lesenden Import mit klar getrennten Schritten:

1. Quelle erkennen, unveränderte Eingabe und Hash dokumentieren; tatsächliche Quelldaten nur im privaten Arbeitsbereich halten.
2. Rohstruktur und Quellreferenzen einlesen; Referenzen in einem zweiten Schritt auflösen.
3. Mit versioniertem Mapping Kandidaten für Entitäten, Claims, Fundstellen und Aktivitäten erzeugen. Jeder Kandidat ist auf seinen Ursprung zurückführbar.
4. JSON-Schema **und zusätzliche fachliche Regeln** prüfen: eindeutige IDs, vorhandene und passende Referenzen, Datumsgrenzen, Belegrollen, Zyklen in Ableitungen und Selbstelternschaft. Bestätigte biologische Abstammungszyklen sperren, mehrere gültige Abstammungspfade zulassen.
5. Vorschau erstellen: neu, unverändert, geändert, mögliche Dublette, fehlende Referenz und ungeklärter Fall. Eine Feldbilanz enthält pro Quellfeld genau eine Kategorie: abgebildet, nur roh erhalten, ungeklärt oder explizit ausgeschlossen.
6. Einen schema-validen Snapshot für einen isolierten Probelauf erzeugen. Ungeklärte Daten und nicht darstellbare Rohinformationen separat privat mit Herkunft und Diagnose erhalten; sie nicht in ungültige Snapshot-Felder einfügen. Wo dies ohne Datenverlust nicht möglich ist, betroffene Datensätze zurückhalten und benennen.
7. Erst nach geprüfter Vorschau einen ausdrücklich ausgewählten Stapel atomar in einen separaten Zielbestand übernehmen. Falls noch keine geeignete Persistenz existiert, diese Grenze dokumentieren und bei validiertem Probelauf bleiben. Keine fremden oder bestehenden Bestände überschreiben.

Für Wiederholungsimporte die in `03-Import.md` beschriebene Drei-Wege-Logik zwischen letztem akzeptiertem Import, lokalem Stand und neuer Quelle vorsehen. Fehlende Einträge sind keine Löschanweisung. Ein identischer Datei- und Adapterstand erzeugt keine neuen fachlichen Objekte. Solange diese Logik nicht implementiert und getestet ist, Reimport nicht als sicher unterstützt ausgeben. Keine automatische Zusammenführung vermeintlicher Duplikate.

## 4. Tests und Abnahme

Teste ohne echte private Daten mit synthetischen Beispielen und dokumentiere die Befehle und Ergebnisse. Mindestens prüfen:

- Schema und fachliche Referenzen; fehlerhafte und fehlende Referenzen werden gemeldet.
- Elternrichtung, Quellenbezug und Gegenbelege; keine unbegründete biologische Abstammung.
- Gleiches Dokument in JSON und SQLite zählt nicht als zwei unabhängige Belege.
- Namensvarianten, Umlaute, widersprüchliche Daten, unklare Datierungen und unbekannte Felder bleiben nachvollziehbar.
- Identischer Import führt bei unterstütztem Reimport zu keinen doppelten Objekten; lokale Änderungen und Konflikte werden entsprechend den Reimportregeln behandelt.
- Private Daten gelangen nicht in öffentliche Ausgaben oder ins Repository.
- Feldbilanz ist vollständig; nicht abbildbare Inhalte und zurückgehaltene Fälle werden ausgewiesen.

Ergänze die einschlägigen Anforderungen aus `planung/Abnahme.md`. Teste reale Daten erst, wenn deren Standort eindeutig feststeht, lokal und ohne sie zu veröffentlichen. Ein erfolgreicher synthetischer Test ersetzt keinen realen Abgleich.

## Lieferergebnis

Liefere den implementierten Stand und eine verständliche Zusammenfassung mit:

1. Tatsächlich untersuchten Quellen und Abweichungen zur v2-Vorlage – ohne private Inhalte offenzulegen.
2. Architektur, Mapping und konkreten Befehlen für Vorschau, Validierung und gegebenenfalls Übernahme.
3. Mengenbilanz, ungeklärten Feldern, Konflikten, zurückgehaltenen Daten und dokumentierten Grenzen.
4. Testergebnissen und klarer Trennung zwischen synthetischem Test und real geprüftem Bestand.
5. Aussagen darüber, ob Reimport und dauerhafte Speicherung wirklich funktionieren oder noch offen sind.

Änderungen an Schema und Datenvertrag nur begründet und mit Migrationshinweis durchführen. Kein GEDCOM-Export, keine universelle Konvertierung und keine verlustfreie Übernahme behaupten, solange diese nicht implementiert und geprüft sind.
