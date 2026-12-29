# AncestExplorer · Lokaler Prototyp

[**index.html öffnen**](index.html) oder im Explorer doppelklicken. Kein Server und keine Installation erforderlich. Für die Beispielporträts den relativen Pfad `../Images/Vintage-Samples.png` beibehalten.

## Im Stammbaum zoomen

Unter **Demo → 8 Generationen ausprobieren** öffnet sich ein fiktiver Stammbaum mit 45 Personen. Über **Forschung → Zurück zur Demo** kommst du zur bearbeitbaren Familie Dragovits mit 73 fiktiven Personen und verzweigten Familienlinien zurück. Der Wechsel ersetzt den aktuellen Ausschnitt und die Sitzungsbilder.

- Mit zwei Fingern, Mausrad oder Trackpad hinein- und herauszoomen. Den Baum mit einem Finger, gedrückter Maustaste oder den Pfeiltasten verschieben.
- **Globus** rechts neben Baum und Liste schaltet die Wölbung ab vier eingeblendeten Generationen ein oder aus. Beim Verschieben laufen die Karten und Linien über die gewölbte Fläche. Beim Umschalten bleiben Ausschnitt, Zoom und Generationenzahl erhalten.
- **Bildsymbol** neben dem Globus blendet Fotos in der Stammbaumansicht und der Liste aus oder ein. Zuordnungen bleiben erhalten. Beide Schalter sind beim Start eingeschaltet und gelten für die Sitzung. Die Einstellung für Beispielbilder im Demo-Menü gilt unabhängig davon.
- **Zahlenrad** neben den Zoomtasten seitlich wischen, mit der Maus ziehen oder eine Zahl antippen. Nach links wischen blendet weitere Generationen ein, nach rechts wischen führt zurück. Auch das Mausrad und bei Tastaturfokus die Pfeiltasten sowie Pos1 und Ende funktionieren. Das Rad folgt dem Zoom und bietet ab drei Generationen jede verfügbare Zwischenstufe an. Die Reihe der Fokusperson zählt mit.
- Die Generationszahl oben öffnet dieselbe Auswahl; darunter lassen sich weiterhin Eltern und Kinder ein- oder ausblenden.
- Ein **grüner Hinweis** wie „1 Kind“ an einer Karte zeigt, dass mindestens ein erfasstes Kind im aktuellen Zweig fehlt. Die Zahl zählt alle erfassten Kinder der Person. Antippen öffnet ihren Zweig, der Zurück-Pfeil führt wieder zum vorherigen Ausschnitt. Bei sehr kleinen Punkten zum Lesen hineinzoomen.
- **+** und **−** zoomen schrittweise. **0** oder die Prozentanzeige setzt den Ausschnitt zurück. Die Taste mit den vier Ecken zeigt alle vorbereiteten Generationen. Beim Herauszoomen werden die Karten zu Namen und schließlich zu Punkten.
- Die Forschungsansicht zeigt auch offene Elternangaben. Gestrichelte Linien kennzeichnen Verbindungen mit mindestens einer noch nicht geprüften Aussage. Auf eine Beziehungsbeschriftung klicken, um die zugehörigen Aussagen zu prüfen. Das gilt auch zwischen entfernten Vorfahren. Die Regeln des Ahnenfächers bleiben separat.

Der Browser indiziert beim Laden Eltern, Kinder und Partnerschaften und aktualisiert den Demo-Index nach Änderungen. In der Forschung berechnet `tree.js` die direkten Vorfahren und Nachkommen. Reicht ein Seitenzweig weiter, ergänzt der Baum den Verbindungsweg bis zur zusätzlichen Generation. Die Zahl der Reihen folgt den Daten. Für sehr verzweigte Bäume ist die Erweiterung über die Kernfamilie hinaus auf 2.048 Positionen begrenzt. Die Ansicht zeichnet nur Karten und Linien im Ausschnitt mit einem kleinen Rand. Beim Zoomen erfolgen keine Serverabfragen. Ein lokaler Snapshot wird beim Öffnen vollständig eingelesen.

## Eigene Daten in einer Sitzung öffnen

1. **Demo** neben dem Logo oder **Eigene Daten laden** öffnet die Einstellungen. Die Demo zeigt die fiktive Familie Dragovits.
2. **Snapshot auswählen** und zum Ausprobieren [forschungsimport-0.2.json](../beispiele/forschungsimport-0.2.json) wählen. Erwartet wird UTF-8-JSON gemäß [Vertrag 0.2.0](../spezifikation/Datenmodell-0.2-Forschungsbestand.md). Für GEDCOM, SQLite und Rohlisten fehlt noch ein Konverter.
3. Nach erfolgreicher Prüfung erscheint **Forschung** in Grün. Die erste Person erhält den Fokus. Ein Klick auf **Elternteil · Ungeprüft** öffnet die Aussage, darunter führt die Fundstelle zur Lesung. Strg+K findet auch „Namensvariante A“.
4. Über **Forschung → Zurück zur Demo** jederzeit zurückkehren. Neuladen startet ebenfalls die Demo. Ein fehlerhafter Import meldet den Grund im Dialog und lässt den bisherigen Bestand aktiv. Eine neue gültige Auswahl ersetzt das gesamte Projekt einschließlich Verlauf und Bildern.

### Lokale Daten

- **Projektordner auswählen** liest `snapshot.json` und Bilder auf oberster Ebene. Nur einen vorbereiteten Ordner wählen. [Ordnerauswahl](https://developer.mozilla.org/en-US/docs/Web/API/HTMLInputElement/webkitdirectory) umfasst auch Unterordner. Automatisches Lesen per [Doppelklick](https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Same-origin_policy#file_origins) ist unzuverlässig. Dateiauswahl bleibt verfügbar.
- Bilder als `Vorname-Nachname-Geburtsjahr-Aufnahmejahr.jpg`, PNG oder WebP. Eindeutiges `label` mit Bindestrichen statt Leerzeichen, geprüftes Geburtsjahr und genau ein Treffer nötig. Sonst manuell zuordnen. Eigene Bilder gehen vor.
- In der Forschung öffnet **Beispielbild** unter dem Porträt die Einstellungen. Bildreihe und Altersgruppe lassen sich für die ausgewählte Person bis zum nächsten Projektwechsel oder Neuladen anpassen. Unter **Daten & Einstellungen** lassen sich die Illustrationen auch ganz ausschalten.
- Für die Altersgruppe zählen eindeutige geprüfte oder gestützte Geburts- und Sterbeangaben. Maßgeblich ist das heutige Datum oder der Zeitpunkt der Zeitreise, höchstens das Sterbedatum. Bei unbekanntem Alter wird die Reihe für junge Erwachsene verwendet. Für die Bildreihe haben eindeutige geprüfte oder gestützte Angaben über `person.sex` oder `person.gender` Vorrang. Sonst nutzt die Oberfläche eine lokale Vornamensliste und bei unbekannten Namen eine feste Auswahl anhand der ID. Die Bildauswahl erzeugt keine Forschungsaussage und ändert weder Lebensdaten noch Zeitreise.
- Nur privater Arbeitsspeicher. Keine externen Abrufe oder Zusammenführung. Eingaben im Demo-Bestand können lokal im Browser gespeichert werden. Vorlesen benötigt eine [lokale deutsche Stimme](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesisVoice/localService). Kein LLM.

### Stand mit dem synthetischen Beispiel

| Ansicht | Stand und Grenzen |
| --- | --- |
| Stammbaum und Netzwerk | Elternteil B → Kind A, ungeprüft. Im Stammbaum sind weitere Generationen je nach Forschungsstand verfügbar. Im Netzwerk direkte Umgebung, komplexe Gruppen als Liste. |
| Person und Quellen | Alias, Aussage, Originalstatus, Begründung, Fundstelle und Lesung. Belegrolle unbestimmt. Keine Scanansicht. |
| Lebenslinien und Geschichte | Keine Ereignisse. `28.?.1888` bleibt Originalangabe. Player nur für geprüfte Rollen mit eindeutiger geprüfter Jahreszuordnung. |
| Karte und Fächer | Ortsliste leer, Elternpositionen offen. Fächer nur für geprüfte Elternrollen. Ortspfade benötigen eine eindeutige geprüfte Geburt mit geprüftem Ort. Kartengrafik nur in der Demo. |

**Code** · `project.js` lädt, `snapshot.js` prüft, `projection.js` indiziert, `research.js` zeigt an. `event.died` ist eine lokale Konvention. Schemaänderungen mit `node wireframe/bundle-schema.cjs` übernehmen und Prüfer anpassen.

**Tests** · `node wireframe/test-map.cjs` prüft die Kartensteuerung mit einem MapLibre-Testdouble. `node wireframe/test-snapshot.cjs` prüft die Projektionen und 27 Negativfälle. `python spezifikation/test_schema_02.py` prüft das Schema. `node wireframe/test-browser.cjs` prüft beide Modi. `node wireframe/test-tree.cjs` prüft Zoom, Touch, den sichtbaren Ausschnitt und einen Bestand mit 500 Personen und 5.000 Aussagen. Die Browsertests benötigen Playwright und Chrome. Nur synthetische Daten.

## Demo erkunden

Die fiktiven Familienlinien führen unter anderem über Güssing, Graz, Leibnitz, Wien, Mödling, Gänserndorf, Neusiedl am See und Linz. Ferenc Péter und Helene Wagner sind mit ihren Kindern Hugo und Ida 1902 in München gemeldet. Die Lebensgeschichte und Karte zeigen die datierten Ortsbelege; eine einzelne Meldung belegt keinen dauerhaften Wohnsitz.

1. **Familie erkunden.** Auf das Ringsymbol „1887“ klicken und den Eintrag im Traubuch öffnen. Mit Esc schließen. Das Plus zwischen Andreas und Maria führt eine Generation zurück. Der Pfeil neben der Überschrift stellt den vorherigen Ausschnitt wieder her.
2. **Belege vergleichen.** Maria Dragovits in der Kinderreihe wählen, „Netzwerk“ öffnen und auf die Beschriftung „Patin“ klicken. Über das Taufbuch zu Karls Eintrag wechseln. Karolina Binder erscheint in beiden Einträgen. Die Abschrift von Marias Taufe hängt vom Original ab. Die Familiennotiz nennt ein anderes Jahr. „Quellen“ führt direkt zum selben Fall.
3. **Perspektiven wechseln.** Mit Strg+K nach Josef suchen und Enter drücken. In den Lebenslinien eine Raute anklicken, auf der Karte Jois öffnen und im Ahnenfächer Andreas auswählen. Der Personenbereich zeigt stets den aktuellen Fokus. „Lebensgeschichte“ verknüpft jeden Satz mit einem Eintrag.

Die Grafik lässt sich am freien Hintergrund ziehen, über die Prozentanzeige wieder einpassen und über das Listensymbol als Text lesen. Im Stammbaum und Netzwerk zeigt die Maus oder der Tastaturfokus die Verbindung zur ausgewählten Person. Die Auswahl wechselt erst beim Aktivieren der Karte. Nach dem Einklappen öffnet **+ 3 Kinder** den Zweig wieder.

## Zeitreise

Bei Josef unten **▶** drücken. Sieben Stationen führen von seiner Geburt 1862 bis zu seinem Tod 1931. Bei der Hochzeit 1887 leuchtet die Verbindung zu Elisabeth auf. Josef ist 25, Elisabeth 21 Jahre alt. Eine Station weiter führt der Beleg zum Geburtseintrag von Maria. Die Namen der eingetragenen Eltern stehen im Eintrag. Esc schließt das Belegfenster und lässt die Zeitreise an dieser Stelle pausiert.

| Bedienung | Wirkung |
| --- | --- |
| **Zeitreise ▾** neben dem Abspielknopf | Einzelne Station auswählen, von Anfang an starten oder den bisherigen Modus **Jahr für Jahr** ab dem Zeitcursor wählen. Auf dem Handy ist das Menü am Pfeil zu erkennen. |
| **Lebensgeschichte → Zeitreise starten** | Vom Lesetext zur ersten Station der ausgewählten Person wechseln. |
| **←** und **→** | Auf einer Schaltfläche in der Zeitleiste zur vorigen oder nächsten Station springen. Am Schieberegler weiterhin das Jahr ändern. |
| **1×** | Zwischen 1×, 1,5×, 2× und 0,75× wechseln. |
| **Schieberegler** | Freie Vorschau per Maus bis zur ersten Auswahl. Klick, Ziehen, Mausrad oder Pause fixieren den Zeitcursor. × gibt die Vorschau wieder frei. Nach einer Pause zeigt ▶ sofort die nächste Station. Alter am Ereignistag, dazwischen zum Jahresende. „Zuletzt“ zeigt die vorherige Station. † kennzeichnet Verstorbene. |
| **×** rechts unten | Zeitschnitt und Station aufheben. Esc pausiert zuerst die Wiedergabe und hebt danach eine eventuell angeheftete Ortsauswahl vor dem Zeitschnitt auf. |

**Zwei Ereignisse im selben Jahr ausprobieren.** Maria Dragovits auswählen und unter **Zeitreise** erst die Geburt, dann die Taufe öffnen. Die Jahresmarke bleibt beim Sortierjahr 1888. Das Fragezeichen bei der Taufe verweist auf die abweichende Jahresangabe 1889. Beide Lesarten stehen im Beleg. Für die strittige Station erscheinen keine Altersangaben. Im Netzwerk ist die Verbindung zu Karolina Binder gestrichelt.

## Ortspfade im Ahnenfächer

[Direkt zur geteilten Ansicht](index.html#ahnenkarte) oder im Menü **Ahnenfächer → Mit Karte** wählen. Der Schalter **Ortspfade** blendet Verbindungen und Außenbeschriftungen unabhängig von der Karte ein und aus. Die Karte übernimmt den Platz des Personenbereichs. Auf schmalen Geräten steht sie unter dem Fächer.

Ein Klick auf die Person in der Mitte öffnet die Personensuche. Nach dem Schließen des Personenbereichs lässt sich dieser über die vergrößerte Personenkarte rechts oben wieder öffnen. Mit der Maus oder per Tab einen Ort ansteuern. Ein Klick hält die Markierung fest. Über die Schaltfläche mit der Belegzahl unten lassen sich die zugehörigen Geburten nachlesen. Ein erneuter Klick oder Esc hebt die Auswahl auf. Ein Klick auf einen Namen im Fächer wechselt die Fokusperson und berechnet die Pfade neu.

**Beispiel**

Bei Josef führen Ortspfade unter anderem nach Bruck an der Leitha und Jois. Über Maria Dragovits und Rosa Nagy lassen sich weitere Vorfahren und ihre Geburtsorte erkunden.

Im **Generationen**-Menü 2 bis 8 Ringe wählen und einzelne Geburtsorte ausblenden. Bei engen Außenringen zeigen Maus oder Tastaturfokus den vollständigen Namen. Eine Ortsauswahl lässt andere Segmente verblassen. Bei mehr als fünf Orten ersetzt eine scrollbare Ortsauswahl die Linien.

Die Zahlen an den Ortsnamen zählen eindeutige Vorfahren der angezeigten Ringe. Das Haus auf der Karte markiert den Geburtsort der Fokusperson. Deren Geburtsbeleg ist beim Ortsklick ebenfalls abrufbar. Die gestrichelten Linien verbinden die Geburtsorte von Eltern und Kindern. Eine Migration lässt sich daraus allein nicht ableiten. Im Filter zwischen Übersicht, „Bis zum Zeitcursor“ und „Nur im gewählten Jahr“ wechseln. Im Fächer gilt der Filter für Geburten. Beim Wechsel zur Karte ist „Zeitlinie ignorieren“ standardmäßig aktiviert und zeigt alle Jahre. Für den gewählten Zeitschnitt lässt sich der Schalter im Ortsfilter deaktivieren. Die Karte zeigt kompakte Orts-Pins; ein Klick darauf öffnet die Details. Ohne „Zeitlinie ignorieren“ bleiben Orte ohne Beleg im gewählten Jahr grau; der Kartenausschnitt fährt zu den belegten Orten. Gibt es in diesem Jahr keinen Beleg, bleibt die letzte Kameraposition erhalten. Die Karte selbst lässt sich ziehen und mit Mausrad oder Kartenknöpfen zoomen. Eigene Mausaktionen pausieren die laufende Wiedergabe. Die Jahreswiedergabe auf der Karte wartet bei 1× 3,2 Sekunden pro Jahr; Kamerafahrten dauern 2,2 Sekunden. Bei aktivierter Option für reduzierte Bewegung erfolgen Kamerafahrten ohne Animation. Die Treemap „Wer war wo?“ ist standardmäßig sichtbar und lässt sich mit dem Radar-Symbol ein- und ausblenden. Ein Klick auf eine Ortsfläche öffnet Personen und Ortsbelege; über „Im Stammbaum ansehen“ lässt sich für jede Person ein erfasster Stammbaumzweig öffnen. Sie zeigt für jeden Ort eine nach der Zahl unterschiedlicher Personen mit Ortsbeleg gewichtete Fläche, keine geschätzten Wohnsitze. Einzelereignisse gelten nur im Ereignisjahr; ausdrücklich datierte Wohnzeiträume gelten über ihren belegten Zeitraum. Die Wiedergabe auf der Karte läuft jahrweise. Fokus, direkte Linie oder Familienumfeld bis drei Schritte wählen und einzelne Personen und Demo-Orte im Ortsfilter ausblenden. Die Personenauswahl zeigt den aktuell gewählten Personenkreis; nach einer Änderung des Personenkreises den Filter erneut öffnen. Nur ausdrücklich biologische Elternrollen sind im Forschungsmodus separat filterbar.

Ortsnamen und den Kopf der geteilten Karte ziehen. Zurücksetzen im Ortsfilter. Positionen gelten für die Sitzung. Über das Einklappsymbol neben dem Kreuz lässt sich der Personenbereich rechts platzsparend zusammenklappen und wieder öffnen. Die Demo-Karte nutzt lokal eingebundenes MapLibre GL JS 5.24.2 und Natural-Earth-Länderumrisse. Die grobe Kartengrundlage und die ungefähren Demo-Positionen sind schematisch, ohne Straßen oder Ortsnamensuche; die gestrichelte Verbindung ist keine nachgewiesene Route. Es werden keine externen Kartendienste abgefragt. Für eigene Daten fehlen noch die Übernahme geprüfter GPS-Koordinaten in die Karte, die Ortsauflösung und detailliertes Kartenmaterial. Importierte Forschungsdaten erscheinen weiterhin als Ortsliste. MapLibre benötigt WebGL; bei fehlender Unterstützung kann die Karte nicht angezeigt werden. Für detailliertes lokales Kartenmaterial kommen [PMTiles](https://docs.protomaps.com/pmtiles/maplibre) infrage.

## Wo Änderungen hingehören

| Datei | Aufgabe |
| --- | --- |
| [index.html](index.html) | Statische Bereiche und Reihenfolge der klassischen Skripte für den Aufruf per Doppelklick |
| [data.js](data.js) | Personen, Bildnummern, Familien, Taufen, Orte und Ereignisse. Eine ID wird in allen Ansichten wiederverwendet. |
| [views.js](views.js) | Register `views`, Karten für Personen, Listen, Stammbaum, Netzwerk, Lebenslinien und Karte. `mapBackground()` liefert die Kartengrundlage für beide Kartenansichten. |
| [tree.js](tree.js) und [tree.css](tree.css) | Reihen und Linien des Stammbaums, Ausschnitt, Zoomstufen, Touch-Gesten und kompakte Karten für Demo und Forschungsdaten |
| [globe.js](globe.js) | Perspektivische Wölbung der sichtbaren Karten und Verbindungslinien |
| [portraits.js](portraits.js) | Auswahl der Beispielbilder nach Bildreihe, Altersgruppe und Zeitpunkt der Zeitreise |
| [fan.js](fan.js) und [fan.css](fan.css) | `fanData()` gruppiert die Fächerpositionen nach Geburtsort. `labelPositions()` verteilt bis zu fünf Ortsnamen, `branchPath()` zeichnet die Kurven. Die Orts-ID koppelt Fächer und Karte. Ab sechs Orten greift die kompakte Auswahl. |
| [app.js](app.js) | Gemeinsamer Zustand `state`, Auswahl über `selectPerson()`, Verlauf über `change()`, Detailbereich und Zoom. Klicks laufen über `data-*` am jeweiligen Button. |
| [connections.js](connections.js) | Vorschau der sichtbaren Verbindung, Hervorhebung von Knoten und Linien, Übergang zwischen zwei Anordnungen. |
| [timeline.js](timeline.js) | Zeitcursor, Abspieltempo, Stationsauswahl, Quellenbezug und Altersberechnung. `lifeChapters()` in `data.js` liefert auch die Grundlage für den Lesetext. |
| [interaction.css](interaction.css) | Zeitleiste, Stationszeile, Alter, Bewegung, Kontrastmodus und reduzierte Bewegung. |
| [dialogs.js](dialogs.js) | Suche, Familienauswahl, „Warum verbunden?“, Lesung, Quellenvergleich und Lebensgeschichte |
| [style.css](style.css) | Farbwerte und Schriften in `:root`, Layout, Personenkarten, Dialoge und Media Queries |
| [icons.js](icons.js) und [landscape.svg](landscape.svg) | Lokale Symbole, Signet, Blätter und dekorativer Hintergrund |

**Beispiel für eine Änderung**

Um eine zweite Karteikarte auszuprobieren, ändere `nodeCard()` in `views.js` und die Regeln für `.node` in `style.css`. Erhalte `data-person` und die Klasse `selected`. Die gemeinsame Auswahl funktioniert dann auch im Netzwerk weiter. Mit einer Änderung in `people` lässt sich dieselbe Person in allen Ansichten aktualisieren. Die Bildnummern laufen zeilenweise ab 0.

## Personen hinzufügen und bearbeiten

Im Stammbaum **Person hinzufügen** und dann **Geführter Modus** wählen. Eine Person antippen oder anklicken. Die sechs Tasten bleiben an der ausgewählten Karte sichtbar. Auf kleinen Bildschirmen bleibt das Personenblatt dabei geschlossen. Mit der Maus lässt sich vorübergehend eine andere Karte ansteuern. Die Wege zwischen Karte und Tasten gehören zum aktiven Bereich. Das Plus darüber ergänzt einen Elternteil, das Plus darunter ein Kind und das seitliche Plus eine Partnerperson oder Geschwister. Danach Beziehung bestätigen und die Person eingeben oder einen vorhandenen Eintrag auswählen.

Der Expertenmodus zeigt die verfügbaren Personenfelder zusammen und filtert die Vorschläge für die Bezugsperson nach dem eingegebenen Namen. Über **Person bearbeiten** im Personenbereich lassen sich Angaben ändern. Nur der Name ist erforderlich. Unbekannte Daten bleiben leer. Die Ortsauswahl enthält derzeit die bestehenden Demo-Orte. Personen und Familienverbindungen werden lokal im Browser für den Demo-Bestand gespeichert; ein Browserwechsel oder das Löschen der Browserdaten entfernt diesen Stand. Der Import von Forschungs-Snapshots ist weiterhin nur lesend.

Das vereinfachte Demo-Familienmodell unterstützt pro Person eine Herkunftsfamilie und mehrere eigene Familienzweige mit jeweils höchstens zwei Elternteilen. Weitere Beziehungen, auch Affären, erhalten einen eigenen Zweig; beim Anlegen eines Kindes wird dieser ausgewählt. Komplexere Verwandtschaften sind noch nicht erfasst. Eigene Angaben werden nicht als Quellenbelege ausgegeben.

Lokale Kartendateien: [MapLibre GL JS 5.24.2](vendor/maplibre-LICENSE.txt) und [World Atlas / Natural Earth](vendor/world-atlas-LICENSE.txt).

Im geführten Modus öffnet das Minus neben jedem Plus die erfassten Beziehungen der gewählten Person. Für Eltern, Kinder, Paarbeziehungen und Geschwister lassen sich Verbindungen lösen oder Personen austauschen. Auch **Person bearbeiten → Bestehende Beziehungen bearbeiten** und der Expertenmodus bieten den Zugang. Die Vorschau nennt die betroffenen Zuordnungen; Personen werden nicht gelöscht. Beim Lösen einer Paarbeziehung bleiben gemeinsame Kinder und ihre Elternzuordnungen erhalten. Geschwister ergeben sich aus gemeinsamen Eltern: Das Lösen entfernt die genannten gemeinsamen Elternzuordnungen der ausgewählten anderen Person. Die Ersatzperson für Geschwister darf noch keine Elternzuordnung besitzen. Änderungen gelten nur für den lokalen Demo-Bestand; Forschungs-Snapshots bleiben schreibgeschützt.
