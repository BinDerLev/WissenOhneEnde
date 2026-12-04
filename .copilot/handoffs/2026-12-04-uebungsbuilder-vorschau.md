# Handoff: Übungs-Builder Vorschau

## Ziel
Die geplanten Editor-Erweiterungen für Sortierung, Mehrfachauswahl/Aktionen und Sammelimport gemeinsam umsetzen und dabei die Live-Vorschau automatisiert abdecken.

## Aktueller Stand
- Der Worktree ist nicht sauber; 9 Dateien sind geändert und `.copilot/` sowie eine weitere Dokumentationsdatei sind neu. Änderungen nicht pauschal zurücksetzen.
- Die Live-Vorschau aktualisiert sich bei Formular-`input` und `change`. Fragen hinzufügen/entfernen aktualisiert sie ebenfalls.
- Ungültige Entwurfszustände werden in der Vorschau durch einen Validierungshinweis ersetzt; gültige Eingaben rendern den aktuellen Inhalt wieder.
- Themen und Fragen lassen sich einzeln duplizieren; duplizierte Fragen werden direkt unter dem Original eingefügt.
- Die gemeinsame Antwortprüfung wird in Vorschau und Lern-App verwendet.
- Der aktive Builder-Server läuft laut Prozessliste als `node tools/exercise-builder-server.cjs` (PID 30030). Das Werkzeug `curl` ist in der Umgebung nicht verfügbar; die HTTP-Erreichbarkeit wurde in diesem Durchgang nicht zusätzlich geprüft.
- Commit-Basis der lokalen Änderung: `98b6bf3 feat: enhance exercise builder with CORS support and relative asset paths for local previews`.

## Bereits geprüfte/geänderte Dateien
- `tools/exercise-builder.js`: Live-Aktualisierung, Entwurfsvalidierung in der Vorschau, Duplizieren und bestehende Import-/Export-/CRUD-Aktionen.
- `tools/exercise-builder-model.js`: Duplizieren unabhängiger Themen-/Fragenkopien und Entwurfsvalidierung.
- `tools/exercise-builder.html`: bestehende Builder-Oberfläche; derzeit keine zusätzlichen Sortieren-, Mehrfachauswahl- oder Sammelimport-Steuerelemente erkennbar.
- `tools/exercise-builder.css`: lokale Styling-Ergänzungen.
- `tools/exercise-builder-server.cjs`: Builder-API und lokales Ausliefern der Lern-Session-Datei.
- `tests/app/exercise-builder.test.cjs`: API-CRUD, Import, CORS/Preflight und relative Assets.
- `tests/app/exercise-builder-model.test.cjs`: Entwurfsvalidierung und unabhängige Duplikate.
- `Lern-App/custom-exercises.js`: enthält aktive Nutzerdaten, mindestens „Nomen“ und „Plus und Minus bis Zwanzig“. Nicht als Testdaten ersetzen oder löschen.
- `docs/lern-app/TESTUEBUNG_PLUS_MINUS_BIS_20.md`: dokumentiert die vorgesehene Testübung.
- `docs/handoffs/UEBUNGSBUILDER_HANDOFF.md`: bereits vorhandener Gesamt-Handoff.

## Wichtige Entscheidungen
- Der Nutzerwunsch zur Testübung lautet **„Plus und Minus bis 20“**; der bestehende Katalogtitel lautet „Plus und Minus bis Zwanzig“ und enthält 8 Aufgaben.
- Die Vorschau und die Lern-App nutzen dieselbe Antwortvergleichslogik aus `Lern-App/lesson-session.js`.
- WebStorm lädt die Oberfläche über `localhost:63342`; Datenzugriffe laufen weiter über `127.0.0.1:4178`.
- `Lern-App/custom-exercises.js` ist aktiver Nutzerinhalt und muss bei allen Arbeiten geschützt werden.

## Offene Fragen oder Blocker
- Hoch-/Runter-Schaltflächen pro Aufgabe sind noch nicht umgesetzt.
- Mehrfachauswahl, gemeinsames Löschen/Duplizieren sowie die Löschen-Bestätigung mit Anzahl sind noch nicht umgesetzt.
- Sammelimport einer Aufgabe pro Zeile mit zunächst leerer richtiger Antwort ist noch nicht umgesetzt.
- Die geplanten Live-Vorschau-Interaktionen sind noch nicht über einen Browser-End-to-End-Test automatisiert.
- Browser-/Server-Importvalidierung sind getrennt implementiert und können bei zukünftigen Änderungen auseinanderlaufen.

## Geplanter nächster Auftrag
Der nächste Agent soll in einem Durchgang folgende Punkte umsetzen:

1. **Automatisierte Live-Vorschau-Tests:** Nach Formularänderungen muss der neue Inhalt sofort gerendert werden; ungültige Zwischeneingaben dürfen keinen veralteten Vorschauinhalt stehen lassen.
2. **Aufgaben sortieren:** Pro Aufgabe Hoch-/Runter-Schaltflächen anbieten. Reihenfolge muss im Entwurf erhalten bleiben und Inhalte dürfen sich nicht ändern.
3. **Mehrfachauswahl und Aktionen:** Mehrere Aufgaben auswählen und gesammelt löschen oder duplizieren. Löschen zeigt eine Bestätigung mit der ausgewählten Anzahl. Duplikate werden direkt unter ihrem jeweiligen Original eingefügt.
4. **Aufgaben gesammelt einfügen:** Text mit einer Aufgabe pro Zeile einfügen. Neue Aufgaben erhalten zunächst eine leere richtige Antwort und werden danach im Editor ergänzt.

## Verifikationen
- [x] `git status --short` und relevanter Diff geprüft.
- [x] `git diff --check`.
- [x] `node --check tools/exercise-builder.js`.
- [x] `node --check tools/exercise-builder-server.cjs`.
- [x] Gezielt 14 Tests mit `node --test tests/app/exercise-builder.test.cjs tests/app/exercise-builder-model.test.cjs tests/app/lesson-session.test.cjs tests/app/custom-exercises.test.cjs` bestanden.
- [x] Live-Vorschau nach Nutzerangabe zuvor manuell im Browser geprüft: neue Texte erscheinen, leere Antworten zeigen einen Hinweis und führen nach Ergänzung zum neuen Vorschauinhalt.
- [ ] Neue Sortier-, Auswahl-, Sammelimport- und Browser-End-to-End-Funktionen umgesetzt.
- [ ] Zusätzliche automatisierte Tests für die geplanten Funktionen ergänzt und ausgeführt.

## Nächste Schritte
1. Mit `git status --short` und dem relevanten Diff bestätigen, dass keine Änderung verloren ging oder auf aktive Nutzerdaten weist.
2. Zuerst Sortier-, Auswahl- und Sammelimport-Steuerelemente samt Datenmodellaktionen in `tools/exercise-builder.html`, `tools/exercise-builder.js` und `tools/exercise-builder-model.js` ergänzen.
3. Entsprechende Tests in `tests/app/exercise-builder-model.test.cjs` und `tests/app/exercise-builder.test.cjs` ergänzen.
4. Gezielt den Node-Testbefehl ausführen, danach `git diff --check` prüfen und die Editoraktionen manuell im Browser verifizieren.

## Hinweise für den Empfänger
- Builder starten: `node tools/exercise-builder-server.cjs`.
- Standardadresse: `http://127.0.0.1:4178/exercise-builder.html`.
- WebStorm-Vorschau: `http://localhost:63342/WissenOhneEnde/tools/exercise-builder.html`; der Node-Server muss für API-Anfragen weiterlaufen.
- Die Katalogdatei `Lern-App/custom-exercises.js` enthält aktive Nutzerdaten. Vor jeder Änderung prüfen und keine Themen ohne ausdrücklichen Auftrag löschen oder überschreiben.
