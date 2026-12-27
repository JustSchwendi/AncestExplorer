# 04 · Exploration und Visualisierung

## Eine Auswahl, mehrere Perspektiven

Jede Ansicht bekommt denselben Kontext aus Projekt, Datenrevision, Fokus-ID, angehefteten Vergleichsobjekten, ausgewählten Ereignissen, Beziehungstypen, Zeitschnitt, Prüfstatus und Sichtbarkeit. Filter schränken Treffer ein. Hervorheben ändert nur die Darstellung. Ein Fokuswechsel wird in der Navigation vermerkt. Zurück stellt den alten Fokus samt Filtern, Zoom und aufgeklappten Zweigen wieder her. Schließt ein Filter den Fokus aus, bleibt er als Hinweis erhalten. Keine unbemerkte Auswahl einer anderen Person.

Eine Forscherin klickt im Ahnenfächer auf einen Vorfahren und öffnet dessen Umfeld. Sie erweitert genau eine Taufe um Paten, wählt eine wiederkehrende Patin aus und prüft auf der Timeline, ob die Person zeitlich passt. Auf der Karte vergleicht sie die damaligen Ortsbezeichnungen. Aus der strittigen Datierung öffnet sie die konkrete Zeile im Digitalisat. Beim Zurückgehen bleibt der untersuchte Familienzweig aufgeklappt.

## Komponenten und Verhalten

| Modul | Bibliothek | Erste nutzbare Funktion | Spätere Erweiterung |
|---|---|---|---|
| Netzwerk | Cytoscape.js, optional elkjs für gerichtete Layouts | Fokus, Nachbarn, Pfad, gruppierte Kanten, Erklärung | Zeitvergleich und gespeicherte Untersuchungen |
| Stammbaum | Topola | Vorfahren, Nachkommen, Sanduhr, Zweige begrenzen | Druck und fokussierter Export |
| Ahnenfächer | D3 mit SVG | Feste Sektoren für bekannte und unbekannte Positionen | Einfärbung nach Region, Quellenlage und Alter |
| Timeline | Apache ECharts mit Bereichsbalken und Ereignissen | Lebenslinien und Synchronisation mit dem Zeitraum | Vergleich zweier Forschungsstände |
| Evidenz und Medien | Eigene Detailansicht, Browser-Bildanzeige, optional PDF.js | Aussage → Belegstelle → Scan und Lesung | Ausschnittkoordinaten, Variantenvergleich und Transkriptionsrevisionen |
| Geo History | MapLibre GL JS, deck.gl bei Bedarf | Orte, zeitliche Folge, Gruppierung nach Herkunft | Karte und Globus mit Verbindungen |
| Geschichten und Dashboard | Eigene Textansicht, ECharts | Quellenverknüpfte Episoden und offene Fragen | Kuratierte Familienchronik und gespeicherte Filter |

### Netzwerk und Attributverknüpfung

Die Referenzen Smartscape, North Data und Linkurious liefern Interaktionsideen. Das erste Layout zeigt ein bis zwei Schritte um die Auswahl. Ein zweites Layout ordnet Vorfahren, Nachfahren oder gerichtete Belegpfade horizontal oder vertikal. Lange Seitenzweige werden als Gruppe mit Anzahl angezeigt. Erweiterungen bewegen möglichst nur neu hinzugekommene Knoten. Der Nutzer kann Positionen fixieren. Bei mehr als 200 sichtbaren Knoten zunächst gruppieren, Anzahl und weitere mögliche Treffer anzeigen. Das ist ein zu testender Startwert.

„Verbindung finden“ unterscheidet Verwandtschaft, dokumentierte soziale Beziehungen und gemeinsame Attribute. Eine gemeinsame Pfarre darf den kürzesten Verwandtschaftspfad nicht abkürzen. Zeige gleich kurze Alternativen bis zum gesetzten Limit und kennzeichne die Richtung jeder Kante. Strittige Pfade sind separat zuschaltbar. Durchgezogen, gestrichelt, gepunktet sowie Textlabels unterscheiden dokumentierte, abgeleitete und hypothetische Beziehungen unabhängig von Farbe.

| Regel | Zulässige Aussage | Grenze |
|---|---|---|
| Identische Gebäude-ID und sicher überlappende Wohnintervalle | Zeitgleich am selben Gebäude belegt | Kein automatischer gemeinsamer Haushalt. Bei möglicher Überlappung nur Hinweis |
| Identische Patin an zwei Taufen | Gemeinsame Patin mit zwei aufrufbaren Belegpfaden | Zwei gleiche Namen reichen nicht |
| Gemeinsamer Trauzeuge | Verbindung über die beteiligten Ereignisse | Keine Verwandtschaft ableiten |
| Gleiche Orts-ID bei wechselndem Ländernamen | Ortskontinuität trotz Gebietswechsel | Kein Migrationsbogen |
| Ähnlicher Familienname im selben Zeitraum | Prüfkandidat mit angezeigten Treffmerkmalen | Nie automatisch zusammenführen |

Ein Ort mit 600 Personen bleibt ein gemeinsamer Knoten. Keine paarweisen Verbindungen zwischen allen Bewohnern erzeugen. Ein abgeleiteter Treffer enthält Regel-ID, Regelversion, verwendete Claims und zeitliche Begründung. Änderungen an den Grundlagen invalidieren den Treffer.

### Stammbaum und Fächer

Topola erhält eine abgeleitete Personen- und Familienstruktur aus dem gewählten Abstammungsprofil. Kein zweiter Datenbestand im UI. Zwischen dokumentierter, biologischer und adoptiver Sicht explizit umschalten. Unzugeordnete Elternangaben bleiben offen. Familien mit mehreren Partnerschaften separat gruppieren. Ein in mehreren Zweigen auftauchender Mensch hat genau eine Entity-ID und mehrere Darstellungs-IDs. Ein Klick hebt alle Vorkommen hervor. Familien mit elf Kindern müssen sich pro Kind erweitern lassen.

Beim Fächer bleibt jede Position stabil. Wo die klassische binäre Darstellung nicht ausreicht, Alternativen anzeigen und ins Netzwerk führen. Keine Zuordnung nach vermutetem Geschlecht erzwingen. Unbekannte, strittige und bewusst private Positionen im privaten Projekt unterscheiden. Öffentliche Ansichten dürfen keine Rückschlüsse auf ausgeblendete Personen erlauben.

### Timeline, Belege und Geschichten

Lebensbalken bei offenem Ende nicht bis zum heutigen Tag als gesichert zeichnen. Ungefähre Zeiträume mit Schraffur, punktuelle Nachweise als Marker. Undatierte Ereignisse besitzen eine eigene Liste. Historische Gültigkeit und Datum der Forschung getrennt steuern. Mehrere widersprechende Daten bleiben separat anklickbar.

Die Belegansicht zeigt nebeneinander Originalwortlaut, Lesung, Übersetzung und Begründung. Bei einem fehlenden Scan bleiben Signatur, Locator und Nachbeschaffungsauftrag. Bei einem Bildausschnitt immer das unveränderte Original referenzieren. Geschichten enthalten einzelne belegbare Aussagen, Erinnerungen und redaktionellen Text mit unterschiedlicher Kennzeichnung. Eine Erzählung darf bereits vor einer gesicherten Identifikation existieren.

### Geo History und Herkunft

Standard ist die 2D-Karte. Der optionale Globus visualisiert größere Distanzen mit Bögen, kein 3D-Netzwerk. Für den ersten Globustest MapLibre-Globus mit eigenen Linien verwenden. deck.gl GreatCircleLayer separat für größere Datenmengen prüfen. Gemeinsame Projektion und Tiefenverdeckung vor einer Kombination testen. Offline lokale Vektordaten, Schriften und Styles vorsehen. Bei fehlenden Kartenpaketen bleibt die sortierte Ortsliste benutzbar.

Drei Modi sauber trennen.

1. **Lebensweg.** Chronologisch belegte Aufenthalte einer Person. Einen Umzug nur bei passender Evidenz als solchen beschriften. Ein Bogen zwischen zwei Belegen bezeichnet eine unbekannte Route. Geburtsort, Taufort und Wohnort unterscheidbar halten.
2. **Verteilung.** Eindeutige Personen oder Ereignisse pro Region und Zeitraum zählen. Nenner und Anteil nicht lokalisierter Fälle sichtbar machen. Historische und heutige Gebietszuteilung verwenden denselben Ortsschlüssel.
3. **Vorfahren nach Herkunft.** Für eine gewählte Generation g erhält jede binäre Abstammungsposition das Gewicht 1/2^g. Beispiel für g = 3 mit acht Positionen. Drei Positionen in Region A entsprechen 37,5 %, zwei in B 25 %, drei ungeklärt 37,5 %. Bei Ahnenschwund zählt eine Person in jeder besetzten Position. Eine zweite Kennzahl zählt eindeutige Menschen. Keine Vermischung von Generationen oder stilles Umverteilen unbekannter Anteile. Herkunft meint hier den belegten Geburtsort nach gewähltem Gebietsstand. Sie misst weder DNA noch kulturellen Einfluss.

## Abnahme des Zusammenspiels

Alle Komponenten müssen dieselbe ID wiedergeben. Kartenfilter, selektierte Kante oder Zeitfenster können als Filter auf die anderen Ansichten übertragen und einzeln zurückgenommen werden. In einer Legende ist erkennbar, welche Filter lokal gelten. Jedes Ergebnis ist zusätzlich als Tastatur-navigierbare Liste verfügbar. Leere Ansichten unterscheiden zwischen fehlenden Daten, aktiven Filtern und noch nicht geladener Projektion.
