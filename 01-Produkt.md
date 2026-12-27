# 01 · Produkt und Architektur

## Wer welchen Nutzen hat

| Rolle | Aufgabe | Ergebnis, an dem wir Erfolg erkennen |
|---|---|---|
| Familienmitglied | Von einem Foto zur Lebensgeschichte und zur Herkunft der Familie gelangen | Person, Ort und Geschichte bleiben beim Ansichtswechsel ausgewählt |
| Forschende | Eine ungeklärte Identität oder Elternschaft untersuchen | Beide Lesarten, Gegenbelege und der nächste sinnvolle Prüfschritt sind sichtbar |
| Archivierende | Mehrere Exporte dauerhaft zusammenführen | Für jeden Datensatz ist die Herkunft bis zur ursprünglichen Datei nachvollziehbar |
| Entwickler | Einen Dialekt oder eine Fachdomäne ergänzen | Ein neuer Adapter besteht denselben Testsatz ohne Änderungen an der Oberfläche |

## Produktprinzipien

1. **Nachprüfbarkeit.** Die Aktion „Warum verbunden?“ zeigt den Beziehungstyp, den zeitlichen Bezug und jede Quelle mit Fundstelle. Eine berechnete Verbindung nennt zusätzlich Regel und Eingabedaten.
2. **Lokale Kontrolle.** Import, Suche und Exploration funktionieren ohne Cloudkonto. Netzwerkzugriffe auf Archive, Geocoding oder Modelle sind getrennt konfigurierbar. Ein Archivlink öffnet sich erst nach einer bewussten Aktion oder in einem ausdrücklich eingerichteten Rechercheauftrag.
3. **Vorsichtige Interpretation.** Eine Taufpatenschaft, eine Haushaltszugehörigkeit und eine biologische Abstammung sind drei verschiedene Aussagen. Namensgleichheit ergibt einen Prüfhinweis.
4. **Offener Austausch.** Jeder Import liefert einen Bericht. Jeder Export zeigt vorab, welche Informationen das Zielformat nicht zuverlässig transportiert.
5. **Geschichten mit Quellen.** Eine erzählte Erinnerung bleibt als solche lesbar. Ein Satz in einer generierten Biografie verweist auf die zugrunde liegenden Aussagen. Lücken bleiben sichtbar.

## Was zur ersten Version gehört

Ein lokales Projekt, ein schreibender Dienst, mehrere lesende Ansichten. Zunächst Desktop-Browser, Tastaturbedienung und ein lesbarer Tabellenersatz für Graphen. Importer können ohne UI laufen. Die erste Version braucht weder Cloud-Synchronisation noch öffentliche Profile, DNA-Auswertung, frei schwebende 3D-Netzwerke oder autonome Identitätszusammenführungen. Der geografische Globus ist eine spätere Projektion derselben Ortsdaten.

## Architekturentscheidungen

| Schicht | Vorschlag | Warum und wann neu entscheiden |
|---|---|---|
| Lokaler Dienst | Python, FastAPI, SQLite je Projekt, lokaler Medienordner | Bestehende Python-Werkzeuge anschlussfähig. Separate Graphdatenbank erst nach einem reproduzierbaren Engpass |
| Eingabe | Ein Adapter pro Formatfamilie, bei Bedarf lokaler TypeScript-Prozess | Der GEDCOM-Reader kann separat getestet und ersetzt werden. Definierter UTF-8-Datenaustausch, keine Shellbefehle aus Quelldaten |
| Fachmodell | Versionierte JSON-Objekte, JSON Schema 2020-12, semantische Prüfung | Das Format bleibt lesbar, auch wenn sich die SQLite-Struktur ändert |
| Abfragen | Indizes für Subjekt, Prädikat, Ziel, Zeit, externe IDs und Beleggruppe. Zunächst SQL und Graphalgorithmen auf begrenzten Teilmengen | Keine Vollübertragung des Projekts beim Öffnen einer Person |
| Oberfläche | React, TypeScript, Vite, zentraler Auswahlzustand | Alle Bibliotheken bekommen Projektionen und geben Auswahlereignisse zurück |
| Recherche | Lokale CLI oder MCP-Werkzeuge für Lesen, Vorschlagen, Prüfen | Qwen, Claude Code und andere Clients verwenden denselben Vertrag. Freigabe und Schreibrecht sind eigene Aktionen |

**Schreibweg.** Adapter schreiben in einen separaten Zwischenbestand. Ein Dienst übernimmt nach Prüfung eine Transaktion mit erwarteter Projektversion. Ein Versionskonflikt führt zur erneuten Vorschau. Parallel arbeitende Agenten liefern Vorschläge mit Auftrag und Eingaberevision. Direkte konkurrierende Datenbankänderungen durch Agenten sind ausgeschlossen.

**Leseschnittstelle.** Die erste API soll sechs Fragen beantworten. Suche per Alias, Objekt mit Herkunft, Nachbarschaft mit Kantentyp und Tiefe, Pfad zwischen zwei IDs, Belege einer Aussage und Importdifferenz. Ergebnisse enthalten Projektversion, angewendete Filter, Abbruchgrund bei Limits und Cursor für Fortsetzungen. Serverseitige Sichtbarkeitsprüfung vor jeder Aggregation, auch für Zahlen und Pfade.

**Privater und öffentlicher Betrieb.** Forschungsdaten, OCR-Texte, Modelleingaben, Downloads und SQLite-Dateien bleiben außerhalb des öffentlichen Repositorys. Bei unklarem Lebensstatus gilt privat. Teilbare Exporte entstehen per Positivliste in einem neuen Verzeichnis. Verknüpfungen, Freitext, Nebenpersonen, EXIF, Dateinamen, Kartenpunkte und Vorschaubilder sind separat zu prüfen. Ein vollständiges Archiv ist grundsätzlich privat. Keine personenbezogenen Daten in Fehlertelemetrie. Standardmäßig bindet der Dienst an Loopback, beschränkt zulässige Origins und schützt Schreibzugriffe mit einer lokalen Sitzung.

## Entscheidungsschwellen

Ein unbekannter Dialekt aus drei unabhängigen Dateien rechtfertigt einen eigenen Erkennungsversuch. Eine neue Domäne beginnt als Erweiterung. Erst zwei voneinander unabhängige Anwendungsfälle und ein dokumentiertes Mapping rechtfertigen die Aufnahme in den Kern. Jede Änderung am Kern braucht ein Positivbeispiel, einen Fehlerfall und eine Beschreibung der Migration.
