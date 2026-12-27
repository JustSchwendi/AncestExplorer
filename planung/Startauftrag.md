# Startauftrag für das lokale Entwicklungsteam

Der folgende Auftrag ist für eine spätere Implementierung in einem eigenen Repository vorgesehen.

> Arbeite an AncestExplorer, einem lokalen, offenen Forschungswerkzeug für Familiengeschichte. Lies zuerst README.md, danach 02-Datenmodell.md, 03-Import.md, 05-Quellen.md und die Planung. Bearbeite ausschließlich M0 und den ersten lesenden v2-Probelauf. In dieser Etappe keine UI, keine Wireframes, keine Veröffentlichung.
>
> Inventarisiere zunächst den vorhandenen Projektstand und nenne Unterschiede zum Entwurf. Bestehende Forschungsdateien ausschließlich lesend behandeln. Verwende für Tests den synthetischen Fall in beispiele/fall.json. Private Eingaben bleiben außerhalb des Repositorys und dürfen nicht in Logs, Testdaten oder externe Dienste gelangen. Wenn der lokale Datenbestand nicht eingebunden ist, verwende ein synthetisches v2-Minimalbeispiel und kennzeichne den realen Abgleich als offen.
>
> Implementiere im neuen Entwicklungsprojekt eine lokale Schema- und Referenzprüfung, ein minimales Prädikatregister sowie einen v2-Reader mit Vorschau und Feldbilanz. Berücksichtige die umgekehrte Elternrichtung und die Doppelung von JSON und SQLite. Schreibe keine Änderungen ins Eingangsprojekt. Dokumentiere jeden ungeklärten Feldtyp. Änderungen am Vertrag nur mit Begründung und Migrationshinweis.
>
> Lege positive und negative Tests für A01 bis A04 sowie die Beleggruppen aus A16 an. Prüfe, dass ein privater Fall keinen öffentlichen Inhalt liefert. Gib am Ende reproduzierbare Testbefehle, Ergebnisse, verbleibende Risiken und eine Empfehlung für die nächste Reader-Evaluation aus. Keine fremden Quelltexte übernehmen. Verwende externe Repositories vorerst als dokumentierte Referenz.
