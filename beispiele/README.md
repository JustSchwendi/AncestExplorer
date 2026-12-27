# Prüffall · Zwei Taufen, eine Patin

Alle Namen, Quellen, Daten und Orte sind erfunden. Die UUIDs sind für den Test fest vorgegeben. Der Fall ist ein Snapshot, kein Fremdformatimport.

1. Suche in fall.json „Kind A“. Über event.baptized erreichst du Taufe A. Folge event.godparent rückwärts zur Patin P. Über ihre zweite Patenschaft gelangst du zu Taufe B und Kind B.
2. Schränke den Pfad auf genealogy.recorded_parent_of in beiden Richtungen ein. Jetzt verbindet M die beiden Kinder. Eine biologische Elternschaft folgt daraus nicht.
3. Für Taufe A sind 1881 und 1882 strittig. Die Kopie und das Original zu 1881 haben dieselbe Beleggruppe. Zähle zwei stützende Fundstellen, aber nur eine Überlieferungslinie. Filtere „nur bestätigt“. Für A muss das Jahr offen bleiben. Taufe B bleibt 1884.
4. Überführe den Fall in einen nativen Snapshot und lies ihn zurück. Die unbekannte Erweiterung org.example.maps muss einschließlich Version und oldLabel strukturgleich bleiben.
5. Alle Objekte sind privat. Ein öffentlicher Testexport enthält weder Personen noch die Zahl der privaten Beziehungen.

Für Negativtests in einer Arbeitskopie eine Referenz durch eine nicht existierende UUID ersetzen, danach in einem separaten Test das früheste Datum hinter das späteste setzen. Die Form bleibt jeweils zulässig, die fachliche Prüfung muss beide Dateien zurückweisen.
