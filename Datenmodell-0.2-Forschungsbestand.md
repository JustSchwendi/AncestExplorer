# Datenvertrag 0.2.0 – Entwurf für den Forschungsbestand

## Stand und Geltung

Dieser Entwurf ergänzt den bestehenden Vertrag 0.1.0; er ersetzt ihn nicht automatisch. Grundlage ist Qwens Bestandsaufnahme vom 27.12.2026, nicht eine eigene Prüfung von `H:\Stammbaum`. Zahlen und Dateiinhalte können sich durch die laufende Recherche inzwischen geändert haben. Die Bestandsaufnahme ist eine Momentaufnahme. Kein Import, keine Datenbankmigration und keine Veränderung des Forschungsbestands wurde durchgeführt.

Maschinenlesbarer Vertrag: [core-0.2.schema.json](core-0.2.schema.json), Forschungsdaten-Erweiterung: [research-extension.schema.json](research-extension.schema.json). Die `$id`-Adressen unter `example.org` sind Platzhalter; Validatoren müssen die Schemata lokal registrieren und dürfen sie nicht aus dem Internet laden. Unbekannte andere Erweiterungen bleiben wie in 0.1 erhalten.

## Kern und Abgrenzung

Der Snapshot enthält weiterhin `project`, `entities`, `claims`, `citations` und `activities`. Eine Beziehung ist ein Claim; Quellen, konkrete Fundstellen und digitale Dateien sind getrennt. Ergänzt wird `stance: unspecified`, wenn eine Quellbeziehung keine eindeutige Bewertung als stützend, widersprechend oder Kontext erlaubt. Die Herkunft der Stützung muss aus Daten oder dokumentierter Quellsemantik ableitbar sein; eine bloß vorhandene Verknüpfung genügt nicht immer.

Die Erweiterung `org.ancestexplorer.research`, Version `0.1.0`, bewahrt quellnahe Angaben. Sie darf nur an dem jeweils angegebenen Objekt verwendet werden:

| Datenbereich | Verwendung | Semantik |
|---|---|---|
| `sourceRecord` | Entity, Claim, Citation oder Activity | Quellsystem, Datensatzart, Schlüssel; optional ursprünglicher Typ/Status und lokaler Rohdatenverweis |
| `citationDetails` | Citation | URL, ursprüngliches Abrufdatum, Notiz, Übersetzung, Archiv, Signatur |
| `assetDetails` | Entity `asset` | SHA-256, private quellrelative Pfade und Verfügbarkeitsstatus |
| `sourceClaim` | Claim | Ursprünglicher Wert, Datum, Ort und Rolle, ohne automatische Interpretation |
| `researchCase` | Entity `case` | Frage, nächster Schritt, ursprünglicher Status, Priorität und Katalogschlüssel |
| `researchActivity` | Activity | Ursprünglicher Auftrag, Katalog, Status, URL, Fundort, Dokument und Notiz |

Das Erweiterungsschema prüft Form und Datentypen; die Beschränkung auf den jeweiligen Objekttyp ist eine zusätzliche fachliche Validierungsregel. Einzelne leere optionale Quellwerte dürfen als Original im Roharchiv bleiben; optionale leere URLs und Pfade werden nicht als gültige strukturierte Angaben ausgegeben. Ein Quellschlüssel in der Erweiterung ist kein geprüfter Entity-Verweis. Zusätzlich muss der Import Referenzen und Sichtbarkeit fachlich prüfen. Freitext, URLs und Pfade können personenbezogene Daten enthalten und werden standardmäßig privat behandelt.

## Abbildung des tatsächlich beschriebenen v2-Bestands

| Quelle | Ziel und verbindliche Regel |
|---|---|
| `personen[id,name,privat,varianten]` | Entity `person`; Schlüssel in `external`, `name` als `label`, Varianten als `aliases`. Keine nachgewiesenen Namens-Claims aus Arbeitsnamen ableiten. Alle importierten Objekte zunächst `private`, eine spätere Freigabe erfordert Prüfung. |
| `inventar` als Dictionary `D… → {sha256,dateien}` | Pro bestätigtem Hash ein `asset`; voller Hash und alle relativen Pfade in `assetDetails`. Ein Hash identifiziert Dateiinhalt, nicht automatisch ein historisches Werk. Fehlende Dateien gesondert markieren; Pfade nicht ungeprüft öffnen. |
| `fundstellen[id,dokument,stelle,gruppe,art,wortlaut,url,abruf,notiz]` | Citation mit `locator`, `kind`, `excerpt`, gemeinsamer UUID für dieselbe explizite Gruppen-ID und Angaben in `citationDetails`. `dokument` verbindet mit Asset, nicht automatisch mit einem identifizierten Kirchenbuch. Falls ein Werk nicht identifizierbar ist: vorläufige `source`-Entity pro Quell-Dokument, im Importbericht deutlich als provisorisch kennzeichnen. |
| `aussagen[id,person,typ,wert,status,fundstellen,begruendung]` | Für eindeutig geprüfte Beziehung Elternteil → Kind: `genealogy.parent_of`, wenn die Art der Elternrolle nicht bekannt ist. Begründung nach `reason`, Originaltyp/-status und Originalwert erhalten. Freitext als Text-Claim `research.source_statement`, solange keine fachlich geprüfte Aufspaltung möglich ist. Dieser Claim ist eine Quelle für weitere Prüfung und löst keine automatischen Genealogie-Schlüsse aus. |
| `datum_original`, `ort_original`, `ort_heute`, `rolle` | Zunächst unverändert in `sourceClaim` erhalten. Nur eindeutig nachprüfbare Angaben als zusätzliche Claims ausgeben, mit Herkunft und `derivedFrom`; mehrdeutige Datumsangaben nicht schätzen. |
| `suchliste[id,frage,katalog,naechster_schritt,status,prioritaet]` | Entity `case`, Daten in `researchCase`. Katalogschlüssel sind zunächst Quellreferenzen; kein Beleg und keine Tatsachenbehauptung. |
| SQLite `recherche` | Separate `activity`, tatsächlichen Recherchezeitpunkt erhalten; Details in `researchActivity`. Fehlender Auftrag bleibt fehlend. Keinen unbekannten Bearbeiter als historische Person erfinden; Importprozess dokumentiert fehlende Angabe. |
| SQLite-Kopien der JSON-Listen und `katalog` | Nur Abgleich, keine zweite Evidenzquelle. Katalog vorzugsweise aus `referenz/quellen.csv`; Abweichungen zwischen Sichtungen ausweisen. |
| `Ausgangsdaten.txt` und SQLite `ausgang` | Originalzeilen sicher erhalten; DB-Parsing ist abgeleitete Interpretation. Mehrdeutiges nicht automatisch in neue Personen umwandeln. |
| Markdown, Transkriptionen, zusätzliche JSON/CSV | Zunächst privates Rohmaterial inventarisieren und im Bericht ausweisen. Aussagen darin nicht als bereits strukturiert oder als vollständig importiert deklarieren. |

Die 20 beobachteten Aussage-Typen dürfen nicht pauschal zusammengelegt werden. Insbesondere Ehe, Partnerschaft, Heirat und Scheidung bezeichnen unterschiedliche Konzepte. Freitext zu Geburt, Taufe, Beruf, Ort oder Verwandtschaft bleibt zunächst `research.source_statement`; ein gemeinsames Ereignis oder ein konkreter Ort entsteht nur nach belastbarer Identitätsprüfung. Für tatsächliche Ableitungen gehören Datum, Ort und Beteiligung zu getrennt begründeten Claims.

## Status, Evidenz und Zeit

`Hinweis` wird `unverified`; `Plausibel` kann `supported` sein, sofern die Zieldefinition erfüllt ist, sonst `unverified`. `Belegt` ist eine fremde Bewertung und wird im Ursprung erhalten; `verified` nur nach fachlicher Überprüfung mit stützendem Beleg und dokumentierter Entscheidung. `Strittig` kann `disputed` sein. `Verworfen` bedeutet nicht automatisch historische Widerlegung: ohne dokumentierten Gegenbeleg `unverified`, mit Gegenbeleg und Prüfung gegebenenfalls `refuted`. Abweichungen und alle ursprünglichen Werte in der Vorschau zeigen.

Ein Import darf `recorded` auf den tatsächlichen Zeitpunkt der lokalen Aufnahme setzen; daraus darf kein früherer Zeitpunkt der ursprünglichen Forschung abgeleitet werden. Der Quellbestand liefert laut Bericht überwiegend keine solchen Zeitstempel. Rechercheaktivitäten behalten ihre tatsächlich dokumentierte Zeit. Bei jedem unveränderten Reimport bleiben die ursprüngliche lokale `recorded`-Zeit und Claim-ID erhalten. Bei Änderung des Inhalts entsteht nach Annahme eine neue Claim-ID mit `supersedes`, unveränderter Quellidentität und neuer Aufnahmezeit; das erfordert das noch nicht implementierte Revisionsjournal.

## Identität und Wiederholbarkeit

Ein Projekt erhält bei Anlage eine persistierte UUID und einen stabilen, separat vergebenen Quellbestands-Namensraum; keine Dateipfade oder Inhalts-Hashes als einzige Bestandskennung. Ein Quellschlüssel besteht aus Quellbestands-ID, Datensatzart und Original-ID. Unterschiedliche Typen mit gleichem Schlüssel kollidieren nicht. Projektkopien verwenden dieselbe Projekt-ID nur, wenn sie bewusst denselben Identitätsraum fortführen.

Für neue Entitäten und Fundstellen darf UUIDv5 aus einem gespeicherten Namespace und einer eindeutig kodierten Kombination von Typ und Quell-ID abgeleitet werden; eine persistierte Zuordnung ist ebenso zulässig. Die Ausgabe bleibt unabhängig vom Dateihash. Claim-Versionen erhalten eine separate persistierte Revisions-ID: stabile Quell-ID bezeichnet die Ursprungsaussage, nicht jede spätere Claim-Version. Beziehungen oder Personen aufgrund gleicher Namen nicht zusammenführen. Ein identischer Lauf erzeugt keine neuen fachlichen Objekte; Änderungen werden durch Drei-Wege-Vergleich (akzeptierte Basis, lokaler Stand, neue Quelle) als Vorschläge behandelt. Nicht mehr gelieferte Daten sind keine Löschanweisung.

## Zusätzliche fachliche Prüfungen

JSON Schema allein genügt nicht. Vor Übernahme zusätzlich prüfen: eindeutige IDs über alle Objektarten; bestehende Referenzen und richtige Typen; `earliest ≤ latest`; keine `supersedes`- oder `derivedFrom`-Zyklen; keine Selbstelternschaft und keine bestätigten biologischen Zyklen; gültige Belegrollen und Gründe für bestätigte/widerlegte Aussagen; passende Erweiterungsbereiche je Objekt; sichere relative Medienpfade. Zusätzlich die strengste Sichtbarkeit aller eingebundenen Daten bei Export und abgeleiteten Ausgaben anwenden. Ein `private`-Flag auf einer Person allein schützt keine Texte in Fundstellen oder Aktivitäten.

## Migration und Grenzen

0.1 → 0.2: `version` ändern und alle vorhandenen Daten unverändert übernehmen; die neue Erweiterung ist optional, bestehende Belegrollen bleiben gültig. Ein alter Validator akzeptiert 0.2 nicht. 0.2 → 0.1 ist nur möglich, wenn kein `unspecified` verwendet wird und alle Erweiterungsdaten für die Zielumgebung erhalten bleiben; niemals `unspecified` stillschweigend in `supports` umwandeln. Jeder Versionswechsel erfordert Schema- und Fachvalidierung. Es gibt noch keinen Migrationstool, keinen Adapter, kein Datenbank- oder Archivschema und keinen behaupteten verlustfreien Rundlauf. `snapshot` allein ist kein vollständiges Forschungsarchiv oder Audit-Log.
