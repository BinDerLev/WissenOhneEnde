# Übergabe für die Nachbesserung des LernLabor-Refactorings

Arbeite auf der bereits vorhandenen Umsetzung weiter. Die erste [Übergabedatei](ARCHITEKTUR_HANDOFF.md) enthält die fachlichen Regeln. Hier stehen die Befunde aus der Prüfung und die Abnahme für die Korrekturen. Priorität hat die Münzbuchung, danach folgen die Bestzeitanzeige, die Einmaleins-Umplanung und die Tests zur Zeitmessung.

## Arbeitsstand

- Die drei neuen Module `coins.js`, `Lern-App/multiplication.js` und `Lern-App/questions.js` lagen bei der Prüfung zusammen mit Änderungen an den Seiteneinstiegen und Tests im Arbeitsbaum auf Basis von `ba10490`. Prüfe `git status --short` vor dem Bearbeiten und übernimm die vorhandene Arbeit in den aktuellen Stand.
- `node --test tests/integration/learning-and-gamehub.test.cjs` lief bei der Prüfung mit 65 erfolgreichen Tests durch. Die folgenden Befunde wurden zusätzlich mit gezielten Proben im vorhandenen Node-Harness geprüft. Lass die bestehende Testabdeckung erhalten und ergänze die fehlenden Fälle.
- Die Dateiverweise führen zur jeweiligen Datei. Verwende die genannten Funktionsnamen zur Orientierung, falls sich die Zeilen verschoben haben.

## 1. Münzbuchung bei Speicherfehlern korrigieren

In [coins.js](../../shared/coins.js) bevorzugt `readBalance` den Wert aus `gamehub-plays-left`. `writeBalance` meldet den Erfolg dagegen anhand des Schreibens von `gamehub-coin-balance`. Beide Entscheidungen müssen dieselbe maßgebliche Buchung verwenden.

| Reproduktion mit Startstand 3 | Beobachtetes Ergebnis | Erwartetes Ergebnis |
| --- | --- | --- |
| `gamehub-plays-left` lässt sich beim Abbuchen nicht schreiben | Abbuchung meldet Erfolg und liefert 2. Der nächste Lesezugriff liefert 3. | Wenn dieser Schlüssel maßgeblich ist, schlägt die Abbuchung fehl. Der Stand bleibt 3 und das Spiel startet nicht. |
| `gamehub-coin-balance` lässt sich beim Abbuchen nicht schreiben | Abbuchung meldet einen Fehler. Der nächste Lesezugriff liefert trotzdem 2. | Wenn dieser Schlüssel ein Kompatibilitätswert ist, bleibt die erfolgreiche Abbuchung bestehen. Der maßgebliche Stand bleibt 2. |

### Umsetzung

1. Verwende `gamehub-plays-left` als maßgeblichen Stand für Lesezugriffe und neue Buchungen. Das erhält die Migrationsregel mit geringem Aufwand. Wenn der Schlüssel fehlt oder einen ungültigen Wert enthält, kann ein gültiger alter Wert aus `gamehub-coin-balance` den Ausgangsstand liefern. Ein gespeichertes `0` ist gültig und hat Vorrang. Akzeptiere nur vollständige, nichtnegative sichere Ganzzahlen. Bei einem Lesezugriffsfehler auf den maßgeblichen Schlüssel ist der Stand unbekannt. Die Buchung muss dann ausfallen, damit ein möglicherweise veralteter Ersatzwert keinen Zustand überschreibt.
2. Schreibe bei jeder Buchung zuerst den maßgeblichen Stand. Falls das fehlschlägt, brich die Buchung vor weiteren Schreibzugriffen ab. Halte nach erfolgreicher Buchung `gamehub-coin-balance` und `gamehub-lern-app-unlocked` als abgeleitete Werte aktuell. Ein Fehler bei einem dieser Werte lässt die bereits gespeicherte Buchung bestehen. Melde das über die vorhandenen Fehlerpfade, soweit es für Anzeige oder Bedienung nötig ist.
3. Passe `handleGameLaunch` in [script.js](../../gamehub/script.js) an. Der Klick entscheidet anhand des Ergebnisses der aktuellen Abbuchung, ob das Spiel erfasst und gestartet wird. Bei gescheiterter Abbuchung bleibt der Stand erhalten. Ungeschützte Schreibzugriffe auf Kompatibilitätsschlüssel dürfen die Fehlerbehandlung oder Navigation nicht abbrechen. Erhalte den bestehenden Ablauf beim letzten Spiel.
4. Passe `finishLesson` in [Lern-App/script.js](../../Lern-App/script.js) an. Im aktuellen Stand zeigt der Abschluss selbst nach einem gemeldeten Fehler „+1 Münze für die Spiele!“. Zeige die Münzgutschrift samt „+1“ nur bei erfolgreicher Buchung. Der Lernabschluss und die vorhandene Fehlermeldung sollen bei einer gescheiterten Gutschrift weiterhin sichtbar sein. Erneutes Abspielen der Feier darf keine Buchung auslösen.

### Abnahme

- Reproduziere beide Fehlerfälle aus der Tabelle mit einem Speicher, der gezielt Schreibzugriffe auf einzelne Schlüssel verweigert. Prüfe Rückgabewert, nächsten Lesezugriff, erneutes Öffnen beider Seiten und das Verhalten beim Spielstart. Teste dieselben Fehlerarten bei der Gutschrift.
- Prüfe den Normalfall mit gemeinsamem Browserspeicher. Drei Münzen, ein Spiel, gewöhnlichen Lernfortschritt speichern, GameHub neu öffnen. Es bleiben zwei Münzen. Prüfe außerdem, dass ein erneuter Abschlussaufruf oder eine wiederholte Animation keine zweite Gutschrift erzeugt.
- Prüfe alte Stände mit nur einem Schlüssel, widersprüchliche Stände einschließlich `0` und fehlerhafte Werte wie `3abc`, `2.5` und negative Zahlen. Prüfe gesperrte Speicherzugriffe und die letzte Münze.

## 2. Falsche Bestzeitmeldung korrigieren

`recordMultiplicationAttempt` in [Lern-App/script.js](../../Lern-App/script.js) zeigt aktuell „Neue Bestzeit“ für jede richtige, selbstständig gelöste und gemessene Antwort. Die gespeicherte Bestzeit kann dabei korrekt bleiben. Reproduktion aus dem Review: Ein Versuch mit 2 Sekunden und danach ein Versuch mit 9 Sekunden. Gespeichert bleiben 2 Sekunden, die Ansicht meldet aber „Neue Bestzeit: 9 s“.

- Verwende `outcome.best` aus `LernMultiplication.recordAttempt` für Text und Zeitwert. Nur `first` und `improved` ergeben eine neue Bestzeitmeldung. Eine schnellere Folgezeit nach einem bestehenden Rekord setzt wie bisher das Kennzeichen für die Feier. Halte die reguläre Bestzeitanzeige stabil, wenn eine Antwort gleich schnell oder langsamer war.
- Teste bei derselben Aufgabe eine erste Zeit von 2 Sekunden, eine langsamere von 9 Sekunden, eine gleich schnelle von 2 Sekunden und eine Verbesserung auf 1,5 Sekunden. Prüfe jeweils Anzeige und gespeicherten Wert. Ergänze mindestens einen unterstützten Versuch, der keine Bestzeit verändern darf.

## 3. Umplanung tatsächlich aus dem Einmaleins-Modul aufrufen

In [Lern-App/multiplication.js](../../Lern-App/multiplication.js) existiert `replan`. `saveActiveProfile` in [Lern-App/script.js](../../Lern-App/script.js) verwendet die Funktion bisher nicht. Auch die Auswahl einer Aufwärmaufgabe nach zwei Fehlern liegt noch in `nextQuestion`.

- Rufe beim Profilwechsel `LernMultiplication.replan` auf und wende das Ergebnis in der Übungssteuerung an. Verwende die bestehende Funktion als Ausgangspunkt. Bereits beantwortete Aufgaben und eine laufende Korrektur nach einem falschen Erstversuch bleiben erhalten. Eine aktuelle unbeantwortete Aufgabe darf neu ausgewählt werden. Die Übungssteuerung bleibt zuständig für das Aktualisieren der Ansicht. Achte darauf, dass eine neu ausgewählte Aufgabe ihren eigenen Timer erhält.
- Führe die fachliche Entscheidung über eine vorgezogene Aufwärmaufgabe in das Einmaleins-Modul. Die Übungssteuerung bleibt für den Positionswechsel und das Anzeigen der nächsten Aufgabe zuständig. Bei zwei aufeinanderfolgenden falschen Erstversuchen darf eine spätere geeignete Aufwärmaufgabe vorgezogen werden, sofern sie in der Vorrunde fehlte. Erhalte Rundengröße, bisherige Ausschlüsse und Verhalten bei fehlenden Kandidaten.
- Teste zwei Profile mit kontrollierter Aufgabenwahl. Wechsle vor dem ersten Versuch, nach einem falschen Erstversuch vor der Korrektur und nach einer gelösten Aufgabe. Prüfe die Zuordnung der Versuche zum Profil und den erhaltenen Aufgabenabschnitt. Teste die Aufwärmregel mit geeignetem Kandidaten, einem Kandidaten aus der Vorrunde und ohne geeigneten Kandidaten.

## 4. Zeitmessung über den Übungsablauf absichern

In [learning-and-gamehub.test.cjs](../../tests/integration/learning-and-gamehub.test.cjs) heißt ein Test `tips and revealed solutions interrupt the measurement`. Er übergibt der Zeitsteuerung zweimal `true` und prüft, dass die Messung weiterläuft. Der Name beschreibt daher keinen geprüften Ablauf.

- Ersetze ihn durch Tests mit kontrollierter Zeit. Beispiel: Aufgabe bei 1.000 ms anzeigen, Tipp bei 2.000 ms öffnen, bei 5.000 ms zur Aufgabe zurückkehren und bei 6.000 ms antworten. Erfasst werden 2.000 ms aktive Zeit und ein unterstützter Erstversuch. Dieser Versuch verändert Median, Bestzeit und Durchschnitt nicht.
- Prüfe außerdem die Lösungsanzeige vor jedem Antwortversuch. Sie ergibt einen unterstützten, falschen Erstversuch ohne Messwert und lässt beim späteren Weitergehen keinen zweiten Versuch entstehen. Prüfe das Pausieren und Fortsetzen beim Hintergrund-Tab und beim offenen Profil-Dialog.
- Teste den tatsächlichen Übungsablauf über die vorhandenen Browser-Harnesses. Die Ansicht meldet Sichtbarkeit, Tipp und Lösung. Nutze die vorhandenen Timer-Funktionen des Einmaleins-Moduls für Zustandsänderungen, soweit das für diesen Ablauf passt.

## Fertigmeldung

Führe am Ende `node --test tests/integration/learning-and-gamehub.test.cjs` und `git diff --check` aus. Prüfe im Browser, wenn verfügbar, die Münzzählung über beide Seiten, Lernprofilwechsel und Bestzeitanzeige. Nenne in der Fertigmeldung die maßgebliche Münzquelle, die bestandenen Regressionstests und gegebenenfalls ausstehende Browserprüfungen.
