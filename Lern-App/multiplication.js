// Fachliches Modul für das kleine Einmaleins: Normierung gespeicherter Profile,
// Kennzahlen, Bewertung und adaptive Aufgabenauswahl. Ansichten setzen die
// Ergebnisse lediglich in Texte, Dialoge und Animationen um.
(function (global) {
  "use strict";

  const FLUENCY_MS = 6000;
  const WINDOW = 6;
  const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
  const ROUND_MIX = [
    "warmup", "challenge", "practice", "explore", "review", "challenge", "explore", "practice",
    "explore", "challenge", "review", "practice", "challenge", "explore", "basics", "review"
  ];
  const RATINGS = {
    difficult: { label: "Braucht Übung" },
    slow: { label: "Richtig, braucht Zeit" },
    practicing: { label: "Noch im Aufbau" },
    secure: { label: "Sicher und zügig" },
    new: { label: "Noch nicht geübt" }
  };

  // Tauschaufgaben wie 7 × 8 und 8 × 7 teilen sich einen Schlüssel.
  function key(a, b) { return `${Math.min(a, b)}×${Math.max(a, b)}`; }

  // Bewertung der bis zu sechs jüngsten Erstversuche je Aufgabe.
  function assess(key, stat) {
    if (!stat) return { level: "new", correct: 0, attempts: 0, medianMs: null, timedCount: 0 };

    const recent = stat.recent || [];
    const attempts = recent.length || stat.total;
    const correct = recent.length ? recent.filter(attempt => attempt.correct && !attempt.assisted).length : stat.correct;
    const times = recent
      .filter(attempt => attempt.correct && !attempt.assisted && Number.isFinite(attempt.ms))
      .map(attempt => attempt.ms)
      .sort((a, b) => a - b);
    const middle = Math.floor(times.length / 2);
    const medianMs = !times.length ? null : times.length % 2 ? times[middle] : (times[middle - 1] + times[middle]) / 2;

    const requiredTimedAnswers = key.split("×").some(factor => ["1", "5", "10"].includes(factor)) ? 1 : 3;
    let level = "practicing";
    if (correct / attempts < 0.7) {
      level = "difficult";
    } else if (correct / attempts >= 0.85 && times.length >= requiredTimedAnswers) {
      level = medianMs <= FLUENCY_MS ? "secure" : "slow";
    }
    return { level, correct, attempts, medianMs, timedCount: times.length };
  }

  // Normiert alte und fehlerhafte Profildaten beim Laden.
  function normalizeProfile(profile) {
    if (!profile) return profile;
    profile.stats = Object.fromEntries(Object.entries(profile.stats || {}).filter(([key, stat]) =>
      /^(?:[1-9]|10)×(?:[1-9]|10)$/.test(key) && Number.isSafeInteger(stat?.total) && stat.total > 0 &&
      Number.isSafeInteger(stat?.correct) && stat.correct >= 0 && stat.correct <= stat.total
    ));
    for (const stat of Object.values(profile.stats)) {
      const recent = Array.isArray(stat.recent) ? stat.recent : [];
      stat.recent = recent
        .map(attempt => typeof attempt === "boolean" ? { correct: attempt, ms: null } : attempt)
        .filter(attempt => typeof attempt?.correct === "boolean")
        .slice(-WINDOW)
        .map(({ correct, ms, assisted }) => ({
          correct, ms: Number.isFinite(ms) && ms >= 0 ? ms : null, assisted: assisted === true
        }));
      let bestMs = Number.isFinite(stat.bestMs) && stat.bestMs >= 0 ? stat.bestMs : Infinity;
      for (const attempt of stat.recent) {
        if (attempt.correct && !attempt.assisted && attempt.ms !== null) bestMs = Math.min(bestMs, attempt.ms);
      }
      stat.bestMs = Number.isFinite(bestMs) ? bestMs : null;
    }
    const timing = profile.multiplicationTiming;
    if (!Number.isSafeInteger(timing?.count) || timing.count < 0 || !Number.isFinite(timing.totalMs) || timing.totalMs < 0) {
      profile.multiplicationTiming = { count: 0, totalMs: 0 };
      for (const stat of Object.values(profile.stats)) {
        for (const attempt of stat.recent || []) {
          if (attempt.correct && !attempt.assisted && attempt.ms !== null) {
            profile.multiplicationTiming.count += 1;
            profile.multiplicationTiming.totalMs += attempt.ms;
          }
        }
      }
    }
    return profile;
  }

  // Lesezugriff der Ansichten auf den Statistikwert einer Aufgabe.
  function statFor(profile, key) {
    return normalizeProfile(profile).stats[key] || null;
  }

  // Laufender Durchschnitt je Profil aus Summe und Anzahl der passenden Versuche.
  function averageTenths(profile) {
    const timing = profile?.multiplicationTiming;
    return timing?.count ? Math.round(timing.totalMs / timing.count / 100) : null;
  }

  function createTimer() {
    return { elapsed: 0, since: null, assisted: false };
  }

  // Die Ansicht meldet den Messzustand; das Modul führt gemessene Zeit zusammen.
  function syncTimer(timer, measured, now) {
    if (!timer) return;
    if (measured && timer.since === null) timer.since = now;
    else if (!measured && timer.since !== null) {
      timer.elapsed += now - timer.since;
      timer.since = null;
    }
  }

  // Tipp und Lösungsanzeige zählen als Hilfe und unterbrechen die Messung.
  function markAssisted(timer) {
    if (timer) timer.assisted = true;
  }

  function measureTimer(timer, now) {
    return Math.round(timer.elapsed + (timer.since === null ? 0 : now - timer.since));
  }

  // Erfasse einen Erstversuch. Nur eine richtige, selbstständige und gemessene
  // Antwort beeinflusst Median, Bestzeit und den laufenden Durchschnitt.
  function recordAttempt(profile, factKey, outcome, now) {
    // Tauschaufgaben wie 7 × 8 und 8 × 7 landen unter demselben Schlüssel.
    const normalizedKey = key(...factKey.split("×").map(Number));
    const stat = normalizeProfile(profile).stats[normalizedKey] ||= { correct: 0, total: 0 };
    stat.total += 1;
    if (outcome.correct) stat.correct += 1;
    stat.lastSeen = Object.values(profile.stats).reduce((sum, item) => sum + item.total, 0);
    stat.lastAnsweredAt = now;

    let best = null;
    if (outcome.correct && !outcome.assisted && Number.isFinite(outcome.ms)) {
      if (stat.bestMs == null) {
        best = { kind: "first", ms: outcome.ms };
        stat.bestMs = outcome.ms;
      } else if (outcome.ms < stat.bestMs) {
        best = { kind: "improved", previousMs: stat.bestMs, ms: outcome.ms };
        stat.bestMs = outcome.ms;
      }
      const timing = profile.multiplicationTiming ||= { count: 0, totalMs: 0 };
      timing.count += 1;
      timing.totalMs += outcome.ms;
    }
    stat.recent = [...(stat.recent || []), { correct: outcome.correct, ms: outcome.ms, assisted: outcome.assisted === true }].slice(-WINDOW);
    return { best };
  }

  // Adaptive Auswahl: Wiederholungsabstände, Schwierigkeit, Aufwärmaufgaben und
  // Aufgaben aus der Vorrunde. Zufall und Uhrzeit werden übergeben.
  function selectQuestions(profile, count, options = {}) {
    const { previousRound = new Set(), prefix = [], now = Date.now(), random = Math.random } = options;
    const stats = normalizeProfile(profile).stats;
    const attemptCount = Object.values(stats).reduce((sum, stat) => sum + stat.total, 0);
    const candidates = [];
    const used = new Set(prefix.map(question => question.multiplicationKey));
    for (let left = 1; left <= 10; left += 1) {
      for (let right = left; right <= 10; right += 1) {
        const factKey = key(left, right);
        if (used.has(factKey)) continue;
        const [a, b] = random() < 0.5 ? [left, right] : [right, left];
        const stat = stats[factKey];
        const { level } = assess(factKey, stat);
        const lastAttempt = stat?.recent?.at(-1);
        const needsRetry = lastAttempt?.correct === false || lastAttempt?.assisted === true;
        const lastSeen = Number.isSafeInteger(stat?.lastSeen) && stat.lastSeen <= attemptCount ? stat.lastSeen : null;
        const gap = lastSeen === null ? Infinity : attemptCount - lastSeen;
        // Start with short gaps after a mistake and much longer gaps for secure facts.
        const interval = needsRetry || level === "difficult" ? 4 : level === "secure" ? 32 : 8;
        const due = gap >= interval || (level === "secure" && now - stat.lastAnsweredAt >= WEEK_MS);
        const basic = left === 1 || right === 10;
        const challenge = !basic && left >= 6;
        const easy = left === 2 || left === 5 || right === 5 || right <= 4;
        const warmup = !needsRetry && (level === "secure" || (easy && level !== "difficult"));
        candidates.push({
          level, needsRetry, gap, due, basic, challenge, easy, warmup,
          previous: previousRound.has(factKey),
          question: {
            multiplicationKey: factKey,
            multiplicationWarmup: !basic && easy && warmup,
            text: `Wie viel ist ${a} × ${b}?`,
            answer: a * b,
            hint: hintFor(a, b),
            solution: `${a} × ${b} = ${a * b}`
          }
        });
      }
    }
    const available = shuffle(candidates, random);
    const explore = item => item.level === "new";
    const practice = item => !["new", "secure"].includes(item.level) || item.needsRetry;
    const review = item => item.level === "secure" && !item.needsRetry;
    const warmup = item => item.warmup;
    const preferred = {
      warmup: [warmup, review, explore, practice],
      practice: [practice, explore, review],
      review: [review, explore, practice],
      explore: [explore, practice, review],
      challenge: [practice, explore, review],
      basics: [explore, practice, review]
    };
    const selected = [];
    while (selected.length < count && available.length) {
      const position = prefix.length + selected.length;
      const role = ROUND_MIX[position % ROUND_MIX.length];
      const sampleBasics = role === "basics" && available.some(item =>
        item.basic && (item.level === "new" || item.needsRetry && item.gap + selected.length >= 4)
      );
      // Reserve slots for large factors even after those facts become familiar.
      const rank = item => {
        if (item.basic !== sampleBasics) return 200;
        const difficulty = role === "challenge" && !item.challenge ? 110 : 0;
        if (item.gap + selected.length < 4) return 100;
        const category = preferred[role].findIndex(matches => matches(item));
        if (sampleBasics && !explore(item) && !item.needsRetry) return 150;
        if (item.level === "secure" && !item.due && !item.needsRetry) return difficulty + 50 + category;
        const priority = (role === "practice" || role === "challenge") && item.needsRetry ? -4 : 0;
        return difficulty + category * 10 + priority + (item.due ? 0 : 3) + (item.previous ? 2 : 0)
          + (role === "warmup" && !item.easy ? 1 : 0);
      };
      available.sort((left, right) => rank(left) - rank(right) || right.gap - left.gap);
      selected.push(available.shift().question);
    }
    return selected;
  }

  function hintFor(a, b) {
    if (a === 1 || b === 1) return "Beim Malnehmen mit 1 bleibt die andere Zahl gleich.";
    if (a === 10 || b === 10) return "Zähle in Zehnerschritten. Wie viele Zehner brauchst du?";
    if (a === 2 || b === 2) return `Verdopple die ${Math.max(a, b)}.`;
    if (a === 5 || b === 5) return `Rechne 10 × ${a === 5 ? b : a} und halbiere das Ergebnis.`;
    if (a === 9 || b === 9) {
      const other = a === 9 ? b : a;
      return `Rechne 10 × ${other} und ziehe einmal ${other} ab.`;
    }
    const larger = Math.max(a, b);
    const smaller = Math.min(a, b);
    if (larger > 5) return `Zerlege ${larger}: Rechne 5 × ${smaller} plus ${larger - 5} × ${smaller}.`;
    return `Zähle ${a}-mal in ${b}er-Schritten.`;
  }

  function shuffle(items, random) {
    const result = [...items];
    for (let index = result.length - 1; index > 0; index -= 1) {
      const other = Math.floor(random() * (index + 1));
      [result[index], result[other]] = [result[other], result[index]];
    }
    return result;
  }

  // Nach zwei aufeinanderfolgenden falschen Erstversuchen darf eine spätere
  // geeignete Aufwärmaufgabe vorgezogen werden, sofern sie in der Vorrunde
  // fehlte. Die Übungssteuerung setzt den Positionswechsel um.
  function pullForwardWarmup(questions, position, firstAttempts, previousRound) {
    const next = position + 1;
    if (firstAttempts[position] !== false || firstAttempts[position - 1] !== false) return null;
    const easier = questions.findIndex((question, index) =>
      index >= next && question.multiplicationWarmup && !previousRound.has(question.multiplicationKey)
    );
    return easier > next ? easier : null;
  }

  // Profilabhängige Umplanung: beantwortete Aufgaben und eine begonnene
  // Wiederholung bleiben erhalten, nur Unbeantwortetes folgt dem neuen Profil.
  function replan(profile, plan, options = {}) {
    const { questions, position, firstAttempts, previousRound } = plan;
    const firstNew = position + (firstAttempts[position] === null ? 0 : 1);
    if (firstNew === questions.length) return null;
    return {
      firstNew,
      questions: selectQuestions(profile, questions.length - firstNew, {
        previousRound,
        prefix: questions.slice(0, firstNew),
        now: options.now ?? Date.now(),
        random: options.random ?? Math.random
      })
    };
  }

  global.LernMultiplication = {
    FLUENCY_MS, WINDOW, WEEK_MS, ROUND_MIX, RATINGS,
    key, assess, normalizeProfile, averageTenths, statFor,
    createTimer, syncTimer, markAssisted, measureTimer,
    recordAttempt, selectQuestions, replan, pullForwardWarmup
  };
})(globalThis);
