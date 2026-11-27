// Fachliches Modul für die Auswahl regulärer Übungsfragen: gemeinsame
// Historie je Fach und Klassenstufe, Erkennung gleicher Aufgaben und
// Speicherfehler, die die laufende Übung nicht beenden dürfen.
(function (global) {
  "use strict";

  let history = null;
  const STORAGE_KEY = "lernlabor-question-history-v1";
  const LIMIT = 256;

  // Tauschaufgaben wie 7 × 8 und 8 × 7 erkennen; Textaufgaben über den Text.
  function identity(question) {
    if (question.key) return question.key;
    const arithmetic = question.text.match(/^(?:Wie viel ist|Berechne) (-?\d+(?:[,.]\d+|\/\d+)?) ([+×]) (-?\d+(?:[,.]\d+|\/\d+)?)[?.]/);
    if (arithmetic) return `${arithmetic[2]}:${[parseAnswer(arithmetic[1]), parseAnswer(arithmetic[3])].sort((a, b) => a - b).join(":")}`;
    return question.text.normalize("NFC").trim().replace(/\s+/g, " ");
  }

  function parseAnswer(value) {
    const normalized = value.trim().replace(",", ".");
    if (/^-?\d+(?:\.\d+)?\s*\/\s*-?\d+(?:\.\d+)?$/.test(normalized)) {
      const [numerator, denominator] = normalized.split("/").map(Number);
      return denominator === 0 ? Number.NaN : numerator / denominator;
    }
    return /^-?\d+(?:\.\d+)?$/.test(normalized) ? Number(normalized) : Number.NaN;
  }

  function storage() {
    return globalThis.localStorage;
  }

  // Gemeinsame Historie für verwandte Themen derselben Klasse und desselben Fachs.
  function keyFor(subject, grade) {
    return `${subject}:${grade}`;
  }

  // Alte und fehlerhafte Historieneinträge werden beim Laden gefiltert.
  // Der Verlauf liegt im Modul; die Ansicht liest ihn über historyFor.
  function loadHistory() {
    history = Object.create(null);
    try {
      const savedHistory = JSON.parse(storage().getItem(STORAGE_KEY) || "{}");
      if (savedHistory && typeof savedHistory === "object" && !Array.isArray(savedHistory)) {
        for (const [key, values] of Object.entries(savedHistory)) {
          if (!/^(math|german|english):[1-6]$/.test(key) || !Array.isArray(values)) continue;
          history[key] = [...new Set(values.filter((value) => typeof value === "string" && value.length <= 1024))].slice(-LIMIT);
        }
      }
    } catch (error) {
      console.warn("Aufgabenhistorie konnte nicht geladen werden.", error);
      history = Object.create(null);
    }
    return history;
  }

  // Verlauf und Vorrunde für Fach und Klassenstufe.
  function loadedHistory() {
    if (history === null) loadHistory();
    return history;
  }

  function historyFor(subject, grade) {
    return loadedHistory()[keyFor(subject, grade)] || [];
  }

  // Auswahl bevorzugt unbekannte und länger nicht gesehene Aufgaben; Aufgaben
  // aus der Vorrunde kommen erst danach infrage. Sachaufgaben mischen
  // Rechenarten und Situationen möglichst breit.
  function select(options = {}) {
    const { generate, count, previousRound = new Set(), history = [], random = Math.random } = options;
    const candidates = new Map();
    for (let attempt = 0; attempt < count * 128 && candidates.size < Math.max(count * 16, 128); attempt += 1) {
      const question = generate();
      if (!candidates.has(identity(question))) candidates.set(identity(question), question);
    }
    const recent = new Map((history || []).map((value, index) => [value, index + 1]));
    const ranked = shuffled([...candidates.values()], random)
      .sort((left, right) => (recent.get(identity(left)) || 0) - (recent.get(identity(right)) || 0));
    const fresh = ranked.filter(question => !previousRound.has(identity(question)));
    const repeated = ranked.filter(question => previousRound.has(identity(question)));
    if (!ranked.some(question => question.mathContext)) return [...fresh, ...repeated].slice(0, count);

    // Erst neue Aufgaben wählen. Innerhalb jeder Gruppe Rechenarten und Situationen mischen.
    const operations = new Set();
    const contexts = new Set();
    const selected = new Set();
    for (const group of [fresh, repeated]) {
      for (const question of group) {
        if (!question.mathOperation || operations.has(question.mathOperation)) continue;
        operations.add(question.mathOperation);
        contexts.add(question.mathContext);
        selected.add(question);
      }
      for (const question of group) {
        if (contexts.has(question.mathContext)) continue;
        contexts.add(question.mathContext);
        selected.add(question);
      }
      for (const question of group) selected.add(question);
      if (selected.size >= count) break;
    }
    return [...selected].slice(0, count);
  }

  function shuffled(items, random) {
    const result = [...items];
    for (let index = result.length - 1; index > 0; index -= 1) {
      const other = Math.floor(random() * (index + 1));
      [result[index], result[other]] = [result[other], result[index]];
    }
    return result;
  }

  // Zeigte Aufgaben zum Rundenstart merken. Schlägt das Speichern fehl, bleibt
  // die laufende Übung und die Historie im Speicher nutzbar.
  function remember(subject, grade, questions) {
    const current = loadedHistory();
    const key = keyFor(subject, grade);
    const shown = questions.map(identity);
    const updated = [...(current[key] || []).filter((value) => !shown.includes(value)), ...shown].slice(-LIMIT);
    current[key] = updated;
    try {
      storage().setItem(STORAGE_KEY, JSON.stringify(current));
      return true;
    } catch (error) {
      return false;
    }
  }

  global.LernQuestions = {
    STORAGE_KEY, LIMIT,
    identity, keyFor, loadHistory, historyFor, remember, select, shuffled
  };
})(globalThis);
