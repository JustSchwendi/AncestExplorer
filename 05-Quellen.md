# 05 · Referenzen und Wiederverwendung

Stand 26.12.2026. Vorprüfung der öffentlichen Projektseiten und Lizenzangaben. Diese Unterlagen verlinken Fremdprojekte und beschreiben eigene Anforderungen. Sie enthalten keine Kopien fremder Programme, Logos, Screenshots oder Testdateien. Es wurden weder Releases installiert noch konkrete Commit-Stände zur Auslieferung freigegeben.

## Lesen, implementieren und verteilen

Öffentlich zugängliche Dokumentationen und Repositories können für den fachlichen Vergleich gelesen und verlinkt werden. Für AncestExplorer formulieren wir eigene Regeln und schreiben eigene Prüfbeispiele. Kopieren, Portieren, Übersetzen von Quellcode, Vendoring, Weitergabe von Beispieldaten oder Bundling einer Bibliothek sind gesonderte Entscheidungen. Eine sichtbare GitHub-Seite allein ersetzt keine Nutzungslizenz. Bei unklarer Lizenz bleibt es beim Link und der unabhängigen Beschreibung. [GitHub zum Lizenzieren von Repositories](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/licensing-a-repository)

## Vier Converter und GEDCOM X

| Fundstelle | Lizenzhinweis im Projekt | Konkreter Einsatz und Grenze |
|---|---|---|
| [qualitycode/gedcomConverter](https://github.com/qualitycode/gedcomConverter) | Apache-2.0 laut Repository-Übersicht, LICENSE.md vor Nutzung separat prüfen | Referenz für rekursiven Zeilenbaum und XML. ActionScript-Ursprung und vollständiges Einlesen beachten. Behauptete Versionsbreite nicht als Testnachweis übernehmen |
| [gedcom7code/c-converter](https://github.com/gedcom7code/c-converter) | Unlicense, als Public Domain beschrieben | Vergleich für 5.5.1 → 7, Datum, Sprache, Kennungen und Querverweise. Einzelne dokumentierte Transformationsschritte gegen Tests prüfen. Keine pauschale Vollständigkeitsannahme |
| [AlexKucera/gedcom-to-markdown](https://github.com/AlexKucera/gedcom-to-markdown) | GPL-3.0 laut Projekt. Genaue Lizenzoption vor Verwendung prüfen | Referenz für Geschichten, WikiLinks, eingebundene Medien und GEDZIP. Eigener Markdown-Exporter nach eigenen Anforderungen. Keinen GPL-Code in einen nur unter Apache-2.0 verteilten Kern kopieren. Eine spätere gemeinsame Distribution separat bewerten |
| [thememorypalace/gedcom-tools](https://github.com/thememorypalace/gedcom-tools) | MIT | Erster Kandidat für Zeichensätze, Diagnose und Vergleich in beiden Richtungen. Laut README kein GEDZIP, BLOB-Verlust beim Wechsel auf 7, begrenzte Kalenderprüfung und unsichere ältere Codepages. Vor Einsatz prüfen, welche Rohstrukturen die veröffentlichte API überhaupt ausgibt |
| [FamilySearch/gedcomx](https://github.com/FamilySearch/gedcomx) · [Konzept](https://github.com/FamilySearch/gedcomx/blob/master/specifications/conceptual-model-specification.md) | Apache-2.0 laut Repository | Semantische Referenz, kein universeller Legacy-Reader. Eigene Feldzuordnung dokumentieren. GEDCOM X und GEDCOM 7 sind verschiedene Modelle |

**Freigabeentscheidung für den ersten Sprint.** Alle fünf als Lesereferenz. gedcom-tools und c-converter später in einer isolierten Testumgebung mit synthetischen Dateien vergleichen. Ausgaben gegen Spezifikation und erwartete Ergebnisse prüfen. Übereinstimmung beider Programme allein beweist keine Korrektheit. Wenn ein Reader die Rohstruktur nicht verfügbar macht, als Vergleichswerkzeug behalten und einen separaten Parser wählen.

## Bibliotheken für Ansichten

| Referenz | Vorläufiger Lizenzbefund | Prüfpunkt |
|---|---|---|
| [Cytoscape.js](https://github.com/cytoscape/cytoscape.js) · [API](https://js.cytoscape.org/) | MIT für den Kern | Layoutplugins und fremde Assets separat prüfen |
| [elkjs](https://github.com/kieler/elkjs/blob/master/LICENSE.md) | EPL-2.0 | Optional. Vor Verteilung Lizenz, Quellzugang für abgedeckte Bestandteile und Hinweise klären. Fallback mit Standardlayout |
| [Topola](https://github.com/PeWu/topola) | Apache-2.0 | Bibliothek und vollständige Viewer-App getrennt betrachten. Familien mit mehreren Partnerschaften und wiederkehrenden Vorfahren prüfen |
| [D3](https://github.com/d3/d3) | ISC | Nur benötigte Module für Bogen und Hierarchie, Paketlizenzen mitführen |
| [Apache ECharts](https://github.com/apache/echarts) | Apache-2.0 | Fremdanteile und NOTICE im gebauten Paket kontrollieren |
| [MapLibre GL JS](https://github.com/maplibre/maplibre-gl-js/blob/main/LICENSE.txt) · [Globus](https://maplibre.org/maplibre-gl-js/docs/examples/display-a-globe-with-an-atmosphere/) | BSD-Bedingungen und weitere Hinweise im Lizenztext | Vollständigen Lizenztext berücksichtigen. Daten, Stile, Schriften und Kacheln separat lizenzieren |
| [deck.gl](https://github.com/visgl/deck.gl) · [GreatCircleLayer](https://deck.gl/docs/api-reference/geo-layers/great-circle-layer) | MIT | Nur bei Bedarf und nach Test der Projektion |
| [PDF.js](https://github.com/mozilla/pdf.js), React, Vite, FastAPI und weitere Infrastruktur | Noch keine Paketfreigabe | Konkrete Pakete, Worker und transitive Abhängigkeiten erst bei Auswahl prüfen |

Smartscape, North Data, Linkurious und MacFamilyTree sind Produktreferenzen für Bedienkonzepte. Keine proprietären Komponenten, Designs oder Datensätze übernehmen. Auch bei offenen Karten sind Quellenangaben und Nutzungsbedingungen getrennt zu prüfen. [OSM-Daten](https://www.openstreetmap.org/copyright) und [Standard-Kacheldienst](https://operations.osmfoundation.org/policies/tiles/) unterscheiden. Keine Offline-Massendownloads vom Standard-Kacheldienst. Eigene oder ausdrücklich geeignete Datenpakete einplanen.

## Normative und ergänzende Quellen

- [GEDCOM-Versionen](https://gedcom.io/specs/), [GEDCOM 7 mit GEDZIP](https://gedcom.io/specifications/FamilySearchGEDCOMv7.html), [Migration von 5.5.1 auf 7](https://gedcom.io/migrate/), [offizielle Testdateien und Werkzeuge](https://gedcom.io/tools/). Für Syntax und Migration maßgeblich. Testdateien erst nach Rechteprüfung ins eigene Repository aufnehmen.
- [Gramps XML und Sicherungen](https://www.gramps-project.org/wiki/index.php/How_to_make_a_backup), [Gramps Web](https://www.grampsweb.org/features/). Vergleich für Ortsgeschichte, Fächer, Lebenslinien und Datenübernahme.
- [JSON Schema 2020-12](https://json-schema.org/draft/2020-12), [W3C PROV-O](https://www.w3.org/TR/prov-o/), [GeoJSON RFC 7946](https://www.rfc-editor.org/rfc/rfc7946). JSON Schema wird konkret eingesetzt. PROV-O ist konzeptionelle Orientierung, GeoJSON das vorgesehene Austauschformat für Geometrien.

## Vor dem ersten öffentlichen Release

1. Über eigene Lizenz entscheiden. Vorschlag Apache-2.0 für eigenen Code und Spezifikation. Dieser Vorschlag erteilt noch keine Lizenz für eine Veröffentlichung.
2. Für jede tatsächlich ausgelieferte Komponente Version, Commit, Herkunft, Prüfsumme, SPDX-Ausdruck, Lizenzdatei, NOTICE, Änderungen und Vertriebsform in einem Verzeichnis der Drittkomponenten erfassen. Auch gebündelte Worker, CSS, Schriftarten und Unterabhängigkeiten einschließen.
3. [Apache-2.0 §4](https://www.apache.org/licenses/LICENSE-2.0) zu Lizenzkopie, Änderungen und Hinweisen beachten. Bei MIT, ISC und BSD die jeweiligen Urheber- und Lizenzvermerke sichern. [GPLv3](https://choosealicense.com/licenses/gpl-3.0/) und EPL-Komponenten im konkreten Auslieferungsmodell prüfen. Eine Prozessgrenze ist keine automatische Lizenzfreistellung.
4. Rechte an Digitalisaten, Transkriptionen, Karten und Datenexporten separat erfassen. Ein öffentlich einsehbarer Kirchenbucheintrag ist keine pauschale Erlaubnis zur Weiterverteilung. Bei ungeklärtem Status nur lokale Referenz vorsehen.
5. Vor dem Tag Build-Inhalt, Lizenzbericht, Datenschutzprüfung und Beispielherkunft gemeinsam abnehmen. Diese Vorprüfung ersetzt keine rechtliche Einzelfallbewertung.
