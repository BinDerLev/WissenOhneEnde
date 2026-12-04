# Handoff: LernLabor-Übungs-Builder

## Auftrag und Nutzerwunsch

Der Nutzer möchte die App überarbeiten und dabei weiter abgefragt werden. Die bisherige Eingrenzung:

- Zuerst den lokalen Übungs-Builder überarbeiten.
- Fokus: JSON-Dateien importieren und exportieren.
- Import ersetzt den vorhandenen Katalog nach Bestätigung.
- Gewünschter visueller Stil: dunkles, ruhiges Entwickler-Design.

Bei weiteren relevanten Design- oder Verhaltensentscheidungen nachfragen. Der Nutzer bevorzugt kurze, klare Fragen mit Auswahlmöglichkeiten.

## Bereits umgesetzt

- Lokaler Builder unter `tools/`, ausschließlich gebunden an `127.0.0.1:4178`.
- Themen für Deutsch, Englisch und Mathe mit freien Antworten oder Multiple Choice.
- Eigene Themen werden in `Lern-App/custom-exercises.js` gespeichert und von der Lern-App über `topics.js` eingebunden.
- JSON-Katalog kann heruntergeladen und hochgeladen werden. Import validiert die Struktur und fragt vor dem Ersetzen vorhandener Themen nach.
- Themenvorschau im Builder.
- Dunkles, ruhiges Layout und responsive Grundanpassung.
- Speichern und Löschen ändern den UI-Katalog erst nach erfolgreicher Serverantwort.
- Server-Routing und Katalogvalidierung sind bereinigt; Multiple-Choice muss die richtige Antwort enthalten.
- Unvollständige Aufgaben werden beim Speichern, Exportieren und in der Vorschau mit Aufgabenposition gemeldet statt stillschweigend entfernt.
- Ungespeicherte Formulare werden beim Wechseln, Importieren und Verlassen geschützt; ein Export enthält gültige Änderungen aus dem offenen Formular.
- Aufgaben können direkt unter der Ausgangsaufgabe dupliziert werden; vorhandene Themen lassen sich als ungespeicherte Kopie mit neuem Titel duplizieren.
- Vorschau und Lern-App verwenden dieselbe Antwortvergleichslogik, einschließlich Zahlen/Toleranz sowie Englisch-Normalisierung.
- Der Builder hat automatisierte Tests für Entwurfsvalidierung, Antwortvergleich und API-CRUD/Import.
- Duplizieren von Fragen/Themen sowie unabhängige Kopien der Antwortoptionen sind durch Modeltests abgedeckt; die Builder-Interaktion wurde im Browser geprüft, ohne die Nutzerdaten zu speichern.
- Die Oberfläche kann auch über WebStorms statischen Projektserver (`localhost:63342/.../tools/exercise-builder.html`) geladen werden; CSS/Skripte nutzen relative URLs und die Daten-API bleibt auf `127.0.0.1:4178`.
- Die API erlaubt CORS nur für den Builder-eigenen Ursprung und die lokalen WebStorm-Ursprünge auf Port 63342.
- Der Builder ist nicht in der normalen App verlinkt.

## Wichtiger Datenhinweis

`Lern-App/custom-exercises.js` enthält ein vom Nutzer gepflegtes Thema **„Nomen“**, Deutsch, Klasse 1. Es ist nicht leer und darf nicht als Test-/Platzhalterdaten gelöscht oder überschrieben werden, ohne den Nutzer vorher zu fragen.

## Relevante Dateien

- `tools/exercise-builder.html` – Builder-Oberfläche.
- `tools/exercise-builder.css` – Builder-Stile.
- `tools/exercise-builder.js` – Editieren, Speichern, Vorschau, Import/Export.
- `tools/exercise-builder-model.js` – Prüfung des offenen Entwurfs.
- `tools/exercise-builder-server.cjs` – lokaler HTTP-Server, Validierung und Schreiben des Katalogs.
- `Lern-App/lesson-session.js` – gemeinsame Antwortvergleichslogik für Lern-App und Vorschau.
- `Lern-App/custom-exercises.js` – aktive lokale Themen.
- `Lern-App/topics.js` – Ergänzung für Anzeige und Generierung eigener Themen.
- `Lern-App/index.html` – lädt den lokalen Katalog.
- `tests/app/custom-exercises.test.cjs` – einfacher Ladetest.
- `tests/app/exercise-builder.test.cjs` und `tests/app/exercise-builder-model.test.cjs` – Builder-API und Entwurfsvalidierung.
- `tests/app/lesson-session.test.cjs` – Antwortvergleich und Lernablauf.

## Start und Prüfung

Builder starten:

```sh
./tools/start-exercise-builder.sh   # Linux und macOS
tools\start-exercise-builder.cmd    # Windows
```

Beide Skripte starten `tools/exercise-builder-server.cjs` und reichen Argumente weiter; unter Windows funktioniert auch ein Doppelklick auf die `.cmd`. Der Server liefert die Oberfläche unter `http://127.0.0.1:4178/exercise-builder.html` aus, öffnet sie im Standardbrowser und nennt die Zieldatei `Lern-App/custom-exercises.js`, in die Speichern und Import schreiben. `--no-open` startet ohne Browser, `EXERCISE_BUILDER_PORT` wählt einen anderen Port. Läuft schon eine Instanz, beendet sich der zweite Start mit einem Hinweis auf die laufende Adresse statt mit einem Portfehler.

Die Oberfläche muss über diese Serveradresse geladen werden. Der WebStorm-Projektserver auf Port 63342 bleibt als Vorschau möglich, braucht aber den laufenden Builder-Server auf Port 4178 samt CORS-Freigabe, weil die Daten-API dann cross-origin auf `http://127.0.0.1:4178/api/exercises` zugreift. Eine über `file://` geöffnete HTML-Datei kann den Katalog nicht schreiben und meldet das jetzt als „Builder-Server nicht erreichbar“.

Letzte erfolgreich ausgeführten Prüfungen:

```sh
node --test tests/app/custom-exercises.test.cjs tests/app/exercise-builder.test.cjs tests/app/exercise-builder-model.test.cjs tests/app/lesson-session.test.cjs
node --check tools/exercise-builder.js
node --check tools/exercise-builder-server.cjs
```

Es gab außerdem einen manuellen Browsercheck: Eine Übung ließ sich speichern und erschien im passenden Lern-App-Fach und Jahrgang. Dabei wurde später das Thema „Nomen“ gespeichert; es blieb bewusst erhalten.

## Noch offene Prüfung / mögliche Nacharbeit

- Import/Export-Dateidialoge und Bestätigungsdialoge sind nicht als vollständiger Browser-End-to-End-Test automatisiert; API-Import, CRUD und Entwurfsvalidierung sind abgedeckt.
- Die Editor-Interaktionen rund um ungespeicherte Änderungen sind zusätzlich manuell im Browser zu prüfen, falls der Builder-Workflow erweitert wird.
- Die Import-Validierung im Browser und die Server-Validierung sind doppelt implementiert und können sich bei zukünftigen Regeländerungen auseinanderentwickeln.
- Die Vorschau prüft Antworten ohne Punktevergabe oder Fortschrittsspeicherung; Audiowiedergabe ist dort weiterhin nicht simuliert.
- Der Git-Worktree war bereits vor dieser Übergabe teilweise geändert. Insbesondere `Lern-App/style.css` enthielt bei der ersten Orientierung schon eine uncommittete responsive Toolbar-Anpassung. Nicht pauschal zurücksetzen.
