# Übergabe zur neuen Ordnerstruktur

Die zwölf Spielordner kommen unter `games/`. Jedes Spiel behält seinen eigenen Einstieg, seine Assets und seine vorhandenen Tests. Die GameHub-Startseite bleibt unter der bisherigen Projekt-URL erreichbar. Der Umbau umfasst die Ordner, ihre Verweise und die Kompatibilität mit bestehenden Browserdaten und Direktlinks.

## Befunde

- Zwölf Spielseiten liegen im Projektstamm. Der GameHub-Katalog in [script.js](../../gamehub/script.js) listet elf davon. [Merge Garden](../../games/merge-garden/index.html) hat eine eigene Spielseite und hängt ebenfalls an der gemeinsamen Rundenlogik.
- Breakout ist auf zwei Ordner verteilt. [Brick-Bracker](../../games/breakout/index.html) enthält das Spiel, `breakout_game/` enthält nur sein Logo. Katalogbild und Favicon verweisen beide auf dieses Logo.
- Der GameHub speichert Spielpfade als Identität in `gamehub-favorites-v1` und `gamehub-progress-v1`. Sobald die Katalogpfade wechseln, filtern die vorhandenen Leser alte Favoriten, Verlaufseinträge und Zähler pro Spiel aus.
- Die Bedienungsanleitung liegt unter dem Tippfehler `Bedinnugsanleitung/` und lädt ihre Bilder aus einem zweiten Stammordner. Die beiden relativen Links in der [README](../../README.md) zeigen auf eine Datei im Projektstamm, die dort fehlt.
- [learning-and-gamehub.test.cjs](../../tests/integration/learning-and-gamehub.test.cjs) prüft neben der Lern-App auch den GameHub, Münzen, Katalogpfade und das gemeinsame Runden-Skript. Ein Name wie `tests/integration/learning-and-gamehub.test.cjs` bildet den tatsächlichen Umfang besser ab.

## Zielstruktur

```text
WissenOhneEnde/
├── index.html                       # Öffentliche GameHub-Startseite
├── gamehub/
│   ├── script.js
│   └── style.css
├── games/
│   ├── shared/
│   │   ├── game-round-session.js
│   │   └── gamehub-nav.css
│   ├── 2048/
│   ├── asteroids/
│   ├── breakout/
│   ├── chess/
│   ├── gefangen-unter-wasser/
│   ├── memory/
│   ├── merge-garden/
│   ├── neon-runner/
│   ├── sky-stack/
│   ├── snake/
│   ├── tictactoe-connect4/
│   └── tower-defense/
├── shared/
│   └── coins.js                     # Lern-App und GameHub
├── Lern-App/
├── scripts/                         # Lokale Werkzeuge
├── tests/
│   ├── app/                          # Lern-App-Tests
│   ├── games/                        # Nach Spiel gruppierte Tests
│   ├── integration/                  # App- und GameHub-Integration
│   └── scripts/                      # Tests lokaler Werkzeuge
├── docs/
│   ├── bedienungsanleitung/          # index.html, CSS und Screenshots
│   ├── design/                       # Logo-Prompts
│   └── handoffs/                     # Architektur-Übergaben und dieser Plan
└── README.md
```

Die 13 ursprünglich vorgesehenen Weiterleitungsordner wurden beim anschließenden Aufräumen aus dem Projektstamm entfernt. Alte Direktlinks zu Spielen und zur Anleitung benötigen nach der Veröffentlichung die neuen Adressen. Gespeicherte Favoriten und Spielverläufe werden weiterhin anhand der alten Pfade erkannt.

## Ursprünglicher Umsetzungsplan

1. **Vor dem Verschieben Spiel-IDs von URLs lösen.** Im Katalog eine feste ID pro Spiel ergänzen, zum Beispiel `breakout` für `Brick-Bracker/index.html`. Eine Zuordnung der alten Pfade zu den IDs pflegen. `readFavorites` und `readProgress` sollen bestehende Pfade und neue IDs lesen können. Innerhalb des GameHubs IDs für Favoriten, Verlauf, Startzählung und Erfolge verwenden. Links aus dem aktuellen Katalog erzeugen. Bei regulären Speicherungen das normalisierte Format unter den bestehenden Schlüsseln schreiben. Gemischte Daten deduplizieren, Verlaufsreihenfolge erhalten und bei zwei Zählern für dasselbe Spiel den höheren gültigen Zähler sowie den jüngsten gültigen Zeitstempel übernehmen. Für Gesamtstarts, Münzstand, Lernprofile und Highscores die bestehenden Speicherschlüssel verwenden.
2. **Spiele samt Assets und Tests umziehen.** Alle zwölf Ordner gemäß Zielbaum verschieben. `Brick-Bracker/` und `breakout_game/logo.png` in `games/breakout/` zusammenführen. `merge_garden/` wird zu `games/merge-garden/`, weiterhin über seine Direktadresse erreichbar. Die elf bestehenden Katalogkarten aktualisieren. Kataloggrafiken, Favicons, relative Asset-Pfade und die Rekorddefinitionen auf alte URLs prüfen. Eine Aufnahme von Merge Garden in den Katalog wäre eine eigene Produktentscheidung.
3. **Hin- und Rückwege reparieren.** In den Spielseiten auf `../shared/game-round-session.js` und `../shared/gamehub-nav.css` verweisen. Den Zurück-Link auf `../../index.html` setzen. Für die automatische Rückkehr im Runden-Skript denselben Link als Ziel verwenden. JS-Ladereihenfolge beibehalten. Am neuen Pfad und über die bisherigen Direktlinks testen, dass Ende und Neustart einer Runde korrekt funktionieren. Für alte Spielseiten jeweils eine relative HTML-Weiterleitung mit anklickbarem Ersatzlink vorsehen. Das gilt auch für Merge Garden. Die Weiterleitung soll den Zielpfad direkt öffnen.
4. **GameHub, Anleitung und Tests im Stamm aufräumen.** In `index.html` die neuen Pfade zu `gamehub/` und `shared/coins.js` eintragen. Den Münz-Skriptpfad in der Lern-App mitziehen. Anleitung samt CSS und vier Screenshots unter `docs/bedienungsanleitung/` bündeln und den alten Hilfe-Pfad als Weiterleitung bedienen. Beide README-Links und beide Navigationslinks zur Anleitung anpassen. Die Architektur-Übergaben und Logo-Prompts nach `docs/` ziehen und ihre relativen Links reparieren. Beim Verschieben des Integrationstests die Basis für Dateizugriffe, die Pfade der geladenen Module und die Befehle in der Doku aktualisieren. In den Spieltests besonders den Breakout-Test prüfen, der das Runden-Skript über einen relativen Dateipfad liest.
5. **Lern-App und Audio-Ordner in einem eigenen Umbau betrachten.** Den veröffentlichten Pfad `Lern-App/` für diese Änderung beibehalten. Audio-Skripte, Review-Server, Manifest und Medien verwenden diesen Pfad gemeinsam. Fachliche Dokumentation und Wireframes liegen unter `docs/lern-app/`; sämtliche Tests sind zentral unter `tests/` nach App, Spiel, Integration und Skript gruppiert.

## Abnahme

- Der Ausgangsstand hatte 85 erfolgreiche Prüfungen mit `node test_curriculum.js` und 57 bestandene Tests mit `node --test */tests/*.test.cjs`. Nach dem Umzug aus dem Projektstamm `node --test tests` und `git diff --check` ausführen.
- Die vorhandenen Integrationsprüfungen auf die neuen Pfade umstellen. Einen Regressionstest mit echten Altformaten aus dem Browser ergänzen. Favoriten, Gesamtstarts, Zähler pro Spiel und „Zuletzt gespielt“ müssen nach dem Laden sichtbar sein. Auch gemischte alte und neue Einträge und erneutes Laden nach einer Speicherung prüfen. Bestehende Münz- und Highscore-Prüfungen weiter ausführen.
- Die Seite lokal aus dem Elternordner servieren und über `/WissenOhneEnde/` öffnen. Damit lässt sich der in der README dokumentierte GitHub-Pages-Unterpfad abbilden. Alle elf Katalogkarten mit Bild, die zwölf Spielseiten, alte Direktlinks und Bilder der Anleitung auf fehlende Dateien prüfen. Als Ablauf Lernrunde abschließen, eine Münze erhalten, ein Spiel aus dem Katalog starten und nach Rundenende zum GameHub zurückkehren. Den manuellen Zurück-Link separat testen.
- Die Verschiebungen und die Pfadanpassungen gemeinsam ausliefern. Im PR die getesteten Abläufe und die für alte Links eingerichteten Weiterleitungen nennen.
