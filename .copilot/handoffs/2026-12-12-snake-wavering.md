# Handoff: Snake-Körper wabert weiterhin

## Ziel
Die Snake soll einen glatten, durchgehenden Körper statt einer kästchenförmigen Darstellung haben und sich beim Abbiegen stabil bewegen, ohne zu wabern.

## Aktueller Stand
- Die letzte Änderung zeichnet den Körper als breiten Canvas-Stroke mit runden Kappen und quadratischen Kurven an den interpolierten Segmentpositionen. Der Kopf ist rund und hat Augen.
- Der Nutzer meldet weiterhin Wabern und ist frustriert. Keine weitere Darstellungsvariante wurde nach diesem Feedback umgesetzt.
- Die aktuelle Seite `http://127.0.0.1:8765/games/snake/?preview=segments` ließ sich nach dem letzten Codewechsel nicht neu laden (`ERR_CONNECTION_REFUSED`); die Browseransicht ist daher nicht als aktuelle Validierung verwendbar.

## Bereits geprüfte/geänderte Dateien
- `games/snake/script.js`: `drawSnake()` interpoliert jedes Rastersegment unabhängig und zeichnet daraus pro Frame die Körperkurve. `performTick()` aktualisiert `prevSnake` vor dem Raster-Schritt.
- `tests/games/snake/snake.test.cjs`: Rendering-Assertions für den durchgehenden Kurven-Stroke und Bewegung der interpolierten Kopfposition.

## Wichtige Entscheidungen
- Rasterbewegung, Kollisionen und Tick-Logik sollen erhalten bleiben; das Problem liegt in der Darstellung.
- Wahrscheinliche Ursache des Waberns: Körperpunkte werden bei Richtungswechseln unabhängig interpoliert. Die Kurve wird anschließend aus diesen sich pro Frame verändernden Punkten neu aufgebaut. Das ist eine technische Hypothese aus dem aktuellen Code, noch nicht durch eine neue Animation verifiziert.
- Ein stabilerer Ansatz wäre, die Position des Kopfes entlang der tatsächlichen Bewegungsstrecke zu interpolieren und den Körper aus einem gespeicherten Bewegungspfad in festen Abständen abzuleiten. Dies muss mit Wachstum, Rasterkollisionen und engen Kurven abgeglichen werden.

## Offene Fragen oder Blocker
- Die gewünschte Form des Körpers ist klar: nicht kästchenförmig und nicht wabern. Die aktuelle Stroke-Lösung erfüllt laut Nutzer das Bewegungsziel nicht.
- Browser-Preview-Server auf Port 8765 war bei der letzten Aktualisierung nicht erreichbar. Vor einer visuellen Prüfung lokal neu starten und danach Browser-Rendering kontrollieren.

## Verifikationen
- [x] `node --test tests/games/snake/snake.test.cjs`: 6/6 bestanden nach der Änderung auf durchgehenden Körper-Stroke.
- [x] `node --check games/snake/script.js`
- [x] `git diff --check`
- [ ] Aktuelle Rendering-Änderung in einem erreichbaren Browser bei mehreren Kurven prüfen.

## Nächste Schritte
1. Preview-Server neu starten und den aktuellen Stand in einer echten Snake-Bewegung prüfen.
2. Wabern anhand eines Richtungswechsels reproduzieren; nicht nur ein statisches L-Layout betrachten.
3. Falls bestätigt, Animation auf einen gespeicherten Weg/Trail mit festen Abständen umstellen, gezielte Tests für eine Kurve ergänzen und anschließend erneut visuell validieren.

## Hinweise für den Empfänger
- `git status --short` zeigte `games/snake/script.js` und `tests/games/snake/snake.test.cjs` als geändert sowie `scripts/__pycache__/` und `tests/scripts/__pycache__/` als untracked. Die beiden Cache-Verzeichnisse nicht verändern oder entfernen; sie können aus paralleler Arbeit stammen.
- Die bestehenden Snake-Änderungen sind uncommitted. Vor jeder weiteren Bearbeitung den Diff prüfen und fremde Änderungen erhalten.
