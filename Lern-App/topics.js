// Die Themen und Aufgabenauswahl folgen einer didaktischen Einteilung nach den
// NRW-Lehrplänen für die Grundschule (2021) und die Erprobungsstufe (2019).
function defineTopics(subject, byGrade) {
  return Object.fromEntries(Object.entries(byGrade).map(([grade, topics]) => [
    grade,
    topics.map(topic => ({ ...topic, id: `${subject}:${grade}:${topic.id}`, subject, grade: Number(grade) }))
  ]));
}

const curriculum = defineTopics("math", {
  1: [
    { id: "plus-minus", title: "Plus und Minus bis 20", skill: "add", icon: "+", description: "Zahlen geschickt zusammenzählen und abziehen.", explanation: "Beim Plusrechnen gehst du vorwärts. Beim Minusrechnen gehst du zurück. Ein Rechenstrich kann dir helfen: Starte bei der ersten Zahl und springe so viele Schritte, wie die zweite Zahl angibt.", difficulty: "easy" },
    { id: "numbers-and-sets", title: "Zahlen und Mengen", skill: "compare", icon: "≷", description: "Zahlen ordnen und fehlende Zahlen finden.", explanation: "Zahlen haben eine feste Reihenfolge. Auf dem Zahlenstrahl liegen größere Zahlen weiter rechts. Zähle in gleichen Schritten weiter, um Lücken zu füllen.", difficulty: "easy" },
    { id: "shapes", title: "Formen entdecken", skill: "shapes", icon: "◇", description: "Einfache Formen und ihre Eigenschaften kennenlernen.", explanation: "Ein Dreieck hat 3 Ecken, ein Viereck 4. Ein Rechteck hat 4 Ecken und gegenüberliegende Seiten sind gleich lang.", difficulty: "easy" },
    { id: "double-half", title: "Verdoppeln und Halbieren", skill: "add", mode: "double-half", icon: "½", description: "Zahlen verdoppeln und in gleiche Teile teilen.", explanation: "Verdoppeln heißt, eine Zahl zweimal zu nehmen. Halbieren bedeutet, sie in zwei gleich große Teile zu teilen.", difficulty: "easy" },
    { id: "sequences", title: "Zahlenfolgen", skill: "compare", icon: "→", description: "Muster erkennen und Zahlenfolgen fortsetzen.", explanation: "Finde heraus, wie sich die Zahlen verändern. Dann führst du dasselbe Muster weiter.", difficulty: "easy" },
    { id: "corners-and-sides", title: "Ecken und Seiten", skill: "shapes", icon: "●", description: "Ecken und Seiten einfacher Formen bestimmen.", explanation: "Dreiecke, Vierecke und Fünfecke haben unterschiedlich viele Ecken und Seiten.", difficulty: "easy" },
    { id: "number-puzzles", title: "Zahlenrätsel", skill: "compare", icon: "→", description: "Kleine Rätsel mit Zahlenfolgen und Lücken lösen.", explanation: "Finde das Muster und setze die Reihe fort. Nutze Zählen oder Rechenregeln.", difficulty: "easy" },
    { id: "polygons", title: "Vielecke untersuchen", skill: "shapes", icon: "◇", description: "Ecken und Seiten von Vielecken zählen.", explanation: "Zähle die Ecken und Seiten. Ein Dreieck hat drei, ein Viereck vier.", difficulty: "easy" },
    { id: "complement", title: "Zehnerfreunde", skill: "add", mode: "complement", icon: "+", description: "Zahlen finden, die zusammen zehn ergeben.", explanation: "Ergänze jede Zahl bis zehn. Zerlege dafür die Zahlen in passende Teile.", difficulty: "easy" },
    { id: "number-compare", title: "Größer oder kleiner?", skill: "compare", mode: "number-compare", icon: "≷", description: "Zahlen bis 20 vergleichen und ordnen.", explanation: "Vergleiche die Zahlen und achte darauf, welche auf dem Zahlenstrahl weiter rechts liegt.", difficulty: "easy" },
    { id: "data", title: "Daten und Häufigkeiten", skill: "add", mode: "data", icon: "▥", description: "Angaben aus einer kleinen Erhebung lesen und vergleichen.", explanation: "Lies die Anzahlen ab. Für die Gesamtzahl addierst du die Werte; für den Unterschied subtrahierst du.", difficulty: "easy" },
  ],
  2: [
    { id: "addition-subtraction", title: "Rechnen bis 100", skill: "add", icon: "+", description: "Plus und Minus mit größeren Zahlen üben.", explanation: "Rechne am besten erst die Zehner und dann die Einer. Bei 34 + 25 rechnest du 30 + 20 und 4 + 5. Danach addierst du die Ergebnisse.", difficulty: "easy" },
    { id: "multiplication-division", title: "Malnehmen und Teilen", skill: "multiply", icon: "×", description: "Die ersten Malaufgaben und das Teilen verstehen.", explanation: "Multiplizieren bedeutet, gleich große Gruppen zusammenzuzählen. 4 · 3 heißt zum Beispiel: vier Gruppen mit je drei Dingen. Teilen verteilt eine Menge gleichmäßig.", difficulty: "easy" },
    { id: "time", title: "Uhrzeit und Zeitspannen", skill: "money", mode: "time", icon: "◷", description: "Volle Stunden und Zeitspannen bestimmen.", explanation: "Eine Stunde hat 60 Minuten. Zähle die Stunden vom Beginn bis zum Ende.", difficulty: "easy" },
    { id: "sequences", title: "Zahlenfolgen bis 100", skill: "compare", icon: "→", description: "Regelmäßige Zahlenmuster entdecken.", explanation: "Vergleiche benachbarte Zahlen und bestimme den Schritt, der sich wiederholt.", difficulty: "easy" },
    { id: "double-half", title: "Verdoppeln und Halbieren", skill: "add", mode: "double-half", icon: "½", description: "Zahlen bis 100 geschickt verdoppeln und halbieren.", explanation: "Beim Verdoppeln addierst du eine Zahl zu sich selbst. Beim Halbieren teilst du sie durch zwei.", difficulty: "easy" },
    { id: "multiplication-intro", title: "Einmaleins vorbereiten", skill: "multiply", icon: "×", description: "Gleich große Gruppen zusammenfassen.", explanation: "Wiederholte Plusaufgaben kannst du als Malaufgabe schreiben: drei Gruppen mit vier Dingen sind 3 × 4.", difficulty: "easy" },
    { id: "coins", title: "Münzen zählen", skill: "money", mode: "coins", icon: "€", description: "Kleine Aufgaben mit Euro und Cent rechnen.", explanation: "Rechne Preise zusammen und löse kleine Wechselgeldaufgaben.", difficulty: "easy" },
    { id: "missing-number", title: "Fehlende Zahlen", skill: "add", mode: "missing", icon: "+", description: "Die fehlende Zahl einer Plusaufgabe finden.", explanation: "Überlege, wie viel bis zum Ergebnis fehlt. Die Umkehraufgabe hilft.", difficulty: "easy" },
    { id: "multiplication-series", title: "Malaufgaben mit Reihen", skill: "multiply", icon: "×", description: "Kleine Malaufgaben mit wiederholtem Zählen lösen.", explanation: "Zähle in gleichen Schritten weiter, um Gruppen mit derselben Anzahl zu berechnen.", difficulty: "easy" },
    { id: "lengths", title: "Längen umrechnen", skill: "units", icon: "↔", description: "Zwischen ganzen Metern und Zentimetern umrechnen.", explanation: "Ein Meter sind 100 Zentimeter. Von Metern zu Zentimetern multiplizierst du mit 100; zurück teilst du durch 100.", difficulty: "easy" },
    { id: "data", title: "Daten und Häufigkeiten", skill: "add", mode: "data", icon: "▥", description: "Angaben aus einer kleinen Erhebung lesen und vergleichen.", explanation: "Lies die Anzahlen ab. Für die Gesamtzahl addierst du die Werte; für den Unterschied subtrahierst du.", difficulty: "easy" },
  ],
  3: [
    { id: "multiplication", title: "Das Einmaleins", skill: "multiply", icon: "×", description: "Malaufgaben sicher lösen und nutzen.", explanation: "Beim Malnehmen hilft die Tauschaufgabe: 3 · 7 ist genauso viel wie 7 · 3. Wenn du eine Aufgabe kennst, kannst du oft auch die passende Geteiltaufgabe lösen.", difficulty: "easy" },
    { id: "written-addition", title: "Schriftlich addieren", skill: "add", operation: "add", icon: "＋", description: "Größere Zahlen ordentlich zusammenzählen.", explanation: "Schreibe Einer unter Einer und Zehner unter Zehner. Addiere von rechts nach links. Wenn eine Spalte mehr als 9 ergibt, überträgst du den Zehner in die nächste Spalte.", difficulty: "hard" },
    { id: "fractions", title: "Brüche kennenlernen", skill: "fractions", icon: "½", description: "Einfache Bruchteile von Mengen bestimmen.", explanation: "Der Nenner zeigt, in wie viele gleich große Teile das Ganze geteilt wird. Der Zähler sagt, wie viele dieser Teile du nimmst. Ein Viertel von 20 bedeutet also 20 geteilt durch 4.", difficulty: "easy" },
    { id: "written-subtraction", title: "Schriftlich subtrahieren", skill: "add", operation: "subtract", icon: "−", description: "Größere Zahlen sicher voneinander abziehen.", explanation: "Schreibe gleiche Stellenwerte untereinander und rechne von rechts nach links.", difficulty: "hard" },
    { id: "perimeter", title: "Umfang entdecken", skill: "geometry", measure: "perimeter", icon: "□", description: "Die Seitenlängen einfacher Rechtecke zusammenzählen.", explanation: "Der Umfang ist die Länge des Weges einmal außen um eine Form herum.", difficulty: "hard" },
    { id: "money-problems", title: "Sachaufgaben mit Geld", skill: "money", icon: "€", description: "Preise und Gesamtbeträge berechnen.", explanation: "Multipliziere den Preis eines Gegenstands mit der Anzahl der Gegenstände.", difficulty: "easy" },
    { id: "multiplication-practice", title: "Einmaleins‑Training", skill: "multiply", icon: "×", description: "Übe alle Reihen im Mix.", explanation: "In jeder Runde kommen vertraute und knifflige Malaufgaben vor. Aufgaben, bei denen du Hilfe brauchst, tauchen später wieder auf.", difficulty: "easy" },
    { id: "word-problems", title: "Sachtextaufgaben", skill: "money", wordProblems: true, icon: "€", description: "Alltagsaufgaben lesen und passende Rechenwege finden.", explanation: "Lies die Aufgabe genau. Was ist gegeben, was wird gesucht? Entscheide dann, ob du plus, minus, mal oder geteilt rechnest.", difficulty: "easy" },
    { id: "mental-math", title: "Kopfrechnen bis 100", skill: "add", maxNumber: 100, icon: "+", description: "Plus- und Minusaufgaben im Kopf lösen.", explanation: "Zerlege Zahlen in Zehner und Einer und rechne Schritt für Schritt.", difficulty: "easy" },
    { id: "division", title: "Teilen ohne Rest", skill: "fractions", mode: "division", icon: "½", description: "Mengen gleichmäßig aufteilen.", explanation: "Nutze die passende Malaufgabe als Probe für deine Geteiltaufgabe.", difficulty: "easy" },
    { id: "data", title: "Daten und Häufigkeiten", skill: "add", mode: "data", icon: "▥", description: "Angaben aus einer kleinen Erhebung lesen und vergleichen.", explanation: "Lies die Anzahlen ab. Für die Gesamtzahl addierst du die Werte; für den Unterschied subtrahierst du.", difficulty: "easy" },
  ],
  4: [
    { id: "written-multiplication", title: "Schriftlich multiplizieren", skill: "multiply", written: true, icon: "×", description: "Malaufgaben mit größeren Zahlen rechnen.", explanation: "Zerlege eine Zahl in Einer, Zehner und Hunderter oder rechne schriftlich Stelle für Stelle. Prüfe dein Ergebnis, indem du grob überschlägst.", difficulty: "hard" },
    { id: "money-addition", title: "Geldbeträge addieren", skill: "decimal", moneyContext: true, icon: ",", description: "Einfache Geldbeträge in Euro addieren.", explanation: "Stelle die Kommas untereinander. Zehn Cent sind 0,10 Euro.", difficulty: "easy" },
    { id: "perimeter-area", title: "Umfang und Fläche", skill: "geometry", icon: "□", description: "Umfang und Fläche von Rechtecken berechnen.", explanation: "Der Umfang ist die Strecke einmal außen herum: alle Seiten addieren. Die Fläche eines Rechtecks berechnest du mit Länge mal Breite.", difficulty: "hard" },
    { id: "written-addition", title: "Schriftlich addieren", skill: "add", operation: "add", icon: "＋", description: "Mehrstellige Zahlen addieren und überschlagen.", explanation: "Addiere von rechts nach links und übertrage Zehner in die nächste Spalte.", difficulty: "hard" },
    { id: "lengths", title: "Längen umrechnen", skill: "units", icon: "↔", description: "Meter und Zentimeter sicher ineinander umwandeln.", explanation: "Ein Meter sind 100 Zentimeter. Multipliziere mit 100, um Meter in Zentimeter umzuwandeln.", difficulty: "easy" },
    { id: "fraction-of-amount", title: "Bruchteile bestimmen", skill: "fractions", icon: "¼", description: "Einfache Bruchteile von Zahlen und Mengen berechnen.", explanation: "Teile die Menge durch den Nenner und multipliziere das Ergebnis mit dem Zähler.", difficulty: "easy" },
    { id: "money-subtraction", title: "Geldbeträge subtrahieren", skill: "decimal", moneyContext: true, operation: "subtract", icon: ",", description: "Differenzen zwischen Geldbeträgen berechnen.", explanation: "Stelle die Kommas untereinander und ziehe den kleineren Betrag vom größeren ab.", difficulty: "easy" },
    { id: "meters-centimeters", title: "Meter und Zentimeter umrechnen", skill: "units", icon: "m", description: "Ganze Meter in Zentimeter und zurück umwandeln.", explanation: "Ein Meter sind 100 Zentimeter. Von Metern zu Zentimetern multiplizierst du mit 100; zurück teilst du durch 100.", difficulty: "easy" },
    { id: "fraction-compare", title: "Brüche ordnen", skill: "fractions", mode: "fraction-compare", icon: "¼", description: "Einfache Brüche vergleichen und sortieren.", explanation: "Bei gleich großen Ganzen zeigt ein größerer Zähler mehr Teile an, wenn die Nenner gleich sind.", difficulty: "easy" },
    { id: "multiplication-practice", title: "Einmaleins im Kopf", skill: "multiply", icon: "×", description: "Malaufgaben sicher aus dem Kopf lösen.", explanation: "Nutze bekannte Reihen und Tauschaufgaben, um neue Ergebnisse zu finden.", difficulty: "easy" },
    { id: "data", title: "Daten und Häufigkeiten", skill: "add", mode: "data", icon: "▥", description: "Angaben aus einer kleinen Erhebung lesen und vergleichen.", explanation: "Lies die Anzahlen ab. Für die Gesamtzahl addierst du die Werte; für den Unterschied subtrahierst du.", difficulty: "easy" },
    { id: "division", title: "Teilen durch einstellige Zahlen", skill: "multiply", mode: "division", icon: "÷", description: "Mehrstellige Zahlen ohne Rest durch einstellige Zahlen teilen.", explanation: "Teile schrittweise. Prüfe mit der Multiplikation, ob dein Ergebnis stimmt.", difficulty: "hard" },
  ],
  5: [
    { id: "natural-numbers", title: "Natürliche Zahlen", skill: "add", icon: "＋", description: "Mit großen Zahlen sicher rechnen.", explanation: "Beim schriftlichen Rechnen stehen gleiche Stellenwerte untereinander. Überschlage vorher, damit du merkst, ob dein Ergebnis ungefähr passen kann.", difficulty: "easy" },
    { id: "fractions", title: "Brüche verstehen", skill: "fractions", icon: "¾", description: "Bruchteile berechnen und Brüche vergleichen.", explanation: "Um einen Bruchteil einer Zahl zu finden, teilst du zuerst durch den Nenner und multiplizierst dann mit dem Zähler. Beispiel: 3/4 von 20 = 20 : 4 · 3.", difficulty: "hard" },
    { id: "units", title: "Einheiten umrechnen", skill: "units", icon: "↔", description: "Längen- und Maßeinheiten umwandeln.", explanation: "1 Meter sind 100 Zentimeter. Beim Umwandeln in eine kleinere Einheit wird die Zahl größer; in eine größere Einheit wird sie kleiner.", difficulty: "easy" },
    { id: "decimal-addition", title: "Dezimalzahlen addieren", skill: "decimal", icon: ",", description: "Kommazahlen mit einer Nachkommastelle addieren.", explanation: "Stelle die Kommas untereinander und addiere die Zahlen wie gewohnt.", difficulty: "easy" },
    { id: "area", title: "Flächen berechnen", skill: "geometry", measure: "area", icon: "□", description: "Flächeninhalte von Rechtecken bestimmen.", explanation: "Die Fläche eines Rechtecks ist Länge mal Breite. Die Einheit wird dabei quadriert.", difficulty: "hard" },
    { id: "data", title: "Daten auswerten", skill: "percent", mode: "data", icon: "%", description: "Häufigkeiten aus einer kleinen Erhebung auswerten.", explanation: "Lies die Angaben genau. Addiere Häufigkeiten für die Gesamtzahl oder vergleiche sie durch Subtraktion.", difficulty: "easy" },
    { id: "fraction-applications", title: "Bruchteile anwenden", skill: "fractions", icon: "½", description: "Brüche in Sachaufgaben verwenden.", explanation: "Berechne Teile einer Menge und setze Brüche in Kontextaufgaben um.", difficulty: "easy" },
    { id: "division", title: "Teilen und prüfen", skill: "percent", mode: "division", icon: "%", description: "Größere Zahlen durch einstellige Zahlen teilen.", explanation: "Teile schrittweise und prüfe dein Ergebnis mit der passenden Malaufgabe.", difficulty: "easy" },
    { id: "large-number-arithmetic", title: "Rechenmix mit großen Zahlen", skill: "add", icon: "＋", description: "Große Zahlen addieren und voneinander abziehen.", explanation: "Ordne gleiche Stellenwerte untereinander und prüfe dein Ergebnis mit einem Überschlag.", difficulty: "easy" },
    { id: "perimeter-area", title: "Umfang und Fläche üben", skill: "geometry", icon: "□", description: "Umfang und Fläche einfacher Rechtecke berechnen.", explanation: "Addiere alle Seiten für den Umfang und multipliziere Länge und Breite für die Fläche.", difficulty: "easy" },
  ],
  6: [
    { id: "fraction-add", title: "Brüche addieren", skill: "add", mode: "fraction-add", icon: "∑", description: "Addiere Brüche mit gleichem Nenner.", explanation: "Addiere Brüche mit gleichem Nenner.", difficulty: "medium" },
    { id: "fraction-subtract", title: "Brüche subtrahieren", skill: "add", mode: "fraction-subtract", icon: "∑", description: "Subtrahiere Brüche mit gleichem Nenner.", explanation: "Subtrahiere Brüche mit gleichem Nenner.", difficulty: "medium" },
    { id: "fraction-multiply", title: "Brüche multiplizieren", skill: "add", mode: "fraction-multiply", icon: "∑", description: "Multipliziere Zähler mit Zähler und Nenner mit Nenner.", explanation: "Multipliziere Zähler mit Zähler und Nenner mit Nenner.", difficulty: "medium" },
    { id: "fraction-divide", title: "Brüche dividieren", skill: "add", mode: "fraction-divide", icon: "∑", description: "Multipliziere mit dem Kehrwert des zweiten Bruchs.", explanation: "Multipliziere mit dem Kehrwert des zweiten Bruchs.", difficulty: "medium" },
    { id: "reduce", title: "Brüche kürzen", skill: "add", mode: "reduce", icon: "∑", description: "Teile Zähler und Nenner durch denselben gemeinsamen Teiler.", explanation: "Teile Zähler und Nenner durch denselben gemeinsamen Teiler.", difficulty: "medium" },
    { id: "decimal-multiply", title: "Dezimalzahlen multiplizieren", skill: "add", mode: "decimal-multiply", icon: "∑", description: "Multipliziere zunächst ohne Komma und beachte danach die Nachkommastellen.", explanation: "Multipliziere zunächst ohne Komma und beachte danach die Nachkommastellen.", difficulty: "medium" },
    { id: "decimal-divide", title: "Dezimalzahlen dividieren", skill: "add", mode: "decimal-divide", icon: "∑", description: "Teile den Dezimalbetrag durch die angegebene ganze Zahl.", explanation: "Teile den Dezimalbetrag durch die angegebene ganze Zahl.", difficulty: "medium" },
    { id: "volume", title: "Volumen von Quadern", skill: "add", mode: "volume", icon: "∑", description: "Multipliziere Länge, Breite und Höhe. Das Ergebnis steht in Kubikzentimetern.", explanation: "Multipliziere Länge, Breite und Höhe. Das Ergebnis steht in Kubikzentimetern.", difficulty: "medium" },
    { id: "mean", title: "Arithmetisches Mittel", skill: "add", mode: "mean", icon: "∑", description: "Addiere die Werte und teile die Summe durch ihre Anzahl.", explanation: "Addiere die Werte und teile die Summe durch ihre Anzahl.", difficulty: "medium" },
    { id: "term", title: "Punkt vor Strich", skill: "add", mode: "term", icon: "∑", description: "Berechne zuerst die Multiplikation, danach die Addition.", explanation: "Berechne zuerst die Multiplikation, danach die Addition.", difficulty: "medium" },
    { id: "ratio", title: "Dreisatz im Alltag", skill: "ratio", icon: "↗", description: "Mit Rezeptmengen, Strecken, Material und festen Tarifen rechnen.", explanation: "Prüfe, welche Größen proportional zusammenhängen. Rechne zuerst auf eine Einheit zurück und dann auf die gesuchte Menge. Der Preis, das Tempo oder der Verbrauch pro Einheit muss dabei gleich bleiben.", difficulty: "medium" },
  ],
});

const germanCurriculum = defineTopics("german", {
  1: [
    { id: "spelling", title: "Rechtschreibung (Grundlagen)", skill: "de-spelling", icon: "Ä", description: "Einfache Wörter richtig schreiben.", explanation: "Lies das Wort langsam und höre die Silben. Merke dir schwierige Buchstabenverbindungen.", difficulty: "easy" },
    { id: "word-classes", title: "Wortarten (Einführung)", skill: "de-wordclass", icon: "W", description: "Nomen, Verben und Adjektive kennenlernen.", explanation: "Nomen benennen Dinge, Menschen oder Tiere. Verben sagen, was jemand tut, und Adjektive beschreiben, wie etwas ist.", difficulty: "easy" },
    { id: "word-order", title: "Satzbau (einfach)", skill: "de-wordorder", icon: "S", description: "Einfache Sätze bilden und ordnen.", explanation: "Bilde einfache Sätze aus Wörtern und achte darauf, dass sie in der richtigen Reihenfolge stehen.", difficulty: "easy" },
    { id: "reading", title: "Lesen mit Verständnis (Kurztexte)", skill: "de-reading", icon: "📖", description: "Kurze Texte lesen und Fragen beantworten.", explanation: "Lies den Text und beantworte einfache Fragen zum Inhalt.", difficulty: "easy" },
    { id: "syllables", title: "Silben zählen", skill: "de-spelling", mode: "syllables", icon: "♪", description: "Wörter in Sprechsilben zerlegen.", explanation: "Sprich ein Wort langsam und klatsche jede Silbe mit.", difficulty: "easy" },
    { id: "find-verbs", title: "Tunwörter erkennen", skill: "de-wordclass", mode: "verb-find", icon: "W", description: "Verben in einfachen Sätzen finden.", explanation: "Verben sagen, was jemand tut. Frage: Was macht die Person oder das Tier?", difficulty: "easy" },
  ],
  2: [
    { id: "spelling", title: "Rechtschreibung: Dehnungs‑ und Verdoppelungsregeln", skill: "de-spelling", icon: "Ä", description: "Wörter mit doppelten Buchstaben und Dehnungszeichen üben.", explanation: "Achte auf Lautfolgen und typische Schreibmuster (z. B. 'ss' vs. 'ß').", difficulty: "easy" },
    { id: "word-classes", title: "Wortarten bestimmen", skill: "de-wordclass", icon: "W", description: "Einzelne Wörter als Nomen, Verb oder Adjektiv bestimmen.", explanation: "Nomen benennen, Verben sagen, was jemand tut, und Adjektive beschreiben Eigenschaften.", difficulty: "easy" },
    { id: "word-order", title: "Sätze ordnen", skill: "de-wordorder", icon: "S", description: "Wörter zu einfachen Aussagesätzen ordnen.", explanation: "Achte auf den Satzanfang, die Stellung des Verbs und den Punkt am Ende.", difficulty: "easy" },
    { id: "synonyms", title: "Wörter mit ähnlicher Bedeutung", skill: "de-vocabulary", icon: "↔", description: "Einfache Synonyme erkennen.", explanation: "Wähle ein Wort, das ungefähr dasselbe bedeutet.", difficulty: "easy" },
    { id: "find-verbs", title: "Tunwörter im Satz", skill: "de-wordclass", mode: "verb-find", icon: "W", description: "Das Verb in einem kurzen Satz finden.", explanation: "Frage: Was tut die Person oder das Tier?", difficulty: "easy" },
    { id: "spelling-practice", title: "Wörter richtig schreiben", skill: "de-spelling", icon: "Ä", description: "Häufige Wörter sicher schreiben.", explanation: "Sprich ein Wort langsam und prüfe, ob alle Laute und Buchstaben enthalten sind.", difficulty: "easy" },
  ],
  3: [
    { id: "spelling", title: "Rechtschreibung: Großschreibung", skill: "de-capitalization", icon: "A", description: "Nomen und Satzanfänge richtig großschreiben.", explanation: "Erkenne Nomen und setze Großbuchstaben am Satzanfang ein.", difficulty: "easy" },
    { id: "word-order", title: "Satzbau: Aussagesätze", skill: "de-wordorder", icon: "S", description: "Einfache Aussagesätze aus Wörtern bilden.", explanation: "Achte auf den Satzanfang, die Stellung des Verbs und den Punkt am Ende.", difficulty: "easy" },
    { id: "reading", title: "Lesen mit Verständnis: kurze Geschichten", skill: "de-reading", icon: "📖", description: "Kurzgeschichten lesen und Fragen beantworten.", explanation: "Finde die Hauptpersonen, Handlungen und den Schluss im Text.", difficulty: "easy" },
    { id: "compounds", title: "Wortschatz & Komposita", skill: "de-words", icon: "🔗", description: "Wörter zusammensetzen (Komposita) üben.", explanation: "Bilde zusammengesetzte Wörter und erkenne Bedeutungsanteile.", difficulty: "easy" },
    { id: "word-family", title: "Wortfamilien", skill: "de-words", mode: "word-family", icon: "🔗", description: "Wörter mit demselben Wortstamm erkennen.", explanation: "Wörter einer Wortfamilie haben einen gemeinsamen Stamm: spielen, Spiel und Spieler.", difficulty: "easy" },
    { id: "punctuation", title: "Satzzeichen setzen", skill: "de-punctuation", icon: ".,", description: "Punkte und Fragezeichen am Satzende ergänzen.", explanation: "Aussagesätze enden meist mit einem Punkt, Fragen mit einem Fragezeichen.", difficulty: "easy" },
  ],
  4: [
    { id: "punctuation", title: "Zeichensetzung: Komma & Fragezeichen", skill: "de-punctuation", icon: ".,", description: "Kommas bei Aufzählungen und einfache Fragen setzen.", explanation: "Setze Kommas in Aufzählungen und Fragezeichen bei Fragesätzen.", difficulty: "easy" },
    { id: "spelling", title: "Rechtschreibung: schwierige Laute", skill: "de-spelling", icon: "Ä", description: "Wörter mit schwierigen Lauten und Schreibungen, zum Beispiel äu und ei, üben.", explanation: "Erkenne häufige Stolperstellen in der Schreibweise und übe sie.", difficulty: "easy" },
    { id: "reading", title: "Lesen: Hauptaussage finden", skill: "de-reading", icon: "📖", description: "Die Hauptaussage eines kurzen Textes bestimmen.", explanation: "Fasse in einem Satz zusammen, worum es im Text geht.", difficulty: "easy" },
    { id: "synonyms", title: "Wortschatz: ähnliche Wörter", skill: "de-vocabulary", icon: "↔", description: "Wörter mit ähnlicher Bedeutung finden.", explanation: "Synonyme bedeuten ungefähr dasselbe. Suche das Wort, das am besten passt.", difficulty: "easy" },
    { id: "word-classes", title: "Wortarten wiederholen", skill: "de-wordclass", icon: "W", description: "Nomen, Verben und Adjektive unterscheiden.", explanation: "Nomen benennen, Verben handeln und Adjektive beschreiben.", difficulty: "easy" },
  ],
  5: [
    { id: "grammar", title: "Grammatik: Zeiten (Präsens, Präteritum)", skill: "de-grammar", icon: "G", description: "Verben in verschiedenen Zeiten verwenden.", explanation: "Setze Verben korrekt in Präsens und Präteritum ein.", difficulty: "medium" },
    { id: "reading", title: "Lesen: Information entnehmen", skill: "de-reading", icon: "📖", description: "Texte lesen und Informationen gezielt entnehmen.", explanation: "Markiere wichtige Fakten und beantworte gezielte Fragen.", difficulty: "medium" },
    { id: "compounds", title: "Zusammengesetzte Nomen bilden", skill: "de-words", icon: "🔗", description: "Zwei Nomen zu einem gebräuchlichen Wort verbinden.", explanation: "Verbinde die Wörter in der angegebenen Reihenfolge. Manchmal brauchst du ein Bindeglied, zum Beispiel Hunde + Hütte.", difficulty: "medium" },
    { id: "capitalization", title: "Groß- und Kleinschreibung", skill: "de-capitalization", icon: "A", description: "Nomen und Satzanfänge richtig schreiben.", explanation: "Nomen und Satzanfänge werden großgeschrieben. Prüfe jeden Satz auf diese Stellen.", difficulty: "easy" },
    { id: "punctuation", title: "Satzzeichen im Text", skill: "de-punctuation", icon: ".,", description: "Punkte, Fragezeichen und einfache Kommas setzen.", explanation: "Achte darauf, ob ein Satz eine Aussage, eine Frage oder eine Aufzählung enthält.", difficulty: "easy" },
  ],
  6: [
    { id: "spelling", title: "Rechtschreibstrategien", skill: "de-spelling", icon: "Ä", description: "Wortstämme und typische Stolperstellen prüfen.", explanation: "Verlängere Wörter, suche verwandte Wörter oder zerlege das Wort in seine Bestandteile.", difficulty: "medium" },
    { id: "word-classes", title: "Sieben Wortarten", skill: "de-wordclass", mode: "wordclass-six", icon: "W", description: "Auch Artikel, Pronomen, Konjunktionen und Adverbien erkennen.", explanation: "Bestimme die Funktion des markierten Wortes im Satz.", difficulty: "medium" },
    { id: "sentence-members", title: "Satzglieder bestimmen", skill: "de-grammar", mode: "sentence-member", icon: "S", description: "Subjekt, Prädikat, Objekte und adverbiale Bestimmungen unterscheiden.", explanation: "Frage: Wer oder was? Was geschieht? Wem? Wen oder was? Wann oder wo?", difficulty: "medium" },
    { id: "grammar", title: "Zeiten wiederholen", skill: "de-grammar", icon: "G", description: "Präsens und Präteritum regelmäßiger Verben bilden.", explanation: "Achte auf Person, Wortstamm und die Endung der verlangten Zeitform.", difficulty: "medium" },
    { id: "punctuation", title: "Kommas in Satzgefügen", skill: "de-punctuation", icon: ",", description: "Haupt- und Nebensätze sowie Aufzählungen richtig abtrennen.", explanation: "Trenne Nebensätze durch Kommas vom Hauptsatz. In Aufzählungen steht ein Komma zwischen gleichrangigen Teilen.", difficulty: "medium" },
    { id: "reading", title: "Texte verstehen und einordnen", skill: "de-reading", mode: "reading-six", icon: "📖", description: "Aussagen, Textabsichten und sprachliche Bilder erkennen.", explanation: "Belege deine Auswahl mit den Informationen im Text. Unterscheide eine Information von einer Meinung oder Aufforderung.", difficulty: "medium" },
    { id: "media", title: "Medien und Quellen", skill: "de-reading", mode: "media-six", icon: "M", description: "Quellen, Werbung und verantwortlichen Mediengebrauch beurteilen.", explanation: "Prüfe Herkunft und Absicht einer Nachricht. Vergleiche Quellen und schütze persönliche Daten.", difficulty: "medium" },
  ],
});

const curricula = { math: curriculum, german: germanCurriculum, english: englishCurriculum };

// Historische Schlüssel aus der letzten positionsbasierten Fassung. Lernziele,
// die bereits damals einen neuen Modus bekamen, übernehmen nur dessen Zähler.
const legacyTopicKeys = Object.freeze({
  "1-0": "math:1:plus-minus",
  "1-1": "math:1:numbers-and-sets",
  "1-2": "math:1:shapes",
  "1-3:double-half": "math:1:double-half",
  "1-4": "math:1:sequences",
  "1-5": "math:1:corners-and-sides",
  "1-6": "math:1:number-puzzles",
  "1-7": "math:1:polygons",
  "1-8:complement": "math:1:complement",
  "1-9:number-compare": "math:1:number-compare",
  "1-10:data": "math:1:data",
  "2-0": "math:2:addition-subtraction",
  "2-1": "math:2:multiplication-division",
  "2-2:time": "math:2:time",
  "2-3": "math:2:sequences",
  "2-4:double-half": "math:2:double-half",
  "2-5": "math:2:multiplication-intro",
  "2-6:coins": "math:2:coins",
  "2-7:missing": "math:2:missing-number",
  "2-8": "math:2:multiplication-series",
  "2-9": "math:2:lengths",
  "2-10:data": "math:2:data",
  "3-0": "math:3:multiplication",
  "3-1": "math:3:written-addition",
  "3-2": "math:3:fractions",
  "3-3": "math:3:written-subtraction",
  "3-4": "math:3:perimeter",
  "3-5": "math:3:money-problems",
  "3-6": "math:3:multiplication-practice",
  "3-7": "math:3:word-problems",
  "3-8": "math:3:mental-math",
  "3-9:division": "math:3:division",
  "3-10:data": "math:3:data",
  "4-0": "math:4:written-multiplication",
  "4-1": "math:4:money-addition",
  "4-2": "math:4:perimeter-area",
  "4-3": "math:4:written-addition",
  "4-4": "math:4:lengths",
  "4-5": "math:4:fraction-of-amount",
  "4-6": "math:4:money-subtraction",
  "4-7": "math:4:meters-centimeters",
  "4-8:fraction-compare": "math:4:fraction-compare",
  "4-9": "math:4:multiplication-practice",
  "4-10:data": "math:4:data",
  "4-11:division": "math:4:division",
  "5-0": "math:5:natural-numbers",
  "5-1": "math:5:fractions",
  "5-2": "math:5:units",
  "5-3": "math:5:decimal-addition",
  "5-4": "math:5:area",
  "5-5:data": "math:5:data",
  "5-6": "math:5:fraction-applications",
  "5-7:division": "math:5:division",
  "5-8": "math:5:large-number-arithmetic",
  "5-9": "math:5:perimeter-area",
  "6-0:fraction-add": "math:6:fraction-add",
  "6-1:fraction-subtract": "math:6:fraction-subtract",
  "6-2:fraction-multiply": "math:6:fraction-multiply",
  "6-3:fraction-divide": "math:6:fraction-divide",
  "6-4:reduce": "math:6:reduce",
  "6-5:decimal-multiply": "math:6:decimal-multiply",
  "6-6:decimal-divide": "math:6:decimal-divide",
  "6-7:volume": "math:6:volume",
  "6-8:mean": "math:6:mean",
  "6-9:term": "math:6:term",
  "6-10": "math:6:ratio",
  "german-1-0": "german:1:spelling",
  "german-1-1": "german:1:word-classes",
  "german-1-2": "german:1:word-order",
  "german-1-3": "german:1:reading",
  "german-1-4:syllables": "german:1:syllables",
  "german-1-5:verb-find": "german:1:find-verbs",
  "german-2-0": "german:2:spelling",
  "german-2-1": "german:2:word-classes",
  "german-2-2": "german:2:word-order",
  "german-2-3": "german:2:synonyms",
  "german-2-4:verb-find": "german:2:find-verbs",
  "german-2-5": "german:2:spelling-practice",
  "german-3-0": "german:3:spelling",
  "german-3-1": "german:3:word-order",
  "german-3-2": "german:3:reading",
  "german-3-3": "german:3:compounds",
  "german-3-4:word-family": "german:3:word-family",
  "german-3-5": "german:3:punctuation",
  "german-4-0": "german:4:punctuation",
  "german-4-1": "german:4:spelling",
  "german-4-2": "german:4:reading",
  "german-4-3": "german:4:synonyms",
  "german-4-4": "german:4:word-classes",
  "german-5-0": "german:5:grammar",
  "german-5-1": "german:5:reading",
  "german-5-2": "german:5:compounds",
  "german-5-3": "german:5:capitalization",
  "german-5-4": "german:5:punctuation",
  "german-6-0": "german:6:spelling",
  "german-6-1:wordclass-six": "german:6:word-classes",
  "german-6-2:sentence-member": "german:6:sentence-members",
  "german-6-3": "german:6:grammar",
  "german-6-4": "german:6:punctuation",
  "german-6-5:reading-six": "german:6:reading",
  "german-6-6:media-six": "german:6:media",
  "english-3-0:colours-numbers": "english:3:colours-numbers",
  "english-3-1:school": "english:3:school",
  "english-3-2:family-body": "english:3:family-body",
  "english-3-3:animals": "english:3:animals",
  "english-3-4:food": "english:3:food",
  "english-3-5:clothes-weather": "english:3:clothes-weather",
  "english-3-6:first-dialogues": "english:3:first-dialogues",
  "english-3-7:reading": "english:3:reading",
  "english-3-8:listening": "english:3:listening",
  "english-3-9:mediation": "english:3:mediation",
  "english-4-0:home": "english:4:home",
  "english-4-1:hobbies": "english:4:hobbies",
  "english-4-2:calendar": "english:4:calendar",
  "english-4-3:positions": "english:4:positions",
  "english-4-4:shopping": "english:4:shopping",
  "english-4-5:profile-writing": "english:4:profile-writing",
  "english-4-6:language-discovery": "english:4:language-discovery",
  "english-4-7:reading": "english:4:reading",
  "english-4-8:listening": "english:4:listening",
  "english-4-9:mediation": "english:4:mediation",
  "english-4-10:children-culture": "english:4:children-culture",
  "english-5-0:school-life": "english:5:school-life",
  "english-5-1:simple-present": "english:5:simple-present",
  "english-5-2:questions": "english:5:questions",
  "english-5-3:present-progressive": "english:5:present-progressive",
  "english-5-4:be-have": "english:5:be-have",
  "english-5-5:pronouns": "english:5:pronouns",
  "english-5-6:guided-writing": "english:5:guided-writing",
  "english-5-7:reading": "english:5:reading",
  "english-5-8:listening": "english:5:listening",
  "english-5-9:mediation": "english:5:mediation",
  "english-5-10:texts-media": "english:5:texts-media",
  "english-6-0:simple-past": "english:6:simple-past",
  "english-6-1:present-perfect": "english:6:present-perfect",
  "english-6-2:future": "english:6:future",
  "english-6-3:comparison": "english:6:comparison",
  "english-6-4:quantities": "english:6:quantities",
  "english-6-5:modals": "english:6:modals",
  "english-6-6:conditionals": "english:6:conditionals",
  "english-6-7:past-writing": "english:6:past-writing",
  "english-6-8:reading": "english:6:reading",
  "english-6-9:listening": "english:6:listening",
  "english-6-10:mediation": "english:6:mediation",
  "english-6-11:texts-media": "english:6:texts-media",
});

function migrateTopicProgress(savedTopics) {
  const topics = { ...savedTopics };
  for (const [oldKey, id] of Object.entries(legacyTopicKeys)) {
    if (!Object.hasOwn(topics, oldKey)) continue;
    if (!Object.hasOwn(topics, id)) topics[id] = topics[oldKey];
    delete topics[oldKey];
  }
  return topics;
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Bereiche gehören zur jeweiligen Situation, damit die Zahlen zum Gegenstand passen.
const purchaseScenarios = [
  ["Beim Bäcker kostet ein Brötchen", "Brötchen", [0.4, 0.5, 0.6], 10],
  ["Eine Kugel Eis kostet", "Kugeln", [1.5, 2, 2.5], 5],
  ["Beim Schulfest kostet ein Stück Kuchen", "Stücke", [1, 1.5, 2], 8],
  ["Eine Postkarte kostet", "Postkarten", [1, 1.5, 2], 6],
  ["Ein Heft kostet", "Hefte", [1, 1.5, 2, 3], 9],
  ["Im Schwimmbad kostet eine Kinderkarte", "Kinderkarten", [3, 4, 5], 6],
  ["Ein Bündel Radieschen kostet", "Bündel", [1, 1.5, 2], 4],
  ["Auf dem Flohmarkt kostet ein gebrauchtes Buch", "Bücher", [2, 3, 4, 5], 5],
  ["Im Stadion kostet eine Brezel", "Brezeln", [2, 2.5, 3], 6],
  ["Eine Tulpe kostet", "Tulpen", [1, 1.5, 2], 10]
];

const everydayWordProblems = [
  ["savings", 12, 25, 3, 10, "+", (a, b) => `Mila hat ${a} € gespart. Zum Geburtstag bekommt sie ${b} € dazu und legt das Geld zur Seite. Wie viel Geld hat sie jetzt gespart? (in €)`],
  ["bus", 12, 24, 4, 15, "+", (a, b) => `Im Bus sind ${a} Personen. An der nächsten Haltestelle steigen ${b} Personen ein. Niemand steigt aus. Wie viele Personen sind jetzt im Bus?`],
  ["collecting", 12, 30, 4, 15, "+", (a, b) => `Beim Müllsammeln findet die Klasse am Vormittag ${a} Plastikflaschen und am Nachmittag ${b}. Wie viele Flaschen sammelt sie an diesem Tag?`],
  ["library", 15, 40, 3, 12, "−", (a, b) => `Auf dem Bücherwagen liegen ${a} Bücher. Die Bibliothekarin stellt ${b} davon ins Regal. Wie viele Bücher liegen noch auf dem Wagen?`],
  ["change", 10, 10, 3, 9, "−", (a, b) => `Leo bezahlt ein Springseil für ${b} € mit einem ${a}-Euro-Schein. Wie viel Geld bekommt er zurück? (in €)`],
  ["album", 24, 48, 10, 23, "−", (a, b) => `In Ninas Sammelalbum ist Platz für ${a} Bilder. Sie hat schon ${b} Bilder eingeklebt. Wie viele Plätze sind noch frei?`],
  ["muffins", 3, 8, 2, 4, ":", (a, b) => `Sam verteilt ${a * b} Muffins gleichmäßig auf ${b} Teller. Wie viele Muffins liegen auf jedem Teller?`],
  ["team", 3, 6, 2, 5, ":", (a, b) => `Beim Sport werden ${a * b} Kinder in ${b} gleich große Gruppen eingeteilt. Wie viele Kinder sind in jeder Gruppe?`],
  ["seeds", 3, 7, 2, 6, ":", (a, b) => `Die Garten-AG hat ${a * b} Bohnensamen. In jedes Tütchen kommen ${b} Samen. Wie viele Tütchen werden gefüllt?`, "Teile die Gesamtzahl durch die Anzahl der Samen pro Tütchen."],
  ["garden", 3, 6, 4, 8, "×", (a, b) => `In einem Beet stehen ${a} Reihen mit je ${b} Erdbeerpflanzen. Wie viele Erdbeerpflanzen stehen im Beet?`],
  ["party", 2, 6, 2, 8, "×", (a, b) => `Für ein Fest hängen Kinder an jede von ${a} Schnüren genau ${b} Wimpel. Wie viele Wimpel hängen sie insgesamt auf?`],
  ["bike", 2, 8, 2, 2, "×", (a, b) => `Vor der Schule stehen ${a} Fahrräder. Jedes hat ${b} Räder. Wie viele Räder sind es insgesamt?`],
  ["snack", 2, 6, 1, 3, "×", (a, b) => `Beim Schulfest kauft Eda ${a} Stücke Kuchen für je ${b} €. Wie viel bezahlt sie insgesamt? (in €)`, "Multipliziere die Anzahl der Stücke mit dem Preis eines Stücks."]
];

function makeEverydayWordProblem() {
  const [mathContext, minA, maxA, minB, maxB, operator, prompt, specificHint] = pickRandom(everydayWordProblems);
  const a = randomInt(minA, maxA);
  const b = randomInt(minB, maxB);
  const steps = {
    "+": [a, b, a + b, "Zähle beide Anzahlen zusammen."],
    "−": [a, b, a - b, "Ziehe den kleineren Wert vom größeren ab."],
    "×": [a, b, a * b, "Multipliziere die Zahl der Gruppen mit der Anzahl pro Gruppe."],
    ":": [a * b, b, a, "Teile die Gesamtzahl durch die Anzahl der Gruppen."]
  };
  const [left, right, answer, hint] = steps[operator];
  return { mathContext, mathOperation: operator, text: prompt(a, b), answer, hint: specificHint || hint, solution: `${left} ${operator} ${right} = ${answer}` };
}

function makePurchaseQuestion() {
  const [intro, items, prices, maxCount] = pickRandom(purchaseScenarios);
  const price = pickRandom(prices);
  const count = randomInt(2, maxCount);
  const answer = Math.round(price * 100) * count / 100;
  return {
    mathContext: intro,
    text: `${intro} ${formatEuro(price)}. Wie viel kosten ${count} ${items}? (in €)`,
    answer,
    numericTolerance: 1e-9,
    hint: `Addiere den Preis ${count}-mal oder multipliziere ihn mit ${count}.`,
    solution: `${count} × ${formatEuro(price)} = ${formatEuro(answer)}`
  };
}

const timeScenarios = [
  ["Der Zoobesuch", 9, 14, 2, 4], ["Das Schulfest", 10, 16, 2, 4],
  ["Der Kinofilm", 13, 18, 1, 2], ["Das Fußballtraining", 14, 17, 1, 2],
  ["Die Wanderung", 8, 14, 1, 4], ["Der Flohmarkt", 8, 11, 2, 5],
  ["Die Zugfahrt", 6, 17, 1, 4], ["Das Basteln in der Bücherei", 10, 16, 1, 2],
  ["Die Geburtstagsfeier", 12, 16, 2, 4], ["Das Schwimmtraining", 8, 17, 1, 1]
];

const coinScenarios = [
  ["In deinem Portemonnaie sind", [10, 20, 5], [4, 2, 4]],
  ["Im Sparschwein klimpern", [50, 10, 2], [1, 4, 5]],
  ["In der Klassenkasse liegen", [20, 10, 2], [3, 3, 5]],
  ["Nach dem Flohmarkt zählst du", [20, 5, 1], [3, 6, 6]],
  ["Im Münzfach der Spielzeugkasse liegen", [10, 5, 2], [5, 7, 7]],
  ["Auf dem Küchentisch liegen", [50, 5, 1], [1, 7, 8]],
  ["Im Stoffbeutel findest du", [10, 2, 1], [6, 8, 8]],
  ["Du zählst in deiner Jackentasche", [5, 2, 1], [8, 8, 8]],
  ["Auf der Ablage neben der Tür liegen", [20, 5, 2], [3, 5, 6]],
  ["In einer kleinen Spardose sind", [50, 20, 5], [1, 2, 2]]
];

const surveyScenarios = [
  ["Obst für die Pause", "Äpfel", "Birnen"],
  ["Ziel für den Klassenausflug", "den Zoo", "das Museum"],
  ["Spiel für die Sportstunde", "Völkerball", "Staffellauf"],
  ["Bastelaktion", "Papierflieger", "Masken"],
  ["Farbe für das Klassenplakat", "Blau", "Grün"],
  ["Thema für ein Plakat", "Vulkane", "Wale"],
  ["Film für das Schulkino", "einen Tierfilm", "einen Zeichentrickfilm"],
  ["Aktion für das Schulfest", "Schatzsuche", "Dosenwerfen"],
  ["Pflanzen für den Schulgarten", "Sonnenblumen", "Erdbeeren"],
  ["Tier für das Klassenmaskottchen", "einen Fuchs", "einen Pinguin"]
];

const boxes = [
  ["Eine Brotdose", 16, 22, 10, 14, 4, 7],
  ["Eine Teeschachtel", 12, 16, 6, 9, 6, 9],
  ["Ein Schuhkarton", 28, 36, 17, 23, 10, 14],
  ["Eine Aufbewahrungsbox", 32, 45, 21, 28, 14, 22],
  ["Eine rechteckige Backform", 24, 32, 12, 16, 5, 8],
  ["Ein kleines Aquarium", 35, 50, 22, 30, 25, 35],
  ["Ein rechteckiger Pflanzkasten", 38, 50, 16, 23, 14, 20],
  ["Eine Paketbox", 20, 30, 13, 18, 8, 14],
  ["Ein Werkzeugkasten", 32, 42, 16, 24, 10, 16],
  ["Eine Schublade", 34, 48, 25, 32, 8, 14]
];

function makeFocusedMathQuestion(topic, grade) {
  if (!topic.mode) return null;
  const limit = grade === 1 ? 20 : grade === 2 ? 100 : grade === 3 ? 1000 : 1000000;
  const a = randomInt(1, Math.floor(Math.min(limit / 3, 50)));
  const b = randomInt(1, Math.min(limit - 2 * a, 50));
  switch (topic.mode) {
    case "fraction-add":
    case "fraction-subtract":
    case "fraction-multiply":
    case "fraction-divide": {
      const denominator = randomInt(3, 12);
      const left = randomInt(1, denominator - 1);
      const right = randomInt(1, topic.mode === "fraction-subtract" ? left : denominator - 1);
      const other = topic.mode === "fraction-add" || topic.mode === "fraction-subtract" ? denominator : randomInt(2, 12);
      const operator = { "fraction-add": "+", "fraction-subtract": "−", "fraction-multiply": "×", "fraction-divide": "÷" }[topic.mode];
      const answer = operator === "+" ? (left + right) / denominator : operator === "−" ? (left - right) / denominator : operator === "×" ? left * right / (denominator * other) : left * other / (denominator * right);
      return { text: `Berechne ${left}/${denominator} ${operator} ${right}/${other}. Gib das genaue Ergebnis als Bruch oder endliche Dezimalzahl ein.`, answer, allowFraction: true, numericTolerance: 1e-9, hint: topic.explanation };
    }
    case "reduce": {
      const denominator = pickRandom([3, 5, 7, 11]);
      const numerator = randomInt(1, denominator - 1);
      const factor = randomInt(2, 9);
      return { text: `Kürze ${numerator * factor}/${denominator * factor} vollständig. Wie lautet der Zähler?`, answer: numerator, hint: "Teile Zähler und Nenner durch ihren größten gemeinsamen Teiler." };
    }
    case "decimal-multiply": {
      const left = randomInt(11, 99);
      const right = randomInt(11, 99);
      return { text: `Berechne ${(left / 10).toFixed(1).replace(".", ",")} × ${(right / 10).toFixed(1).replace(".", ",")}.`, answer: left * right / 100, numericTolerance: 1e-9, hint: topic.explanation };
    }
    case "decimal-divide": {
      const divisor = randomInt(2, 9);
      const result = randomInt(11, 99);
      return { text: `Berechne ${(result * divisor / 10).toFixed(1).replace(".", ",")} ÷ ${divisor}.`, answer: result / 10, numericTolerance: 1e-9, hint: topic.explanation };
    }
    case "volume": {
      const [object, minLength, maxLength, minWidth, maxWidth, minHeight, maxHeight] = pickRandom(boxes);
      const length = randomInt(minLength, maxLength);
      const width = randomInt(minWidth, maxWidth);
      const height = randomInt(minHeight, maxHeight);
      const answer = length * width * height;
      return { mathContext: object, text: `${object} ist quaderförmig. Die Innenmaße sind ${length} cm (Länge), ${width} cm (Breite) und ${height} cm (Höhe). Wie groß ist das Innenvolumen in cm³?`, answer, hint: topic.explanation, solution: `${length} × ${width} × ${height} = ${answer} cm³` };
    }
    case "mean": {
      const c = randomInt(1, 30);
      return { key: `mean:${[a, b, c].sort((left, right) => left - right).join(":")}`, text: `Bestimme das arithmetische Mittel von ${a}, ${b} und ${c}. Gib bei Bedarf einen Bruch ein.`, answer: (a + b + c) / 3, allowFraction: true, numericTolerance: 1e-9, hint: topic.explanation };
    }
    case "term": {
      const c = randomInt(2, 12);
      return { text: `Berechne ${a} + ${b} × ${c}.`, answer: a + b * c, hint: topic.explanation };
    }
    case "double-half": {
      const n = randomInt(1, grade === 1 ? 10 : 50);
      const halve = Math.random() < 0.5;
      return { text: halve ? `Halbiere ${n * 2}.` : `Verdopple ${n}.`, answer: halve ? n : n * 2, hint: halve ? "Teile in zwei gleich große Teile." : "Addiere die Zahl zu sich selbst." };
    }
    case "complement": {
      const n = randomInt(0, 10);
      return { text: `Welche Zahl fehlt? ${n} + ___ = 10`, answer: 10 - n, hint: "Ergänze bis zehn." };
    }
    case "number-compare": {
      const pair = shuffled([a, a + b]);
      return { key: `number-compare:${a}:${a + b}`, text: `Welche Zahl ist größer: ${pair[0]} oder ${pair[1]}?`, answer: a + b, hint: "Die größere Zahl liegt auf dem Zahlenstrahl weiter rechts." };
    }
    case "missing":
      return { text: `Welche Zahl fehlt? ${a} + ___ = ${a + b}`, answer: b, hint: "Ziehe die bekannte Zahl vom Ergebnis ab." };
    case "division": {
      const divisor = randomInt(2, 9);
      const result = randomInt(2, grade < 4 ? 10 : 99);
      return { text: `Wie viel ist ${divisor * result} ÷ ${divisor}?`, answer: result, hint: `Welche Zahl ergibt mal ${divisor} den Wert ${divisor * result}?` };
    }
    case "coins": {
      const [intro, values, maxima] = pickRandom(coinScenarios);
      const counts = maxima.map(max => randomInt(1, max));
      const coins = values.map((value, index) => `${counts[index]} ${counts[index] === 1 ? "Münze" : "Münzen"} zu ${value} Cent`);
      const answer = values.reduce((sum, value, index) => sum + value * counts[index], 0);
      return { mathContext: intro, text: `${intro} ${coins[0]}, ${coins[1]} und ${coins[2]}. Wie viele Cent sind das zusammen?`, answer, hint: "Berechne erst den Wert jeder Münzsorte. Addiere dann die drei Beträge." };
    }
    case "time": {
      const [activity, earliest, latest, minDuration, maxDuration] = pickRandom(timeScenarios);
      const start = randomInt(earliest, latest);
      const duration = randomInt(minDuration, maxDuration);
      const end = start + duration;
      return { mathContext: activity, text: `${activity} beginnt um ${start}:00 Uhr und endet um ${end}:00 Uhr. Wie viele Stunden liegen dazwischen?`, answer: duration, hint: "Zähle die vollen Stunden zwischen Beginn und Ende.", solution: `${end} − ${start} = ${duration} Stunden` };
    }
    case "fraction-compare": {
      const denominator = randomInt(3, 12);
      const numerator = randomInt(1, denominator - 1);
      const pair = shuffled([numerator, numerator + 1]);
      return { key: `fraction-compare:${numerator}:${denominator}`, text: `Welcher Zähler gehört zum größeren Bruch: ${pair[0]}/${denominator} oder ${pair[1]}/${denominator}? Gib nur den Zähler ein.`, answer: numerator + 1, hint: "Bei gleichem Nenner ist der Bruch mit dem größeren Zähler größer." };
    }
    case "data": {
      const [survey, first, second] = pickRandom(surveyScenarios);
      const total = grade === 1 ? randomInt(16, 20) : randomInt(18, 30);
      const votes = randomInt(4, total - 4);
      const otherVotes = total - votes;
      const difference = Math.random() < 0.5;
      return { mathContext: survey, text: `Die Klasse stimmt ab: ${survey}. Jedes Kind hat eine Stimme. ${votes} Kinder wählen ${first} und ${otherVotes} Kinder wählen ${second}. ${difference ? "Um wie viele Stimmen unterscheiden sich die beiden Ergebnisse?" : "Wie viele Kinder haben insgesamt abgestimmt?"}`, answer: difference ? Math.abs(votes - otherVotes) : total, hint: difference ? "Ziehe die kleinere Stimmenzahl von der größeren ab." : "Addiere die beiden Anzahlen." };
    }
    default: return null;
  }
}

// Bewusst begrenzte Beispielwerte statt beliebiger Preise und Mengen.
// Geld wird in Cent, Strecken in Metern und Farbe in Millilitern berechnet.
const ratioScenarios = [
  {
    id: "bread", quantities: [3, 4, 5, 6], targets: [2, 7, 8, 10], rates: [40, 45, 50, 55, 60], divisor: 100, money: true, quantityUnit: "Brötchen", valueUnit: "€",
    note: "ohne Mengenrabatt",
    intro: (q, v) => `In einer Bäckerei kosten ${q} einfache Brötchen ${v} €.`,
    forward: q => `Wie viel kosten ${q} Brötchen? (in €)`,
    backward: v => `Wie viele Brötchen bekommst du für genau ${v} €?`
  },
  {
    id: "apples", quantities: [2, 3, 4], targets: [1, 2, 3, 5], rates: [180, 220, 250, 280], divisor: 100, money: true, quantityUnit: "kg Äpfel", valueUnit: "€",
    note: "ohne Mengenrabatt",
    intro: (q, v) => `Am Obststand kosten ${q} kg Äpfel ${v} €.`,
    forward: q => `Wie viel kosten ${q} kg Äpfel? (in €)`,
    backward: v => `Wie viele Kilogramm Äpfel bekommst du für genau ${v} €?`
  },
  {
    id: "fabric", quantities: [2, 3, 4], targets: [1, 2, 5, 6], rates: [600, 800, 1000, 1200], divisor: 100, money: true, quantityUnit: "m Stoff", valueUnit: "€",
    note: "ohne Mengenrabatt",
    intro: (q, v) => `Im Stoffladen kosten ${q} m Baumwollstoff ${v} €.`,
    forward: q => `Wie viel kosten ${q} m dieses Stoffes? (in €)`,
    backward: v => `Wie viele Meter dieses Stoffes bekommst du für genau ${v} €?`
  },
  {
    id: "copies", quantities: [10, 20, 30, 40], targets: [5, 15, 25, 50], rates: [10, 15, 20], divisor: 100, money: true, quantityUnit: "Kopien", valueUnit: "€",
    note: "ohne Grundgebühr oder Mengenrabatt",
    intro: (q, v) => `Im Copyshop kosten ${q} Schwarzweißkopien ${v} €.`,
    forward: q => `Wie viel kosten ${q} Kopien? (in €)`,
    backward: v => `Wie viele Kopien bekommst du für genau ${v} €?`
  },
  {
    id: "boat", quantities: [20, 30, 40], targets: [15, 25, 45, 60], rates: [30, 40, 50], divisor: 100, money: true, quantityUnit: "min Fahrzeit", valueUnit: "€",
    note: "minutengenaue Abrechnung zu einem festen Minutentarif, ohne Grundgebühr oder Zeitrabatt",
    intro: (q, v) => `Ein Tretboot kostet für ${q} Minuten ${v} €.`,
    forward: q => `Wie viel kosten ${q} Minuten? (in €)`,
    backward: v => `Wie viele Minuten kannst du für genau ${v} € fahren?`
  },
  {
    id: "pancakes", quantities: [2, 4, 6], targets: [3, 5, 8], rates: [60, 75, 80, 100], quantityUnit: "Personen", valueUnit: "g Mehl",
    intro: (q, v) => `Ein Pfannkuchenrezept für ${q} Personen enthält ${v} g Mehl. Die Portionen sollen gleich groß bleiben.`,
    forward: q => `Wie viel Mehl brauchst du für ${q} Personen? (in g)`,
    backward: v => `Für wie viele Personen reichen ${v} g Mehl?`
  },
  {
    id: "rice", quantities: [2, 3, 4], targets: [1, 5, 6], rates: [60, 70, 75, 80], quantityUnit: "Personen", valueUnit: "g Reis",
    intro: (q, v) => `Für ${q} Personen sind ${v} g ungekochter Reis als Beilage vorgesehen. Jede Person erhält dieselbe Portion.`,
    forward: q => `Wie viel ungekochten Reis brauchst du für ${q} Personen? (in g)`,
    backward: v => `Für wie viele Personen reichen ${v} g ungekochter Reis?`
  },
  {
    id: "juice", quantities: [3, 4, 5], targets: [2, 6, 8], rates: [150, 200, 250], quantityUnit: "Gläser", valueUnit: "ml Saft",
    intro: (q, v) => `${q} gleich gefüllte Gläser enthalten zusammen ${v} ml Saft. Alle Gläser sollen weiterhin gleich viel Saft enthalten.`,
    forward: q => `Wie viel Saft brauchst du für ${q} Gläser? (in ml)`,
    backward: v => `Wie viele Gläser kannst du mit ${v} ml Saft füllen?`
  },
  {
    id: "walking", quantities: [20, 30, 45], targets: [10, 25, 50, 60], rates: [50, 60, 80], divisor: 1000, quantityUnit: "min Gehzeit", valueUnit: "km",
    intro: (q, v) => `Beim Wandern legt Mia in ${q} Minuten ${v} km zurück. Sie geht ohne Pause mit gleichbleibendem Tempo.`,
    forward: q => `Welche Strecke legt sie in ${q} Minuten zurück? (in km)`,
    backward: v => `Wie viele Minuten braucht sie für ${v} km?`
  },
  {
    id: "cycling", quantities: [10, 20, 30], targets: [15, 25, 40, 45], rates: [200, 250, 300], divisor: 1000, quantityUnit: "min Fahrzeit", valueUnit: "km",
    intro: (q, v) => `Auf einer ebenen Strecke fährt Ben in ${q} Minuten ${v} km. Er fährt ohne Pause mit gleichbleibendem Tempo.`,
    forward: q => `Welche Strecke fährt er in ${q} Minuten? (in km)`,
    backward: v => `Wie viele Minuten braucht er für ${v} km?`
  },
  {
    id: "water", quantities: [2, 3, 4], targets: [1, 5, 6], rates: [6, 8, 10, 12], quantityUnit: "min Füllzeit", valueUnit: "l Wasser",
    intro: (q, v) => `Ein Gartenschlauch füllt in ${q} Minuten ${v} l Wasser in eine Regentonne. Pro Minute fließt gleich viel Wasser.`,
    forward: q => `Wie viel Wasser fließt in ${q} Minuten in die Tonne? (in l)`,
    backward: v => `Wie viele Minuten dauert es, bis ${v} l Wasser in die Tonne geflossen sind?`
  },
  {
    id: "paint", quantities: [4, 8, 12], targets: [6, 10, 16, 20], rates: [100, 125, 150], divisor: 1000, quantityUnit: "m² Wandfläche", valueUnit: "l Farbe",
    intro: (q, v) => `Für einen Anstrich von ${q} m² Wandfläche werden ${v} l Farbe eingeplant. Auf dem gleichen Untergrund wird pro Quadratmeter gleich viel Farbe benötigt.`,
    forward: q => `Wie viel Farbe wird für ${q} m² eingeplant? (in l)`,
    backward: v => `Wie viele Quadratmeter können mit ${v} l Farbe einmal gestrichen werden?`
  },
  {
    id: "ribbon", quantities: [2, 4, 6], targets: [3, 5, 8], rates: [40, 50, 60, 75], quantityUnit: "Päckchen", valueUnit: "cm Geschenkband",
    intro: (q, v) => `Für ${q} gleich große Päckchen werden insgesamt ${v} cm Geschenkband gebraucht. Jedes Päckchen bekommt gleich viel Band.`,
    forward: q => `Wie viel Band brauchst du für ${q} Päckchen? (in cm)`,
    backward: v => `Für wie viele Päckchen reichen ${v} cm Geschenkband?`
  }
];

function formatRatioNumber(value, money = false) {
  return (money ? value.toFixed(2) : String(Number(value.toFixed(3)))).replace(".", ",");
}

function formatEuro(value) {
  return `${value.toFixed(2).replace(".", ",")} €`;
}

function makeRatioQuestion() {
  const scenario = pickRandom(ratioScenarios);
  const given = pickRandom(scenario.quantities);
  const target = pickRandom(scenario.targets.filter(quantity => quantity !== given));
  const rate = pickRandom(scenario.rates);
  const divisor = scenario.divisor || 1;
  const total = given * rate / divisor;
  const targetValue = target * rate / divisor;
  const backwards = Math.random() < 0.5;
  const format = value => formatRatioNumber(value, scenario.money);
  const answer = backwards ? target : targetValue;
  const unit = backwards ? (target === 1 && scenario.quantityUnit === "Personen" ? "Person" : scenario.quantityUnit) : scenario.valueUnit;
  const givenValue = format(total);
  const requestedValue = format(targetValue);
  return {
    key: `ratio:${scenario.id}:${given}:${target}:${rate}:${backwards ? "quantity" : "value"}`,
    mathContext: scenario.id,
    text: `${scenario.intro(given, givenValue)} ${backwards ? scenario.backward(requestedValue) : scenario.forward(target)}`,
    note: scenario.note,
    answer,
    numericTolerance: 1e-9,
    hint: backwards
      ? `Rechne zuerst auf eine Einheit zurück: ${givenValue} : ${given}. Wie oft passt dieser Wert in ${requestedValue}?`
      : `Rechne zuerst auf eine Einheit zurück: ${givenValue} : ${given}. Multipliziere das Ergebnis dann mit ${target}.`,
    solution: backwards
      ? `${givenValue} : ${given} = ${format(rate / divisor)} ${scenario.valueUnit} pro Einheit. ${requestedValue} : ${format(rate / divisor)} = ${answer} ${unit}.`
      : `${givenValue} : ${given} = ${format(rate / divisor)} ${scenario.valueUnit} pro Einheit. ${format(rate / divisor)} × ${target} = ${format(answer)} ${unit}.`
  };
}

const fractionScenarios = [
  [12, 40, n => `Auf einem Tisch liegen ${n} Legosteine.`, "der Steine sind blau. Wie viele blaue Steine sind das?"],
  [12, 30, n => `In einer Klasse sind ${n} Kinder.`, "der Kinder kommen zu Fuß zur Schule. Wie viele sind das?"],
  [8, 24, n => `Ein Blech enthält ${n} Kekse.`, "der Kekse haben Schokostückchen. Wie viele sind das?"],
  [8, 20, n => `In einem Beet wachsen ${n} Tulpen.`, "der Tulpen sind rot. Wie viele sind das?"],
  [12, 35, n => `Für ein Spiel bastelt die Klasse ${n} Bildkarten.`, "der Karten zeigen Tiere. Wie viele sind das?"],
  [12, 40, n => `Ein Wollfaden ist ${n} cm lang.`, "des Fadens werden abgeschnitten. Wie lang ist das abgeschnittene Stück in cm?"],
  [16, 40, n => `Auf einem Fahrradparkplatz gibt es ${n} Stellplätze.`, "der Stellplätze sind belegt. Wie viele sind das?"],
  [12, 40, n => `In der Schulbücherei stehen ${n} Bücher in einem Regal.`, "der Bücher sind Sachbücher. Wie viele sind das?"],
  [8, 24, n => `Auf der Tafel hängen ${n} Magnete.`, "der Magnete sind rund. Wie viele sind das?"],
  [12, 32, n => `Im Supermarkt stehen ${n} Joghurtbecher in einer Kiste.`, "der Becher enthalten Erdbeerjoghurt. Wie viele sind das?"]
];

const rectangleScenarios = [
  ["Ein rechteckiges Foto", "cm", 13, 18, 9, 12],
  ["Eine rechteckige Postkarte", "cm", 14, 16, 9, 11],
  ["Ein rechteckiges Schneidebrett", "cm", 25, 35, 15, 22],
  ["Eine rechteckige Spielkarte", "cm", 8, 10, 5, 7],
  ["Ein rechteckiges Blumenbeet", "m", 3, 7, 1, 2],
  ["Ein rechteckiger Teppich", "m", 3, 5, 1, 2],
  ["Ein rechteckiger Hühnerauslauf", "m", 5, 9, 2, 4],
  ["Ein rechteckiger Sandkasten", "m", 3, 5, 1, 3],
  ["Ein rechteckiger Bilderrahmen", "cm", 20, 30, 15, 19],
  ["Eine rechteckige Picknickdecke", "m", 2, 3, 1, 2]
];

const lengthScenarios = [
  ["Ein Springseil", 2, 3], ["Eine Schnur zum Basteln", 2, 5],
  ["Ein Gartenschlauch", 10, 20], ["Ein Regalbrett", 1, 1],
  ["Ein Balken für ein Baumhaus", 2, 4], ["Ein Tisch für das Schulfest", 2, 3],
  ["Ein Verlängerungskabel", 3, 10], ["Ein kleiner Lieferwagen", 4, 6],
  ["Eine Bahn im Schwimmbad", 25, 25], ["Eine kurze Laufstrecke", 30, 50],
  ["Eine Girlande", 2, 5], ["Eine Werkbank", 1, 2]
];

const percentScenarios = [
  ["bike", [120, 160, 200, 240, 300], (n, p) => `Ein Fahrrad kostet ${n} €. Der Laden gibt ${p} % Rabatt. Um wie viele Euro sinkt der Preis?`],
  ["backpack", [20, 40, 60], (n, p) => `Ein Rucksack kostet ${n} €. Im Angebot ist er ${p} % günstiger. Wie viele Euro sparst du?`],
  ["books", [20, 40, 60, 80], (n, p) => `Die Bücherei hat ${n} neue Bücher. ${p} % davon sind Comics. Wie viele Comics sind neu?`],
  ["trail", [200, 400, 600, 800], (n, p) => `Ein Rundweg ist ${n} m lang. ${p} % des Weges führen über Holzstege. Wie viele Meter sind das?`],
  ["audience", [40, 60, 80, 100], (n, p) => `Ein kleiner Theatersaal hat ${n} Plätze. ${p} % der Plätze sind belegt. Wie viele Plätze sind belegt?`],
  ["seeds", [20, 40, 60, 80], (n, p) => `Eine Garten-AG sät ${n} Samen aus. ${p} % davon keimen in der ersten Woche. Wie viele Samen keimen in dieser Woche?`],
  ["juice", [200, 400, 600, 800, 1000], (n, p) => `Ein Krug enthält ${n} ml Apfelschorle. ${p} % davon sind Apfelsaft. Wie viele Milliliter Apfelsaft sind im Krug?`],
  ["tickets", [40, 60, 80, 100], (n, p) => `Für ein Schulkonzert gibt es ${n} Eintrittskarten. ${p} % davon wurden am ersten Tag verkauft. Wie viele Karten wurden an diesem Tag verkauft?`],
  ["basketball", [20, 40, 60], (n, p) => `Am Basketballkorb macht ein Kind ${n} Würfe. ${p} % davon treffen. Wie viele Treffer sind das?`],
  ["water", [80, 100, 120], (n, p) => `Eine Regentonne fasst ${n} l. Sie ist zu ${p} % gefüllt. Wie viele Liter Wasser sind in der Tonne?`]
];

const moneyCalculationScenarios = {
  add: [
    ["bakery", 7, 15, 12, 35, (a, b) => `Beim Bäcker kostet ein Laugenbrötchen ${a} und ein Stück Kuchen ${b}. Wie viel kosten beide zusammen?`],
    ["market", 10, 28, 15, 36, (a, b) => `Auf dem Wochenmarkt kosten die Möhren ${a} und die Äpfel ${b}. Wie viel kostet der Einkauf?`],
    ["school", 10, 35, 8, 25, (a, b) => `Für die Schule kauft Ina einen Block für ${a} und einen Bleistift für ${b}. Wie viel bezahlt sie?`],
    ["cinema", 60, 95, 25, 58, (a, b) => `Eine Kinokarte kostet ${a}, eine kleine Tüte Popcorn ${b}. Wie viel kostet beides zusammen?`],
    ["fair", 10, 28, 8, 22, (a, b) => `Beim Schulfest kostet ein Sandwich ${a} und ein Becher Saft ${b}. Wie viel kosten beide zusammen?`],
    ["flea-market", 15, 45, 30, 85, (a, b) => `Auf dem Flohmarkt kauft Cem ein Buch für ${a} und ein Puzzle für ${b}. Wie viel bezahlt er?`],
    ["flowers", 18, 36, 22, 50, (a, b) => `Eine Sonnenblume kostet ${a} und eine Rose ${b}. Wie viel kosten beide zusammen?`],
    ["savings", 15, 55, 25, 70, (a, b) => `Nele legt diese Woche ${a} und nächste Woche ${b} in ihr Sparschwein. Wie viel legt sie in den zwei Wochen hinein?`],
    ["post", 10, 24, 9, 12, (a, b) => `Eine Urlaubskarte kostet ${a}. Die Briefmarke kostet ${b}. Wie viel kostet beides zusammen?`]
  ],
  subtract: [
    ["ice", 50, 50, 15, 29, (a, b) => `Ein Eis kostet ${b}. Tarek bezahlt mit einem Schein über ${a}. Wie viel Wechselgeld bekommt er?`],
    ["museum", 100, 100, 35, 79, (a, b) => `Für das Museum hat Lina ${a} dabei. Die Eintrittskarte kostet ${b}. Wie viel Geld bleibt ihr?`],
    ["craft", 100, 150, 45, 85, (a, b) => `Die Bastelgruppe hat ${a} für Material eingeplant. Das Material kostet ${b}. Wie viel Geld bleibt übrig?`],
    ["pool", 50, 50, 28, 47, (a, b) => `Ein Kind zahlt am Schwimmbad ${a} für eine Karte, die ${b} kostet. Wie viel Rückgeld erhält es?`],
    ["flea-market", 60, 95, 20, 55, (a, b) => `Beim Flohmarkt nimmt Ben ${a} ein. Für die Standgebühr zahlt er ${b}. Wie viel bleibt ihm von den Einnahmen?`],
    ["savings", 70, 100, 20, 55, (a, b) => `Ein Spiel kostet ${a}. Jule hat schon ${b} dafür gespart. Wie viel Geld fehlt ihr noch?`],
    ["fruit", 20, 40, 10, 19, (a, b) => `Eine Schale Erdbeeren kostet ${a}, ein Apfel ${b}. Wie viel mehr kostet die Schale Erdbeeren?`],
    ["post", 50, 50, 12, 28, (a, b) => `Eine Postkarte mit Briefmarke kostet ${b}. Ali bezahlt mit einem Schein über ${a}. Wie viel Geld bekommt er zurück?`],
    ["zoo", 60, 85, 20, 45, (a, b) => `Eine Kinderkarte für den Tierpark kostet ${a}. Mit einem Gutschein werden ${b} vom Preis abgezogen. Wie viel kostet die Karte mit Gutschein?`]
  ]
};

function makeMoneyCalculation(subtract) {
  const [mathContext, minLeft, maxLeft, minRight, maxRight, prompt] = pickRandom(moneyCalculationScenarios[subtract ? "subtract" : "add"]);
  const left = randomInt(minLeft, maxLeft);
  const right = randomInt(minRight, maxRight);
  const answer = (subtract ? left - right : left + right) / 10;
  return {
    mathContext,
    text: `${prompt(formatEuro(left / 10), formatEuro(right / 10))} (in €)`,
    answer,
    numericTolerance: 1e-9,
    hint: "Stelle die Kommas untereinander.",
    solution: `${formatEuro(left / 10)} ${subtract ? "−" : "+"} ${formatEuro(right / 10)} = ${formatEuro(answer)}`
  };
}

function makeQuestion(topic) {
  const { grade } = topic;
  const focused = makeFocusedMathQuestion(topic, grade);
  if (focused) return focused;
  let a;
  let b;

  switch (topic.skill) {
    case "add": {
      const limit = topic.maxNumber || [0, 20, 100, 1000, 1000000, 1000000, 1000000][grade];
      const subtract = topic.operation === "subtract" || (!topic.operation && Math.random() < 0.5);
      a = randomInt(1, limit - 1);
      b = randomInt(1, subtract ? a : limit - a);
      const answer = subtract ? a - b : a + b;
      const operator = subtract ? "−" : "+";
      return { writtenCalculation: Math.max(a, b) >= 100 ? { left: a, right: b, operator } : null, text: `Wie viel ist ${a} ${operator} ${b}?`, answer, hint: "Rechne stellenweise und prüfe durch Überschlagen.", solution: `${a} ${operator} ${b} = ${answer}` };
    }
    case "compare": {
      const limit = grade === 1 ? 20 : 100;
      const step = randomInt(1, grade === 1 ? 5 : 10);
      const descending = Math.random() < 0.5;
      const start = descending ? randomInt(step * 3, limit) : randomInt(0, limit - step * 3);
      const delta = descending ? -step : step;
      const answer = start + 3 * delta;
      return { text: `Welche Zahl kommt als Nächstes? ${start}, ${start + delta}, ${start + 2 * delta}, …`, answer, hint: "Prüfe, ob die Zahlen größer oder kleiner werden. Finde dann die Schrittweite.", solution: `Es ${descending ? "gehen" : "kommen"} jeweils ${step} ${descending ? "weg" : "dazu"}. Die nächste Zahl ist ${answer}.` };
    }
    case "shapes": {
      const shapes = [{ name: "Dreieck", sides: 3 }, { name: "Viereck", sides: 4 }, { name: "Quadrat", sides: 4 }, { name: "Rechteck", sides: 4 }, { name: "Fünfeck", sides: 5 }, { name: "Sechseck", sides: 6 }];
      const left = pickRandom(shapes);
      const right = pickRandom(shapes);
      const feature = Math.random() < 0.5 ? "Ecken" : "Seiten";
      if (Math.random() < 0.5) {
        const pair = [left, right].sort((x, y) => x.name.localeCompare(y.name, "de"));
        return { key: `shapes:pair:${feature}:${pair.map((shape) => shape.name).join(":")}`, text: `Zwei Formen liegen getrennt nebeneinander: ein ${left.name} und ein ${right.name}. Wie viele ${feature} haben beide zusammen?`, answer: left.sides + right.sides, hint: "Zähle die Ecken oder Seiten jeder Form einzeln und addiere die beiden Anzahlen." };
      }
      return { text: `Wie viele ${feature} hat ein ${left.name}?`, answer: left.sides, hint: "Bei Vielecken ist die Anzahl der Ecken genauso groß wie die Anzahl der Seiten.", solution: `Ein ${left.name} hat ${left.sides} ${feature}.` };
    }
    case "multiply":
      a = randomInt(topic.written ? 12 : 2, topic.written ? 999 : 10);
      b = randomInt(2, topic.written ? 99 : 10);
      return { text: `Wie viel ist ${a} × ${b}?`, answer: a * b, hint: `Du kannst ${a} Gruppen mit je ${b} zählen.`, solution: `${a} × ${b} = ${a * b}` };
    case "money":
      return topic.wordProblems ? makeEverydayWordProblem() : makePurchaseQuestion();
    case "fractions": {
      const [min, max, intro, task] = pickRandom(fractionScenarios);
      const denominator = grade <= 4 ? pickRandom([2, 4]) : pickRandom([2, 3, 4, 5]);
      const multiplier = randomInt(Math.ceil(min / denominator), Math.floor(max / denominator));
      const numerator = randomInt(1, denominator - 1);
      const whole = denominator * multiplier;
      const answer = numerator * multiplier;
      return { mathContext: task, text: `${intro(whole)} ${numerator}/${denominator} ${task}`, answer, hint: `Teile ${whole} zuerst durch ${denominator}.`, solution: `${whole} : ${denominator} × ${numerator} = ${answer}` };
    }
    case "decimal": {
      const subtract = topic.operation === "subtract";
      if (topic.moneyContext) return makeMoneyCalculation(subtract);
      const x = randomInt(10, 99);
      const y = randomInt(10, 99);
      const left = (subtract ? Math.max(x, y) : x) / 10;
      const right = (subtract ? Math.min(x, y) : y) / 10;
      const answer = Math.round((subtract ? left - right : left + right) * 10) / 10;
      const operator = subtract ? "−" : "+";
      const format = value => value.toFixed(1).replace(".", ",");
      return { text: `Wie viel ist ${format(left)} ${operator} ${format(right)}?`, answer, hint: "Stelle die Kommas untereinander.", solution: `${format(left)} ${operator} ${format(right)} = ${format(answer)}` };
    }
    case "geometry": {
      const [object, unit, minLength, maxLength, minWidth, maxWidth] = pickRandom(rectangleScenarios);
      const length = randomInt(minLength, maxLength);
      const width = randomInt(minWidth, maxWidth);
      const perimeter = topic.measure === "perimeter" || (topic.measure !== "area" && Math.random() < 0.5);
      const answer = perimeter ? 2 * (length + width) : length * width;
      const resultUnit = perimeter ? unit : `${unit}²`;
      const calculation = perimeter ? `2 × (${length} + ${width})` : `${length} × ${width}`;
      return {
        mathContext: object,
        text: `${object} ist ${length} ${unit} lang und ${width} ${unit} breit. Wie groß ist ${perimeter ? "der Umfang" : "die Fläche"} in ${resultUnit}?`,
        answer,
        hint: perimeter ? "Der Umfang ist die Summe aller vier Seiten." : "Multipliziere die Länge mit der Breite.",
        solution: `${calculation} = ${answer} ${resultUnit}`
      };
    }
    case "units": {
      const scenarios = grade <= 2 ? lengthScenarios.filter(([, min]) => min <= 20) : lengthScenarios;
      const [object, min, max] = pickRandom(scenarios);
      const meters = randomInt(min, grade <= 2 ? Math.min(max, 20) : max);
      const centimeters = meters * 100;
      if (Math.random() < 0.5) {
        return { mathContext: object, text: `${object} ist ${centimeters} Zentimeter lang. Wie viele Meter sind das?`, answer: meters, hint: "100 Zentimeter sind ein Meter. Teile die Zentimeterzahl durch 100.", solution: `${centimeters} : 100 = ${meters} m` };
      }
      return { mathContext: object, text: `${object} ist ${meters} Meter lang. Wie viele Zentimeter sind das?`, answer: centimeters, hint: "Ein Meter besteht aus 100 Zentimetern.", solution: `${meters} × 100 = ${centimeters} cm` };
    }
    case "percent": {
      const [mathContext, totals, prompt] = pickRandom(percentScenarios);
      const percent = pickRandom([10, 20, 25, 50]);
      const whole = pickRandom(totals);
      const answer = whole * percent / 100;
      return { mathContext, text: prompt(whole, percent), answer, hint: percent === 25 ? "25 % ist ein Viertel." : percent === 50 ? "50 % ist die Hälfte." : "Prozent bedeutet „von hundert“.", solution: `${whole} × ${percent} : 100 = ${answer}` };
    }
    case "negative":
      a = randomInt(-15, 15);
      b = randomInt(-15, 15);
      return { text: `Wie viel ist ${a} + (${b})?`, answer: a + b, hint: "Nutze einen Zahlenstrahl und achte auf die Vorzeichen.", solution: `${a} + (${b}) = ${a + b}` };
    case "equation": {
      const x = randomInt(2, 12);
      const factor = randomInt(2, 8);
      const offset = randomInt(1, 12);
      return { text: `Löse die Gleichung: ${factor}x + ${offset} = ${factor * x + offset}. Was ist x?`, answer: x, hint: `Ziehe zuerst ${offset} auf beiden Seiten ab und teile dann durch ${factor}.`, solution: `x = (${factor * x + offset} − ${offset}) : ${factor} = ${x}` };
    }
    case "ratio": return makeRatioQuestion();
    case "powers": {
      const root = randomInt(2, 15);
      return { text: `Was ist √${root * root}?`, answer: root, hint: "Welche Zahl mal sich selbst ergibt die Zahl unter der Wurzel?", solution: `√${root * root} = ${root}, denn ${root}² = ${root * root}.` };
    }
    case "pythagoras": {
      const triples = [[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17], [7, 24, 25], [9, 12, 15]];
      const [sideA, sideB, hypotenuse] = triples[randomInt(0, triples.length - 1)];
      return { text: `Ein rechtwinkliges Dreieck hat Katheten ${sideA} cm und ${sideB} cm. Wie lang ist die Hypotenuse in cm?`, answer: hypotenuse, hint: "Nutze a² + b² = c² und ziehe dann die Quadratwurzel.", solution: `${sideA}² + ${sideB}² = ${hypotenuse}², also ist c = ${hypotenuse} cm.` };
    }
    case "quadratic": {
      const root = randomInt(2, 12);
      return { text: `Löse x² = ${root * root}. Nenne eine positive Lösung für x.`, answer: root, hint: "Ziehe auf beiden Seiten die Quadratwurzel.", solution: `x = ${root}, denn ${root}² = ${root * root}. (Es gibt auch die Lösung x = −${root}.)` };
    }
    case "linear": {
      const slope = randomInt(2, 7);
      const intercept = randomInt(1, 9);
      const x = randomInt(2, 8);
      return { text: `Für y = ${slope}x + ${intercept}: Wie groß ist y, wenn x = ${x}?`, answer: slope * x + intercept, hint: `Setze ${x} für jedes x ein und rechne zuerst die Multiplikation.`, solution: `y = ${slope} × ${x} + ${intercept} = ${slope * x + intercept}.` };
    }
    case "probability": {
      const total = [2, 4, 5, 10, 20][randomInt(0, 4)];
      const favorable = randomInt(1, total - 1);
      return { text: `Von ${total} gleich wahrscheinlichen Möglichkeiten sind ${favorable} günstig. Wie groß ist die Wahrscheinlichkeit in Prozent?`, answer: favorable / total * 100, hint: `Rechne günstige Möglichkeiten ÷ alle Möglichkeiten × 100.`, solution: `${favorable} : ${total} × 100 = ${favorable / total * 100} %.` };
    }
    case "trig": {
      const triples = [[3, 4, 5], [5, 12, 13], [8, 15, 17]];
      const [opposite, adjacent, hypotenuse] = triples[randomInt(0, triples.length - 1)];
      const useSine = Math.random() < 0.5;
      const numerator = useSine ? opposite : adjacent;
      const ratio = useSine ? "sin" : "cos";
      const sideName = useSine ? "Gegenkathete" : "Ankathete";
      const answer = Math.round(numerator / hypotenuse * 100) / 100;
      return { text: `In einem rechtwinkligen Dreieck ist die ${sideName} ${numerator} cm und die Hypotenuse ${hypotenuse} cm. Wie groß ist ${ratio}(α)? (auf zwei Stellen runden)`, answer, hint: `${ratio}(α) = ${sideName} ÷ Hypotenuse.`, solution: `${ratio}(α) = ${numerator} : ${hypotenuse} = ${answer.toFixed(2).replace(".", ",")}.` };
    }
    default:
      return { text: "Wie viel ist 7 + 5?", answer: 12, hint: "Zähle 5 von 7 aus weiter.", solution: "7 + 5 = 12." };
  }
}

function pickRandom(items) {
  return items[randomInt(0, items.length - 1)];
}

// Eigene Wortlisten je Klassenstufe: keine schwer ableitbaren Fremdwörter.
// Pro Stufe mindestens acht Wörter für eine vollständige, abwechslungsreiche Lektion.
const germanSpellingPairsByGrade = {
  1: [
    ["Kaze", "Katze"], ["Schuhle", "Schule"], ["Hunt", "Hund"], ["Buhm", "Baum"],
    ["Bluhme", "Blume"], ["Sone", "Sonne"], ["Bal", "Ball"], ["Mausz", "Maus"]
  ],
  2: [
    ["Fusball", "Fußball"], ["Schwimmbat", "Schwimmbad"], ["Fahrrat", "Fahrrad"],
    ["Feriehn", "Ferien"], ["Muter", "Mutter"], ["Waser", "Wasser"],
    ["Kinnt", "Kind"], ["Broot", "Brot"]
  ],
  3: [
    ["Bletter", "Blätter"], ["Hende", "Hände"], ["Källte", "Kälte"], ["Welder", "Wälder"],
    ["Biehne", "Biene"], ["Wisse", "Wiese"], ["Brif", "Brief"], ["Schtuhl", "Stuhl"]
  ],
  4: [
    ["Heuser", "Häuser"], ["Beume", "Bäume"], ["Treume", "Träume"], ["Meuse", "Mäuse"],
    ["leuft", "läuft"], ["Ferienn", "Ferien"], ["klain", "klein"], ["Zait", "Zeit"],
    ["Schlüsel", "Schlüssel"], ["Frühstük", "Frühstück"]
  ],
  5: [
    ["warscheinlich", "wahrscheinlich"], ["nähmlich", "nämlich"], ["Abendteuer", "Abenteuer"],
    ["interesant", "interessant"], ["plözlich", "plötzlich"], ["gefärlich", "gefährlich"],
    ["Herschaft", "Herrschaft"], ["Verwantschaft", "Verwandtschaft"]
  ]
};

germanSpellingPairsByGrade[6] = [
  ["entäuschen", "enttäuschen"], ["wiedersprechen", "widersprechen"], ["Verwandschaft", "Verwandtschaft"],
  ["unentlich", "unendlich"], ["Erlebniss", "Erlebnis"], ["Geheimniss", "Geheimnis"],
  ["Hoffnug", "Hoffnung"], ["Beschreibungg", "Beschreibung"], ["zuverläsig", "zuverlässig"], ["selbststendig", ["selbstständig", "selbständig"]]
];

const germanSpellingHintsByGrade = {
  1: "Sprich das Wort langsam. Achte auf jeden Laut und auf doppelte Buchstaben.",
  2: "Achte auf doppelte Buchstaben. Verlängere Wörter: Aus Hund wird Hunde.",
  3: "Achte auf ä und ie. Suche ein verwandtes Wort: Hand hilft dir bei Hände.",
  4: "Suche ein verwandtes Wort: Haus hilft dir bei Häuser. Achte auch auf ei, ie und doppelte Buchstaben.",
  6: "Prüfe den Wortstamm und die Wortbausteine. Verlängere Wörter und leite sie von verwandten Wörtern ab.",
  5: "Suche verwandte Wörter und prüfe den Wortstamm. Achte auf Dehnungszeichen und doppelte Buchstaben."
};

const germanWords = [
  { word: "Hund", type: "Nomen" }, { word: "springen", type: "Verb" },
  { word: "freundlich", type: "Adjektiv" }, { word: "Schule", type: "Nomen" },
  { word: "schreiben", type: "Verb" }, { word: "leise", type: "Adjektiv" },
  { word: "Gedanke", type: "Nomen" }, { word: "entdecken", type: "Verb" },
  { word: "vorsichtig", type: "Adjektiv" }, { word: "Freiheit", type: "Nomen" },
  { word: "untersuchen", type: "Verb" }, { word: "ungewöhnlich", type: "Adjektiv" }
];

// Fugenelemente für Komposita: erste Wortbestandteil + Fuge (Hund → Hunde-, Schule → Schul-)
const germanNounFuges = {
  Hund: "Hunde",
  Schule: "Schul",
  Gedanke: "Gedanken",
  Freiheit: "Freiheits"
};

const germanSentences = [
  { words: ["Der", "Hund", "bellt", "laut"], answer: "Der Hund bellt laut." },
  { words: ["Mia", "liest", "ein", "Buch"], answer: "Mia liest ein Buch." },
  { words: ["Am", "Morgen", "scheint", "die", "Sonne"], answer: "Am Morgen scheint die Sonne." },
  { words: ["Wir", "spielen", "nach", "der", "Schule", "im", "Garten"], answer: "Wir spielen nach der Schule im Garten." },
  { words: ["Der", "kleine", "Vogel", "singt"], answer: "Der kleine Vogel singt." },
  { words: ["Papa", "backt", "einen", "Kuchen"], answer: "Papa backt einen Kuchen." },
  { words: ["Lina", "malt", "ein", "Haus"], answer: "Lina malt ein Haus." },
  { words: ["Der", "Fuchs", "rennt", "schnell"], answer: "Der Fuchs rennt schnell." },
  { words: ["Obwohl", "es", "regnet", "gehen", "wir", "spazieren"], answer: "Obwohl es regnet, gehen wir spazieren." },
  { words: ["Die", "Forscherin", "erklärt", "das", "spannende", "Experiment"], answer: "Die Forscherin erklärt das spannende Experiment." },
  { words: ["Morgen", "besuchen", "meine", "Freunde", "das", "neue", "Museum"], answer: "Morgen besuchen meine Freunde das neue Museum." },
  { words: ["Nachdem", "der", "Unterricht", "beendet", "war", "fuhr", "Lena", "nach", "Hause"], answer: "Nachdem der Unterricht beendet war, fuhr Lena nach Hause." }
];

// Zusätzliche Textpools für schwierigere Leseaufgaben
const germanIntermediateTexts = [
  { text: "Anna hat ihren Hund im Park verloren. Sie ruft seinen Namen und sucht unter den Bäumen.", question: "Was sucht Anna?", options: ["ihren Hund", "einen Ball", "den Bus"], answer: "ihren Hund" },
  { text: "Max findet eine Karte mit einem Kreuz. Er beginnt zu graben und entdeckt eine alte Dose.", question: "Was hat Max entdeckt?", options: ["eine Dose", "ein Fahrrad", "ein Buch"], answer: "eine Dose" },
  { text: "Lara zieht ihre Regenstiefel an, bevor sie durch die Pfützen zum Garten geht.", question: "Warum zieht Lara Regenstiefel an?", options: ["Sie möchte durch Pfützen gehen.", "Sie fährt Fahrrad.", "Sie geht schwimmen."], answer: "Sie möchte durch Pfützen gehen." },
  { text: "Noah stellt einen Topf mit Bohnen auf die Fensterbank und gießt die Erde jeden Morgen.", question: "Was tut Noah jeden Morgen?", options: ["Er gießt die Erde.", "Er erntet Äpfel.", "Er fegt den Hof."], answer: "Er gießt die Erde." },
  { text: "Die Schulbücherei ist jeden Dienstag geöffnet. Mia gibt dort ein Buch zurück und leiht ein neues aus.", question: "Wann ist die Schulbücherei geöffnet?", options: ["Jeden Dienstag", "Jeden Sonntag", "Jeden Morgen"], answer: "Jeden Dienstag" },
  { text: "Ben baut aus Papier eine Brücke und prüft, ob ein Spielzeugauto darüberfahren kann.", question: "Was prüft Ben?", options: ["Ob das Auto über die Brücke fahren kann", "Ob das Papier schwimmen kann", "Ob das Auto fliegen kann"], answer: "Ob das Auto über die Brücke fahren kann" },
  { text: "Eine Biene fliegt von Blüte zu Blüte und sammelt Nektar für ihren Bienenstock.", question: "Was sammelt die Biene?", options: ["Nektar", "Blätter", "Wasser aus einem See"], answer: "Nektar" },
  { text: "Am Sonntag sperrt die Stadt eine Straße für den Wochenmarkt. Dort verkaufen Händler Obst und Gemüse.", question: "Was findet am Sonntag statt?", options: ["Ein Wochenmarkt", "Ein Fußballspiel", "Ein Konzert"], answer: "Ein Wochenmarkt" },
  { text: "Emil packt eine Trinkflasche und ein Brot in seinen Rucksack, bevor er zur Wanderung aufbricht.", question: "Wohin bricht Emil auf?", options: ["Zu einer Wanderung", "Zum Schwimmbad", "Zum Bahnhof"], answer: "Zu einer Wanderung" }
];

const germanAdvancedTexts = [
  { text: "Der alte Leuchtturm stand an der Küste und leuchtete jede Nacht. Schiffe fanden so sicher den Weg. Doch eines Tages wurde das Licht schwächer und die Leute mussten eine Lösung finden.", question: "Was ist das Hauptproblem im Text?", options: ["Der Leuchtturm wurde modernisiert", "Das Licht wird schwächer", "Es gibt keine Schiffe", "Die Küste wird verkauft"], answer: "Das Licht wird schwächer" },
  { text: "In der Stadt herrschte Hektik: Menschen eilten zu ihren Terminen, Busse fuhren im Takt, und nur der Park blieb ruhig. Der Erzähler beobachtet das Treiben und fühlt sich fremd.", question: "Welches Gefühl beschreibt der Erzähler?", options: ["Freude", "Fremdheit", "Wut", "Langeweile"], answer: "Fremdheit" }
];

const germanVocabulary = [
  { word: "froh", answer: "glücklich", options: ["glücklich", "traurig", "müde"] },
  { word: "rasch", answer: "schnell", options: ["leise", "schnell", "langsam"] },
  { word: "beginnen", answer: "anfangen", options: ["aufhören", "anfangen", "warten"] },
  { word: "riesig", answer: "gewaltig", options: ["winzig", "gewaltig", "schmal"] },
  { word: "mutig", answer: "tapfer", options: ["tapfer", "ängstlich", "vorsichtig"] },
  { word: "erstaunt", answer: "überrascht", options: ["gelangweilt", "überrascht", "wütend"] },
  { word: "klug", answer: "schlau", options: ["schlau", "müde", "laut"] },
  { word: "fröhlich", answer: "heiter", options: ["heiter", "dunkel", "langsam"] },
  { word: "still", answer: "ruhig", options: ["laut", "ruhig", "hektisch"] },
  { word: "kostbar", answer: "wertvoll", options: ["wertvoll", "nutzlos", "gewöhnlich"] },
  { word: "erlauben", answer: "gestatten", options: ["verbieten", "gestatten", "vergessen"] },
  { word: "sorgfältig", answer: "gründlich", options: ["gründlich", "flüchtig", "zufällig"] },
  { word: "überlegen", answer: "nachdenken", options: ["nachdenken", "vergessen", "rennen"] },
  { word: "unverzüglich", answer: "sofort", options: ["später", "sofort", "selten"] }
];

const germanPunctuationQuestions = [
  { text: "der Zug fährt gleich ab", answer: "Der Zug fährt gleich ab.", hint: "Das ist eine Aussage. Sie endet mit einem Punkt." },
  { text: "Wann beginnt der Film", answer: "Wann beginnt der Film?", hint: "Der Satz fragt nach einer Zeit." },
  { text: "wie schön der Garten ist", answer: "Wie schön der Garten ist!", hint: "Der Satz drückt starke Begeisterung aus." },
  { text: "Kannst du mir bitte helfen", answer: "Kannst du mir bitte helfen?", hint: "Der Satz ist eine Frage." },
  { text: "Morgen spielen wir im Park", answer: "Morgen spielen wir im Park.", hint: "Das ist eine Aussage. Sie endet mit einem Punkt." },
  { text: "Bringst du deinen Ball mit", answer: "Bringst du deinen Ball mit?", hint: "Der Satz ist eine Frage und endet mit einem Fragezeichen." },
  { text: "Lena liest ein spannendes Buch", answer: "Lena liest ein spannendes Buch.", hint: "Das ist eine Aussage. Sie endet mit einem Punkt." },
  { text: "Wann fährt der Bus ab", answer: "Wann fährt der Bus ab?", hint: "Der Satz fragt nach einer Zeit." },
  { text: "Ich nehme einen Apfel eine Birne und Trauben", answer: "Ich nehme einen Apfel, eine Birne und Trauben.", hint: "Bei einer Aufzählung trennt ein Komma die einzelnen Teile." },
  { text: "Wir bleiben drinnen weil es draußen stürmt", answer: "Wir bleiben drinnen, weil es draußen stürmt.", hint: "Vor einem Nebensatz mit „weil“ steht ein Komma." },
  { text: "Obwohl sie müde war las sie das Buch zu Ende", answer: "Obwohl sie müde war, las sie das Buch zu Ende.", hint: "Der Nebensatz am Satzanfang wird mit einem Komma abgetrennt." },
  { text: "Er packte Hefte Stifte und sein Wörterbuch ein", answer: "Er packte Hefte, Stifte und sein Wörterbuch ein.", hint: "Setze Kommas zwischen die Teile der Aufzählung." },
  { text: "Ich glaube dass wir den Weg finden", answer: "Ich glaube, dass wir den Weg finden.", hint: "Vor dem Nebensatz mit „dass“ steht ein Komma." },
  { text: "Nachdem der Regen aufgehört hatte gingen alle nach draußen", answer: "Nachdem der Regen aufgehört hatte, gingen alle nach draußen.", hint: "Trenne den Nebensatz am Satzanfang mit einem Komma ab." }
];

germanPunctuationQuestions.push(
  { text: "Wenn es regnet nehmen wir den Bus", answer: "Wenn es regnet, nehmen wir den Bus.", hint: "Trenne den vorangestellten Nebensatz mit einem Komma ab." },
  { text: "Bevor Mia geht packt sie ihre Tasche", answer: "Bevor Mia geht, packt sie ihre Tasche.", hint: "Nach dem Nebensatz mit „bevor“ steht ein Komma." }
);

const germanRegularVerbs = ["spielen", "lernen", "malen", "fragen", "lachen", "sagen", "kaufen", "kochen", "zeigen", "sammeln", "wandern", "turnen"];
const germanPersons = [
  { pronoun: "ich", present: "e", past: "te" },
  { pronoun: "du", present: "st", past: "test" },
  { pronoun: "er", present: "t", past: "te" },
  { pronoun: "wir", present: "en", past: "ten" },
  { pronoun: "ihr", present: "t", past: "tet" },
  { pronoun: "sie", present: "en", past: "ten" }
];

const germanSyllables = [
  ["Mama", 2], ["Oma", 2], ["Banane", 3], ["Tomate", 3],
  ["Elefant", 3], ["Hut", 1], ["Ball", 1], ["Schokolade", 4],
  ["Nase", 2], ["Telefon", 3], ["Rose", 2], ["Hase", 2]
];
const germanVerbSentences = [
  ["Mia malt ein Bild.", "malt"], ["Ben spielt im Garten.", "spielt"],
  ["Der Hund bellt.", "bellt"], ["Die Katze schläft.", "schläft"],
  ["Lina liest ein Buch.", "liest"], ["Oma kocht eine Suppe.", "kocht"],
  ["Der Vogel singt.", "singt"], ["Das Kind lacht.", "lacht"],
  ["Papa schwimmt im See.", "schwimmt"], ["Wir tanzen im Kreis.", "tanzen"]
];
const germanWordFamilies = [
  ["spielen", "Spieler", "Spiegel"], ["fahren", "Fahrer", "Farbe"],
  ["backen", "Bäcker", "Bagger"], ["laufen", "Läufer", "Lampe"],
  ["wohnen", "Wohnung", "Wolke"], ["lesen", "Leser", "Leiter"],
  ["malen", "Maler", "Mantel"], ["freundlich", "Freund", "Freitag"],
  ["singen", "Sänger", "Sonne"], ["bauen", "Bauwerk", "Bauch"]
];
const germanCompoundPairs = [
  ["Haus", "Tür"], ["Garten", "Tor"], ["Regen", "Jacke"], ["Hand", "Schuh"],
  ["Zahn", "Bürste"], ["Fuß", "Ball"], ["Schule", "Tasche"], ["Hund", "Hütte"],
  ["Regen", "Bogen"], ["Haus", "Dach"], ["Garten", "Zaun"], ["Hand", "Tuch"]
];
const germanMainIdeaTexts = [
  ["Auf dem Schulhof liegt Müll. Die Klasse sammelt Papier und Verpackungen auf. Danach ist der Hof sauber.", "Die Klasse säubert den Schulhof.", "Die Klasse baut einen Spielplatz."],
  ["Lena sät Bohnen. Jeden Tag gießt sie die Erde. Bald wachsen kleine Pflanzen.", "Lena zieht Pflanzen groß.", "Lena kauft Gemüse ein."],
  ["Im Winter finden Vögel wenig Futter. Ben füllt das Futterhaus. Nun kommen Meisen und Spatzen.", "Ben hilft Vögeln im Winter.", "Ben baut einen Schneemann."],
  ["Die Kinder wollen die Straße überqueren. Sie warten auf Grün. Dann gehen sie gemeinsam hinüber.", "Die Kinder überqueren die Straße sicher.", "Die Kinder verpassen ihren Bus."],
  ["Mia kann noch nicht gut schwimmen. Sie übt jede Woche im Kurs. Bald schafft sie eine ganze Bahn.", "Mia lernt durch regelmäßiges Üben schwimmen.", "Mia gewinnt einen Lauf."],
  ["Die Bücherei veranstaltet einen Lesetag. Kinder stellen ihre Lieblingsbücher vor. Viele leihen danach ein Buch aus.", "Ein Lesetag macht Kindern Lust auf Bücher.", "Die Bücherei bleibt geschlossen."],
  ["Es regnet seit Stunden. Der Weg steht unter Wasser. Die Wandergruppe nimmt deshalb einen anderen Weg.", "Die Wandergruppe ändert wegen des Regens ihren Weg.", "Die Wandergruppe sucht einen Badeplatz."],
  ["Ein Fahrradreifen ist platt. Opa findet das Loch und flickt es. Nun kann Ali wieder fahren.", "Opa repariert Alis Fahrradreifen.", "Ali bekommt ein neues Fahrrad."],
  ["In der Klasse ist es oft laut. Die Kinder vereinbaren Gesprächsregeln. Jetzt lassen sie einander ausreden.", "Gesprächsregeln helfen der Klasse beim Zuhören.", "Die Kinder üben ein Lied."]
];

const germanGradeSixCards = {
  "wordclass-six": [
    ["Bestimme die Wortart von „die“: Die Katze schläft.", "Artikel"],
    ["Bestimme die Wortart von „sie“: Heute liest sie.", "Pronomen"],
    ["Bestimme die Wortart von „weil“: Ich bleibe, weil es regnet.", "Konjunktion"],
    ["Bestimme die Wortart von „heute“: Heute spielen wir.", "Adverb"],
    ["Bestimme die Wortart von „liest“: Mia liest ein Buch.", "Verb"],
    ["Bestimme die Wortart von „Buch“: Mia liest ein Buch.", "Nomen"],
    ["Bestimme die Wortart von „spannende“: Das spannende Buch gefällt mir.", "Adjektiv"],
    ["Bestimme die Wortart von „und“: Mia liest und Ben malt.", "Konjunktion"],
    ["Bestimme die Wortart von „wir“: Wir gehen nach Hause.", "Pronomen"],
    ["Bestimme die Wortart von „dort“: Dort steht mein Fahrrad.", "Adverb"]
  ],
  "sentence-member": [
    ["Welches Satzglied ist „Mia“? Mia liest ein Buch.", "Subjekt"],
    ["Welches Satzglied ist „liest“? Mia liest ein Buch.", "Prädikat"],
    ["Welches Satzglied ist „ein Buch“? Mia liest ein Buch.", "Akkusativobjekt"],
    ["Welches Satzglied ist „dem Kind“? Oma hilft dem Kind.", "Dativobjekt"],
    ["Welches Satzglied ist „am Abend“? Wir spielen am Abend.", "Adverbiale Bestimmung der Zeit"],
    ["Welches Satzglied ist „im Garten“? Wir spielen im Garten.", "Adverbiale Bestimmung des Ortes"],
    ["Welches Satzglied ist „Der Hund“? Der Hund bellt laut.", "Subjekt"],
    ["Welches Satzglied ist „einen Ball“? Ben wirft einen Ball.", "Akkusativobjekt"],
    ["Welches Satzglied ist „seiner Freundin“? Ben gibt seiner Freundin ein Heft.", "Dativobjekt"],
    ["Welches Satzglied ist „schläft“? Die Katze schläft auf dem Sofa.", "Prädikat"]
  ],
  "reading-six": [
    ["Lies: Der Fuchs lobt den Gesang des Raben. Als der Rabe singt, fällt sein Käse herunter. Der Fuchs frisst ihn. Welche Lehre passt?", "Vorsicht vor eigennützigem Lob.", "Wer singt, bekommt immer eine Belohnung."],
    ["Lies: Bienen bestäuben Blüten. So können sich bei vielen Pflanzen Früchte entwickeln. Welche Aussage trifft zu?", "Bienen tragen zur Entstehung vieler Früchte bei.", "Bienen stellen Früchte selbst her."],
    ["Lies: Die Sonne lachte über dem Dorf. Welches sprachliche Mittel liegt vor?", "Personifikation", "Sachliche Mengenangabe"],
    ["Lies: Sein Rucksack war schwer wie ein Stein. Welches sprachliche Mittel liegt vor?", "Vergleich", "Wörtliche Rede"],
    ["Lies: Ich finde, unsere Pause sollte länger dauern. Was wird ausgedrückt?", "Eine Meinung", "Ein nachgewiesener Messwert"],
    ["Lies: Am Samstag bleibt die Bücherei wegen Bauarbeiten geschlossen. Was ist die Absicht?", "Über eine Schließung informieren", "Für ein neues Buch werben"],
    ["Lies: Bringe morgen bitte dein Sportzeug mit! Was ist die Absicht?", "Zu einer Handlung auffordern", "Ein vergangenes Erlebnis erzählen"],
    ["Lies: Zuerst spannte Ali die Schnur. Danach befestigte er den Drachen. Schließlich lief er los. Welche Wörter ordnen den Ablauf?", "Zuerst, danach, schließlich", "Ali, Schnur, Drachen"],
    ["Lies: Es war einmal eine Königin. Ein sprechender Vogel erfüllte ihr drei Wünsche. Welche Textsorte liegt nahe?", "Märchen", "Nachrichtenbericht"]
  ],
  "media-six": [
    ["Eine Meldung nennt weder Autor noch Datum oder Quelle. Was ist sinnvoll?", "Die Aussage mit verlässlichen Quellen vergleichen.", "Die Meldung sofort als Tatsache verbreiten."],
    ["Ein Beitrag verspricht ein Geschenk und verlangt deine Privatadresse. Was ist sinnvoll?", "Keine Daten eingeben und eine vertraute erwachsene Person fragen.", "Die Adresse sofort öffentlich posten."],
    ["Ein Artikel ist mit „Anzeige“ gekennzeichnet. Was bedeutet das?", "Es handelt sich um Werbung.", "Alle Aussagen wurden wissenschaftlich bewiesen."],
    ["Du übernimmst eine Information aus einem Sachtext für ein Referat. Was gehört dazu?", "Die Quelle angeben.", "Die Information als eigene Forschung ausgeben."],
    ["Ein Foto einer Mitschülerin soll veröffentlicht werden. Was musst du beachten?", "Vorher die nötige Einwilligung klären.", "Fotos darf man immer ohne Nachfrage veröffentlichen."],
    ["Zwei Webseiten nennen unterschiedliche Zahlen zu einem Ereignis. Was hilft beim Prüfen?", "Datum, Herkunft und Belege beider Angaben prüfen.", "Immer die größere Zahl auswählen."],
    ["Eine Suchmaschine zeigt einen Treffer ganz oben. Was folgt daraus?", "Der Inhalt muss trotzdem geprüft werden.", "Der Inhalt ist deshalb garantiert richtig."],
    ["Eine alte Nachricht wird ohne Datum erneut geteilt. Was solltest du prüfen?", "Ob die Meldung noch aktuell ist.", "Ob die Überschrift möglichst aufregend klingt."],
    ["Du willst einen Text in eigenen Worten zusammenfassen. Was ist wichtig?", "Den Sinn erhalten und die Quelle nennen.", "Nur einzelne Wörter austauschen und die Quelle weglassen."]
  ]
};

// Erweiterte, redaktionell geprüfte Übungspools: mindestens drei Durchläufe pro Inhaltspool.

germanSpellingPairsByGrade[1].push(...[
  ["Naseh", "Nase"],
  ["Hahse", "Hase"],
  ["Fihsch", "Fisch"],
  ["Tish", "Tisch"],
  ["Buchh", "Buch"],
  ["Milh", "Milch"],
  ["Gabell", "Gabel"],
  ["Tascheh", "Tasche"],
  ["Müze", "Mütze"],
  ["Wollke", "Wolke"],
  ["Löhwe", "Löwe"],
  ["Apfell", "Apfel"],
  ["Ehsel", "Esel"],
  ["Innsel", "Insel"],
  ["Entte", "Ente"],
  ["Hohse", "Hose"]
]);
germanSpellingPairsByGrade[2].push(...[
  ["Rater", "Räder"],
  ["Beten", "Betten"],
  ["Teler", "Teller"],
  ["Löfel", "Löffel"],
  ["Somer", "Sommer"],
  ["Winta", "Winter"],
  ["Kisen", "Kissen"],
  ["Trepe", "Treppe"],
  ["Bierne", "Birne"],
  ["Gahrten", "Garten"],
  ["Nuddel", "Nudel"],
  ["Häft", "Heft"],
  ["Rükken", "Rücken"],
  ["Brile", "Brille"],
  ["Schnekke", "Schnecke"],
  ["Tromell", "Trommel"]
]);
germanSpellingPairsByGrade[3].push(...[
  ["Tire", "Tiere"],
  ["Kniee", "Knie"],
  ["viell", "viel"],
  ["Spigel", "Spiegel"],
  ["Liedder", "Lieder"],
  ["Graser", "Gräser"],
  ["Aste", "Äste"],
  ["Zahne", "Zähne"],
  ["Körbbe", "Körbe"],
  ["Mäner", "Männer"],
  ["Stengel", "Stängel"],
  ["Schpielen", "spielen"],
  ["Schtein", "Stein"],
  ["Schturm", "Sturm"],
  ["Schtraße", "Straße"],
  ["Walt", "Wald"]
]);
germanSpellingPairsByGrade[4].push(...[
  ["Reuber", "Räuber"],
  ["Schäune", "Scheune"],
  ["Feur", "Feuer"],
  ["Fräunde", "Freunde"],
  ["Täuer", "teuer"],
  ["neuhn", "neun"],
  ["Bläustift", "Bleistift"],
  ["Aimer", "Eimer"],
  ["Kreutz", "Kreuz"],
  ["Träppe", "Treppe"],
  ["schneler", "schneller"],
  ["Himel", "Himmel"],
  ["Doner", "Donner"],
  ["Schif", "Schiff"],
  ["Höle", "Höhle"],
  ["Stiell", "Stiel"]
]);
germanSpellingPairsByGrade[5].push(...[
  ["grüntlich", "gründlich"],
  ["aufmerksamm", "aufmerksam"],
  ["Kentnis", "Kenntnis"],
  ["äuserlich", "äußerlich"],
  ["Fehrnsehen", "Fernsehen"],
  ["verdächtik", "verdächtig"],
  ["Dunkelhait", "Dunkelheit"],
  ["Wanderunk", "Wanderung"],
  ["überasschen", "überraschen"],
  ["Wirklichkait", "Wirklichkeit"],
  ["merkwürdich", "merkwürdig"],
  ["geheimnissvoll", "geheimnisvoll"],
  ["Hinderniss", "Hindernis"],
  ["vergesen", "vergessen"],
  ["aufpasen", "aufpassen"],
  ["Gedult", "Geduld"]
]);
germanSpellingPairsByGrade[6].push(...[
  ["Ereigniss", "Ereignis"],
  ["Verhältniss", "Verhältnis"],
  ["Gedächtniss", "Gedächtnis"],
  ["Kenntnise", "Kenntnisse"],
  ["Erläuterunk", "Erläuterung"],
  ["Begrüntung", "Begründung"],
  ["Vorausetzung", "Voraussetzung"],
  ["unabhängik", "unabhängig"],
  ["verständnissvoll", "verständnisvoll"],
  ["Zusamenhang", "Zusammenhang"],
  ["Wiederspruch", "Widerspruch"],
  ["verantwordlich", "verantwortlich"],
  ["empfelenswert", "empfehlenswert"],
  ["verschiden", "verschieden"],
  ["unterschidlich", "unterschiedlich"],
  ["entwikeln", "entwickeln"]
]);
germanWords.push(...[
  {"word": "Ball", "type": "Nomen"},
  {"word": "Haus", "type": "Nomen"},
  {"word": "Katze", "type": "Nomen"},
  {"word": "Baum", "type": "Nomen"},
  {"word": "Garten", "type": "Nomen"},
  {"word": "essen", "type": "Verb"},
  {"word": "malen", "type": "Verb"},
  {"word": "tanzen", "type": "Verb"},
  {"word": "lachen", "type": "Verb"},
  {"word": "trinken", "type": "Verb"},
  {"word": "klein", "type": "Adjektiv"},
  {"word": "bunt", "type": "Adjektiv"},
  {"word": "warm", "type": "Adjektiv"},
  {"word": "rund", "type": "Adjektiv"},
  {"word": "kalt", "type": "Adjektiv"},
  {"word": "Stuhl", "type": "Nomen"},
  {"word": "kochen", "type": "Verb"},
  {"word": "weich", "type": "Adjektiv"},
  {"word": "Tasche", "type": "Nomen"},
  {"word": "schwimmen", "type": "Verb"},
  {"word": "sauber", "type": "Adjektiv"},
  {"word": "Vogel", "type": "Nomen"},
  {"word": "schlafen", "type": "Verb"},
  {"word": "hell", "type": "Adjektiv"}
]);
germanVocabulary.push(...[
  {"word": "kalt", "answer": "kühl", "options": ["kühl", "heiß", "laut"]},
  {"word": "klein", "answer": "winzig", "options": ["winzig", "riesig", "schwer"]},
  {"word": "schön", "answer": "hübsch", "options": ["hübsch", "schmutzig", "müde"]},
  {"word": "stark", "answer": "kräftig", "options": ["kräftig", "schwach", "kühl"]},
  {"word": "finster", "answer": "dunkel", "options": ["dunkel", "hell", "weich"]},
  {"word": "erzählen", "answer": "berichten", "options": ["berichten", "schweigen", "laufen"]},
  {"word": "schauen", "answer": "blicken", "options": ["blicken", "schlafen", "essen"]},
  {"word": "rufen", "answer": "laut sprechen", "options": ["laut sprechen", "leise schlafen", "schnell laufen"]},
  {"word": "zornig", "answer": "wütend", "options": ["wütend", "zufrieden", "entspannt"]},
  {"word": "spazieren", "answer": "bummeln", "options": ["bummeln", "rennen", "schwimmen"]},
  {"word": "beenden", "answer": "abschließen", "options": ["abschließen", "beginnen", "verlieren"]},
  {"word": "leuchten", "answer": "strahlen", "options": ["strahlen", "regnen", "schweigen"]},
  {"word": "satt", "answer": "nicht mehr hungrig", "options": ["nicht mehr hungrig", "sehr durstig", "sehr müde"]},
  {"word": "erschöpft", "answer": "sehr müde", "options": ["sehr müde", "sehr fröhlich", "sehr laut"]},
  {"word": "behutsam", "answer": "vorsichtig", "options": ["vorsichtig", "hastig", "grob"]},
  {"word": "antworten", "answer": "erwidern", "options": ["erwidern", "fragen", "suchen"]},
  {"word": "bauen", "answer": "errichten", "options": ["errichten", "zerstören", "verstecken"]},
  {"word": "reden", "answer": "sprechen", "options": ["sprechen", "hören", "schreiben"]},
  {"word": "springen", "answer": "hüpfen", "options": ["hüpfen", "sitzen", "schlafen"]},
  {"word": "sauber", "answer": "rein", "options": ["rein", "schmutzig", "müde"]},
  {"word": "freundlich", "answer": "nett", "options": ["nett", "unhöflich", "kalt"]},
  {"word": "nass", "answer": "feucht", "options": ["feucht", "trocken", "heiß"]},
  {"word": "hilfsbereit", "answer": "unterstützend", "options": ["unterstützend", "abweisend", "schläfrig"]},
  {"word": "suchen", "answer": "nach etwas Ausschau halten", "options": ["nach etwas Ausschau halten", "etwas absichtlich verstecken", "etwas vergessen"]}
]);
germanSyllables.push(...[
  ["Auto", 2],
  ["Ampel", 2],
  ["Apfel", 2],
  ["Fenster", 2],
  ["Giraffe", 3],
  ["Krokodil", 3],
  ["Melone", 3],
  ["Tasse", 2],
  ["Brot", 1],
  ["Fisch", 1],
  ["Hund", 1],
  ["Maus", 1],
  ["Kuchen", 2],
  ["Salat", 2],
  ["Pirat", 2],
  ["Kamera", 3],
  ["Papagei", 3],
  ["Lokomotive", 5],
  ["Musik", 2],
  ["Rucksack", 2],
  ["Eis", 1],
  ["Boot", 1],
  ["Dose", 2],
  ["Limo", 2]
]);
germanVerbSentences.push(...[
  ["Der Frosch hüpft ins Wasser.", "hüpft"],
  ["Mira schneidet Papier.", "schneidet"],
  ["Die Kinder rennen zur Schule.", "rennen"],
  ["Paul trinkt ein Glas Wasser.", "trinkt"],
  ["Das Baby weint.", "weint"],
  ["Der Wind rauscht.", "rauscht"],
  ["Die Biene summt.", "summt"],
  ["Opa repariert sein Fahrrad.", "repariert"],
  ["Die Ärztin untersucht den Arm.", "untersucht"],
  ["Der Bäcker knetet den Teig.", "knetet"],
  ["Das Pferd frisst Gras.", "frisst"],
  ["Die Ente taucht.", "taucht"],
  ["Wir suchen den Schlüssel.", "suchen"],
  ["Nora schreibt einen Brief.", "schreibt"],
  ["Der Igel versteckt sich.", "versteckt"],
  ["Mein Bruder zeichnet ein Schiff.", "zeichnet"],
  ["Die Sonne scheint.", "scheint"],
  ["Das Eis schmilzt.", "schmilzt"],
  ["Im Garten blüht eine Rose.", "blüht"],
  ["Auf dem See schwimmt ein Boot.", "schwimmt"],
  ["Das Mädchen öffnet die Tür.", "öffnet"],
  ["Die Schnecke kriecht über den Weg.", "kriecht"],
  ["Im Ofen backt das Brot.", "backt"],
  ["Der Zug fährt in den Bahnhof.", "fährt"]
]);
germanWordFamilies.push(...[
  ["lernen", "Lernheft", "Laterne"],
  ["kaufen", "Verkäufer", "Koffer"],
  ["lachen", "Gelächter", "Lampe"],
  ["tanzen", "Tänzer", "Tante"],
  ["trinken", "Getränk", "Treppe"],
  ["suchen", "Suchbild", "Suppe"],
  ["schreiben", "Schrift", "Schrank"],
  ["reisen", "Reisende", "Reifen"],
  ["sprechen", "Sprache", "Sprosse"],
  ["fragen", "Frage", "Frosch"],
  ["arbeiten", "Arbeiter", "Abend"],
  ["zeichnen", "Zeichnung", "Ziege"],
  ["kochen", "Koch", "Kohle"],
  ["hören", "Gehör", "Höhle"],
  ["klingen", "Klang", "Kleider"],
  ["zählen", "Zahl", "Zaun"],
  ["schwimmen", "Schwimmer", "Schrank"],
  ["fliegen", "Flug", "Flasche"],
  ["schlafen", "Schlaf", "Schlauch"],
  ["rufen", "Ruf", "Ruder"],
  ["helfen", "Hilfe", "Hemd"],
  ["denken", "Gedanke", "Deckel"],
  ["warm", "Wärme", "Wand"],
  ["kalt", "Kälte", "Kamm"]
]);
germanCompoundPairs.push(...[
  ["Buch", "Seite"],
  ["Tisch", "Bein"],
  ["Tür", "Griff"],
  ["Haus", "Wand"],
  ["Schnee", "Mann"],
  ["Regen", "Wolke"],
  ["Milch", "Glas"],
  ["Wasser", "Flasche"],
  ["Wind", "Mühle"],
  ["Brot", "Dose"],
  ["Stadt", "Park"],
  ["Obst", "Korb"],
  ["Garten", "Haus"],
  ["Spiel", "Platz"],
  ["Winter", "Jacke"],
  ["Sommer", "Kleid"],
  ["Schule", "Hof"],
  ["Hund", "Leine"],
  ["Zahn", "Arzt"],
  ["Fuß", "Boden"],
  ["Hand", "Ball"],
  ["Buch", "Laden"],
  ["Fisch", "Teich"],
  ["Regen", "Schirm"]
]);
germanIntermediateTexts.push(...[
  {"text": "Am Montag ist das Schwimmbad geschlossen. Am Dienstag öffnet es wieder um neun Uhr.", "question": "Wann öffnet das Schwimmbad wieder?", "options": ["Am Dienstag um neun Uhr", "Am Montag um neun Uhr", "Am Sonntag um zehn Uhr"], "answer": "Am Dienstag um neun Uhr"},
  {"text": "Mila findet einen verletzten Igel. Sie holt eine erwachsene Person, statt das Tier allein anzufassen.", "question": "Wen holt Mila?", "options": ["Eine erwachsene Person", "Einen Bäcker", "Eine Reisegruppe"], "answer": "Eine erwachsene Person"},
  {"text": "Vor der Sportstunde stellt Tom seine Trinkflasche neben die Bank. Nach dem Spielen trinkt er daraus.", "question": "Wo steht die Trinkflasche?", "options": ["Neben der Bank", "Auf dem Dach", "Unter dem Bett"], "answer": "Neben der Bank"},
  {"text": "Ein heftiger Wind zerreißt den Drachen. Opa hilft Lia, das Papier mit Klebeband zu flicken.", "question": "Warum muss der Drachen geflickt werden?", "options": ["Der Wind hat ihn zerrissen.", "Er ist nass geworden.", "Er ist zu schwer."], "answer": "Der Wind hat ihn zerrissen."},
  {"text": "Die Klasse sammelt Kastanien für das Basteln. Jedes Kind legt seine Fundstücke in einen großen Korb.", "question": "Wofür sammelt die Klasse Kastanien?", "options": ["Zum Basteln", "Zum Schwimmen", "Zum Backen von Brot"], "answer": "Zum Basteln"},
  {"text": "Samira räumt zuerst die Stifte weg. Danach wischt sie den Tisch ab. Zum Schluss legt sie das Heft hin.", "question": "Was macht Samira zuletzt?", "options": ["Sie legt das Heft hin.", "Sie räumt die Stifte weg.", "Sie wischt den Boden."], "answer": "Sie legt das Heft hin."},
  {"text": "Der Bus fällt heute aus. Deshalb gehen Nils und sein Vater zu Fuß zum Bahnhof.", "question": "Warum gehen Nils und sein Vater zu Fuß?", "options": ["Der Bus fällt aus.", "Ihr Auto ist blau.", "Der Bahnhof ist geschlossen."], "answer": "Der Bus fällt aus."},
  {"text": "Eine Schnecke sitzt auf dem Gartenweg. Lea trägt sie vorsichtig an den Rand, damit niemand auf sie tritt.", "question": "Warum trägt Lea die Schnecke an den Rand?", "options": ["Damit niemand auf sie tritt", "Damit sie schneller läuft", "Damit sie fliegen lernt"], "answer": "Damit niemand auf sie tritt"},
  {"text": "Im Klassenraum ist die Luft stickig. Die Lehrerin öffnet für einige Minuten alle Fenster.", "question": "Was tut die Lehrerin?", "options": ["Sie öffnet die Fenster.", "Sie schaltet den Ofen ein.", "Sie schließt die Tür ab."], "answer": "Sie öffnet die Fenster."},
  {"text": "Farid leiht in der Bücherei ein Buch über den Weltraum aus. Er möchte mehr über Planeten erfahren.", "question": "Worüber möchte Farid mehr erfahren?", "options": ["Über Planeten", "Über Brot", "Über Fußballschuhe"], "answer": "Über Planeten"},
  {"text": "Das junge Eichhörnchen vergräbt eine Nuss unter einem Baum. Im Winter kann es dort Futter suchen.", "question": "Was vergräbt das Eichhörnchen?", "options": ["Eine Nuss", "Einen Stein", "Eine Feder"], "answer": "Eine Nuss"},
  {"text": "Beim Ausflug beginnt es zu regnen. Die Gruppe stellt sich unter das Dach einer Haltestelle.", "question": "Wo sucht die Gruppe Schutz?", "options": ["Unter dem Dach einer Haltestelle", "Mitten auf dem Feld", "Auf einem Baum"], "answer": "Unter dem Dach einer Haltestelle"},
  {"text": "Der Kuchen muss noch zehn Minuten im Ofen bleiben. Erst danach nimmt Papa ihn heraus.", "question": "Wann nimmt Papa den Kuchen heraus?", "options": ["Nach weiteren zehn Minuten", "Sofort", "Erst am nächsten Tag"], "answer": "Nach weiteren zehn Minuten"},
  {"text": "Elias hat sein Sportzeug vergessen. Seine Schwester bringt die Tasche vor der zweiten Stunde zur Schule.", "question": "Was hat Elias vergessen?", "options": ["Sein Sportzeug", "Seinen Haustürschlüssel", "Sein Fahrrad"], "answer": "Sein Sportzeug"},
  {"text": "Die Blätter der Zimmerpflanze hängen herunter. Die Erde ist trocken. Anja gießt die Pflanze.", "question": "Woran erkennt Anja, dass die Pflanze Wasser braucht?", "options": ["An der trockenen Erde und den hängenden Blättern", "An einer zerbrochenen Tasse", "Am roten Blumentopf"], "answer": "An der trockenen Erde und den hängenden Blättern"},
  {"text": "Luca möchte ein Vogelhaus bauen. Bevor er Holz zusägt, zeichnet er einen Plan mit den Maßen.", "question": "Was macht Luca vor dem Sägen?", "options": ["Er zeichnet einen Plan.", "Er streicht das fertige Haus.", "Er füllt Vogelfutter ein."], "answer": "Er zeichnet einen Plan."},
  {"text": "Im Museum dürfen die Kinder die alte Ritterrüstung ansehen. Anfassen ist zum Schutz des Stücks verboten.", "question": "Was dürfen die Kinder tun?", "options": ["Die Rüstung ansehen", "Die Rüstung anziehen", "Die Rüstung mitnehmen"], "answer": "Die Rüstung ansehen"},
  {"text": "Für das Picknick packt Jana Äpfel, Brot und Wasser ein. Den Müll nimmt die Familie später wieder mit.", "question": "Was macht die Familie mit dem Müll?", "options": ["Sie nimmt ihn wieder mit.", "Sie lässt ihn auf der Wiese.", "Sie wirft ihn in den Bach."], "answer": "Sie nimmt ihn wieder mit."},
  {"text": "Am Abend hört Tim ein Rascheln im Garten. Unter dem Laub entdeckt er einen Igel.", "question": "Was entdeckt Tim unter dem Laub?", "options": ["Einen Igel", "Einen Papagei", "Eine Katze"], "answer": "Einen Igel"},
  {"text": "Die Klasse fährt mit dem Zug nach Köln. Jedes Kind hat eine Fahrkarte im Rucksack.", "question": "Womit fährt die Klasse nach Köln?", "options": ["Mit dem Zug", "Mit einem Flugzeug", "Mit einem Schiff"], "answer": "Mit dem Zug"},
  {"text": "Ein Kind hat auf dem Spielplatz eine Mütze verloren. Ada bringt sie zum Fundbüro.", "question": "Wohin bringt Ada die Mütze?", "options": ["Zum Fundbüro", "In die Mülltonne", "Zu einer Bäckerei"], "answer": "Zum Fundbüro"},
  {"text": "Die neuen Schuhe drücken an der Ferse. Deshalb zieht Ole für die Wanderung seine alten Schuhe an.", "question": "Welche Schuhe trägt Ole bei der Wanderung?", "options": ["Seine alten Schuhe", "Die drückenden neuen Schuhe", "Gar keine Schuhe"], "answer": "Seine alten Schuhe"},
  {"text": "Die Schule sammelt Bücher für einen Tauschmarkt. Wer ein Buch abgibt, darf sich ein anderes aussuchen.", "question": "Was darf man nach dem Abgeben eines Buches tun?", "options": ["Ein anderes Buch aussuchen", "Alle Bücher behalten", "Die Schule verlassen"], "answer": "Ein anderes Buch aussuchen"},
  {"text": "Auf der Baustelle steht ein großes Schild. Es warnt davor, das abgesperrte Gelände zu betreten.", "question": "Wovor warnt das Schild?", "options": ["Vor dem Betreten des abgesperrten Geländes", "Vor dem Lesen eines Buches", "Vor dem Warten auf den Bus"], "answer": "Vor dem Betreten des abgesperrten Geländes"}
]);
germanMainIdeaTexts.push(...[
  ["Die Klasse möchte ein Fest feiern. Einige Kinder kümmern sich um Spiele, andere um Essen und Einladungen. Gemeinsam wird alles rechtzeitig fertig.", "Die Klasse bereitet ihr Fest gemeinsam vor.", "Die Klasse sagt ihr Fest wegen fehlender Hilfe ab."],
  ["Im Bach schwimmt Müll. Die Kinder informieren den örtlichen Umweltverein. Zusammen räumen sie das Ufer auf.", "Kinder und Verein helfen, den Bach sauberer zu machen.", "Die Kinder bauen eine Brücke über den Bach."],
  ["Emil verliert beim Spiel. Erst ärgert er sich. Dann gratuliert er der Siegerin und bittet um eine neue Runde.", "Emil lernt, fair mit einer Niederlage umzugehen.", "Emil möchte nie wieder mit anderen spielen."],
  ["Eine Baustelle sperrt den Schulweg. Die Schule zeichnet einen Ersatzweg auf. Am Morgen begleiten Erwachsene die Kinder.", "Die Schule organisiert einen sicheren Ersatzweg.", "Die Schule schließt wegen der Baustelle für immer."],
  ["Nora versteht eine Matheaufgabe nicht. Sie erklärt ihrem Freund, wo sie nicht weiterkommt. Gemeinsam finden sie den Fehler.", "Durch Nachfragen und Erklären löst Nora ihr Problem.", "Nora überspringt alle Matheaufgaben."],
  ["Die Stadt pflanzt neue Bäume. Im Sommer spenden sie Schatten. Viele Menschen ruhen sich dort bei Hitze aus.", "Die neuen Bäume bieten im Sommer Schatten.", "Die Bäume sorgen dafür, dass es nie mehr regnet."],
  ["Ben möchte Geld für ein Fahrrad sparen. Er notiert seine Einnahmen und Ausgaben. So erkennt er, wie viel er zurücklegen kann.", "Ben plant seine Ausgaben, um für ein Fahrrad zu sparen.", "Ben kauft jeden Tag ein neues Fahrrad."],
  ["Mira hat Angst vor dem Referat. Sie übt es zu Hause vor ihrer Familie. Am nächsten Tag spricht sie sicherer vor der Klasse.", "Vorbereitung hilft Mira beim Vortragen.", "Mira hält das Referat ohne Vorbereitung."],
  ["Ein Buch ist in der Bücherei beschädigt. Die Bibliothekarin klebt die losen Seiten fest. Danach kann es wieder ausgeliehen werden.", "Ein beschädigtes Buch wird repariert.", "Die Bücherei verschenkt alle Bücher."],
  ["Die Mannschaft verliert oft den Ball. Im Training übt sie kurze Pässe. Im nächsten Spiel gelingt das Zusammenspiel besser.", "Gezieltes Training verbessert das Zusammenspiel.", "Die Mannschaft trainiert jetzt nur noch Schwimmen."],
  ["Im Dorf gibt es keinen Laden mehr. Einige Menschen organisieren einen mobilen Verkaufsstand. Er kommt zweimal pro Woche auf den Platz.", "Ein mobiler Stand hilft bei der Versorgung im Dorf.", "Die Bewohner müssen ihr Dorf verlassen."],
  ["Lara entdeckt Schimmel auf einer Brotscheibe. Sie isst das Brot nicht und sagt zu Hause Bescheid. Die Familie prüft die übrigen Lebensmittel.", "Die Familie achtet auf verdorbene Lebensmittel.", "Die Familie benutzt das Brot für ein Kunstwerk."],
  ["Die Klasse beobachtet das Wetter. Jeden Mittag misst sie die Temperatur und trägt sie in eine Tabelle ein. Nach einer Woche vergleicht sie die Werte.", "Die Klasse sammelt und vergleicht Wetterdaten.", "Die Klasse entscheidet täglich über das Wetter."],
  ["Ein Sturm knickt einen Ast ab. Die Feuerwehr sperrt den gefährlichen Weg. Erst nach dem Wegräumen wird er wieder geöffnet.", "Ein gefährlicher Weg wird vorübergehend gesichert.", "Die Feuerwehr pflanzt einen Wald."],
  ["Im Zoo wird das Gehege umgebaut. Die Tiere ziehen vorübergehend in einen anderen Bereich. Danach haben sie mehr Platz.", "Der Umbau verbessert den Platz für die Tiere.", "Die Tiere werden für immer aus dem Zoo entfernt."],
  ["Am Bahnhof kann ein Besucher den Gleisplan nicht lesen. Sana erklärt ihm den Weg. So erreicht er seinen Zug rechtzeitig.", "Sana hilft einem Besucher bei der Orientierung.", "Sana kauft einen neuen Zug."],
  ["Die Kinder bauen ein Insektenhotel. Sie verwenden trockenes Holz und geeignete Röhren. Danach beobachten sie, welche Tiere einziehen.", "Die Kinder schaffen und beobachten Nistplätze für Insekten.", "Die Kinder stellen ein Hotel für Menschen auf."],
  ["Jonas findet eine Geldbörse. Er bringt sie mit einem Erwachsenen zur Polizei. Die Besitzerin bekommt sie später zurück.", "Jonas sorgt dafür, dass eine Fundsache zurückgegeben wird.", "Jonas gibt das gefundene Geld für Süßigkeiten aus."],
  ["Ein Familienmitglied hört schlecht. Die anderen sprechen deutlich und schauen es beim Reden an. So gelingt das Gespräch besser.", "Die Familie passt ihr Gespräch an die Bedürfnisse eines Mitglieds an.", "Die Familie redet künftig überhaupt nicht mehr."],
  ["Eine Theatergruppe hat wenig Platz auf der Bühne. Sie verändert ihre Kulissen und probt die Wege neu. Bei der Aufführung klappt alles.", "Die Theatergruppe passt ihre Planung an den vorhandenen Platz an.", "Die Theatergruppe baut ein neues Theater."],
  ["Die Nachbarn teilen sich Gartengeräte. Sie schreiben auf, wer etwas ausleiht. So braucht nicht jeder jedes Gerät zu kaufen.", "Die Nachbarn organisieren das gemeinsame Nutzen von Geräten.", "Die Nachbarn verschenken ihre Häuser."],
  ["Der neue Schüler kennt noch niemanden. Zwei Kinder laden ihn in der Pause zum Spiel ein. Bald findet er Anschluss.", "Eine Einladung hilft einem neuen Schüler, Kontakte zu knüpfen.", "Der neue Schüler zieht sofort wieder weg."],
  ["Eine Gruppe will wandern. Sie prüft vorher den Wetterbericht und packt passende Kleidung ein. Als es kühler wird, sind alle vorbereitet.", "Gute Planung hilft der Gruppe bei der Wanderung.", "Die Gruppe wandert ohne Ausrüstung durch Schnee."],
  ["Die Schule spart Strom. Leere Räume bleiben unbeleuchtet und Geräte werden ganz ausgeschaltet. Nach einem Monat wird der Verbrauch verglichen.", "Die Schule versucht, ihren Stromverbrauch zu senken.", "Die Schule kauft jeden Monat neue Lampen."]
]);
germanSentences.splice(8, 0, ...[
  {"words": ["Die", "Katze", "schläft", "auf", "dem", "Sofa"], "answer": "Die Katze schläft auf dem Sofa."},
  {"words": ["Ben", "trägt", "einen", "Rucksack"], "answer": "Ben trägt einen Rucksack."},
  {"words": ["Oma", "kocht", "eine", "Suppe"], "answer": "Oma kocht eine Suppe."},
  {"words": ["Der", "Bus", "hält", "an", "der", "Schule"], "answer": "Der Bus hält an der Schule."},
  {"words": ["Das", "Kind", "baut", "einen", "Turm"], "answer": "Das Kind baut einen Turm."},
  {"words": ["Die", "Ente", "schwimmt", "im", "Teich"], "answer": "Die Ente schwimmt im Teich."},
  {"words": ["Der", "Wind", "bewegt", "die", "Blätter"], "answer": "Der Wind bewegt die Blätter."},
  {"words": ["Mila", "schneidet", "das", "Papier"], "answer": "Mila schneidet das Papier."},
  {"words": ["Der", "Bäcker", "verkauft", "frisches", "Brot"], "answer": "Der Bäcker verkauft frisches Brot."},
  {"words": ["Unsere", "Klasse", "sammelt", "Kastanien"], "answer": "Unsere Klasse sammelt Kastanien."},
  {"words": ["Der", "Regen", "füllt", "die", "Tonne"], "answer": "Der Regen füllt die Tonne."},
  {"words": ["Der", "Zug", "fährt", "durch", "den", "Tunnel"], "answer": "Der Zug fährt durch den Tunnel."},
  {"words": ["Die", "Maus", "frisst", "ein", "Stück", "Käse"], "answer": "Die Maus frisst ein Stück Käse."},
  {"words": ["Lukas", "sucht", "seinen", "Schlüssel"], "answer": "Lukas sucht seinen Schlüssel."},
  {"words": ["Nora", "schreibt", "eine", "Karte"], "answer": "Nora schreibt eine Karte."},
  {"words": ["Das", "Pferd", "steht", "auf", "der", "Wiese"], "answer": "Das Pferd steht auf der Wiese."},
  {"words": ["Der", "Gärtner", "gießt", "die", "Blumen"], "answer": "Der Gärtner gießt die Blumen."},
  {"words": ["Die", "Lampe", "leuchtet", "hell"], "answer": "Die Lampe leuchtet hell."},
  {"words": ["Sara", "öffnet", "das", "Fenster"], "answer": "Sara öffnet das Fenster."},
  {"words": ["Die", "Schnecke", "kriecht", "langsam"], "answer": "Die Schnecke kriecht langsam."},
  {"words": ["Der", "Junge", "fängt", "den", "Ball"], "answer": "Der Junge fängt den Ball."},
  {"words": ["Die", "Kinder", "singen", "ein", "Lied"], "answer": "Die Kinder singen ein Lied."},
  {"words": ["Meine", "Schwester", "zeichnet", "ein", "Schiff"], "answer": "Meine Schwester zeichnet ein Schiff."},
  {"words": ["Der", "Igel", "versteckt", "sich", "im", "Laub"], "answer": "Der Igel versteckt sich im Laub."}
]);

germanPunctuationQuestions.push(...[
  {
    "text": "die Katze liegt auf dem Sofa",
    "answer": "Die Katze liegt auf dem Sofa.",
    "hint": "Achte auf die Satzart und auf den Satzanfang."
  },
  {
    "text": "Wann öffnet die Bücherei",
    "answer": "Wann öffnet die Bücherei?",
    "hint": "Achte auf die Satzart und auf den Satzanfang."
  },
  {
    "text": "Kannst du den Ball fangen",
    "answer": "Kannst du den Ball fangen?",
    "hint": "Achte auf die Satzart und auf den Satzanfang."
  },
  {
    "text": "die Kinder sammeln Blätter",
    "answer": "Die Kinder sammeln Blätter.",
    "hint": "Achte auf die Satzart und auf den Satzanfang."
  },
  {
    "text": "Wo liegt dein Heft",
    "answer": "Wo liegt dein Heft?",
    "hint": "Achte auf die Satzart und auf den Satzanfang."
  },
  {
    "text": "der Wind weht stark",
    "answer": "Der Wind weht stark.",
    "hint": "Achte auf die Satzart und auf den Satzanfang."
  },
  {
    "text": "Wie heißt dein Hund",
    "answer": "Wie heißt dein Hund?",
    "hint": "Achte auf die Satzart und auf den Satzanfang."
  },
  {
    "text": "morgen fährt unsere Klasse nach Köln",
    "answer": "Morgen fährt unsere Klasse nach Köln.",
    "hint": "Achte auf die Satzart und auf den Satzanfang."
  },
  {
    "text": "Warum ist die Straße gesperrt",
    "answer": "Warum ist die Straße gesperrt?",
    "hint": "Achte auf die Satzart und auf den Satzanfang."
  },
  {
    "text": "die Biene sammelt Nektar",
    "answer": "Die Biene sammelt Nektar.",
    "hint": "Achte auf die Satzart und auf den Satzanfang."
  },
  {
    "text": "Hast du deine Tasche dabei",
    "answer": "Hast du deine Tasche dabei?",
    "hint": "Achte auf die Satzart und auf den Satzanfang."
  },
  {
    "text": "im Garten blühen Rosen",
    "answer": "Im Garten blühen Rosen.",
    "hint": "Achte auf die Satzart und auf den Satzanfang."
  },
  {
    "text": "Wem gehört dieser Schlüssel",
    "answer": "Wem gehört dieser Schlüssel?",
    "hint": "Achte auf die Satzart und auf den Satzanfang."
  },
  {
    "text": "der Bus hält vor der Schule",
    "answer": "Der Bus hält vor der Schule.",
    "hint": "Achte auf die Satzart und auf den Satzanfang."
  },
  {
    "text": "Was möchtest du trinken",
    "answer": "Was möchtest du trinken?",
    "hint": "Achte auf die Satzart und auf den Satzanfang."
  },
  {
    "text": "heute backt Oma einen Kuchen",
    "answer": "Heute backt Oma einen Kuchen.",
    "hint": "Achte auf die Satzart und auf den Satzanfang."
  },
  {
    "text": "Mia liest ein Buch während Ben ein Bild malt",
    "answer": "Mia liest ein Buch, während Ben ein Bild malt.",
    "hint": "Trenne den Nebensatz oder die Teile der Aufzählung durch Kommas."
  },
  {
    "text": "Ich weiß nicht ob der Bus schon gefahren ist",
    "answer": "Ich weiß nicht, ob der Bus schon gefahren ist.",
    "hint": "Trenne den Nebensatz oder die Teile der Aufzählung durch Kommas."
  },
  {
    "text": "Weil die Straße gesperrt ist gehen wir einen anderen Weg",
    "answer": "Weil die Straße gesperrt ist, gehen wir einen anderen Weg.",
    "hint": "Trenne den Nebensatz oder die Teile der Aufzählung durch Kommas."
  },
  {
    "text": "Sobald die Sonne aufgeht singen die Vögel",
    "answer": "Sobald die Sonne aufgeht, singen die Vögel.",
    "hint": "Trenne den Nebensatz oder die Teile der Aufzählung durch Kommas."
  },
  {
    "text": "Wir warten bis der Regen aufhört",
    "answer": "Wir warten, bis der Regen aufhört.",
    "hint": "Trenne den Nebensatz oder die Teile der Aufzählung durch Kommas."
  },
  {
    "text": "Der Hund bellt obwohl er niemanden sieht",
    "answer": "Der Hund bellt, obwohl er niemanden sieht.",
    "hint": "Trenne den Nebensatz oder die Teile der Aufzählung durch Kommas."
  },
  {
    "text": "Lina packt Brot Käse und Äpfel ein",
    "answer": "Lina packt Brot, Käse und Äpfel ein.",
    "hint": "Trenne den Nebensatz oder die Teile der Aufzählung durch Kommas."
  },
  {
    "text": "Im Garten wachsen Möhren Erbsen und Salat",
    "answer": "Im Garten wachsen Möhren, Erbsen und Salat.",
    "hint": "Trenne den Nebensatz oder die Teile der Aufzählung durch Kommas."
  },
  {
    "text": "Der Rucksack ist leicht praktisch und wasserdicht",
    "answer": "Der Rucksack ist leicht, praktisch und wasserdicht.",
    "hint": "Trenne den Nebensatz oder die Teile der Aufzählung durch Kommas."
  },
  {
    "text": "Ich hoffe dass wir uns bald wiedersehen",
    "answer": "Ich hoffe, dass wir uns bald wiedersehen.",
    "hint": "Trenne den Nebensatz oder die Teile der Aufzählung durch Kommas."
  },
  {
    "text": "Falls du Hilfe brauchst kannst du mich fragen",
    "answer": "Falls du Hilfe brauchst, kannst du mich fragen.",
    "hint": "Trenne den Nebensatz oder die Teile der Aufzählung durch Kommas."
  },
  {
    "text": "Ben übt täglich damit er das Stück sicher spielen kann",
    "answer": "Ben übt täglich, damit er das Stück sicher spielen kann.",
    "hint": "Trenne den Nebensatz oder die Teile der Aufzählung durch Kommas."
  },
  {
    "text": "Ob der Laden noch offen ist weiß ich nicht",
    "answer": "Ob der Laden noch offen ist, weiß ich nicht.",
    "hint": "Trenne den Nebensatz oder die Teile der Aufzählung durch Kommas."
  },
  {
    "text": "Wir holen Holz bevor wir das Vogelhaus bauen",
    "answer": "Wir holen Holz, bevor wir das Vogelhaus bauen.",
    "hint": "Trenne den Nebensatz oder die Teile der Aufzählung durch Kommas."
  },
  {
    "text": "Die Kinder lachen singen und tanzen",
    "answer": "Die Kinder lachen, singen und tanzen.",
    "hint": "Trenne den Nebensatz oder die Teile der Aufzählung durch Kommas."
  },
  {
    "text": "Nachdem alle gegessen hatten räumten sie gemeinsam auf",
    "answer": "Nachdem alle gegessen hatten, räumten sie gemeinsam auf.",
    "hint": "Trenne den Nebensatz oder die Teile der Aufzählung durch Kommas."
  }
]);
germanGradeSixCards["wordclass-six"].push(...[
  [
    "Bestimme die Wortart von „ein“: Ein Vogel sitzt im Baum.",
    "Artikel"
  ],
  [
    "Bestimme die Wortart von „du“: Morgen kommst du zu uns.",
    "Pronomen"
  ],
  [
    "Bestimme die Wortart von „obwohl“: Wir gehen, obwohl es regnet.",
    "Konjunktion"
  ],
  [
    "Bestimme die Wortart von „gestern“: Gestern war schulfrei.",
    "Adverb"
  ],
  [
    "Bestimme die Wortart von „schreibt“: Ben schreibt einen Brief.",
    "Verb"
  ],
  [
    "Bestimme die Wortart von „Schlüssel“: Der Schlüssel liegt hier.",
    "Nomen"
  ],
  [
    "Bestimme die Wortart von „bunte“: Die bunte Tasche gefällt mir.",
    "Adjektiv"
  ],
  [
    "Bestimme die Wortart von „oder“: Wir lesen oder spielen.",
    "Konjunktion"
  ],
  [
    "Bestimme die Wortart von „ihr“: Am Abend kommt ihr.",
    "Pronomen"
  ],
  [
    "Bestimme die Wortart von „oben“: Oben wohnen meine Großeltern.",
    "Adverb"
  ],
  [
    "Bestimme die Wortart von „das“: Das Fenster ist offen.",
    "Artikel"
  ],
  [
    "Bestimme die Wortart von „niemand“: Heute fehlt niemand.",
    "Pronomen"
  ],
  [
    "Bestimme die Wortart von „denn“: Wir warten, denn der Bus kommt gleich.",
    "Konjunktion"
  ],
  [
    "Bestimme die Wortart von „bald“: Bald beginnt die Schule.",
    "Adverb"
  ],
  [
    "Bestimme die Wortart von „wachsen“: Die Pflanzen wachsen schnell.",
    "Verb"
  ],
  [
    "Bestimme die Wortart von „kalte“: Die kalte Suppe schmeckt nicht.",
    "Adjektiv"
  ]
]);
germanGradeSixCards["sentence-member"].push(...[
  [
    "Welches Satzglied ist „Unsere Klasse“? Unsere Klasse besucht ein Museum.",
    "Subjekt"
  ],
  [
    "Welches Satzglied ist „besucht“? Unsere Klasse besucht ein Museum.",
    "Prädikat"
  ],
  [
    "Welches Satzglied ist „ein Museum“? Unsere Klasse besucht ein Museum.",
    "Akkusativobjekt"
  ],
  [
    "Welches Satzglied ist „der Nachbarin“? Ben hilft der Nachbarin.",
    "Dativobjekt"
  ],
  [
    "Welches Satzglied ist „morgen“? Wir fahren morgen nach Köln.",
    "Adverbiale Bestimmung der Zeit"
  ],
  [
    "Welches Satzglied ist „vor der Schule“? Der Bus wartet vor der Schule.",
    "Adverbiale Bestimmung des Ortes"
  ],
  [
    "Welches Satzglied ist „Die Vögel“? Die Vögel singen im Baum.",
    "Subjekt"
  ],
  [
    "Welches Satzglied ist „ein Vogelhaus“? Opa baut ein Vogelhaus.",
    "Akkusativobjekt"
  ],
  [
    "Welches Satzglied ist „meinem Bruder“? Ich schenke meinem Bruder ein Buch.",
    "Dativobjekt"
  ],
  [
    "Welches Satzglied ist „schwimmt“? Die Ente schwimmt auf dem Teich.",
    "Prädikat"
  ],
  [
    "Welches Satzglied ist „am Dienstag“? Das Training beginnt am Dienstag.",
    "Adverbiale Bestimmung der Zeit"
  ],
  [
    "Welches Satzglied ist „unter dem Tisch“? Der Ball liegt unter dem Tisch.",
    "Adverbiale Bestimmung des Ortes"
  ],
  [
    "Welches Satzglied ist „einen Brief“? Samira schreibt einen Brief.",
    "Akkusativobjekt"
  ],
  [
    "Welches Satzglied ist „dem Patienten“? Die Ärztin hilft dem Patienten.",
    "Dativobjekt"
  ],
  [
    "Welches Satzglied ist „Das neue Fahrrad“? Das neue Fahrrad steht im Keller.",
    "Subjekt"
  ],
  [
    "Welches Satzglied ist „liest“? Mein Vater liest die Zeitung.",
    "Prädikat"
  ]
]);
germanGradeSixCards["reading-six"].push(...[
  [
    "Lies: Eine Ameise arbeitet im Sommer fleißig und legt Vorräte an. Eine Grille denkt nur ans Vergnügen. Im Winter fehlt ihr Nahrung. Welcher Gegensatz wird gezeigt?",
    "Vorsorge und Sorglosigkeit",
    "Mut und Körpergröße"
  ],
  [
    "Lies: Das Wasser gefriert bei großer Kälte. Dabei wird aus flüssigem Wasser festes Eis. Welche Textabsicht liegt vor?",
    "Einen Vorgang sachlich erklären",
    "Eine Figur zum Kauf überreden"
  ],
  [
    "Lies: Der Wind flüsterte durch die Zweige. Welches sprachliche Mittel liegt vor?",
    "Personifikation",
    "Vergleich mit „wie“"
  ],
  [
    "Lies: Die Straße zog sich wie ein graues Band durch die Landschaft. Welches sprachliche Mittel liegt vor?",
    "Vergleich",
    "Wörtliche Rede"
  ],
  [
    "Lies: Laut Fahrplan fährt der Bus um 8:15 Uhr ab. Welche Art von Aussage ist das?",
    "Eine überprüfbare Information",
    "Eine persönliche Vorliebe"
  ],
  [
    "Lies: Meiner Meinung nach ist dieser Film zu lang. Was zeigt die Formulierung „meiner Meinung nach“?",
    "Eine persönliche Bewertung",
    "Ein wörtliches Zitat aus dem Fahrplan"
  ],
  [
    "Lies: Erst schaltete sie den Strom ab. Dann wechselte eine Fachkraft die defekte Lampe. Weshalb ist die Reihenfolge wichtig?",
    "Die Arbeit soll sicher erfolgen.",
    "Die Lampe soll absichtlich kaputtgehen."
  ],
  [
    "Lies: Im Text wird die Figur zuerst als mutig beschrieben. Später zögert sie vor einer unbekannten Aufgabe. Was lässt sich daraus schließen?",
    "Eine mutige Person kann trotzdem unsicher sein.",
    "Die Figur ist im gesamten Text immer gleichgültig."
  ],
  [
    "Lies: Lisa wollte zum Fest. Doch dann sah sie den verletzten Vogel. Sie blieb bei ihm, bis Hilfe kam. Welche Entscheidung trifft Lisa?",
    "Sie stellt die Hilfe für das Tier vor ihren Festbesuch.",
    "Sie nimmt den Vogel als Schmuck mit zum Fest."
  ],
  [
    "Lies: Für den Ausflug brauchen alle ein Getränk. Auch ein kleiner Imbiss wird empfohlen. Was ist ausdrücklich erforderlich?",
    "Ein Getränk",
    "Eine große Süßigkeitentüte"
  ],
  [
    "Lies: Max sagte: „Ich habe den Schlüssel gefunden!“ Was steht zwischen den Anführungszeichen?",
    "Die wörtlich wiedergegebene Äußerung von Max",
    "Eine Erklärung des Verlags"
  ],
  [
    "Lies: In einer Tabelle stehen die Öffnungszeiten der Bücherei. Wo findest du die Zeit für Donnerstag am schnellsten?",
    "In der Zeile oder Spalte für Donnerstag",
    "In einer beliebigen Werbeanzeige"
  ],
  [
    "Lies: „Kaufe jetzt das beste Spiel aller Zeiten!“ Welche Absicht ist besonders deutlich?",
    "Zum Kauf bewegen",
    "Eine neutrale Messung beschreiben"
  ],
  [
    "Lies: Nachdem der Hund lange gesucht hatte, legte er sich erschöpft hin. Was bedeutet „erschöpft“ hier?",
    "Sehr müde",
    "Besonders neugierig"
  ],
  [
    "Lies: Eine Geschichte beginnt mitten in einer aufregenden Szene und erklärt die Vorgeschichte erst später. Was geschieht zuerst beim Lesen?",
    "Man erfährt die spannende Szene vor ihrer Vorgeschichte.",
    "Man liest zunächst sämtliche früheren Ereignisse."
  ],
  [
    "Lies: Drei Strophen beschreiben Regen, Wind und Sonne. Die Wörter am Zeilenende reimen sich. Welche Textsorte liegt nahe?",
    "Gedicht",
    "Warenrechnung"
  ]
]);
germanGradeSixCards["media-six"].push(...[
  [
    "Eine Nachricht verwendet eine auffällige Überschrift, aber liefert keinen Beleg. Wie prüfst du sie?",
    "Den vollständigen Text lesen und unabhängige Belege suchen.",
    "Nur nach der auffälligen Überschrift urteilen."
  ],
  [
    "Ein Anbieter bezahlt eine bekannte Person dafür, ein Produkt zu zeigen. Was muss beim Einordnen beachtet werden?",
    "Die Darstellung kann Werbung sein.",
    "Bezahlung macht jede Aussage automatisch objektiv."
  ],
  [
    "Ein Bild zeigt nur einen kleinen Ausschnitt eines Ereignisses. Was ist sinnvoll?",
    "Den Zusammenhang und weitere Informationen prüfen.",
    "Vom Ausschnitt auf den gesamten Ablauf schließen."
  ],
  [
    "Du findest dieselbe Behauptung auf vielen Webseiten, die alle voneinander abschreiben. Was bedeutet das?",
    "Viele Wiederholungen ersetzen keinen unabhängigen Beleg.",
    "Die Anzahl der Kopien beweist die Behauptung."
  ],
  [
    "In einem Referat zitierst du einen Satz wörtlich. Wie kennzeichnest du ihn?",
    "Mit Anführungszeichen und Quellenangabe.",
    "Als selbst erfundenen Satz ohne Kennzeichnung."
  ],
  [
    "Ein Chatbeitrag beleidigt einen Mitschüler. Wie kannst du helfen?",
    "Nicht weiterverbreiten und Unterstützung bei einer vertrauten Person suchen.",
    "Die Beleidigung zur Unterhaltung weiterleiten."
  ],
  [
    "Du möchtest ein sicheres Passwort wählen. Welche Eigenschaft hilft?",
    "Es ist lang und wird nicht für andere Konten wiederverwendet.",
    "Es besteht nur aus deinem öffentlich bekannten Vornamen."
  ],
  [
    "Eine App verlangt Zugriff auf dein Mikrofon, obwohl du nur ein Bild ansehen willst. Was ist sinnvoll?",
    "Prüfen, ob die Berechtigung für die Funktion erforderlich ist.",
    "Immer jede Berechtigung ohne Prüfung erlauben."
  ],
  [
    "Du nutzt eine Suchmaschine für ein Sachthema. Welche Suchanfrage ist meist hilfreicher?",
    "Passende, genaue Schlüsselwörter zum Thema.",
    "Beliebige Wörter ohne Bezug zum Thema."
  ],
  [
    "Eine Information nennt ein Datum und einen Messwert. Was hilft bei der Prüfung?",
    "Die ursprüngliche Veröffentlichung und ihre Methode suchen.",
    "Allein auf die Schriftfarbe achten."
  ],
  [
    "Du willst eine Information aus einem Lexikon in eigenen Worten erklären. Was ist wichtig?",
    "Den Inhalt verstehen und sinngemäß mit Quellenangabe wiedergeben.",
    "Ein paar Wörter tauschen und den Rest heimlich abschreiben."
  ],
  [
    "Ein Kontakt bittet dich im Chat um dein Passwort. Wie reagierst du?",
    "Das Passwort nicht weitergeben.",
    "Das Passwort öffentlich in die Gruppe schreiben."
  ],
  [
    "Eine Nachricht verspricht einen Gewinn, wenn du sie sofort weiterleitest. Was ist sinnvoll?",
    "Die Nachricht kritisch prüfen und nicht unter Zeitdruck verbreiten.",
    "Sie ungeprüft an alle Kontakte senden."
  ],
  [
    "Du findest online einen Fehler in deinem eigenen Beitrag. Was ist fair?",
    "Den Fehler berichtigen und die Korrektur verständlich machen.",
    "Den Fehler trotz besseren Wissens weiter als Tatsache darstellen."
  ],
  [
    "Zwei sachkundige Quellen widersprechen sich. Was ist ein guter nächster Schritt?",
    "Argumente, Daten und Veröffentlichungszeitpunkte vergleichen.",
    "Die Quelle mit dem schönsten Logo auswählen."
  ],
  [
    "Du darfst ein Bild nur unter Nennung des Urhebers nutzen. Was musst du tun?",
    "Die Nutzungsbedingungen beachten und den Urheber nennen.",
    "Den Namen entfernen und das Bild als eigenes ausgeben."
  ]
]);

const gardenSentence = germanSentences.find((item) => item.answer === "Wir spielen nach der Schule im Garten.");
gardenSentence.alternatives = [gardenSentence.answer, "Wir spielen im Garten nach der Schule."];

// Ab Klasse 5: längere Texte mit Schlussfolgerungen, Belegen und Textabsichten.
germanAdvancedTexts.push(...[
  {"text": "Die Schülerzeitung möchte über ein neues Busangebot berichten. Eine Schülerin kennt die Fahrzeiten nur aus einem älteren Aushang. Die Redaktion fragt deshalb beim Verkehrsunternehmen nach, bevor der Artikel erscheint.", "question": "Warum fragt die Redaktion beim Verkehrsunternehmen nach?", "answer": "Sie möchte die Angaben vor der Veröffentlichung überprüfen.", "options": ["Sie möchte die Angaben vor der Veröffentlichung überprüfen.", "Sie möchte den Aushang heimlich entfernen.", "Sie möchte keine Fahrzeiten nennen."]},
  {"text": "Auf dem Schulhof sollen neue Sitzbänke stehen. Einige Kinder wünschen sie sich nahe dem Fußballfeld, andere suchen einen ruhigen Platz zum Lesen. Der Schülerrat schlägt zwei getrennte Bereiche vor.", "question": "Welches Problem löst der Vorschlag des Schülerrats?", "answer": "Er berücksichtigt unterschiedliche Wünsche an den Schulhof.", "options": ["Er berücksichtigt unterschiedliche Wünsche an den Schulhof.", "Er verbietet allen Kindern das Lesen.", "Er verlegt die Schule an einen anderen Ort."]},
  {"text": "Ein Bach ist nach starkem Regen braun gefärbt. Im Bericht der Stadt steht, dass abgeschwemmte Erde die Färbung verursacht. Ob zusätzlich Schadstoffe enthalten sind, wird noch untersucht.", "question": "Welche Aussage ist durch den Bericht abgesichert?", "answer": "Abgeschwemmte Erde ist eine Ursache der Färbung.", "options": ["Abgeschwemmte Erde ist eine Ursache der Färbung.", "Der Bach enthält sicher keine Schadstoffe.", "Die Untersuchung ist bereits vollständig abgeschlossen."]},
  {"text": "Nora bereitet ein Referat vor. In einem Lexikon findet sie eine andere Jahreszahl als auf einer privaten Webseite ohne Quellenangabe. Statt eine Zahl zu raten, sucht sie nach dem Originaldokument.", "question": "Welche Fähigkeit zeigt Nora?", "answer": "Sie prüft widersprüchliche Informationen anhand ihrer Herkunft.", "options": ["Sie prüft widersprüchliche Informationen anhand ihrer Herkunft.", "Sie entscheidet ausschließlich nach der schöneren Gestaltung.", "Sie hält jede Internetseite für gleich zuverlässig."]},
  {"text": "Auf dem Plakat steht: Unsere Aufführung beginnt um 18 Uhr. Einlass ist ab 17:30 Uhr. Die Türen werden während der ersten Szene geschlossen gehalten. Sami kommt um 18:05 Uhr.", "question": "Welche Folge ist nach dem Plakat möglich?", "answer": "Sami muss bis zum Ende der ersten Szene warten.", "options": ["Sami muss bis zum Ende der ersten Szene warten.", "Sami darf das Theater nie wieder besuchen.", "Die Vorstellung beginnt wegen Sami erst später."]},
  {"text": "Eine Stadt testet für vier Wochen eine neue Fahrradstraße. Vor und nach dem Test werden Verkehr und Lärm gemessen. Erst danach soll entschieden werden, ob die Regelung bleibt.", "question": "Warum wird vor und nach dem Test gemessen?", "answer": "Die Stadt möchte die Auswirkungen vergleichen.", "options": ["Die Stadt möchte die Auswirkungen vergleichen.", "Die Stadt hat die dauerhafte Entscheidung schon im Text bekannt gegeben.", "Die Messung soll das Radfahren grundsätzlich verbieten."]},
  {"text": "Mira verspricht ihrer Freundin, beim Umzug zu helfen. Am selben Nachmittag wird sie zu einem Konzert eingeladen. Sie sagt die Einladung ab und hilft beim Tragen der Kisten.", "question": "Welche Eigenschaft zeigt Miras Entscheidung besonders?", "answer": "Zuverlässigkeit", "options": ["Zuverlässigkeit", "Gleichgültigkeit", "Verschwendung"]},
  {"text": "Ein Jugendlicher entdeckt auf einer Wanderung einen umgestürzten Baum auf dem Weg. Er findet einen sicheren Umweg, informiert die Gruppe und meldet das Hindernis später der zuständigen Stelle.", "question": "Welche Überschrift fasst den Text am besten zusammen?", "answer": "Ein Hindernis erkennen und verantwortungsvoll handeln", "options": ["Ein Hindernis erkennen und verantwortungsvoll handeln", "Eine Wanderung ohne jedes Problem", "Ein Baum wird absichtlich gefällt"]},
  {"text": "Im Bericht über das Sportfest steht, welche Wettbewerbe stattfanden und wie viele Klassen teilnahmen. Im Kommentar daneben erklärt eine Schülerin, warum sie das Fest gelungen fand.", "question": "Wodurch unterscheiden sich Bericht und Kommentar hier?", "answer": "Der Kommentar enthält ausdrücklich eine persönliche Bewertung.", "options": ["Der Kommentar enthält ausdrücklich eine persönliche Bewertung.", "Nur der Bericht darf Wörter enthalten.", "Der Kommentar nennt überhaupt kein Thema."]},
  {"text": "Zwei Klassen sammeln Altpapier. Klasse A sammelt insgesamt mehr, hat aber doppelt so viele Kinder wie Klasse B. Die Lehrerin schlägt vor, auch die Menge pro Kind zu betrachten.", "question": "Wozu dient der zusätzliche Vergleich?", "answer": "Er berücksichtigt die unterschiedliche Größe der Klassen.", "options": ["Er berücksichtigt die unterschiedliche Größe der Klassen.", "Er beweist, dass eine Klasse nichts gesammelt hat.", "Er ersetzt die Messung durch eine beliebige Schätzung."]},
  {"text": "Eine Bibliothek führt einen neuen Rückgabeautomaten ein. Bücher können nun auch abgegeben werden, wenn die Ausleihtheke geschlossen ist. Die Ausleihe neuer Bücher bleibt an die Öffnungszeiten gebunden.", "question": "Welche Handlung wird durch die Änderung zusätzlich möglich?", "answer": "Bücher außerhalb der Öffnungszeiten der Theke zurückgeben", "options": ["Bücher außerhalb der Öffnungszeiten der Theke zurückgeben", "Zu jeder Zeit neue Bücher an der Theke ausleihen", "Alle ausgeliehenen Bücher dauerhaft behalten"]},
  {"text": "Eine Klasse untersucht, wie schnell Kresse wächst. Alle Töpfe erhalten dieselbe Erde und gleich viel Wasser. Nur die Lichtmenge unterscheidet sich. Die Kinder vergleichen die Pflanzen täglich.", "question": "Warum bleiben Erde und Wassermenge gleich?", "answer": "So lässt sich der Einfluss des Lichts besser untersuchen.", "options": ["So lässt sich der Einfluss des Lichts besser untersuchen.", "Damit alle Pflanzen sicher gleich schnell wachsen.", "Damit die Lichtmenge keine Rolle spielen kann."]},
  {"text": "In einem Leserbrief fordert ein Vater einen Zebrastreifen vor der Schule. Er beschreibt die schwierige Überquerung am Morgen und nennt beobachtete gefährliche Situationen.", "question": "Welche Funktion haben die beschriebenen Situationen?", "answer": "Sie begründen seine Forderung.", "options": ["Sie begründen seine Forderung.", "Sie erklären den Bau eines Fahrrads.", "Sie sollen die Schule aus dem Ort entfernen."]},
  {"text": "Luca findet einen Schlüssel auf dem Sportplatz. Zuerst möchte er ihn einfach liegen lassen. Dann denkt er an seine eigene Suche nach einem verlorenen Schlüssel und bringt den Fund zur Aufsicht.", "question": "Was verändert Lucas Entscheidung?", "answer": "Er versetzt sich in die Lage einer Person, die etwas verloren hat.", "options": ["Er versetzt sich in die Lage einer Person, die etwas verloren hat.", "Er erhält im Text eine Belohnung.", "Der Schlüssel beginnt zu sprechen."]},
  {"text": "Auf einer Verpackung steht, dass sie vollständig recycelbar ist. Im Informationstext wird erklärt, dass Recycling außerdem eine richtige Trennung und Sammlung voraussetzt.", "question": "Welche Schlussfolgerung passt?", "answer": "Recycelbar bedeutet nicht, dass jede weggeworfene Verpackung tatsächlich recycelt wird.", "options": ["Recycelbar bedeutet nicht, dass jede weggeworfene Verpackung tatsächlich recycelt wird.", "Recycelbare Verpackungen müssen nicht gesammelt werden.", "Die Mülltrennung hat laut Text keine Bedeutung."]},
  {"text": "Eine Schule möchte eine Wiese für den Sportunterricht nutzen. Dort wachsen im Frühjahr seltene Blumen. Die Gruppen einigen sich darauf, einen Teil der Fläche auszusparen.", "question": "Was kennzeichnet die Einigung?", "answer": "Sie verbindet Nutzung mit Rücksicht auf die Pflanzen.", "options": ["Sie verbindet Nutzung mit Rücksicht auf die Pflanzen.", "Sie verlangt, sämtliche Blumen zu entfernen.", "Sie verbietet jede Bewegung auf dem Schulgelände."]},
  {"text": "In der Geschichte zieht Lina in eine neue Stadt. Anfangs antwortet sie im Unterricht kaum. Nachdem sie im Theaterprojekt eine Rolle übernommen hat, spricht sie häufiger mit anderen Kindern.", "question": "Welche Entwicklung beschreibt der Text?", "answer": "Lina gewinnt durch eine gemeinsame Tätigkeit mehr Kontakt zu anderen.", "options": ["Lina gewinnt durch eine gemeinsame Tätigkeit mehr Kontakt zu anderen.", "Lina zieht im Verlauf des Textes erneut um.", "Lina verliert jedes Interesse an Gesprächen."]},
  {"text": "Die Wandergruppe plant eine lange Strecke. Der Wetterbericht kündigt für den Nachmittag Gewitter an. Die Leitung wählt deshalb eine kürzere Route mit einer früh erreichbaren Schutzhütte.", "question": "Wie wirkt sich die neue Information auf die Planung aus?", "answer": "Die Leitung passt Strecke und Schutzmöglichkeiten an das Wetter an.", "options": ["Die Leitung passt Strecke und Schutzmöglichkeiten an das Wetter an.", "Die Leitung verlängert die Strecke ohne Pause.", "Der Wetterbericht verändert im Text die Jahreszeit."]},
  {"text": "Ein Sachbuch beschreibt zuerst, wie ein Wasserrad gebaut ist. Anschließend erklärt es mit Pfeilen, wie fließendes Wasser das Rad bewegt. Der Text und die Zeichnung ergänzen sich.", "question": "Welche Information liefern die Pfeile besonders?", "answer": "Die Bewegungsrichtung im dargestellten Ablauf", "options": ["Die Bewegungsrichtung im dargestellten Ablauf", "Das genaue Alter des Buches", "Die persönliche Meinung des Zeichners"]},
  {"text": "Ein Artikel meldet, dass immer mehr Kinder mit dem Fahrrad zur Schule kommen. Als Beleg nennt er eine Zählung an zwei Tagen. Die Redaktion weist darauf hin, dass Regen das Ergebnis beeinflussen kann.", "question": "Warum wird auf den Regen hingewiesen?", "answer": "Die Bedingungen der Zählung können die Zahl der Fahrräder beeinflussen.", "options": ["Die Bedingungen der Zählung können die Zahl der Fahrräder beeinflussen.", "Bei Regen gibt es grundsätzlich keine Schulen.", "Die genannte Zählung ist laut Text frei erfunden."]},
  {"text": "Vor dem Klassenausflug liest Jona die Hinweise: Festes Schuhwerk ist erforderlich. Eine Regenjacke wird empfohlen. Ein eigenes Fernglas ist freiwillig. Er kann nur einen kleinen Rucksack mitnehmen.", "question": "Welche Ausrüstung ist nach den Hinweisen verbindlich?", "answer": "Festes Schuhwerk", "options": ["Festes Schuhwerk", "Ein eigenes Fernglas", "Ein zusätzlicher großer Koffer"]},
  {"text": "Ein Museum zeigt dieselbe Landschaft auf zwei Bildern aus verschiedenen Zeiten. Auf dem älteren Bild verläuft ein Bach offen. Auf dem neueren stehen dort Häuser. Die Beschriftung erklärt, dass der Bach unterirdisch verlegt wurde.", "question": "Welche Frage beantwortet die Beschriftung?", "answer": "Warum der Bach auf dem neueren Bild nicht mehr offen zu sehen ist", "options": ["Warum der Bach auf dem neueren Bild nicht mehr offen zu sehen ist", "Wer alle Häuser gebaut hat", "Wie viel jedes Bild gekostet hat"]}
]);
germanRegularVerbs.push("wohnen", "leben", "suchen", "holen", "packen", "feiern", "lieben", "üben", "hören", "führen", "fühlen", "zählen");

function makeFocusedGermanQuestion(topic) {
  if (germanGradeSixCards[topic.mode]) {
    const [text, answer, distractor] = pickRandom(germanGradeSixCards[topic.mode]);
    const options = distractor ? [answer, distractor] : [...new Set(germanGradeSixCards[topic.mode].map((card) => card[1]))];
    return { text, answer, options: shuffled(options), hint: topic.explanation };
  }
  if (topic.mode === "syllables") {
    const [word, count] = pickRandom(germanSyllables);
    return { text: `Wie viele Silben hat „${word}“?`, answer: count, hint: "Sprich das Wort langsam und klatsche bei jeder Silbe einmal." };
  }
  if (topic.mode === "verb-find") {
    const [sentence, answer] = pickRandom(germanVerbSentences);
    return { text: `Welches Wort ist das Tunwort (Verb)? ${sentence}`, answer, hint: "Frage: Was tut jemand? Schreibe nur das Verb." };
  }
  if (topic.mode === "word-family") {
    const [word, answer, distractor] = pickRandom(germanWordFamilies);
    return { text: `Welches Wort gehört zur Wortfamilie von „${word}“?`, answer, options: shuffled([answer, distractor]), hint: "Achte auf den gemeinsamen Wortstamm und die verwandte Bedeutung." };
  }
  return null;
}

function shuffled(items) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const other = randomInt(0, index);
    [result[index], result[other]] = [result[other], result[index]];
  }
  return result;
}

function makeGermanQuestion(topic) {
  const { grade } = topic;
  const focused = makeFocusedGermanQuestion(topic);
  if (focused) return focused;
  switch (topic.skill) {
    case "de-spelling": {
      const pool = germanSpellingPairsByGrade[grade];
      const [wrong, answer] = pickRandom(pool);
      return { text: `Schreibe das Wort richtig: ${wrong}`, answer, hint: germanSpellingHintsByGrade[grade] };
    }
    case "de-wordclass": {
      const pool = grade <= 2 ? germanWords.filter((item) => !["Gedanke", "Freiheit", "untersuchen", "ungewöhnlich", "entdecken", "vorsichtig"].includes(item.word)) : germanWords;
      const item = pickRandom(pool);
      return { text: `Zu welcher Wortart gehört „${item.word}“? (Nomen, Verb oder Adjektiv)`, answer: item.type, hint: "Nomen bezeichnen Dinge, Verben Tätigkeiten und Adjektive Eigenschaften." };
    }
    case "de-wordorder": {
      const pool = germanSentences.slice(0, grade <= 4 ? 32 : germanSentences.length);
      const item = pickRandom(pool);
      const words = [...item.words];
      for (let index = words.length - 1; index > 0; index -= 1) {
        const swapIndex = randomInt(0, index);
        [words[index], words[swapIndex]] = [words[swapIndex], words[index]];
      }
      return { key: `sentence:${item.answer}`, text: `Ordne die Wörter zu einem Satz: ${words.join(" / ")}. Beginne mit „${item.words.slice(0, item.words[0] === "Am" ? 2 : 1).join(" ")}“.`, answer: item.alternatives || item.answer, caseSensitive: true, hint: "Beachte den vorgegebenen Satzanfang. Schreibe einen Aussagesatz mit Punkt am Ende." };
    }
    case "de-vocabulary": {
      const pool = grade <= 2 ? germanVocabulary.filter((item) => !["kostbar", "erlauben", "sorgfältig", "überlegen", "unverzüglich", "behutsam", "antworten", "bauen", "hilfsbereit"].includes(item.word)) : germanVocabulary;
      const item = pickRandom(pool);
      return { text: `Welches Wort bedeutet ungefähr dasselbe wie „${item.word}“? (${item.options.join(", ")})`, answer: item.answer, hint: "Suche das Wort mit einer ähnlichen Bedeutung." };
    }
    case "de-grammar": {
      const verb = pickRandom(germanRegularVerbs);
      const person = pickRandom(germanPersons);
      const tense = grade < 5 || Math.random() < 0.5 ? "present" : "past";
      const tenseLabel = tense === "present" ? "Präsens" : "Präteritum";
      // Verben auf -eln/-ern behalten die Endsilbe im Stamm: sammeln → sammel-, wandern → wander-
      const elErn = verb.endsWith("eln") || verb.endsWith("ern");
      const stem = elErn ? verb.slice(0, -1) : verb.slice(0, -2);
      let answer;
      if (person.pronoun === "sie") {
        // „sie“ ist vieldeutig: Singular- und Pluralform sind beide korrekt (sie sammelte / sie sammelten)
        answer = tense === "past"
          ? [`${stem}te`, `${stem}ten`]
          : [`${stem}${germanPersons[2].present}`, elErn ? verb : `${stem}en`];
      } else if (elErn && tense === "present") {
        if (person.pronoun === "wir") {
          answer = verb;
        } else if (person.pronoun === "ich") {
          // Stamm-e fällt vor der Endung -e weg: sammle, wandre
          answer = [`${stem}e`, `${verb.replace(/e([lr])n$/, "$1")}e`];
        } else {
          answer = `${stem}${person.present}`;
        }
      } else {
        answer = `${stem}${tense === "past" ? person.past : person.present}`;
      }
      return { text: `Setze „${verb}“ für „${person.pronoun}“ ins ${tenseLabel}: ${person.pronoun} ___`, answer, hint: "Bestimme zuerst den Wortstamm und ergänze die passende Verbendung." };
    }
    case "de-punctuation": {
      const pool = grade === 6 ? germanPunctuationQuestions.filter((item) => item.answer.includes(",")) : grade < 4 ? germanPunctuationQuestions.filter((item) => !item.answer.includes(",")) : germanPunctuationQuestions;
      const item = pickRandom(pool);
      return { text: `Setze Großschreibung und Satzzeichen richtig: ${item.text} (Ende mit ${item.answer.endsWith("?") ? "einem Fragezeichen" : item.answer.endsWith("!") ? "einem Ausrufezeichen" : "einem Punkt"}.)`, answer: item.answer, caseSensitive: true, hint: item.hint };
    }
    case "de-reading": {
      if (grade === 1) {
        const [sentence, verb] = pickRandom(germanVerbSentences);
        return { key: `reading:${sentence}`, text: `Lies: "${sentence}"\nWelches Wort sagt, was jemand tut?`, answer: verb, hint: "Lies den Satz langsam. Was geschieht?" };
      }
      if (grade === 4) {
        const [text, answer, distractor] = pickRandom(germanMainIdeaTexts);
        return { key: `reading:${text}`, text: `Lies: "${text}"\nWelche Aussage fasst den ganzen Text am besten zusammen?`, answer, options: shuffled([answer, distractor]), hint: "Überlege, worum es im ganzen Text geht. Prüfe, ob die Aussage zum Text passt." };
      }
      const item = pickRandom(grade >= 5 ? germanAdvancedTexts : germanIntermediateTexts);
      return { key: `reading:${item.text}`, text: `Lies: "${item.text}"\nFrage: ${item.question}`, answer: item.answer, options: shuffled(item.options), hint: "Suche im Text die Information, die zur Frage passt." };
    }
    case "de-words": {
      // Komposita bilden: zwei Nomen zusammenfügen
      const [a, b] = pickRandom(germanCompoundPairs);
      // Gebräuchliche Komposita mit passender Fuge (z. B. Hundehütte).
      const fuge = germanNounFuges[a] || a;
      const compound = `${fuge}${b}`.replace(/\s+/g, "").toLowerCase();
      const answer = compound.charAt(0).toUpperCase() + compound.slice(1);
      return { text: `Was entsteht, wenn man die Wörter '${a}' und '${b}' in dieser Reihenfolge verbindet? Schreibe das zusammengesetzte Wort.`, answer, hint: "Bilde das Kompositum und setze die beiden Wörter ohne Leerzeichen zusammen. Achte auf die Fuge (das Bindeglied zwischen den Wörtern)." };
    }
    case "de-capitalization": {
      // Groß-/Kleinschreibung üben: zeige kleingeschriebenen Satz, Antworte mit korrekter Großschreibung
      const item = pickRandom(germanSentences.slice(0, grade < 5 ? 32 : germanSentences.length));
      const lower = item.answer.toLowerCase();
      return { text: `Setze Großschreibung und Satzzeichen: ${lower}`, answer: item.answer, caseSensitive: true, hint: "Achte auf Satzanfang und Nomen (Großschreibung)." };
    }
    default:
      return { text: "Schreibe das Wort „Schule“ richtig.", answer: "Schule", hint: "Achte auf die Großschreibung von Nomen." };
  }
}

const customCatalog = () => typeof lernlaborCustomExercises === "undefined"
  ? { topics: [] }
  : lernlaborCustomExercises;

function customTopics(subject, grade) {
  return (customCatalog().topics || [])
    .filter(topic => topic.subject === subject && Number(topic.grade) === Number(grade))
    .map(topic => ({ ...topic, id: topic.id, subject, grade: Number(grade) }));
}

function makeCustomQuestion(topic) {
  const questions = topic.questions || [];
  if (!questions.length) throw new Error(`Leeres benutzerdefiniertes Thema: ${topic.title}`);
  const source = questions[Math.floor(Math.random() * questions.length)];
  const answer = typeof source.answer === "number"
    ? source.answer
    : String(source.answer);
  const options = Array.isArray(source.options)
    ? [...new Set([answer, ...source.options])]
    : undefined;
  if (options) {
    for (let index = options.length - 1; index > 0; index -= 1) {
      const other = Math.floor(Math.random() * (index + 1));
      [options[index], options[other]] = [options[other], options[index]];
    }
  }
  return {
    text: source.text,
    answer,
    ...(options ? { options } : {}),
    ...(source.hint ? { hint: source.hint } : {}),
    ...(source.solution ? { solution: source.solution } : {}),
    ...(source.modelText ? { modelText: source.modelText, audioText: source.modelText } : {})
  };
}

globalThis.LernTopics = {
  list(subject, grade) {
    const builtIn = Object.hasOwn(curricula, subject) ? curricula[subject][grade] || [] : [];
    return [...builtIn, ...customTopics(subject, grade)];
  },
  get(subject, grade, id) {
    return LernTopics.list(subject, grade).find(topic => topic.id === id);
  },
  generate(topic) {
    if (topic.skill === "custom") return makeCustomQuestion(topic);
    if (topic.subject === "english") return makeEnglishQuestion(topic);
    if (topic.subject === "german") return makeGermanQuestion(topic);
    return makeQuestion(topic);
  },
  isEinmaleins(topic) {
    return topic.subject === "math" && topic.skill === "multiply" && !topic.written && !topic.mode;
  },
  migrateProgress: migrateTopicProgress
};
