# 02 · Datenvertrag 0.1.0

## Was wir aus GEDCOM X übernehmen

Grundlage ist das [konzeptionelle Modell](https://github.com/FamilySearch/gedcomx/blob/master/specifications/conceptual-model-specification.md). AncestExplorer verwendet eigene Feldnamen. Ein gültiger Snapshot ist kein GEDCOM-X-Dokument.

| GEDCOM X | Entscheidung für AncestExplorer |
|---|---|
| Person, Name, Identifier | Person als stabile Identität. Originalnamen, Namensformen, Sprache und Gültigkeit als Aussagen erhalten. label ist nur die Arbeitsbezeichnung |
| Event und EventRole | Ein Ereignis mit beliebig vielen Beteiligten. Rolle als gerichtete Aussage von Person zu Ereignis. Eine Person kann mehrere Rollen haben |
| Relationship, §2.2 | person1 und person2 sind Personen. Unser Ziel kann auch ein Haus, Ereignis oder eine Organisation sein. Bei Elternschaft bleibt die Richtung Elternteil → Kind |
| Group und GroupRole | Gruppen und Rollen übernehmen. Zeiträume an der jeweiligen Mitgliedschaft führen. Eine Funktion wird gesondert belegt |
| PlaceDescription, §2.7 | Mehrere Namen, zeitliche Beschreibungen, Gebietszugehörigkeit und räumliche Referenz übernehmen. Historische Polygone als versionierte Geodaten verknüpfen |
| SourceDescription, SourceReference, Document | Werk, genaue Stelle und digitale Datei trennen. Ein Bild kann mehrere Einträge enthalten |
| Conclusion, Subject, EvidenceReference | Extraktion und Schlussfolgerung trennen. Das Kernmodell verknüpft unterstützende Subjects gleichen Typs. Wir ergänzen gerichtete Gegenbelege pro Aussage, Prüfentscheidung und Nachfolger |
| Confidence, Attribution | Fremde Vertrauensangabe unverändert aufbewahren. High ist kein automatischer Prüfentscheid. Lokalen Bearbeitungszeitpunkt getrennt vom historischen Datum führen |

## Der kleinstmögliche Kern

Das [Schema](spezifikation/core.schema.json) definiert einen Snapshot mit Projekt-ID und vier Listen. Die Schema-URI unter example.org ist reservierter Platzhalter. Validatoren lösen die Referenzen lokal auf. UUIDs als kleingeschriebene Zeichenketten, Zeitstempel mit Offset, UTF-8. Keine sprechenden Personen-IDs. Ein Objekt hat innerhalb eines Projekts genau eine Identität.

| Objekt | Aufgabe | Beispiel |
|---|---|---|
| entity | Dauerhaft referenzierbares Objekt | Person, Ereignis, Ort, Quelle, Medienobjekt, Organisation, Grundstück, Geschichte, Forschungsfrage |
| claim | Eine überprüfbare Aussage mit Subjekt, Prädikat, genau einem Wert, Status, Bearbeitungsaktivität und Evidenzliste | Eine Person war Patin einer Taufe |
| citation | Genaue Fundstelle mit Quelle, Position, Art, Beleggruppe, optional Auszug und Medien-ID | Taufbuch, Blatt 5, Eintrag 12 |
| activity | Herkunft eines Bearbeitungsschritts mit Akteur, Zeitpunkt, optional Eingabe und Version | Import, Transkription, lokale KI-Extraktion oder manuelle Prüfung |

**Eine Beziehung ist ein Claim mit value.target.** Seine ID ist zugleich die Kanten-ID. Eine zweite, separat beschreibbare Beziehungstabelle entfällt. Werte sind alternativ Text, Datum oder Koordinaten. Eigene Attribute werden als einzeln belegbare Aussagen gespeichert. Eine schnell durchsuchbare Personenkurzansicht wird daraus berechnet. Bei zwei konkurrierenden Daten bleibt das Kurzfeld offen.

Ein Ereignis bekommt eine Entity-ID. Datum und Ort sind getrennte Aussagen über dieses Ereignis. Bei einer Trauung verbinden zwei Rollen die beteiligten Personen mit demselben Ereignis. Ein FAM-Record kann mehrere Ereignisse enthalten. Ein Haushalt bezeichnet eine Wohngemeinschaft in einem Zeitfenster. Er ist weder mit einer Ehe noch mit einer Elternschaft gleichzusetzen.

## Semantische Konventionen

| Prädikat | Subjekt → Wert | Fachliche Regel |
|---|---|---|
| person.name | Person → Text | Originalschreibweise. Suchnormalisierung nur im Index |
| genealogy.parent_of | Person → Person | Elternrolle ohne nähere Spezifikation, etwa aus älteren Forschungslisten |
| genealogy.recorded_parent_of | Person → Person | Eingetragene Elternrolle, keine automatische biologische Zuordnung |
| genealogy.biological_parent_of, genealogy.adoptive_parent_of | Person → Person | Nur bei spezifischer Evidenz. Gegenläufige Kanten im bestätigten biologischen Graph prüfen |
| genealogy.partner_of | Person → Person | Symmetrisch darstellen. Einmal speichern, Eingabereihenfolge im Importnachweis |
| family.member | Person → Familie | Quellverband und Rolle erhalten, auch ohne auflösbare Eltern |
| event.born, event.baptized, event.godparent, event.spouse, event.witness | Person → Ereignis | Gemeinsames Ereignis nur nach Identitätsprüfung |
| event.date, event.place | Ereignis → Datum bzw. Ort | Alternative Deutungen zulassen |
| place.name, place.position, place.part_of | Ort → Text, Koordinate bzw. Ort | Gültigkeit und Referenzsystem explizit führen. WGS84, Länge vor Breite |
| residence.at, building.located_in | Person → Gebäude oder Ort, Gebäude → Ort | Ein punktueller Beleg begründet keinen durchgängigen Wohnzeitraum |
| group.member, property.owns | Person → Gruppe oder Organisation bzw. Besitzobjekt | Rolle, Funktion und Zeitraum getrennt bewerten |
| story.mentions, case.concerns | Geschichte bzw. Frage → Objekt | Keine Abstammungskante ableiten |

Weitere Prädikate erhalten einen Namensraum. Das Register definiert Start- und Zieltypen, Inversen, zeitliche Bedeutung, erlaubte Schlüsse und Exportregeln. Unbekannte Typen bleiben lesbar und lösen keine automatischen Schlüsse aus.

## Identität und Herkunft

Externe Schlüssel bestehen aus einem stabilen Quellsystem inklusive Baumkennung und einem Schlüssel. GEDCOM-Querverweise wie @I1@ gelten zunächst nur für genau einen Export. Für die Wiedererkennung zuerst belastbare externe IDs vergleichen, dann Eindeutigkeit im Quellkontext prüfen. Name, Ort und Jahr können Kandidaten liefern. Zusammenführen erfordert eine prüfbare Entscheidung mit reversibler Zuordnung alter IDs.

claim.origin hält System, Recordschlüssel und Feldpfad. activity.input verweist beim Import auf den unveränderten Dateihash. Die Kombination führt von der Ansicht zur Originalstelle. citation.group bündelt Fassungen desselben Eintrags. Unterschiedliche Gruppen garantieren noch keine Unabhängigkeit. Pro Aussage trägt jede Fundstelle genau eine Rolle aus supports, contradicts oder context.

## Zeit und Forschungsstand

- **Historische Zeit.** value.date beschreibt zum Beispiel die Datierung einer Taufe. valid beschreibt die Gültigkeit einer Aussage, etwa den Zeitraum eines Wohnsitzes. original bleibt unverändert. earliest und latest sind inklusive Grenzen im proleptischen gregorianischen Kalender, sofern zuverlässig bestimmbar. „Vor 1900“ erhält höchstens 1899-12-31. „Um 1900“ bleibt ohne frei erfundene Toleranz. Andere Kalender erhalten das ursprüngliche Kalendersystem. Unklare Umrechnungen, Doppeljahre und vorchristliche Daten bleiben im Rohwert mit Warnung.
- **Bearbeitungszeit.** recorded ist der Zeitpunkt der Aufnahme im lokalen Projekt. Bei einer Korrektur entstehen eine neue ID und supersedes mit Verweis auf den Vorgänger. Eine alternative Quelle bleibt parallel bestehen. Für einen Stand T nur Aussagen bis T lesen und nur durch bis T wirksame Nachfolger ersetzen. Konflikte zwischen gleichzeitigen Nachfolgern zeigen. Objektänderungen außerhalb der Claims erfordern zusätzlich ein Revisionsjournal. Der Snapshot allein ist kein vollständiges Audit-Log.

## Integrität über JSON Schema hinaus

1. Alle IDs sind eindeutig. Ziel, Subjekt, Quelle, Beleg und Aktivität existieren und passen zum Typ. Beleggruppen sind gemeinsame UUID-Werte, keine eigenen Entitäten. Selbstelternschaft und bestätigte Abstammungszyklen sperren. Ahnenschwund mit zwei gültigen Pfaden erlauben.
2. earliest ≤ latest, keine Zyklen in supersedes oder derivedFrom. Wiederholte Sichtungen derselben Quelle steigern den Status nicht automatisch.
3. unverified steht für ungeprüft, supported für gestützt, verified für fachlich geprüft, disputed für strittig, refuted für widerlegt. Bestätigung erfordert begründete Prüfung mit stützendem Beleg, Widerlegung einen dokumentierten Gegenbeleg. Importe dürfen fremde Prüfungen als Herkunft bewahren. Automatisch erzeugte Aussagen starten ungeprüft.
4. Eine abgeleitete Aussage führt die IDs ihrer Grundlagen in derivedFrom. Flüchtige Übereinstimmungen sind Suchergebnisse. Sie werden erst nach bewusster Übernahme zu Aussagen.
5. Sichtbarkeit private, restricted oder public. restricted erfordert eine explizite Freigabegruppe außerhalb des Snapshots. Ohne Freigabekontext wie privat behandeln. Die strengste beteiligte Einstufung gilt für abgeleitete Ausgaben.

## Erweiterung und Speicherung

extensions verwendet umgekehrte Domänennamen mit version und data. Ein Plugin kann etwa org.example.maritime mit Fahrten, Schiffen und Passagierrollen definieren. Eigene Objekttypen beginnen mit x. und dem Namensraum. Erweiterungen bleiben deklarativ, kein Code aus Importdateien. Ein Plugin veröffentlicht Semantik, Schema, Beispiel und Rückfallverhalten. Unbekannte Nutzdaten strukturgleich behalten.

Initial SQLite mit Tabellen für Objekte, Aussagen, Aktivitäten, Fundstellen, Belegzuordnungen, externe Schlüssel, Importläufe, Zuordnungsentscheidungen und Revisionen. Index auf Projekt, Subjekt, Prädikat, Ziel, recorded sowie Quellschlüssel. Medien außerhalb der Datenbank über Hash und relative Pfade. Das native Archiv soll später Manifest, Snapshot, Journal, Importberichte, Erweiterungsschemas und optional Originale und Medien bündeln. Derzeit normiert nur der Snapshot die Form. Medienpaket, Zugriffslisten, Journal und Plugin-API benötigen eigene Verträge vor einer stabilen Veröffentlichung.

Änderungen in 0.x erhalten explizite Migrationshinweise. Später Hauptversion bei inkompatiblen Änderungen, Nebenversion bei kompatiblen Ergänzungen, Patch bei Klarstellungen. Ein zu neuer Kern wird schreibgeschützt geöffnet, bis eine sichere Migration vorliegt.
