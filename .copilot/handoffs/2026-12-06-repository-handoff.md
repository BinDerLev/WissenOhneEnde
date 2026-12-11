# Handoff: Repository WissenOhneEnde

## Ziel

Die statische LernLabor-/GameHub-Anwendung weiterentwickeln oder wartbar übernehmen. Der erste Empfänger soll Repository, Laufzeitmodell, zentrale Dateien, Datenhaltung und bekannte Risiken verstehen.

## Aktueller Stand

- Aktueller Branch: `master`
- Arbeitsbaum: sauber
- Remote: `https://github.com/BinDerLev/WissenOhneEnde.git`
- Öffentliche Seite laut [README](/home/vincentkind/WebstormProjects/WissenOhneEnde/README.md): `https://binderlev.github.io/WissenOhneEnde/`
- Die Anwendung läuft als reine statische Website im Browser.
- Es gibt kein Backend, keinen Account, keine zentrale Datenbank und keine Geräte-Synchronisation.
- Fortschritt, Profile und Münzen werden hauptsächlich über `localStorage` gespeichert.
- Die LernApp unterstützt Mathe und Deutsch für die Klassen 1–6 sowie Englisch ab Klasse 3.
- Die gemeinsame Münzlogik verbindet abgeschlossene Lernabschnitte und das Spielportal.

## Bereits geprüfte Dateien

- [package.json](/home/vincentkind/WebstormProjects/WissenOhneEnde/package.json): einheitliche Befehle für Start, Node-Tests, Python-Tests und Audio-Review.
- [README.md](/home/vincentkind/WebstormProjects/WissenOhneEnde/README.md): Projektbeschreibung, Startanleitung und Audio-Review-Anweisungen.
- [index.html](/home/vincentkind/WebstormProjects/WissenOhneEnde/index.html): Hauptseite und Einstieg ins GameHub.
- [Lern-App/index.html](/home/vincentkind/WebstormProjects/WissenOhneEnde/Lern-App/index.html): feste Skript-Reihenfolge für die Lernoberfläche.
- [Lern-App/script.js](/home/vincentkind/WebstormProjects/WissenOhneEnde/Lern-App/script.js): Profile, Dashboard, Lektionen, Fortschritt, Antwortprüfung und Elternansicht.
- [Lern-App/topics.js](/home/vincentkind/WebstormProjects/WissenOhneEnde/Lern-App/topics.js): Curricula und Aufgabengeneratoren; aktuell etwa 2.100 Zeilen.
- [shared/coins.js](/home/vincentkind/WebstormProjects/WissenOhneEnde/shared/coins.js): gemeinsame Münz-, Migration- und Freischaltungslogik.
- [gamehub/script.js](/home/vincentkind/WebstormProjects/WissenOhneEnde/gamehub/script.js): Katalog, Suche, Filter, Favoriten, Verlauf und Freischaltung.
- [tools/exercise-builder.js](/home/vincentkind/WebstormProjects/WissenOhneEnde/tools/exercise-builder.js): Oberfläche des Übungseditors.
- [scripts/audio-review-server.cjs](/home/vincentkind/WebstormProjects/WissenOhneEnde/scripts/audio-review-server.cjs): lokaler Audio-Review-Server.
- [tests/](/home/vincentkind/WebstormProjects/WissenOhneEnde/tests): Node-CJS- und Python-Tests für App, Spiele, Integration und Audio-Skripte.

## Architektur

```text
Lern-App/   Lernoberfläche und Aufgabenlogik
gamehub/    Spielportal und Freischaltungsanzeige
games/      eigenständige Browser-Spiele
shared/     gemeinsame Münz- und LocalStorage-Logik
scripts/    Node- und Python-Werkzeuge für Audio und Prüfungen
tools/      Übungseditor und lokaler Editorserver
docs/       Bedienungs- und Entwicklungsdokumentation
tests/      App-, Spiel-, Integrations- und Skript-Tests
```

Die LernApp lädt ihre Module in `Lern-App/index.html` in einer festgelegten Reihenfolge. Die Module setzen globale Objekte voraus, daher dürfen Skriptdateien nicht ohne Prüfung umsortiert oder in eine asynchrone Reihenfolge gebracht werden.

## Wichtige Entscheidungen

- `gamehub-plays-left` ist laut [shared/coins.js](/home/vincentkind/WebstormProjects/WissenOhneEnde/shared/coins.js) der maßgebliche Münzstand.
- `gamehub-coin-balance` dient vor allem als Migrationsquelle.
- Bestehende `localStorage`-Keys und gespeicherte Datenformate dürfen nicht still verändert werden.
- Die statische Anwendung kann direkt über einen lokalen HTTP-Server oder GitHub Pages betrieben werden.
- Änderungen am englischen Audio müssen Manifest, Audio-Dateien und Referenzen gemeinsam berücksichtigen.

## Offene Punkte und Risiken

- Mit `package.json` sind einheitliche Start-, Test- und Audio-Review-Befehle verfügbar. Eine Build-Pipeline und externe Framework-Abhängigkeiten sind weiterhin nicht vorgesehen.
- Keine sichtbare CI-Konfiguration für Node- oder Python-Tests.
- Keine sichtbare Lizenzdatei.
- Kein sichtbares Release- oder Changelog-Konzept.
- Keine Geräte-Synchronisation oder serverseitige Authentisierung.
- Browserdaten können gelöscht oder manipuliert werden; die Münz- und Fortschrittslogik ist deshalb keine sichere Datenbank.
- Die zentralen JavaScript-Dateien sind groß und monolithisch.
- Node- und Python-Werkzeuge existieren teilweise als alternative oder ergänzende Audio-Pipelines.
- Der Spielkatalog muss bei Änderungen mit den tatsächlichen Unterordnern abgeglichen werden.

## Lokaler Start

```bash
cd /home/vincentkind/WebstormProjects/WissenOhneEnde
python3 -m http.server 8000
```

Dann:

- Hauptseite: `http://localhost:8000/`
- LernApp: `http://localhost:8000/Lern-App/index.html`
- Bedienungsanleitung: `http://localhost:8000/docs/bedienungsanleitung/`

Audio-Review-Server:

```bash
node scripts/audio-review-server.cjs
```

Dann `http://127.0.0.1:4177/audio-review.html` öffnen.

## Verifikationen

- [x] Git-Branch und Arbeitsbaum geprüft: `master`, sauber
- [x] Repositorystruktur und zentrale Einstiegspunkte geprüft
- [x] Münzlogik und maßgeblichen Speicherstand geprüft
- [x] Fehlendes Manifest, CI und Lizenzdatei geprüft
- [x] Website lokal im Browser gestartet: Hauptseite und LernApp auf Port 8000 antworteten mit HTTP 200
- [x] Lern-/GameHub-Fluss im Browser geprüft: LernApp öffnete Themen und Aufgaben; eine richtige Antwort erhöhte die Punkte von 0 auf 2 und wechselte zu Aufgabe 2; die GameHub-Suche fand Schach und zeigte den gesperrten Zustand ohne Münzen
- [x] Alle bestehenden Tests ausgeführt: `npm test`, 82 Node-Tests und 1 Python-Test bestanden
- [x] Mobile Darstellung geprüft: LernApp mit 390 × 844 Pixeln geladen und visuell geprüft
- [x] GitHub-Pages-Pfade geprüft: `https://binderlev.github.io/WissenOhneEnde/` antwortete mit HTTP 200

## Nächste Schritte

1. Sichtbare Node- und Python-Testbefehle per GitHub Actions automatisieren.
2. Die größten Dateien gezielt modularisieren, beginnend mit Lernzustand beziehungsweise Themenlogik.
3. LocalStorage-Schlüssel und Migrationsregeln in dokumentierten beziehungsweise getesteten Datenmodulen bündeln.
4. Lizenz festlegen, sobald die Rechteinhaber geklärt sind.

## Hinweise für den Empfänger

- Vor jeder Änderung betroffene Dateien und verwandte Tests prüfen.
- Bestehende Münz- und Storage-Keys nicht still umbenennen.
- Bei neuen Themen `LernTopics` fachlich erweitern und Tests ergänzen.
- Bei neuen Spielen eigene ID, Einstiegseite, Logo und Münz-/Freischaltungsprüfung ergänzen.
- Vor Audioänderungen [README.md](/home/vincentkind/WebstormProjects/WissenOhneEnde/README.md) und `docs/lern-app/` lesen; keine Originalaufnahmen still überschreiben.
- Relative Pfade für GitHub Pages auf Desktop und Mobilgeräten testen.
