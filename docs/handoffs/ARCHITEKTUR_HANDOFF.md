# Übergabe zur Umsetzung der LernLabor-Architektur

Setze im Repository WissenOhneEnde drei Änderungen um. Beginne mit der Einmaleins-Auswertung, behebe danach die Münzzählung zwischen Lern-App und GameHub und bündele zuletzt die Aufgabenauswahl für reguläre Übungen. Schließe jeden Abschnitt mit Tests ab, damit sich die Änderungen einzeln prüfen lassen.

## Arbeitsstand und Einstieg

- Die Lern-App startet über [Lern-App/index.html](../../Lern-App/index.html) und lädt klassische Browser-Skripte. Der GameHub startet über [index.html](../../index.html) und verwendet [script.js](../../gamehub/script.js). Beide laufen im Browser mit demselben Browserspeicher, wenn sie unter derselben Adresse bereitgestellt werden.
- Die Umsetzung baut auf Commit `ba10490` auf. Darin sind die Einmaleins-Zeitregel und die neue Abschlussfeier bereits enthalten. Prüfe zu Beginn `git status --short` und `git diff` auf weitere lokale Änderungen und erhalte sie bei der Umsetzung.
- Zeilenangaben sind Suchhilfen. Orientiere dich bei verschobenen Zeilen an den Funktionsnamen. Die Umsetzung soll mit den vorhandenen statischen HTML-Einstiegspunkten und Node-Tests funktionieren. Lade neue Browser-Skripte vor den jeweiligen Aufrufern und passe bei Bedarf die Ladefolge im Test-Harness an.
- `node --test tests/integration/learning-and-gamehub.test.cjs` lief in der Analyse vier Tests weit und brach anschließend an Zeile 345 ab. Derselbe Fehler trat im eingecheckten Referenzstand auf. Die beiden Prüfungen für `#progress-count` erwarten ein entferntes Element. Aktualisiere diese Prüfungen auf das vorhandene `#progress-track` und dessen `aria-valuenow` für 1 und 2 gelöste Aufgaben. Prüfe danach den Ausgangsstand erneut und halte weitere bereits vorhandene Fehler fest, falls welche sichtbar werden.

## 1. Einmaleins-Auswertung zusammenführen

### Ziel und Einstiegspunkte

Eine Stelle im Code soll die Einmaleins-Regeln für gespeicherte Versuche, Bewertung und adaptive Aufgabenauswahl verantworten. Die Übung, der Lernprofil-Dialog und die Elternansicht sollen dieselben Auswertungsergebnisse verwenden. Der Browser-Code setzt diese Ergebnisse in Texte, Dialoge, Fokus und Animationen um.

Suche in [Lern-App/script.js](../../Lern-App/script.js) nach `loadLearners` (etwa Zeile 276), `multiplicationAssessment` (356), `selectMultiplicationQuestions` (398), `saveActiveProfile` (474), `renderLearnerDialog` (489), `renderMultiplicationReport` (810), `showLessonPanel` (3025), `updateMultiplicationTimer` (3048), `recordMultiplicationAttempt` (3138), `revealMultiplicationSolution` (3169), `nextQuestion` (3360) und `finishLesson` (3380).

### Umsetzung

1. Bündele die Normalisierung gespeicherter Einmaleins-Daten, das Erfassen von Erstversuchen, Kennzahlen und Bewertungen sowie die adaptive Fragenauswahl in einem fachlichen Modul. Ersetze den direkten Schreibzugriff über `multiplicationStats` und die verteilte Kenntnis der Statistikfelder durch Übergaben am fachlichen Modul. Die Profilverwaltung behält Namen, aktives Profil, Anlegen und Löschen sowie das Speichern unter `lernlabor-learners-v1`. Lade vorhandene Profile mit ihren bisherigen Daten.
2. Nutze denselben Satz fachlicher Regeln für Lernen und Anzeige. Der Profil-Dialog und die Elternansicht sollen Bewertungen und Kennzahlen vom Modul beziehen. Erzeuge Zahlen in erklärenden Texten aus den Regeln, wo sie bereits im Modul vorliegen. Deutsche Beschriftungen und Formatierung bleiben Aufgaben der Ansicht.
3. Halte den nach außen sichtbaren Ablauf klein. Übergib Uhrzeit, verstrichene Zeit oder Zufall dort kontrollierbar, wo sie das Ergebnis beeinflussen. Die Ansicht meldet beispielsweise, ob Aufgabe, Tipp oder Lösung sichtbar sind, ob der Profil-Dialog geöffnet ist und ob der Tab im Hintergrund liegt. Das Modul bestimmt daraus den Messzustand und welche Zeit ausgewertet wird. Teste die Zeit ohne Warten und die Auswahl ohne unkontrollierten Zufall.
4. Verschiebe profilabhängige Planung und Umplanung sowie die Reaktion auf zwei falsche Erstversuche zum Einmaleins. Die bestehende Übungssteuerung bleibt für die aktuelle Position, die Fortschrittsanzeige und die Übergänge zur nächsten Aufgabe oder zum Abschluss zuständig.
5. Lasse die Ansicht auf Bestzeit und durchschnittliche Antwortzeit reagieren. Bewahre die Unterscheidung zwischen einer erstmals erfassten Bestzeit und der Verbesserung eines bestehenden Rekords. Die Abschlussfeier soll weiter funktionieren und ihre Wiederholung darf keine neue Gutschrift auslösen.

### Zu erhaltende Regeln

- Nur normales Einmaleins nutzt adaptive Runden mit 16 Aufgaben. Schriftliches Multiplizieren und andere Übungsarten bleiben bei ihrer bisherigen Auswahl und Rundengröße. Tauschaufgaben wie `7 × 8` und `8 × 7` teilen sich einen Schlüssel.
- Die Bewertung betrachtet bis zu sechs jüngste Erstversuche je Aufgabe. Mindestens 85 Prozent müssen selbstständig richtig sein, um als sicher oder langsam eingestuft zu werden. Unter 70 Prozent gilt die Aufgabe als schwierig. Für eine sichere Einstufung liegt der Median bei höchstens 6 Sekunden. Bei Aufgaben mit einem Faktor 1, 5 oder 10 genügt eine gemessene richtige Antwort, sonst sind mindestens drei nötig. Erhalte die vorhandene Einstufung für neue Aufgaben und Zwischenfälle.
- Nur eine richtige, selbstständige und gemessene Antwort beeinflusst Median, Bestzeit und den laufenden Durchschnitt. Tipp und Lösungsanzeige zählen als Hilfe. Folgeversuche ändern keinen bereits erfassten Erstversuch. Unsichtbare Aufgaben, ein Hintergrund-Tab und ein offener Lernprofil-Dialog unterbrechen die Messung. Prüfe die Rückkehr aus jedem Zustand.
- Der laufende Durchschnitt je Profil basiert auf Summe und Anzahl der passenden Versuche. Alte Profile können boolesche Werte in der Versuchsliste oder keine Durchschnittsdaten haben. Erhalte die vorhandene Normalisierung und die Ableitung aus noch vorhandenen passenden Versuchen. Die Anzeige rundet die Durchschnittszeit wie bisher auf eine Zehntelsekunde.
- Beim Profilwechsel bleiben beantwortete Aufgaben und eine bereits begonnene Wiederholung nach einem falschen Erstversuch erhalten. Die noch unbeantworteten Aufgaben folgen dem neuen Profil. Ist die aktuelle Aufgabe unbeantwortet, darf sie ebenfalls neu ausgewählt werden. Prüfe den Wechsel vor, während und nach einer Aufgabe sowie die Zuordnung der Durchschnittswerte pro Profil.
- Erhalte die Auswahlregeln für Wiederholungsabstände, Aufgabenschwierigkeit, Aufwärmaufgaben und Aufgaben aus der Vorrunde. Nach zwei falschen Erstversuchen kann eine geeignete Aufwärmaufgabe vorgezogen werden, sofern sie noch bevorsteht und in der Vorrunde fehlte. Prüfe auch die derzeitige Begrenzung auf höchstens eine Aufgabe mit 1 oder 10 in einer regulären Runde.

### Abnahme

- Deterministische Tests für alte und fehlerhafte Profildaten, Tauschaufgaben, Zeitgrenzen, Faktor 1/5/10, falschen Erstversuch mit späterer Korrektur, Tipp, Lösungsanzeige und Wiederaufnahme der Messung.
- Tests für Auswahl und Umplanung mit zwei Profilen, Aufwärmaufgabe nach zwei Fehlern, erste Bestzeit, verbesserten Rekord und gerundeten Durchschnitt.
- Mindestens ein Integrationstest führt eine Einmaleins-Übung über die vorhandenen Einstiege aus und prüft, dass die gespeicherte Bewertung in der Elternansicht und im Lernprofil übereinstimmt.

## 2. Münzen zwischen Lern-App und GameHub richtig zählen

### Fehler und Einstiegspunkte

Mit drei Münzen ein Spiel starten. Der GameHub schreibt zwei verbleibende Spielrunden nach `gamehub-plays-left`, lässt aber `gamehub-coin-balance` bei drei. Ein gewöhnliches Speichern in der Lern-App schreibt dann wieder drei Spielrunden. Der Fehler wurde mit den vorhandenen Test-Harnesses nachvollzogen.

In der Lern-App sind `persistProgress`, `syncPlatformUnlock`, `finishLesson` und `getCoinBalance` beteiligt. Im [GameHub-Skript](../../gamehub/script.js) liegen die betreffenden Lesezugriffe und Klick-Handler ungefähr ab Zeile 541. Prüfe auch Links zu zuletzt gespielten Spielen und wie sie beim Rendern erzeugt werden.

### Umsetzung

1. Verwende ein gemeinsames Münzmodul in beiden HTML-Einstiegen. Es liest den Stand, vergibt die Münze für einen abgeschlossenen Lernabschnitt und zieht beim Spielstart genau eine Münze ab. Verwende für Entscheidungen zur Freischaltung denselben Stand wie für die Anzeige. Berechne den Stand beim Klick erneut, weil sich der Wert seit dem Rendern geändert haben kann.
2. Lege eine eindeutige Quelle für den Stand und die Behandlung alter Schlüssel fest. Als Ausgangspunkt für die Migration gilt ein gültiger vorhandener Wert aus `gamehub-plays-left`, auch bei null, denn dieser Wert wurde beim Spielen verringert. Fehlt er oder ist er ungültig, verwende den gültigen Wert aus `gamehub-coin-balance`. Prüfe Spielstände mit nur einem der beiden Werte, widersprüchliche Stände und fehlerhafte Daten. In der neuen Logik wird die Freischaltung vom Stand abgeleitet. Halte nötige alte Schlüssel als abgeleitete Werte konsistent. Berücksichtige `gamehub-lern-app-unlocked` und prüfe die bisherige Rücksetzung von `gamehub-lern-app-progress` beim letzten Spiel.
3. Entkopple das Speichern gewöhnlicher Lernpunkte und Einstellungen von Münzbuchungen. Eine fertiggestellte Lerneinheit vergibt einmal eine Münze. Erneutes Anzeigen oder Abspielen des Abschlusses, ein zweiter Abschlussaufruf oder ein späterer Lernfortschritt dürfen die Buchung nicht verdoppeln.
4. Definiere das Verhalten bei Fehlern im Browserspeicher. Wenn die maßgebliche Buchung gespeichert wurde, darf ein Fehler beim Schreiben eines Kompatibilitätswerts beim nächsten Lesezugriff oder Wiederholungsversuch weder eine Münze zurückbringen noch dieselbe Buchung erneut auslösen. Kann die maßgebliche Buchung nicht gespeichert werden, soll die Ansicht keinen erfolgreichen Spielstart oder eine gespeicherte Gutschrift vortäuschen. Nutze die vorhandene Fehlermeldung der Lern-App und prüfe die Auswirkungen auf die Anzeige.
5. Erhalte die Navigation zu den Spielen, den bestehenden Umgang mit gesperrten Links, die Rückleitung bei aufgebrauchtem Stand und die Erfassung tatsächlich gestarteter Spiele. Prüfe die eigenen Spielfunktionen des GameHub anhand der normalen Klickwege.

### Abnahme

- Wichtigster Regressionstest mit gemeinsamem Browserspeicher. Mit drei Münzen beginnen, ein Spiel starten, zwei Münzen und zwei Spielrunden sehen, dann einen gewöhnlichen Lernfortschritt speichern und den GameHub neu öffnen. Der Stand bleibt bei zwei.
- Je ein Test für einmalige Gutschrift, letzte Münze, gesperrten Start bei null, Klick mit inzwischen geändertem Stand, Wiederöffnen beider Seiten und einen fehlgeschlagenen Schreibvorgang.
- Migrationsfälle prüfen. Nur Münzstand 2 ergibt 2. Nur verbleibende Runden 2 ergibt 2. Münzstand 3 und verbleibende Runden 2 ergibt 2. Münzstand 3 und verbleibende Runden 0 ergibt 0. Leere oder ungültige Daten erzeugen keine Münzen. Prüfe außerdem, dass die alte Freischaltung bei der Migration keine verbrauchten Münzen wiederherstellt.

## 3. Aufgabenauswahl für reguläre Übungen zusammenführen

### Ziel und Einstiegspunkte

Bündele Erkennung gleicher Aufgaben, gespeicherte Aufgabenhistorie und Auswahl für reguläre Übungen. Verwende die vorhandenen Aufgabenquellen für Mathe, Deutsch und [Englisch](../../Lern-App/english.js). Das adaptive Einmaleins bleibt in seinem eigenen Modul.

Suche in [Lern-App/script.js](../../Lern-App/script.js) nach `loadQuestionHistory`, `questionHistoryKey`, `rememberQuestions`, `questionIdentity`, `makeUniqueQuestions` und `startLesson`. Die bisherigen Tests in [learning-and-gamehub.test.cjs](../../tests/integration/learning-and-gamehub.test.cjs) zu endlichen Aufgabenpools, mehreren Deutsch-Runden, gespeicherter Historie und Speicherfehlern sind die Referenz.

### Umsetzung und Abnahme

1. Führe Identität, Auswahl und Buchführung zusammen. Das Modul kennt die Vorrunde und den Verlauf für Fach und Klassenstufe, wählt daraus die Aufgaben aus und merkt sich die gezeigten Aufgaben zum bisherigen Zeitpunkt, wenn eine Runde startet. Die Fachlogik liefert bereits fertige Aufgaben. Erhalte das vorhandene Aufgabenformat, insbesondere Bilder, Audio und Zusatzdaten für Englisch.
2. Verwende vorhandene explizite Schlüssel. Erhalte für passende Additions- oder Multiplikationsaufgaben die Identität bei vertauschten Operanden sowie die Behandlung von Dezimalzahlen und Brüchen. Für andere Aufgaben bleibt die normalisierte Textidentität erhalten.
3. Erhalte die Auswahlreihenfolge. Unbekannte oder länger nicht gesehene Aufgaben werden bevorzugt. Aufgaben aus der Vorrunde kommen nach frischen Aufgaben infrage. Bei Sachaufgaben werden Rechenarten und Situationen möglichst gemischt. Die begrenzte Zahl an Versuchen soll auch bei wenigen möglichen Aufgaben oder konstantem Zufall einen Abschluss garantieren.
4. Erhalte das Speicherformat `lernlabor-question-history-v1`, getrennt nach Fach und Klassenstufe mit höchstens 256 Einträgen. Alte und fehlerhafte Daten werden gefiltert. Schlägt das Speichern fehl, können die aktuelle Übung und die Historie im laufenden Tab weiter genutzt werden.
5. Teste mit kontrolliertem Zufall einmalige Inhalte in normalen Runden, Wiederholung bei erschöpftem Pool, Deutsch und Englisch über mehrere Runden, die gemeinsame Historie verwandter Themen, getrennte Fächer und Jahrgänge, Neuladen und Fehler im Browserspeicher. Verifiziere zusätzlich, dass die Einmaleins-Runde keinen Eintrag in diese allgemeine Historie schreibt.

## Abschluss der Umsetzung

- Führe nach jedem Abschnitt `node --test tests/integration/learning-and-gamehub.test.cjs` und die neuen gezielten Regressionstests aus. Teste bevorzugt über die fachlichen Module und die bestehenden Seiteneinstiege. Nutze die vorhandenen DOM- und Speicher-Harnesses für Web-Integrationstests.
- Starte für die Browserprüfung im Repository `python3 -m http.server 8000`. Öffne `http://localhost:8000/` und `http://localhost:8000/Lern-App/` unter derselben Adresse mit frischem Testprofil oder getrenntem Browserprofil. Prüfe die Skript-Ladefolge, Lernprofilwechsel, Bestzeiten, Münzen über beide Seiten sowie eine reguläre und eine englische Übung. Prüfe zusätzlich einen vorhandenen Spielstand mit den alten Schlüsseln.
- Gib bei der Übergabe der Umsetzung die geänderten Stellen, ausgeführten Tests und die gewählte Migration des Münzstands an. Benenne verbleibende Fehler mit Reproduktionsschritten.
