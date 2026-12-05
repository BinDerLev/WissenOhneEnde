const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");

const root = path.join(__dirname, "../..");
const learningAppHtmlPath = path.join(root, "Lern-App", "index.html");
const gameHubPath = path.join(root, "gamehub", "script.js");
const learningAppHtml = fs.readFileSync(learningAppHtmlPath, "utf8");
const gameHubSource = fs.readFileSync(gameHubPath, "utf8");

function createLocalStorage(initial = {}) {
  const values = new Map(Object.entries(initial));
  return {
    values,
    getItem(key) {
      return values.has(key) ? values.get(key) : null;
    },
    setItem(key, value) {
      values.set(key, String(value));
    }
  };
}

// Speicher, der Schreibzugriffe auf einzelne Schlüssel verweigert oder das
// Lesen eines Schlüssels fehlschlagen lässt; values hält die gespeicherten
// Werte für Prüfungen bereit.
function createSelectiveStorage(initial = {}, deniedWriteKeys = []) {
  const values = new Map(Object.entries(initial));
  const deniedWrite = new Set(deniedWriteKeys);
  return {
    values,
    getItem(key) {
      return values.has(key) ? values.get(key) : null;
    },
    setItem(key, value) {
      if (deniedWrite.has(key)) throw new Error(`Schreiben von ${key} verweigert`);
      values.set(key, String(value));
    }
  };
}

// Speicher, dessen Lesezugriffe auf einzelne Schlüssel fehlschlagen.
function createBrokenReadStorage(brokenReadKeys = [], fallback = {}) {
  const values = new Map(Object.entries(fallback));
  const brokenRead = new Set(brokenReadKeys);
  return {
    values,
    getItem(key) {
      if (brokenRead.has(key)) throw new Error(`Lesen von ${key} verweigert`);
      return values.has(key) ? values.get(key) : null;
    },
    setItem(key, value) {
      values.set(key, String(value));
    }
  };
}

function createCoinsContext(storage) {
  const context = vm.createContext({ localStorage: storage });
  new vm.Script(fs.readFileSync(path.join(root, "shared", "coins.js"), "utf8"), { filename: "coins.js" }).runInContext(context);
  return context;
}

function createElement() {
  const listeners = new Map();
  const classes = new Set();
  const attributes = new Map();
  return {
    listeners,
    style: { setProperty(name, value) { this[name] = String(value); } },
    classList: {
      add(name) {
        classes.add(name);
      },
      remove(name) {
        classes.delete(name);
      },
      contains(name) {
        return classes.has(name);
      },
      toggle(name, force) {
        if (force === undefined) {
          if (classes.has(name)) { classes.delete(name); return false; }
          classes.add(name); return true;
        }
        if (force) { classes.add(name); return true; }
        classes.delete(name); return false;
      }
    },
    dataset: {},
    hidden: false,
    value: "",
    textContent: "",
    innerHTML: "",
    children: [],
    isConnected: true,
    addEventListener(type, listener) {
      const registered = listeners.get(type) || [];
      registered.push(listener);
      listeners.set(type, registered);
    },
    setAttribute(name, value) {
      attributes.set(name, String(value));
    },
    getAttribute(name) {
      return attributes.get(name) || null;
    },
    querySelectorAll() {
      return [];
    },
    querySelector(selector) {
      return selector === "h3" ? { textContent: "Testspiel" } : null;
    },
    getBoundingClientRect() {
      return { left: 0, top: 0, width: 100, height: 100 };
    },
    appendChild(child) {
      this.children.push(child);
    },
    append(child) {
      this.appendChild(child);
    },
    animate() {
      return { finished: Promise.resolve() };
    },
    remove() {},
    focus() {},
    select() {},
    closest() {
      return this;
    }
  };
}

function createLearningContext(storageValues = {}, storageOverride = null) {
  const elements = new Map();
  const getElement = (selector) => {
    if (!elements.has(selector)) elements.set(selector, createElement());
    return elements.get(selector);
  };
  const lesson = getElement("#lesson");
  lesson.querySelector = getElement;
  const keydownListeners = [];
  const document = {
    createElement: () => createElement(),
    querySelector: getElement,
    querySelectorAll: () => [],
    getElementById: getElement,
    addEventListener(type, listener) {
      if (type === "keydown") keydownListeners.push(listener);
    },
    removeEventListener() {},
    activeElement: null
  };
  const dispatchKeyDown = (event) => {
    keydownListeners.forEach((listener) => listener(event));
  };
  const localStorage = storageOverride || createLocalStorage(storageValues);
  const clipboardTexts = [];
  const context = vm.createContext({
    console: { log() {}, warn() {}, error() {} },
    document,
    window: {
      innerHeight: 800,
      addEventListener() {},
      scrollTo() {},
      matchMedia: () => ({ matches: false })
    },
    localStorage,
    Date,
    Intl,
    Math: Object.create(Math),
    setTimeout(callback) { callback(); },
    navigator: {
      clipboard: {
        writeText(text) {
          clipboardTexts.push(String(text));
          return Promise.resolve();
        }
      }
    }
  });
  const clock = { now: 0 };
  context.performance = { now: () => clock.now };
  for (const [, src] of learningAppHtml.matchAll(/<script defer src="([^"?]+)(?:\?[^"]*)?"/g)) {
    const file = path.resolve(path.dirname(learningAppHtmlPath), src);
    new vm.Script(fs.readFileSync(file, "utf8"), { filename: file }).runInContext(context);
  }
  context.startTopicAt = index => context.startLesson(vm.runInContext("currentTopics()", context)[index].id);
  context.startPractice = () => {
    if (!vm.runInContext("activeLesson.started", context)) {
      getElement("#start-exercises-button").listeners.get("click").at(-1)();
    }
  };
  vm.runInContext(`
    function prepareQuestion(question) {
      LernLessonSession.leave(activeLesson);
      const topic = currentTopics()[0];
      activeLesson = LernLessonSession.create({ topic, questions: [question], previousRound: new Set(), started: true });
    }
  `, context);
  return { context, localStorage, clipboardTexts, dispatchKeyDown, elements, clock };
}

function finishCurrentLesson(context, firstTryCorrect = Infinity) {
  const matchMedia = context.window.matchMedia;
  context.window.matchMedia = () => ({ matches: true });
  try {
    context.startPractice();
    vm.runInContext(`
      for (let index = 0; index < activeLesson.questions.length; index += 1) {
        const { answer } = activeLesson.questions[index];
        if (index >= ${firstTryCorrect}) checkAnswer(null, "definitely wrong");
        checkAnswer(null, Array.isArray(answer) ? answer[0] : answer);
      }
    `, context);
  } finally {
    context.window.matchMedia = matchMedia;
  }
}

function createGameHubContext(storageValues = {}, storageOverride = null) {
  const elements = new Map();
  const getElement = (selector) => {
    if (!elements.has(selector)) elements.set(selector, createElement());
    return elements.get(selector);
  };
  const platformNotice = createElement();
  const gamesGrid = createElement();
  const recentList = createElement();
  const achievementList = createElement();
  const documentListeners = new Map();
  const windowListeners = new Map();
  const gameCard = createElement();
  gameCard.dataset.gameHref = "games/gefangen-unter-wasser/index.html";
  const cardContainer = createElement();
  cardContainer.dataset.gameHref = "games/gefangen-unter-wasser/index.html";
  const favoriteButton = createElement();
  favoriteButton.dataset.gameId = "gefangen-unter-wasser";
  const filterButtons = ["all", "action", "puzzle", "strategy", "adventure"].map((filter) => {
    const button = createElement();
    button.setAttribute("data-filter", filter);
    return button;
  });
  const searchInput = createElement();
  const favoritesOnly = createElement();
  favoritesOnly.setAttribute("aria-pressed", "false");
  const emptyState = createElement();
  const document = {
    body: createElement(),
    head: createElement(),
    createElement: () => createElement(),
    addEventListener(type, listener) {
      const registered = documentListeners.get(type) || [];
      registered.push(listener);
      documentListeners.set(type, registered);
    },
    getElementById(id) {
      if (id === "platformLockedNotice") return platformNotice;
      if (id === "gamesGrid") return gamesGrid;
      if (id === "recentList") return recentList;
      if (id === "achievementList") return achievementList;
      if (id === "gameSearch") return searchInput;
      if (id === "favoritesOnly") return favoritesOnly;
      if (id === "gamesEmptyState") return emptyState;
      return getElement(`#${id}`);
    },
    querySelector: () => null,
    querySelectorAll(selector) {
      if (selector === ".game-card") return [cardContainer];
      if (selector === ".game-card-link") return [gameCard];
      if (selector === ".favorite-toggle") return [favoriteButton];
      if (selector === ".filter-btn") return filterButtons;
      return [];
    }
  };
  const localStorage = storageOverride || createLocalStorage(storageValues);
  const window = {
    innerWidth: 1024,
    innerHeight: 768,
    location: { href: "" },
    addEventListener(type, listener) {
      const registered = windowListeners.get(type) || [];
      registered.push(listener);
      windowListeners.set(type, registered);
    }
  };
  const context = vm.createContext({
    console: { log() {}, warn() {}, error() {} },
    document,
    localStorage,
    window,
    IntersectionObserver: class {
      observe() {}
      unobserve() {}
    },
    setTimeout() {}
  });
  new vm.Script(fs.readFileSync(path.join(root, "shared", "coins.js"), "utf8"), { filename: "coins.js" }).runInContext(context);
  new vm.Script(fs.readFileSync(path.join(root, "gamehub", "game-launch.js"), "utf8"), { filename: "game-launch.js" }).runInContext(context);
  new vm.Script(gameHubSource, { filename: gameHubPath }).runInContext(context);
  return {
    context,
    gameCard,
    cardContainer,
    favoriteButton,
    filterButtons,
    favoritesOnly,
    searchInput,
    emptyState,
    gamesGrid,
    recentList,
    achievementList,
    localStorage,
    platformNotice,
    window,
    documentListeners,
    windowListeners
  };
}

// Löst einen Klick auf einen Spiel- oder Zuletzt-Link über die zentrale
// Delegationsentscheidung des GameHub aus.
function clickGameLink(gameHub, link, event = {}) {
  for (const listener of gameHub.documentListeners.get("click") || []) {
    listener({ preventDefault() {}, target: link, ...event });
  }
}

// Löst ein Fensterereignis wie storage oder focus im GameHub-Kontext aus.
function dispatchWindowEvent(gameHub, type, event = {}) {
  for (const listener of gameHub.windowListeners.get(type) || []) {
    listener(event);
  }
}

const pendingTests = [];
function test(name, callback) {
  pendingTests.push({ name, callback });
}

async function runTests() {
  for (const { name, callback } of pendingTests) {
    await callback();
    console.log(`OK: ${name}`);
  }
}

test("both curricula contain expanded, complete topics for grades 1–6 only", () => {
  const { context } = createLearningContext();
  const curricula = vm.runInContext("[curriculum, germanCurriculum]", context);
  const expectedGrades = Array.from({ length: 6 }, (_, index) => index + 1);

  for (const [subjectIndex, curriculum] of curricula.entries()) {
    const subject = subjectIndex === 0 ? "math" : "german";
    assert.deepEqual(Object.keys(curriculum).map(Number).sort((a, b) => a - b), expectedGrades);
    for (const grade of expectedGrades) {
      assert.ok(curriculum[grade].length > 0, `${subject} grade ${grade} has no topics`);
      assert.ok(curriculum[grade].length >= (subject === "math" ? 10 : 5), `${subject} grade ${grade} needs more topics`);
      for (const [index, topic] of curriculum[grade].entries()) {
        for (const field of ["title", "skill", "description", "explanation"]) {
          assert.equal(typeof topic[field], "string", `${subject} grade ${grade} topic ${index} is missing ${field}`);
          assert.ok(topic[field].trim(), `${subject} grade ${grade} topic ${index} has an empty ${field}`);
        }
      }
    }
  }
});

test("the grade selector offers only grades 1–6", () => {
  const grades = [...learningAppHtml.matchAll(/<option value="(\d+)">Klasse \d+<\/option>/g)]
    .map(([, grade]) => Number(grade));
  assert.deepEqual(grades, [1, 2, 3, 4, 5, 6]);
});

test("invalid saved progress falls back safely while valid session history is retained", () => {
  const savedProgress = {
    grade: 99,
    subject: "science",
    completed: -1,
    topics: {},
    sessions: [
      {
        subject: "german",
        grade: 5,
        topicTitle: "Wortschatz",
        correct: 4,
        total: 6,
        completedAt: "2026-01-02T03:04:05.000Z"
      },
      {
        subject: "math",
        grade: 8,
        topicTitle: "Alte Einheit",
        correct: 3,
        total: 6,
        completedAt: "2026-01-03T03:04:05.000Z"
      },
      { subject: "unknown", grade: 5 }
    ]
  };
  const { context } = createLearningContext({
    "mathekompass-progress": JSON.stringify(savedProgress)
  });
  const progress = vm.runInContext("progress", context);

  assert.equal(progress.grade, 1);
  assert.equal(progress.subject, "math");
  assert.equal(progress.completed, 0);
  assert.equal(progress.sessions.length, 2);
  assert.equal(progress.sessions[0].topicTitle, "Wortschatz");
  assert.equal(progress.sessions[1].grade, 8);
});

test("completing a lesson records progress and awards one playable coin", () => {
  const savedProgress = {
    grade: 3,
    subject: "german",
    completed: 2,
    topics: {},
    sessions: []
  };
  const { context, localStorage } = createLearningContext({
    "mathekompass-progress": JSON.stringify(savedProgress),
    "gamehub-coin-balance": "2"
  });
  vm.runInContext('startLesson("german:3:spelling");', context);
  finishCurrentLesson(context, 4);
  const progress = vm.runInContext("progress", context);
  const persisted = JSON.parse(localStorage.getItem("mathekompass-progress"));

  assert.equal(progress.completed, 3);
  assert.equal(progress.topics["german:3:spelling"], 1);
  assert.equal(progress.sessions.length, 1);
  assert.equal(progress.sessions[0].correct, 4);
  assert.equal(progress.sessions[0].total, 8);
  assert.equal(Number.isNaN(Date.parse(progress.sessions[0].completedAt)), false);
  assert.equal(persisted.completed, 3);
  assert.equal(localStorage.getItem("gamehub-coin-balance"), "3");
  assert.equal(localStorage.getItem("gamehub-plays-left"), "3");
  assert.equal(localStorage.getItem("gamehub-lern-app-unlocked"), "true");
});

test("points reward first answers and corrections once and survive leaving and reloading", async () => {
  const { context, localStorage, elements } = createLearningContext();
  vm.runInContext('startTopicAt(0); startPractice(); checkAnswer(null, String(activeLesson.questions[0].answer));', context);
  assert.equal(vm.runInContext("progress.points", context), 2);
  assert.equal(vm.runInContext("activeLesson.points", context), 2);
  vm.runInContext('checkAnswer(null, String(activeLesson.questions[0].answer)); nextQuestion();', context);
  assert.equal(vm.runInContext("progress.points", context), 2, "submitting a resolved answer must not award more points");
  await flushAsync();
  vm.runInContext('checkAnswer(null, String(activeLesson.questions[1].answer + 1000));', context);
  assert.equal(vm.runInContext("progress.points", context), 2, "the first mistake must not award a point");
  assert.equal(JSON.parse(localStorage.getItem("mathekompass-progress")).points, 2);
  assert.equal(elements.get("#progress-track").getAttribute("aria-valuenow"), "1");
  vm.runInContext('for (let attempt = 0; attempt < 25; attempt += 1) checkAnswer(null, String(activeLesson.questions[1].answer + 1001 + attempt)); nextQuestion();', context);
  assert.equal(vm.runInContext("progress.points", context), 2, "unlimited mistakes must not award points");
  assert.equal(vm.runInContext("activeLesson.position", context), 1, "unresolved exercises cannot be skipped");
  vm.runInContext('checkAnswer(null, String(activeLesson.questions[1].answer));', context);
  assert.equal(vm.runInContext("progress.points", context), 3);
  assert.equal(vm.runInContext("activeLesson.points", context), 3);
  vm.runInContext('checkAnswer(null, String(activeLesson.questions[1].answer));', context);
  assert.equal(vm.runInContext("progress.points", context), 3, "a corrected answer is rewarded only once");
  assert.equal(vm.runInContext("activeLesson.correct", context), 1, "corrections preserve first-attempt statistics");
  assert.equal(elements.get("#progress-track").getAttribute("aria-valuenow"), "2");
  assert.equal(elements.get('.progress-segment[data-question="1"]').classList.contains("is-trying"), true, "a corrected task keeps its is-trying marker");
  await flushAsync();
  vm.runInContext('checkAnswer(null, ""); checkAnswer(null, "abc"); checkAnswer(null, "1/0");', context);
  assert.equal(vm.runInContext("progress.points", context), 3);
  assert.equal(vm.runInContext("activeLesson.firstAttempts[2]", context), null, "invalid numbers must not count as attempts");
  vm.runInContext("renderDashboard(); startTopicAt(0);", context);
  assert.equal(vm.runInContext("activeLesson.points", context), 0);
  assert.equal(vm.runInContext("progress.points", context), 3);
  const restored = createLearningContext({ "mathekompass-progress": localStorage.getItem("mathekompass-progress") });
  assert.equal(vm.runInContext("progress.points", restored.context), 3);
  assert.equal(restored.elements.get("#points-count").textContent, "3");
});

test("corrected choice exercises award one point and finished lessons cannot award twice", async () => {
  const { context, localStorage } = createLearningContext();
  vm.runInContext(`
    progress.subject = "german";
    startTopicAt(0); startPractice();
    activeLesson.questions = [{ answer: "Haus", options: ["Haus", "Baum"] }];
    activeLesson.firstAttempts = [null];
    checkAnswer(null, "Baum"); checkAnswer(null, "Baum"); checkAnswer(null, "Haus");
  `, context);
  assert.equal(vm.runInContext("progress.completed", context), 0);
  await flushAsync();
  vm.runInContext("nextQuestion(); nextQuestion();", context);
  assert.equal(vm.runInContext("progress.points", context), 1);
  assert.equal(vm.runInContext("progress.completed", context), 1);
  assert.equal(vm.runInContext("progress.sessions[0].correct", context), 0);
  assert.equal(vm.runInContext("progress.sessions[0].points", context), 1);
  assert.equal(localStorage.getItem("gamehub-coin-balance"), "1");
  assert.ok(vm.runInContext('lessonView.innerHTML.includes("+1 Punkt gesammelt!")', context));
});

test("choice cards mark only the selected answer and preserve retries until the answer is correct", () => {
  const { context, elements } = createLearningContext();
  const buttons = ["Haus", "Baum"].map((choice) => {
    const button = createElement();
    button.setAttribute("data-choice", choice);
    const status = createElement();
    button.querySelector = () => status;
    return button;
  });
  context.document.getElementById("options-list").querySelectorAll = () => buttons;
  vm.runInContext(`prepareQuestion({ answer: "Haus", options: ["Haus", "Baum"] }); checkAnswer(null, "Baum");`, context);
  assert.equal(buttons[1].classList.contains("is-mistake"), true);
  assert.equal(buttons[1].querySelector().textContent, "↻");
  assert.equal(buttons.every(button => !button.disabled), true);
  assert.equal(vm.runInContext("progress.points", context), 0);
  vm.runInContext('checkAnswer(null, "Haus")', context);
  assert.equal(buttons[0].classList.contains("is-correct"), true);
  assert.equal(buttons[0].querySelector().textContent, "✓");
  assert.equal(buttons[1].classList.contains("is-mistake"), false);
  assert.equal(buttons[1].classList.contains("is-muted"), true);
  assert.equal(buttons.every(button => button.disabled), true);
  assert.equal(vm.runInContext("progress.points", context), 1);
  assert.equal(elements.get("#retry-feedback").textContent, "", "a correct answer clears the retry feedback");
});

test("point totals migrate old saves and reject malformed values", () => {
  for (const points of [undefined, -1, 0.5, "10", null, 1e100]) {
    const { context } = createLearningContext({ "mathekompass-progress": JSON.stringify({ points }) });
    assert.equal(vm.runInContext("progress.points", context), 0);
  }
});

async function flushAsync() {
  for (let index = 0; index < 12; index += 1) await null;
}

test("point totals wait for flight completion, then count each point and clean up on navigation", async () => {
  const { context, elements } = createLearningContext();
  vm.runInContext("startTopicAt(0); startPractice();", context);
  vm.runInContext("checkAnswer(null, String(activeLesson.questions[0].answer))", context);
  assert.equal(vm.runInContext("progress.points", context), 2, "points are saved before the flight animation finishes");
  // Die Zählung in der Ansicht folgt erst nach dem Punktflug.
  await flushAsync();
  assert.equal(elements.get("#lesson-score-value").textContent, "2");
  assert.equal(vm.runInContext("activeLesson.position", context), 1, "the next exercise appears automatically after counting finishes");
  vm.runInContext("checkAnswer(null, String(activeLesson.questions[1].answer + 1000))", context);
  assert.equal(vm.runInContext("activeLesson.position", context), 1, "wrong answers never advance automatically");
  // Verlassen der Übung beendet die Zählung; ein späterer Flug zählt nicht nach.
  vm.runInContext("renderDashboard(); startTopicAt(0); startPractice(); checkAnswer(null, String(activeLesson.questions[0].answer)); renderDashboard();", context);
  await flushAsync();
  assert.equal(elements.get("#lesson-score-value").textContent, "2", "a canceled flight cannot start a late count");
  assert.equal(elements.get("#points-count").textContent, "4", "earned points stay saved");
});

test("reduced motion awards points immediately without a reward layer", () => {
  const { context, elements } = createLearningContext();
  context.window.matchMedia = () => ({ matches: true });
  vm.runInContext("startTopicAt(0); startPractice();", context);
  vm.runInContext("checkAnswer(null, String(activeLesson.questions[0].answer))", context);
  assert.equal(elements.get("#lesson-score-value").textContent, "2");
  assert.equal(vm.runInContext("activeLesson.position", context), 1);
  assert.equal(elements.get("#lesson").children.filter(child => child.className === "lesson-reward").length, 0, "reduced motion must not build a reward layer");
});

test("the introduction must open practice before an answer can count", () => {
  const { context } = createLearningContext();
  context.startLesson("math:1:plus-minus");
  const answer = vm.runInContext("activeLesson.questions[0].answer", context);
  context.checkAnswer(null, answer);
  assert.equal(vm.runInContext("progress.points", context), 0);
  context.startPractice();
  context.checkAnswer(null, answer);
  assert.equal(vm.runInContext("progress.points", context), 2);
});

test("eight automatic advances finish the lesson with one coin and a larger celebration", async () => {
  const { context, localStorage, elements } = createLearningContext({ "gamehub-coin-balance": "2" });
  vm.runInContext("startTopicAt(0); startPractice();", context);
  for (let position = 0; position < 8; position += 1) {
    assert.equal(vm.runInContext("activeLesson.position", context), position);
    vm.runInContext("checkAnswer(null, String(activeLesson.questions[activeLesson.position].answer))", context);
    assert.equal(vm.runInContext("progress.completed", context), 0);
    assert.equal(localStorage.getItem("gamehub-coin-balance"), "2");
    // Die nächste Aufgabe erscheint erst, wenn der Punktflug abgeschlossen ist.
    context.nextQuestion();
    assert.equal(vm.runInContext("activeLesson.position", context), position, "manual input cannot skip the point flight");
    await flushAsync();
    assert.equal(vm.runInContext("activeLesson.position", context), Math.min(position + 1, 7), "the next exercise waits until counting has finished");
  }
  assert.equal(vm.runInContext("activeLesson.finished", context), true);
  assert.equal(vm.runInContext("progress.completed", context), 1);
  assert.equal(vm.runInContext("progress.points", context), 16, "every first answer was correct");
  assert.equal(localStorage.getItem("gamehub-coin-balance"), "3");
  assert.equal(elements.get("#coin-count").textContent, "3");
  const summary = vm.runInContext("lessonView.innerHTML", context);
  assert.ok(summary.includes('class="completion-stage"'));
  assert.ok(summary.includes("+1 Münze für die Spiele!"));
  assert.ok(summary.includes('href="../index.html"'));
  vm.runInContext("nextQuestion();", context);
  assert.equal(localStorage.getItem("gamehub-coin-balance"), "3");
  assert.equal(vm.runInContext("progress.sessions.length", context), 1);
});

test("locked games redirect to the learning app", () => {
  const gameHub = createGameHubContext({
    "gamehub-lern-app-unlocked": "false",
    "gamehub-plays-left": "0"
  });
  const { gameCard, gamesGrid, localStorage, platformNotice, window } = gameHub;
  let prevented = false;
  clickGameLink(gameHub, gameCard, { preventDefault() { prevented = true; } });

  assert.equal(platformNotice.classList.contains("hidden-platform"), false);
  assert.equal(gamesGrid.style.pointerEvents, "none");
  assert.equal(prevented, true);
  const destination = new URL(window.location.href, "https://example.test/WissenOhneEnde/");
  assert.equal(destination.href, "https://example.test/WissenOhneEnde/Lern-App/index.html");
  assert.equal(localStorage.getItem("gamehub-lern-app-unlocked"), "false");
});

test("the public GameHub no longer exposes the guest unlock bypass", () => {
  const indexHTML = fs.readFileSync(path.join(root, "index.html"), "utf8");
  assert.doesNotMatch(indexHTML, /guestUnlockButton|TEST ONLY/);
  assert.doesNotMatch(gameHubSource, /guestUnlockButton|lokaler Testzugang/);
});

test("playing a game consumes one play and opens the game with the last coin", () => {
  const firstPlay = createGameHubContext({
    "gamehub-lern-app-unlocked": "true",
    "gamehub-plays-left": "2"
  });
  clickGameLink(firstPlay, firstPlay.gameCard);
  assert.equal(firstPlay.localStorage.getItem("gamehub-plays-left"), "1");
  assert.equal(firstPlay.localStorage.getItem("gamehub-lern-app-unlocked"), "true");

  const finalPlay = createGameHubContext({
    "gamehub-lern-app-unlocked": "true",
    "gamehub-plays-left": "1"
  });
  clickGameLink(finalPlay, finalPlay.gameCard);
  assert.equal(finalPlay.localStorage.getItem("gamehub-plays-left"), "0");
  assert.equal(finalPlay.localStorage.getItem("gamehub-lern-app-unlocked"), "false");
  assert.equal(finalPlay.localStorage.getItem("gamehub-coin-balance"), "0");
  assert.equal(finalPlay.window.location.href, "", "the last coin opens the game instead of redirecting");
});

test("playing a game records progress and updates recent games and achievements", () => {
  const gameHub = createGameHubContext({
    "gamehub-lern-app-unlocked": "true",
    "gamehub-plays-left": "3"
  });
  const launch = () => clickGameLink(gameHub, gameHub.gameCard);

  launch({});

  const progress = JSON.parse(gameHub.localStorage.getItem("gamehub-progress-v1"));
  assert.equal(progress.totalPlays, 1);
  assert.deepEqual(progress.games["gefangen-unter-wasser"].count, 1);
  assert.deepEqual(progress.recent, ["gefangen-unter-wasser"]);
  assert.match(gameHub.recentList.innerHTML, /Gefangen Unter Wasser/);
  assert.match(gameHub.achievementList.innerHTML, /Erster Start/);
  assert.match(gameHub.achievementList.innerHTML, /1 \/ 1/);
  assert.equal(gameHub.localStorage.getItem("gamehub-plays-left"), "2");

  launch({});
  const repeatedProgress = JSON.parse(gameHub.localStorage.getItem("gamehub-progress-v1"));
  assert.equal(repeatedProgress.totalPlays, 2);
  assert.equal(repeatedProgress.games["gefangen-unter-wasser"].count, 2);
  assert.deepEqual(repeatedProgress.recent, ["gefangen-unter-wasser"]);
});

test("saved GameHub progress accepts only valid catalog games and bounded recent entries", () => {
  const gameHub = createGameHubContext({
    "gamehub-progress-v1": JSON.stringify({
      totalPlays: 2.8,
      games: {
        "gefangen_unter_wasser/index.html": { count: 1.9, lastPlayed: "2026-01-02T03:04:05.000Z" },
        "missing/index.html": { count: 7, lastPlayed: "2026-01-02T03:04:05.000Z" },
        "chess/index.html": { count: -1, lastPlayed: "not a date" }
      },
      recent: [
        "gefangen_unter_wasser/index.html",
        "gefangen_unter_wasser/index.html",
        "missing/index.html",
        "chess/index.html"
      ]
    })
  });
  const progress = vm.runInContext("gameProgress", gameHub.context);

  assert.equal(progress.totalPlays, 2);
  assert.deepEqual(JSON.parse(JSON.stringify(progress.games)), {
    "gefangen-unter-wasser": {
      count: 1,
      lastPlayed: "2026-01-02T03:04:05.000Z"
    }
  });
  assert.deepEqual(JSON.parse(JSON.stringify(progress.recent)), [
    "gefangen-unter-wasser",
    "chess"
  ]);
});

test("the GameHub renders every catalog entry with an existing game and image", () => {
  const { context, gamesGrid } = createGameHubContext();
  const catalog = vm.runInContext("gameCatalog", context);
  const categories = new Set(["action", "puzzle", "strategy", "adventure"]);

  assert.equal(catalog.length, 11);
  assert.equal((gamesGrid.innerHTML.match(/class="game-card"/g) || []).length, catalog.length);
  assert.equal(new Set(catalog.map((game) => game.href)).size, catalog.length);
  const towerDefense = catalog.find((game) => game.href === "games/tower-defense/index.html");
  assert.ok(towerDefense, "Tower Defense should be registered");
  assert.equal(towerDefense.image, "games/tower-defense/logo.png");
  assert.equal(towerDefense.title, "Tower Defense");
  for (const game of catalog) {
    assert.ok(fs.existsSync(path.join(root, game.href)), `missing game page: ${game.href}`);
    assert.ok(fs.existsSync(path.join(root, game.image)), `missing game image: ${game.image}`);
    assert.ok(game.categories.length > 0, `${game.title} has no filter category`);
    for (const category of game.categories) {
      assert.ok(categories.has(category), `${game.title} has unsupported category ${category}`);
    }
  }
});

test("every GameHub game loads and invokes the shared round-return helper", () => {
  const { context } = createGameHubContext();
  const catalog = vm.runInContext("gameCatalog", context);

  for (const game of catalog) {
    const gameDirectory = path.dirname(path.join(root, game.href));
    const html = fs.readFileSync(path.join(gameDirectory, "index.html"), "utf8");
    const scripts = [...html.matchAll(/<script\b[^>]*src=["']([^"']+)["'][^>]*>/gi)];
    const helperIndex = scripts.findIndex(([, src]) => src === "../shared/game-round-session.js");
    const firstGameScriptIndex = scripts.findIndex(([, src]) => src !== "../shared/game-round-session.js");

    assert.ok(helperIndex >= 0, `${game.title} does not load the round-return helper`);
    assert.ok(firstGameScriptIndex > helperIndex, `${game.title} loads its logic before the helper`);

    const gameScripts = fs.readdirSync(gameDirectory).filter((file) => file.endsWith(".js"));
    const callsRoundReturn = gameScripts.some((file) =>
      fs.readFileSync(path.join(gameDirectory, file), "utf8").includes("GameRoundSession.finish(")
    );
    assert.ok(callsRoundReturn, `${game.title} has no round-end return hook`);
  }
});

test("search, genre and favorites filters can be combined", () => {
  const { cardContainer, favoritesOnly, filterButtons, searchInput, emptyState } = createGameHubContext();
  searchInput.value = "unter wasser";
  searchInput.listeners.get("input")[0]();
  assert.equal(cardContainer.style.display, "flex");

  const actionFilter = filterButtons.find((button) => button.getAttribute("data-filter") === "action");
  actionFilter.listeners.get("click")[0]();
  assert.equal(cardContainer.style.display, "none");

  const adventureFilter = filterButtons.find((button) => button.getAttribute("data-filter") === "adventure");
  adventureFilter.listeners.get("click")[0]();
  assert.equal(cardContainer.style.display, "flex");

  favoritesOnly.listeners.get("click")[0]();
  assert.equal(cardContainer.style.display, "none");
  assert.equal(emptyState.hidden, false);
});

test("favoriting is accessible, persists locally, and consumes no play", () => {
  const gameHub = createGameHubContext({
    "gamehub-lern-app-unlocked": "true",
    "gamehub-plays-left": "2"
  });
  const { favoriteButton, gamesGrid, localStorage } = gameHub;
  favoriteButton.listeners.get("click")[0]();

  assert.equal(localStorage.getItem("gamehub-favorites-v1"), JSON.stringify(["gefangen-unter-wasser"]));
  assert.equal(favoriteButton.getAttribute("aria-pressed"), "true");
  assert.match(favoriteButton.getAttribute("aria-label"), /Aus Favoriten entfernen: Gefangen Unter Wasser/);
  assert.equal(localStorage.getItem("gamehub-plays-left"), "2");
  assert.equal(localStorage.getItem("gamehub-progress-v1"), null);
  assert.match(gamesGrid.innerHTML, /<\/a>\s*<button class="favorite-toggle"/);

  const restored = createGameHubContext({
    "gamehub-favorites-v1": JSON.stringify(["gefangen-unter-wasser"])
  });
  assert.match(restored.gamesGrid.innerHTML, /aria-pressed="true"/);
});

function useDeterministicRandom(context, seed) {
  let state = seed >>> 0;
  const deterministicMath = Object.create(Math);
  deterministicMath.random = () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0x100000000;
  };
  context.Math = deterministicMath;
}

function germanNumber(value) {
  return Number(value.replace(",", "."));
}

function assertNumericQuestionMatchesTask(skill, question) {
  if (skill === "ratio") {
    // Die drei Zahlen aus dem Aufgabentext auswerten, nicht die Generatordaten.
    const numbers = question.text.match(/\d+(?:,\d+)?/g).map(germanNumber);
    assert.equal(numbers.length, 3, `ratio must state two known values and one target: ${question.text}`);
    const [givenQuantity, givenValue, target] = numbers;
    const backwards = /(?:Für wie viele|Wie viele) /.test(question.text);
    assert.ok(backwards || /(?:Wie viel|Welche Strecke) /.test(question.text), question.text);
    const expected = backwards ? target / givenValue * givenQuantity : givenValue / givenQuantity * target;
    assert.ok(Math.abs(question.answer - expected) < 1e-9, `ratio answer disagrees with task: ${question.text}`);
    const firstStep = question.solution.match(/^([\d,]+) : (\d+) = ([\d,]+) /);
    assert.ok(firstStep, `ratio solution must show the unit step: ${question.solution}`);
    assert.equal(germanNumber(firstStep[1]), givenValue);
    assert.equal(Number(firstStep[2]), givenQuantity);
    assert.ok(Math.abs(germanNumber(firstStep[3]) - givenValue / givenQuantity) < 1e-9, `rounded unit step: ${question.solution}`);
    const displayedResult = question.solution.match(/= ([\d,]+) [^=]*\.$/);
    assert.ok(displayedResult, `ratio solution must state the result: ${question.solution}`);
    assert.ok(Math.abs(germanNumber(displayedResult[1]) - expected) < 1e-9, `ratio solution has wrong result: ${question.solution}`);
    return;
  }
  if (skill === "money" && question.mathOperation) {
    const cases = [
      [/jetzt gespart|jetzt im Bus|sammelt sie an diesem Tag/, (a, b) => a + b],
      [/noch auf dem Wagen|noch frei/, (a, b) => a - b],
      [/Geld bekommt er zurück/, (a, b) => b - a],
      [/gleichmäßig|gleich große Gruppen|Wie viele Tütchen/, (a, b) => a / b],
      [/Wie viele Erdbeerpflanzen|Wie viele Wimpel|Wie viele Räder|Wie viel bezahlt sie insgesamt/, (a, b) => a * b]
    ];
    const rule = cases.find(([pattern]) => pattern.test(question.text));
    assert.ok(rule, question.text);
    const values = question.text.match(/\d+/g).map(Number);
    assert.equal(values.length, 2, question.text);
    const answer = rule[1](...values);
    assert.equal(question.answer, answer, question.text);
    const [, left, operator, right, result] = question.solution.match(/^(\d+) ([+−×:]) (\d+) = (\d+)$/);
    const calculate = { "+": (a, b) => a + b, "−": (a, b) => a - b, "×": (a, b) => a * b, ":": (a, b) => a / b };
    assert.deepEqual([Number(left), Number(right)].sort(), values.sort(), question.solution);
    assert.equal(calculate[operator](Number(left), Number(right)), answer, question.solution);
    assert.equal(Number(result), answer, question.solution);
    return;
  }
  if (skill === "decimal" && question.mathContext) {
    const money = [...question.text.matchAll(/(\d+,\d{2}) €/g)].map(([, value]) => germanNumber(value));
    assert.equal(money.length, 2, question.text);
    const subtract = /Wechselgeld|Geld bleibt ihr|Geld bleibt übrig|Rückgeld|von den Einnahmen|fehlt ihr noch|Wie viel mehr|Geld bekommt er zurück|mit Gutschein/.test(question.text);
    const expected = Math.round((subtract ? Math.abs(money[0] - money[1]) : money[0] + money[1]) * 100) / 100;
    assert.equal(question.answer, expected, question.text);
    assert.ok(question.solution.endsWith(`= ${expected.toFixed(2).replace(".", ",")} €`), question.solution);
    return;
  }
  const patterns = {
    "fraction-add": { expression: /Berechne (\d+)\/(\d+) \+ (\d+)\/(\d+)/, calculate: ([, a, b, c, d]) => Number(a) / Number(b) + Number(c) / Number(d) },
    "fraction-subtract": { expression: /Berechne (\d+)\/(\d+) − (\d+)\/(\d+)/, calculate: ([, a, b, c, d]) => Number(a) / Number(b) - Number(c) / Number(d) },
    "fraction-multiply": { expression: /Berechne (\d+)\/(\d+) × (\d+)\/(\d+)/, calculate: ([, a, b, c, d]) => Number(a) * Number(c) / (Number(b) * Number(d)) },
    "fraction-divide": { expression: /Berechne (\d+)\/(\d+) ÷ (\d+)\/(\d+)/, calculate: ([, a, b, c, d]) => Number(a) * Number(d) / (Number(b) * Number(c)) },
    reduce: {
      expression: /Kürze (\d+)\/(\d+) vollständig/,
      calculate: ([, a, b]) => { let x = Number(a); let y = Number(b); while (y) [x, y] = [y, x % y]; return Number(a) / x; }
    },
    "decimal-multiply": { expression: /Berechne (\d+,\d) × (\d+,\d)/, calculate: ([, a, b]) => germanNumber(a) * germanNumber(b) },
    "decimal-divide": { expression: /Berechne (\d+,\d) ÷ (\d+)/, calculate: ([, a, b]) => germanNumber(a) / Number(b) },
    volume: { expression: /Innenmaße sind (\d+) cm \(Länge\), (\d+) cm \(Breite\) und (\d+) cm \(Höhe\)/, calculate: ([, a, b, c]) => Number(a) * Number(b) * Number(c) },
    mean: { expression: /Mittel von (\d+), (\d+) und (\d+)/, calculate: ([, a, b, c]) => (Number(a) + Number(b) + Number(c)) / 3 },
    term: { expression: /Berechne (\d+) \+ (\d+) × (\d+)/, calculate: ([, a, b, c]) => Number(a) + Number(b) * Number(c) },
    "double-half": {
      expression: /(Halbiere|Verdopple) (\d+)\./,
      calculate: ([, operation, value]) => operation === "Halbiere" ? Number(value) / 2 : Number(value) * 2
    },
    complement: {
      expression: /Welche Zahl fehlt\? (\d+) \+ ___ = (\d+)/,
      calculate: ([, left, total]) => Number(total) - Number(left)
    },
    missing: {
      expression: /Welche Zahl fehlt\? (\d+) \+ ___ = (\d+)/,
      calculate: ([, left, total]) => Number(total) - Number(left)
    },
    "number-compare": {
      expression: /Welche Zahl ist größer: (\d+) oder (\d+)\?/,
      calculate: ([, left, right]) => Math.max(Number(left), Number(right))
    },
    division: {
      expression: /Wie viel ist (\d+) ÷ (\d+)\?/,
      calculate: ([, dividend, divisor]) => Number(dividend) / Number(divisor)
    },
    coins: {
      expression: /(\d+) Münzen? zu (\d+) Cent, (\d+) Münzen? zu (\d+) Cent und (\d+) Münzen? zu (\d+) Cent/,
      calculate: ([, a, x, b, y, c, z]) => a * x + b * y + c * z
    },
    time: {
      expression: /beginnt um (\d+):00 Uhr und endet um (\d+):00 Uhr/,
      calculate: ([, start, end]) => Number(end) - Number(start)
    },
    "fraction-compare": {
      expression: /größeren Bruch: (\d+)\/(\d+) oder (\d+)\/(\d+)/,
      calculate: ([, a, b, c, d]) => Number(a) / Number(b) > Number(c) / Number(d) ? Number(a) : Number(c)
    },
    data: {
      expression: /(\d+) Kinder wählen .+ und (\d+) Kinder wählen .+?\. (.*)/,
      calculate: ([, first, second, task]) => task.includes("unterscheiden") ? Math.abs(first - second) : Number(first) + Number(second)
    },
    add: {
      expression: /Wie viel ist (-?\d+) ([+−]) (-?\d+)\?/,
      calculate: ([, left, operator, right]) => operator === "+" ? Number(left) + Number(right) : Number(left) - Number(right)
    },
    compare: {
      expression: /Welche Zahl kommt als Nächstes\? (-?\d+), (-?\d+), (-?\d+), …/,
      calculate: ([, , second, third]) => Number(third) + (Number(third) - Number(second))
    },
    shapes: {
      expression: /(?:Wie viele (?:Ecken|Seiten) hat ein .*\?|Zwei Formen liegen getrennt nebeneinander: .*\?)/,
      calculate: ([text]) => [...text.matchAll(/\b(Dreieck|Viereck|Quadrat|Rechteck|Fünfeck|Sechseck)\b/g)].reduce((sum, match) => sum + ({ Dreieck: 3, Viereck: 4, Quadrat: 4, Rechteck: 4, Fünfeck: 5, Sechseck: 6 })[match[1]], 0)
    },
    multiply: {
      expression: /Wie viel ist (\d+) × (\d+)\?/,
      calculate: ([, left, right]) => Number(left) * Number(right)
    },
    money: {
      expression: /kostet (?:.*? )?(\d+,\d{2}) €\. Wie viel kosten (\d+) /,
      calculate: ([, price, count]) => Math.round(germanNumber(price) * 100) * count / 100
    },
    fractions: {
      expression: /(\d+)[^.]+\. (\d+)\/(\d+) /,
      calculate: ([, whole, numerator, denominator]) => Number(numerator) * Number(whole) / Number(denominator)
    },
    decimal: {
      expression: /Wie viel ist (\d+,\d) ([+−]) (\d+,\d)\?/,
      calculate: ([, left, operator, right]) => Math.round((operator === "+" ? germanNumber(left) + germanNumber(right) : germanNumber(left) - germanNumber(right)) * 10) / 10
    },
    geometry: {
      expression: /ist (\d+) (cm|m) lang und (\d+) \2 breit\. Wie groß ist (der Umfang in \2|die Fläche in \2²)\?/,
      calculate: ([, length, , width, measure]) => measure.startsWith("der Umfang")
        ? 2 * (Number(length) + Number(width))
        : Number(length) * Number(width)
    },
    units: {
      expression: /ist (\d+) (Meter|Zentimeter) lang\. Wie viele (Zentimeter|Meter) sind das\?/,
      calculate: ([, amount, source, target]) => source === target ? NaN : target === "Zentimeter" ? Number(amount) * 100 : Number(amount) / 100
    },
    percent: {
      expression: /(\d+)[^.]+\. [^.]*?(\d+) %/,
      calculate: ([, whole, percentage]) => Number(percentage) * Number(whole) / 100
    },
    negative: {
      expression: /Wie viel ist (-?\d+) \+ \((-?\d+)\)\?/,
      calculate: ([, left, right]) => Number(left) + Number(right)
    },
    equation: {
      expression: /Löse die Gleichung: (\d+)x \+ (\d+) = (\d+)\. Was ist x\?/,
      calculate: ([, factor, offset, result]) => (Number(result) - Number(offset)) / Number(factor)
    },
    powers: {
      expression: /Was ist √(\d+)\?/,
      calculate: ([, radicand]) => Math.sqrt(Number(radicand))
    },
    pythagoras: {
      expression: /Dreieck hat Katheten (\d+) cm und (\d+) cm\. Wie lang is[t]? die Hypotenuse in cm\?/,
      calculate: ([, sideA, sideB]) => Math.sqrt(Number(sideA) ** 2 + Number(sideB) ** 2)
    },
    quadratic: {
      expression: /Löse x² = (\d+)\. Nenne eine positive Lösung für x\./,
      calculate: ([, square]) => Math.sqrt(Number(square))
    },
    linear: {
      expression: /Für y = (\d+)x \+ (\d+): Wie groß ist y, wenn x = (\d+)\?/,
      calculate: ([, slope, intercept, x]) => Number(slope) * Number(x) + Number(intercept)
    },
    probability: {
      expression: /Von (\d+) gleich wahrscheinlichen Möglichkeiten sind (\d+) günstig/,
      calculate: ([, total, favorable]) => Number(favorable) / Number(total) * 100
    },
    trig: {
      expression: /ist die (Gegenkathete|Ankathete) (\d+) cm und die Hypotenuse (\d+) cm\. Wie groß ist (sin|cos)\(α\)/,
      calculate: ([, , side, hypotenuse]) => Math.round(Number(side) / Number(hypotenuse) * 100) / 100
    }
  };
  const rule = patterns[skill];
  assert.ok(rule, `no numeric validator for math skill ${skill}`);
  const match = question.text.match(rule.expression);
  assert.ok(match, `${skill} question does not match its expected task form: ${question.text}`);
  const expected = rule.calculate(match);
  assert.ok(Math.abs(question.answer - expected) < 1e-10, `${skill} answer disagrees with task: ${question.text}`);

  if (question.solution) {
    const displayedAnswer = Number.isInteger(expected)
      ? String(expected)
      : skill === "trig" || skill === "money"
        ? expected.toFixed(2).replace(".", ",")
        : expected.toFixed(1).replace(".", ",");
    assert.ok(
      question.solution.includes(displayedAnswer),
      `${skill} solution omits the computed answer ${displayedAnswer}: ${question.solution}`
    );
  }
}

test("spelling lessons use grade-specific everyday words without difficult loanwords", () => {
  const { context } = createLearningContext();
  const pools = vm.runInContext("germanSpellingPairsByGrade", context);
  const excluded = /Portemon|Portmonee|Rhythmus|Bibliothek|Galerie|Ketchup/;
  for (let grade = 1; grade <= 6; grade += 1) {
    assert.ok(pools[grade].length >= 8);
    assert.equal(new Set(pools[grade].map(([wrong]) => wrong)).size, pools[grade].length);
    assert.ok(pools[grade].every(([wrong, answer]) => wrong !== answer && !excluded.test(answer)));
    const topic = { subject: "german", grade, skill: "de-spelling" };
    for (let index = 0; index < pools[grade].length; index += 1) {
      vm.runInContext(`Math.random = () => ${(index + 0.5) / pools[grade].length}`, context);
      const question = context.LernTopics.generate(topic);
      assert.equal(question.answer, pools[grade][index][1]);
      assert.ok(question.hint.length > 0);
    }
  }
  assert.ok(pools[4].some(([, answer]) => answer === "Häuser"));
  assert.ok(pools[4].some(([, answer]) => answer === "klein"));
});

test("reported Portemonnaie answer is accepted and a corrected attempt retains its first-attempt result", () => {
  const { context } = createLearningContext();
  vm.runInContext(`
    progress.subject = "german";
    prepareQuestion({ text: "Schreibe das Wort richtig: Portemonai", answer: "Portemonnaie" });
    checkAnswer(null, "Portemonnaie");
  `, context);
  assert.equal(vm.runInContext("activeLesson.resolved", context), true);
  assert.equal(vm.runInContext("activeLesson.firstAttempts[0]", context), true);
  vm.runInContext(`
    prepareQuestion(activeLesson.questions[0]);
    checkAnswer(null, "Portemonai");
    checkAnswer(null, "Portemonnaie");
  `, context);
  assert.equal(vm.runInContext("activeLesson.resolved", context), true);
  assert.equal(vm.runInContext("activeLesson.firstAttempts[0]", context), false);
  assert.equal(vm.runInContext("activeLesson.submissions[0]", context), "Portemonnaie");
});

test("every lesson offers eight distinct exercises for each subject and grade", () => {
  const { context } = createLearningContext();
  useDeterministicRandom(context, 0x8e71c1);
  const curricula = vm.runInContext("[curriculum, germanCurriculum]", context);
  const exerciseCount = vm.runInContext("exercisesPerLesson", context);

  for (const [subjectIndex, curriculum] of curricula.entries()) {
    const subject = subjectIndex === 0 ? "math" : "german";
    for (const [grade, topics] of Object.entries(curriculum)) {
      vm.runInContext(`progress.subject = "${subject}"; progress.grade = ${Number(grade)};`, context);
      for (const [topicIndex, topic] of topics.entries()) {
        const questions = context.makeUniqueQuestions(topic, exerciseCount);
        assert.equal(questions.length, exerciseCount, `${subject} grade ${grade} topic ${topicIndex} has the wrong exercise count`);
        assert.equal(
          new Set(questions.map((question) => context.LernQuestions.identity(question))).size,
          questions.length,
          `${subject} grade ${grade} topic ${topicIndex} contains duplicate exercises`
        );
      }
    }
  }
});

test("generated questions have valid shapes and math answers match every curriculum task", () => {
  const { context } = createLearningContext();
  useDeterministicRandom(context, 0x51a7e);
  const curricula = vm.runInContext("[curriculum, germanCurriculum]", context);
  const mathSkills = new Set();
  const germanSkills = new Set();
  let generatedCount = 0;

  for (const [subjectIndex, curriculum] of curricula.entries()) {
    const skills = subjectIndex === 0 ? mathSkills : germanSkills;
    for (const [grade, topics] of Object.entries(curriculum)) {
      for (const [topicIndex, topic] of topics.entries()) {
        skills.add(topic.skill);
        for (let sample = 0; sample < 4; sample += 1) {
          const question = context.LernTopics.generate(topic);
          const label = `${subjectIndex === 0 ? "math" : "German"} grade ${grade} topic ${topicIndex} (${topic.skill}) sample ${sample}`;
          assert.ok(question && typeof question === "object", `${label} did not return a question`);
          assert.equal(typeof question.text, "string", `${label} has no task text`);
          assert.ok(question.text.trim(), `${label} has empty task text`);
          assert.ok(
            typeof question.answer === "string" || typeof question.answer === "number" ||
              (Array.isArray(question.answer) && question.answer.every((option) => typeof option === "string")),
            `${label} answer must be text or a numeric result`
          );
          assert.ok(
            Array.isArray(question.answer)
              ? question.answer.every((option) => option.trim())
              : typeof question.answer === "string" ? question.answer.trim() : Number.isFinite(question.answer),
            `${label} has an empty or invalid answer`
          );
          assert.equal(typeof question.hint, "string", `${label} has no hint`);
          assert.ok(question.hint.trim(), `${label} has an empty hint`);
          assert.ok(question.solution === undefined || typeof question.solution === "string", `${label} has an invalid solution`);
          if (question.options !== undefined) {
            assert.ok(Array.isArray(question.options) && question.options.length >= 2, `${label} has invalid answer options`);
            assert.equal(new Set(question.options).size, question.options.length, `${label} has duplicate answer options`);
            assert.ok(question.options.includes(question.answer), `${label} options omit the correct answer`);
          }

          if (subjectIndex === 0) {
            assert.equal(typeof question.answer, "number", `${label} answer should be numeric`);
            assert.ok(Number.isFinite(question.answer), `${label} answer is not finite`);
            assertNumericQuestionMatchesTask(topic.mode || topic.skill, question);
          } else if (topic.skill === "de-wordclass" && !topic.mode) {
            assert.ok(["Nomen", "Verb", "Adjektiv"].includes(question.answer), `${label} has an invalid word class`);
          } else if (topic.skill === "de-grammar" && !topic.mode) {
            const match = question.text.match(/Setze „([^“]+)“ für „(ich|du|er|wir|ihr|sie)“ ins (Präsens|Präteritum):/);
            assert.ok(match, `${label} has an invalid conjugation prompt`);
            const [, verb, pronoun, tense] = match;
            const endings = tense === "Präsens"
              ? { ich: "e", du: "st", er: "t", wir: "en", ihr: "t", sie: "en" }
              : { ich: "te", du: "test", er: "te", wir: "ten", ihr: "tet", sie: "ten" };
            const elErn = /(?:eln|ern)$/.test(verb);
            const stem = elErn ? verb.slice(0, -1) : verb.slice(0, -2);
            if (pronoun === "sie") {
              // „sie“ ist vieldeutig: Singular- und Pluralform sind beide korrekt
              const singular = tense === "Präteritum" ? `${stem}te` : `${stem}${endings.er}`;
              const plural = tense === "Präteritum"
                ? `${stem}ten`
                : (elErn ? verb : `${stem}${endings.wir}`);
              assert.deepEqual(Array.from(question.answer), [singular, plural], `${label} answer disagrees with the conjugation prompt`);
            } else if (tense === "Präsens" && elErn) {
              // Verben auf -eln/-ern: wir behalten den Infinitiv, bei „ich“ fällt das Stamm-e weg
              const expected = pronoun === "wir"
                ? verb
                : pronoun === "ich"
                  ? `${verb.replace(/e([lr])n$/, "$1")}e`
                  : `${stem}${endings[pronoun]}`;
              if (pronoun === "ich") {
                assert.deepEqual(Array.from(question.answer).sort(), [...new Set([expected, `${stem}e`])].sort(), `${label} omits a valid ich form`);
              } else {
                assert.equal(question.answer, expected, `${label} answer disagrees with the conjugation prompt`);
              }
            } else {
              assert.equal(question.answer, `${stem}${endings[pronoun]}`, `${label} answer disagrees with the conjugation prompt`);
            }
          } else if (topic.skill === "de-wordorder") {
            const prompt = question.text.match(/^Ordne die Wörter zu einem Satz: (.+)\. Beginne mit „(.+)“\.$/);
            assert.ok(prompt, `${label} must constrain the sentence opening`);
            const words = prompt[1].split(" / ").map((word) => word.toLowerCase()).sort();
            for (const answer of Array.isArray(question.answer) ? question.answer : [question.answer]) {
              const answerWords = answer.toLowerCase().replace(/[,.!?]/g, "").split(/\s+/).sort();
              assert.deepEqual(answerWords, words, `${label} answer does not use the words in the task`);
              assert.ok(answer.startsWith(prompt[2]), `${label} answer violates its stated opening`);
            }
          } else if (topic.skill === "de-reading") {
            if (!question.options) {
              assert.ok(question.text.includes(question.answer), `${label} answer is not supported by its reading task`);
            }
          } else if (topic.skill === "de-words" && !topic.mode) {
            const operands = question.text.match(/'([^']+)' und '([^']+)'/);
            assert.ok(operands, `${label} does not identify its compound-word inputs`);
            // Komposita: Fugenregel spiegeln (Hund → Hunde-, Schule → Schul-)
            const fuges = { Hund: "Hunde", Schule: "Schul", Gedanke: "Gedanken", Freiheit: "Freiheits", Buch: "Buch", Zahn: "Zahn", Obst: "Obst" };
            const expected = `${fuges[operands[1]] || operands[1]}${operands[2]}`.toLowerCase();
            assert.equal(question.answer, expected.charAt(0).toUpperCase() + expected.slice(1), `${label} answer disagrees with its inputs`);
          }
          generatedCount += 1;
        }
      }
    }
  }

  assert.ok(mathSkills.size >= 10, `expected broad math skill coverage, got ${mathSkills.size}`);
  assert.ok(germanSkills.size >= 9, `expected broad German skill coverage, got ${germanSkills.size}`);
  const topicCount = curricula.reduce(
    (total, curriculum) => total + Object.values(curriculum).reduce((gradeTotal, topics) => gradeTotal + topics.length, 0),
    0
  );
  assert.equal(generatedCount, topicCount * 4, "every curriculum topic should be sampled four times");
});

test("lesson identities ignore sentence shuffles, option order and commutative operands", () => {
  const { context } = createLearningContext();
  assert.equal(context.LernQuestions.identity({ text: "Wie viel ist 3 + 7?" }), context.LernQuestions.identity({ text: "Wie viel ist 7 + 3?" }));
  assert.equal(context.LernQuestions.identity({ text: "Wie viel ist 4 × 8?" }), context.LernQuestions.identity({ text: "Wie viel ist 8 × 4?" }));
  assert.equal(context.LernQuestions.identity({ text: "Berechne 1/4 + 2/4. Gib einen Bruch ein." }), context.LernQuestions.identity({ text: "Berechne 2/4 + 1/4. Gib einen Bruch ein." }));
  assert.equal(context.LernQuestions.identity({ text: "Berechne 1,2 × 3,4." }), context.LernQuestions.identity({ text: "Berechne 3,4 × 1,2." }));
  useDeterministicRandom(context, 0x45a7);
  for (const topic of [
    context.LernTopics.get("german", 3, "german:3:word-order"),
    context.LernTopics.get("german", 4, "german:4:reading")
  ]) {
    const identities = new Set();
    const texts = new Set();
    for (let sample = 0; sample < 150; sample += 1) {
      const question = context.LernTopics.generate(topic);
      identities.add(context.LernQuestions.identity(question));
      texts.add(question.text);
    }
    assert.ok(identities.size >= 24, `${topic.skill} has fewer than three lessons of content`);
    if (topic.skill === "de-wordorder") assert.ok(texts.size > identities.size, "different word shuffles must share an identity");
  }
});

test("the reordered dashboard and lesson links use migrated topic IDs", () => {
  const storageKey = "mathekompass-progress";
  const { context, elements, localStorage } = createLearningContext({
    [storageKey]: JSON.stringify({ grade: 5, topics: { "5-5": 9, "5-5:data": 2, "5-0": 1 } })
  });
  const dataId = "math:5:data";
  const dataCard = createElement();
  dataCard.dataset.topic = dataId;
  elements.get("#topic-grid").querySelectorAll = () => [dataCard];
  vm.runInContext('LernTopics.list("math", 5).reverse(); renderDashboard(); persistProgress();', context);
  const markup = elements.get("#topic-grid").innerHTML;
  assert.match(markup, /data-topic="math:5:data"[^>]+>[\s\S]*?8 Aufgaben · 2× geübt[\s\S]*?Daten auswerten/);
  assert.doesNotMatch(markup, /9× geübt/);
  const { topics } = JSON.parse(localStorage.getItem(storageKey));
  assert.equal(topics[dataId], 2);
  assert.equal(topics["math:5:natural-numbers"], 1);
  assert.equal(topics["5-5"], 9);
  assert.equal(topics["5-5:data"], undefined);
  dataCard.listeners.get("click")[0]();
  assert.equal(vm.runInContext("activeLesson.topic.id", context), dataId);
});

test("question generation terminates when randomness repeatedly selects the same item", () => {
  const { context } = createLearningContext();
  vm.runInContext('Math.random = () => 0;', context);
  const topic = context.LernTopics.get("german", 4, "german:4:spelling");
  const questions = context.makeUniqueQuestions(topic, 8);
  assert.equal(questions.length, 1);
  assert.equal(questions[0].answer, "Häuser");
});

test("focused objectives produce correct answers and every lesson stays distinct across random seeds", () => {
  const { context } = createLearningContext();
  const curricula = vm.runInContext("[curriculum, germanCurriculum]", context);
  for (const seed of [1, 42, 20261112, 0xdeadbeef]) {
    useDeterministicRandom(context, seed);
    for (const [subjectIndex, curriculum] of curricula.entries()) {
      for (const [grade, topics] of Object.entries(curriculum)) {
        vm.runInContext(`progress.grade = ${grade}; progress.subject = "${subjectIndex ? "german" : "math"}";`, context);
        for (const topic of topics) {
          const questions = context.makeUniqueQuestions(topic, 8);
          assert.equal(questions.length, 8, `${seed}: grade ${grade}: ${topic.title}`);
          assert.equal(new Set(questions.map(context.LernQuestions.identity)).size, 8);
          for (const question of questions) {
            if (!subjectIndex) {
              assertNumericQuestionMatchesTask(topic.mode || topic.skill, question);
              if (topic.skill === "add" && !topic.mode) {
                const operands = question.text.match(/Wie viel ist (\d+) ([+−]) (\d+)/);
                const limit = topic.maxNumber || [0, 20, 100, 1000, 1000000, 1000000, 1000000][grade];
                assert.ok(Number(operands[1]) <= limit && Number(operands[3]) <= limit && question.answer <= limit);
                if (topic.operation) assert.equal(operands[2], topic.operation === "subtract" ? "−" : "+");
              }
              if (topic.written) assert.ok(Number(question.text.match(/ist (\d+)/)[1]) >= 12);
            }
          }
        }
      }
    }
  }
  const grammar = context.LernTopics.get("german", 5, "german:5:grammar");
  const tenses = new Set(Array.from({ length: 100 }, () => context.LernTopics.generate(grammar).text.includes("Präteritum") ? "past" : "present"));
  assert.equal(tenses.size, 2);
});

test("grade six selection persists and both subjects start complete lessons", () => {
  const { context, localStorage } = createLearningContext({ "mathekompass-progress": JSON.stringify({ grade: 6, subject: "german" }) });
  assert.equal(vm.runInContext("progress.grade", context), 6);
  useDeterministicRandom(context, 606);
  for (const subject of ["math", "german"]) {
    vm.runInContext(`progress.subject = "${subject}"; startTopicAt(0); persistProgress();`, context);
    assert.equal(vm.runInContext("activeLesson.questions.length", context), 8);
    vm.runInContext("startPractice();", context);
    assert.ok(vm.runInContext("lessonView.innerHTML", context).includes("Aufgabe 1 von 8"));
  }
  const restored = createLearningContext({ "mathekompass-progress": localStorage.getItem("mathekompass-progress") });
  assert.equal(vm.runInContext("progress.grade", restored.context), 6);
});

test("exact fraction answers are accepted while nearby wrong values are rejected", () => {
  const { context } = createLearningContext();
  vm.runInContext(`
    prepareQuestion({ text: "Berechne 1/6 + 1/6.", answer: 1/3, numericTolerance: 1e-9 });
    checkAnswer(null, "0,33");
  `, context);
  assert.equal(vm.runInContext("activeLesson.resolved", context), false);
  vm.runInContext('checkAnswer(null, "2/6")', context);
  assert.equal(vm.runInContext("activeLesson.resolved", context), true);
  vm.runInContext('progress.grade = 6; progress.subject = "math"; startTopicAt(0); startPractice();', context);
  assert.ok(vm.runInContext("lessonView.innerHTML", context).includes('inputmode="text"'));
});

test("grade six spelling accepts both standard variants and comma tasks contain commas", () => {
  const { context } = createLearningContext();
  useDeterministicRandom(context, 616);
  vm.runInContext('progress.grade = 6; progress.subject = "german";', context);
  const spelling = vm.runInContext('germanSpellingPairsByGrade[6].find(([wrong]) => wrong === "selbststendig")', context);
  for (const variant of ["selbstständig", "selbständig"]) {
    context.variants = spelling[1];
    context.variant = variant;
    vm.runInContext('prepareQuestion({ answer: variants }); checkAnswer(null, variant);', context);
    assert.equal(vm.runInContext("activeLesson.resolved", context), true);
  }
  const punctuationTopic = context.LernTopics.get("german", 6, "german:6:punctuation");
  const punctuation = context.makeUniqueQuestions(punctuationTopic, 8);
  assert.equal(punctuation.length, 8);
  assert.ok(punctuation.every((question) => question.answer.includes(",")));
});

test("three consecutive German lessons use 24 distinct contents for every topic", () => {
  const { context } = createLearningContext();
  useDeterministicRandom(context, 0x241113);
  const curriculum = vm.runInContext("germanCurriculum", context);
  for (const [grade, topics] of Object.entries(curriculum)) {
    vm.runInContext(`progress.grade = ${grade}; progress.subject = "german";`, context);
    for (let index = 0; index < topics.length; index += 1) {
      const identities = new Set();
      for (let round = 0; round < 3; round += 1) {
        context.startTopicAt(index);
        const questions = vm.runInContext("activeLesson.questions", context);
        assert.equal(questions.length, 8);
        for (const question of questions) {
          const identity = context.LernQuestions.identity(question);
          assert.ok(!identities.has(identity), `grade ${grade}: ${topics[index].title} repeats in round ${round + 1}: ${question.text}`);
          identities.add(identity);
        }
      }
      assert.equal(identities.size, 24);
    }
  }
});

test("recent contents survive reloads and are shared by related lesson topics", () => {
  const first = createLearningContext();
  useDeterministicRandom(first.context, 121);
  vm.runInContext('progress.grade = 2; progress.subject = "german"; startTopicAt(0);', first.context);
  const firstIds = new Set(vm.runInContext("activeLesson.questions", first.context).map(first.context.LernQuestions.identity));
  const storageKey = vm.runInContext("LernQuestions.STORAGE_KEY", first.context);
  const restored = createLearningContext({
    "mathekompass-progress": JSON.stringify({ grade: 2, subject: "german" }),
    [storageKey]: first.localStorage.getItem(storageKey)
  });
  useDeterministicRandom(restored.context, 121);
  restored.context.startTopicAt(5);
  const second = vm.runInContext("activeLesson.questions", restored.context);
  assert.equal(second.length, 8);
  assert.ok(second.every((question) => !firstIds.has(restored.context.LernQuestions.identity(question))));
});

test("finite number facts rotate with the minimum unavoidable repeats", () => {
  const { context } = createLearningContext();
  useDeterministicRandom(context, 110);
  vm.runInContext('progress.grade = 1; progress.subject = "math"; startTopicAt(8);', context);
  const first = vm.runInContext("activeLesson.questions", context).map(context.LernQuestions.identity);
  context.startTopicAt(8);
  const second = vm.runInContext("activeLesson.questions", context).map(context.LernQuestions.identity);
  assert.equal(new Set([...first, ...second]).size, 11);
  assert.equal(second.filter((identity) => first.includes(identity)).length, 5);
  assert.ok(first.slice(-3).every((identity) => !second.includes(identity)), "repeat oldest facts first");
});

test("question history is bounded and malformed saved data does not break learning", () => {
  const storageKey = "lernlabor-question-history-v1";
  for (const value of ["not JSON", "null", "[]"]) {
    const { context } = createLearningContext({ [storageKey]: value });
    assert.equal(Object.keys(vm.runInContext("LernQuestions.loadHistory()", context)).length, 0);
  }
  const { context } = createLearningContext({ [storageKey]: JSON.stringify({
    "math:1": [...Array.from({ length: 400 }, (_, index) => `old-${index}`), null, 5, "x".repeat(1025)],
    "german:99": ["invalid grade"], "unknown:1": ["invalid subject"]
  }) });
  assert.equal(vm.runInContext('LernQuestions.historyFor("math", 1).length', context), 256);
  assert.equal(Object.keys(vm.runInContext("LernQuestions.loadHistory()", context)).length, 1);
  useDeterministicRandom(context, 404);
  vm.runInContext('progress.grade = 1; progress.subject = "math"; startTopicAt(0);', context);
  assert.equal(vm.runInContext('LernQuestions.historyFor("math", 1).length', context), 256);
});

test("expanded math pools provide multiple rounds without raising early-grade number ranges", () => {
  const { context } = createLearningContext();
  useDeterministicRandom(context, 0x7171);
  const topics = vm.runInContext("curriculum", context);
  for (const [grade, index, minimum] of [[1, 1, 32], [1, 2, 32], [2, 6, 32], [2, 9, 32], [4, 4, 32], [5, 2, 32]]) {
    vm.runInContext(`progress.grade = ${grade}; progress.subject = "math";`, context);
    const identities = new Set();
    for (let sample = 0; sample < 2000; sample += 1) {
      const question = context.LernTopics.generate(topics[grade][index]);
      assertNumericQuestionMatchesTask(topics[grade][index].mode || topics[grade][index].skill, question);
      identities.add(context.LernQuestions.identity(question));
      if (grade === 1) assert.ok(question.answer >= 0 && question.answer <= 20);
      if (topics[grade][index].mode === "coins") assert.ok(question.answer <= 100);
    }
    assert.ok(identities.size >= minimum, `grade ${grade}: ${topics[grade][index].title} only has ${identities.size} observed contents`);
  }
});

test("reviewed conjugation and sentence-order variants are accepted", () => {
  const { context } = createLearningContext();
  vm.runInContext('progress.grade = 6; progress.subject = "german";', context);
  const verbs = vm.runInContext("germanRegularVerbs", context);
  const grammar = context.LernTopics.get("german", 6, "german:6:grammar");
  for (const [verb, expected] of [["sammeln", ["sammele", "sammle"]], ["wandern", ["wandere", "wandre"]]]) {
    const draws = [(verbs.indexOf(verb) + 0.5) / verbs.length, 0, 0];
    context.Math.random = () => draws.shift() ?? 0;
    const question = context.LernTopics.generate(grammar);
    assert.deepEqual(Array.from(question.answer), expected);
    for (const answer of expected) {
      context.reviewedQuestion = question;
      context.reviewedAnswer = answer;
      vm.runInContext('prepareQuestion(reviewedQuestion); checkAnswer(null, reviewedAnswer);', context);
      assert.equal(vm.runInContext("activeLesson.resolved", context), true);
    }
  }
  vm.runInContext('progress.grade = 2; Math.random = () => 3.5 / 32;', context);
  const wordOrder = context.LernTopics.get("german", 2, "german:2:word-order");
  const question = context.LernTopics.generate(wordOrder);
  assert.ok(question.text.endsWith('Beginne mit „Wir“.'));
  assert.ok(question.answer.includes("Wir spielen nach der Schule im Garten."));
  assert.ok(question.answer.includes("Wir spielen im Garten nach der Schule."));
});

test("reviewed static content banks contain enough distinct and usable items", () => {
  const { context } = createLearningContext();
  const banks = vm.runInContext("[...Object.values(germanSpellingPairsByGrade), germanWords, germanSentences, germanVocabulary, germanSyllables, germanVerbSentences, germanWordFamilies, germanCompoundPairs, germanIntermediateTexts, germanAdvancedTexts, germanMainIdeaTexts, germanPunctuationQuestions, ...Object.values(germanGradeSixCards)]", context);
  for (const bank of banks) {
    assert.ok(bank.length >= 24);
    assert.equal(new Set(bank.map((item) => JSON.stringify(item))).size, bank.length);
  }
  vm.runInContext('progress.grade = 6; progress.subject = "german";', context);
  useDeterministicRandom(context, 302);
  const punctuationTopic = context.LernTopics.get("german", 6, "german:6:punctuation");
  const punctuation = context.makeUniqueQuestions(punctuationTopic, 8);
  for (const question of punctuation) {
    assert.ok(question.text.includes("Ende mit einem Punkt."));
    assert.ok(question.answer.endsWith("."));
  }
});

test("a history storage failure preserves the current lesson and in-memory rotation", () => {
  const { context } = createLearningContext();
  useDeterministicRandom(context, 303);
  vm.runInContext('progress.grade = 4; progress.subject = "german"; localStorage.setItem = () => { throw new Error("Storage unavailable"); }; startTopicAt(1);', context);
  const first = new Set(vm.runInContext("activeLesson.questions", context).map(context.LernQuestions.identity));
  context.startTopicAt(1);
  const second = vm.runInContext("activeLesson.questions", context);
  assert.equal(second.length, 8);
  assert.ok(second.every((question) => !first.has(context.LernQuestions.identity(question))));
});

test("the exercise error-report button copies question, answer and context to the clipboard", () => {
  const { context, clipboardTexts } = createLearningContext();
  useDeterministicRandom(context, 0x5f3c);

  vm.runInContext('progress.subject = "german"; progress.grade = 5; startTopicAt(0); startPractice();', context);
  const lessonHtml = vm.runInContext("lessonView.innerHTML", context);
  assert.ok(lessonHtml.includes('id="report-button"'), "the exercise view has no report button");
  assert.ok(lessonHtml.includes("Fehler melden"), "the report button has no label");

  vm.runInContext(`
    activeLesson = {
      topic: germanCurriculum[5][0],
      questions: [{
        text: "Setze „sammeln“ für „sie“ ins Präteritum: sie ___",
        answer: ["sammelte", "sammelten"],
        hint: "Bestimme zuerst den Wortstamm und ergänze die passende Verbendung."
      }],
      position: 0,
      correct: 0,
      firstAttempts: [false],
      submissions: ["sammelt"],
      resolved: false
    };
    reportExerciseError(document.querySelector("#report-button"));
  `, context);

  assert.equal(clipboardTexts.length, 1, "reporting did not copy exactly one report");
  const report = clipboardTexts[0];
  assert.ok(report.includes("Fehlermeldung aus der Lern-App"), "report has no header");
  assert.ok(report.includes("Fach: Deutsch, Klasse 5"), "report omits subject and grade");
  assert.ok(report.includes('Thema: "Grammatik: Zeiten (Präsens, Präteritum)" (skill: de-grammar)'), "report omits topic and skill");
  assert.ok(report.includes("Aufgabe 1 von 1 · Erstversuch: falsch"), "report omits exercise progress");
  assert.ok(report.includes("Setze „sammeln“ für „sie“ ins Präteritum: sie ___"), "report omits the question text");
  assert.ok(report.includes('Zuletzt eingegebene Antwort: "sammelt"'), "report omits the submitted answer");
  assert.ok(report.includes("Als Lösung hinterlegt: sammelte  |  sammelten"), "report omits the stored solutions");
  assert.ok(report.includes("Lern-App/topics.js"), "report omits the source context");
});

test("math word-problem lessons show eight different situations across the curriculum", () => {
  const { context } = createLearningContext();
  useDeterministicRandom(context, 0x2911);
  const topics = vm.runInContext("curriculum", context);
  const contextualSkills = new Set(["time", "coins", "data", "money", "fractions", "geometry", "units", "percent", "volume", "ratio"]);
  for (const [grade, gradeTopics] of Object.entries(topics)) {
    vm.runInContext(`progress.subject = "math"; progress.grade = ${Number(grade)};`, context);
    for (const [index, topic] of gradeTopics.entries()) {
      const skill = topic.mode || topic.skill;
      if (!contextualSkills.has(skill) && !topic.moneyContext) continue;
      const seen = new Set();
      for (let round = 0; round < 3; round += 1) {
        const label = `Grade ${grade}, ${topic.title}, round ${round + 1}`;
        context.startTopicAt(index);
        const questions = vm.runInContext("activeLesson.questions", context);
        assert.equal(questions.length, 8, label);
        assert.ok(questions.every(question => question.mathContext), label);
        assert.equal(new Set(questions.map(question => question.mathContext)).size, 8, label);
        if (topic.wordProblems) {
          assert.deepEqual(new Set(questions.map(question => question.mathOperation)), new Set(["+", "−", "×", ":"]), label);
        }
        for (const question of questions) {
          assertNumericQuestionMatchesTask(skill, question);
          if (skill === "coins") assert.ok(question.answer <= 100, question.text);
          if (grade === "1") assert.ok(question.answer <= 20, question.text);
          seen.add(question.mathContext);
        }
      }
      assert.ok(seen.size > 8, `${topic.title} repeats the same situations every round`);
    }
  }
});

test("the reported notebook answer and cent-exact purchase answers use the normal input check", () => {
  const { context } = createLearningContext();
  useDeterministicRandom(context, 1927);
  vm.runInContext('progress.subject = "math"; progress.grade = 3; startTopicAt(5); startPractice();', context);
  const topic = context.LernTopics.get("math", 3, "math:3:money-problems");
  const generated = Array.from({ length: 50 }, () => context.LernTopics.generate(topic)).find(question => question.answer % 1 !== 0);
  assert.ok(generated, "the purchase generator must produce amounts with cents");
  const notebook = { text: "Ein Heft kostet 3,00 €. Wie viel kosten 9 Hefte? (in €)", answer: 27 };
  assertNumericQuestionMatchesTask("money", notebook);
  for (const [question, input, correct] of [
    [notebook, "27", true],
    [notebook, "27,00", true],
    [generated, String(generated.answer).replace(".", ","), true],
    [generated, (generated.answer + 0.01).toFixed(2), false]
  ]) {
    context.questionToCheck = question;
    vm.runInContext("activeLesson.questions[0] = questionToCheck; activeLesson.firstAttempts[0] = null; activeLesson.resolved = false; renderLesson();", context);
    context.document.querySelector("#answer-input").value = input;
    context.checkAnswer(null);
    assert.equal(vm.runInContext("activeLesson.firstAttempts[0]", context), correct);
  }
});

test("ratio lessons mix eight contexts and avoid repeated content across three rounds", () => {
  for (const seed of [1, 42, 20261113, 0xdeadbeef]) {
    const { context } = createLearningContext();
    useDeterministicRandom(context, seed);
    const topic = context.LernTopics.get("math", 6, "math:6:ratio");
    const seen = new Set();
    for (let round = 0; round < 3; round += 1) {
      const questions = context.makeUniqueQuestions(topic, 8);
      assert.equal(questions.length, 8);
      assert.equal(new Set(questions.map(question => question.mathContext)).size, 8, "different numbers must not crowd out different everyday situations");
      for (const question of questions) {
        assertNumericQuestionMatchesTask("ratio", question);
        const identity = context.LernQuestions.identity(question);
        assert.ok(!seen.has(identity), `repeated ratio content: ${identity}`);
        seen.add(identity);
      }
      context.rememberQuestions(topic, questions);
    }
    assert.equal(seen.size, 24);
  }
});

test("ratio scenarios use bounded everyday quantities, plausible example rates and explicit proportional conditions", () => {
  const { context } = createLearningContext();
  useDeterministicRandom(context, 0x131126);
  const topic = context.LernTopics.get("math", 6, "math:6:ratio");
  // Unabhängige redaktionelle Grenzen in den Einheiten des Aufgabentextes.
  const limits = {
    bread: { noun: /Brötchen/, rate: [0.4, 0.6], quantity: [2, 10], money: true },
    apples: { noun: /Äpfel/, rate: [1.8, 2.8], quantity: [1, 5], money: true },
    fabric: { noun: /Baumwollstoff/, rate: [6, 12], quantity: [1, 6], money: true },
    copies: { noun: /Schwarzweißkopien/, rate: [0.1, 0.2], quantity: [5, 50], money: true },
    boat: { noun: /Tretboot/, rate: [0.3, 0.5], quantity: [15, 60], money: true },
    pancakes: { noun: /Pfannkuchenrezept/, rate: [60, 100], quantity: [2, 8] },
    rice: { noun: /ungekochter Reis/, rate: [60, 80], quantity: [1, 6] },
    juice: { noun: /Gläser/, rate: [150, 250], quantity: [2, 8] },
    walking: { noun: /Wandern/, rate: [0.05, 0.08], quantity: [10, 60] },
    cycling: { noun: /fährt Ben/, rate: [0.2, 0.3], quantity: [10, 45] },
    water: { noun: /Gartenschlauch/, rate: [6, 12], quantity: [1, 6] },
    paint: { noun: /Wandfläche/, rate: [0.1, 0.15], quantity: [4, 20] },
    ribbon: { noun: /Päckchen/, rate: [40, 75], quantity: [2, 8] }
  };
  const seen = new Set();
  let larger = 0;
  let smaller = 0;
  let nonIntegralScale = 0;
  for (let sample = 0; sample < 800; sample += 1) {
    const question = context.LernTopics.generate(topic);
    assertNumericQuestionMatchesTask("ratio", question);
    assert.ok(!/Stift/.test(question.text));
    const [givenQuantity, givenValue, target] = question.text.match(/\d+(?:,\d+)?/g).map(germanNumber);
    const rule = limits[question.mathContext];
    assert.ok(rule, `unreviewed ratio scenario: ${question.mathContext}`);
    assert.match(question.text, rule.noun);
    const backwards = /(?:Für wie viele|Wie viele) /.test(question.text);
    const targetQuantity = backwards ? question.answer : target;
    const rate = givenValue / givenQuantity;
    assert.ok(rate >= rule.rate[0] - 1e-9 && rate <= rule.rate[1] + 1e-9, `unrealistic rate: ${question.text}`);
    for (const quantity of [givenQuantity, targetQuantity]) {
      assert.ok(Number.isInteger(quantity) && quantity >= rule.quantity[0] && quantity <= rule.quantity[1], `unrealistic quantity: ${question.text}`);
    }
    assert.notEqual(givenQuantity, targetQuantity, "a ratio task must require a change in quantity");
    if (rule.money) {
      assert.doesNotMatch(question.text, /Mengenrabatt|Grundgebühr|Zeitrabatt/);
      assert.match(question.note, /ohne Mengenrabatt|ohne Grundgebühr oder (?:Mengenrabatt|Zeitrabatt)/);
      assert.match(question.text, /\d+,\d{2} €/);
      assert.ok(Math.abs(question.answer * (backwards ? 1 : 100) - Math.round(question.answer * (backwards ? 1 : 100))) < 1e-9);
    } else {
      assert.match(question.text, /gleich|dieselbe/);
    }
    seen.add(`${question.mathContext}:${backwards ? "quantity" : "value"}`);
    if (targetQuantity > givenQuantity) larger++;
    if (targetQuantity < givenQuantity) smaller++;
    if (!Number.isInteger(targetQuantity / givenQuantity) && !Number.isInteger(givenQuantity / targetQuantity)) nonIntegralScale++;
  }
  assert.equal(seen.size, Object.keys(limits).length * 2, "every context must support both question directions");
  assert.ok(larger > 0 && smaller > 0 && nonIntegralScale > 0, "vary quantity changes beyond integer multiples");
});

test("ratio answers accept decimal commas and points and preserve exact unit steps", () => {
  const { context } = createLearningContext();
  useDeterministicRandom(context, 1337);
  const topic = context.LernTopics.get("math", 6, "math:6:ratio");
  let question;
  for (let attempt = 0; attempt < 200; attempt += 1) {
    const candidate = context.LernTopics.generate(topic);
    if (!Number.isInteger(candidate.answer) && candidate.text.includes("€")) {
      question = candidate;
      break;
    }
  }
  assert.ok(question, "validate both decimal separators on an actual monetary fraction");
  context.ratioExample = question;
  const prepare = 'prepareQuestion(ratioExample);';
  for (const input of [String(question.answer), String(question.answer).replace(".", ",")]) {
    vm.runInContext(prepare, context);
    context.checkAnswer(null, input);
    assert.equal(vm.runInContext("activeLesson.resolved", context), true);
  }
  vm.runInContext(prepare, context);
  context.checkAnswer(null, String(question.answer + 0.005));
  assert.equal(vm.runInContext("activeLesson.resolved", context), false);
  assert.equal(context.formatRatioNumber(0.125), "0,125", "paint's per-area consumption must not be rounded to a wrong value");
  assert.equal(context.formatRatioNumber(1.5, true), "1,50");
  // Die gemeldete frühere Aufgabe war rechnerisch korrekt, auch ohne Antwortversuch.
  vm.runInContext('ratioExample = { text: "5 gleiche Stifte kosten 10 €. Wie viel kosten 15 Stifte? (in €)", answer: 30 };', context);
  vm.runInContext(prepare, context);
  context.checkAnswer(null, "30");
  assert.equal(vm.runInContext("activeLesson.resolved", context), true);
});

test("ratio context selection also terminates with a constant random source", () => {
  const { context } = createLearningContext();
  vm.runInContext('Math.random = () => 0;', context);
  const topic = context.LernTopics.get("math", 6, "math:6:ratio");
  const questions = context.makeUniqueQuestions(topic, 8);
  assert.equal(questions.length, 1);
  assertNumericQuestionMatchesTask("ratio", questions[0]);
});

test("English covers grades 3–6 with at least 24 usable cards per topic and progressing texts", () => {
  const { context } = createLearningContext();
  const curricula = vm.runInContext("englishCurriculum", context);
  const pools = vm.runInContext("englishPools", context);
  assert.deepEqual(Object.keys(curricula).map(Number), [3, 4, 5, 6]);
  let total = 0;
  let previousTextLength = 0;
  for (const [grade, topics] of Object.entries(curricula)) {
    assert.ok(topics.length >= 10, `grade ${grade}: enough distinct objectives`);
    assert.equal(new Set(topics.map(topic => topic.mode)).size, topics.length);
    for (const topic of topics) {
      const cards = pools[grade][topic.mode];
      assert.ok(cards.length >= 24, `grade ${grade}: ${topic.title}`);
      assert.equal(new Set(cards.map(card => card.text)).size, cards.length, `duplicate content: ${topic.title}`);
      for (const card of cards) {
        assert.ok(card.text && card.answer && card.hint, `${topic.title}: complete task`);
        if (card.choices) {
          assert.equal(new Set(card.choices).size, card.choices.length, `${topic.title}: duplicate options`);
          assert.ok(card.choices.includes(card.answer), `${topic.title}: answer must be offered`);
          assert.ok(card.choices.length >= 3);
        }
      }
      total += cards.length;
    }
    const listening = pools[grade].listening;
    const averageLength = listening.reduce((sum, card) => sum + card.audioText.split(/\s+/).length, 0) / listening.length;
    assert.ok(averageLength > previousTextLength, "listening texts become longer in each grade");
    previousTextLength = averageLength;
    for (const card of listening) {
      assert.ok(!card.text.includes(card.audioText), "the listening prompt must not reveal the transcript");
    }
  }
  assert.equal(total, 1056);
  assert.ok(learningAppHtml.indexOf('src="english.js') < learningAppHtml.indexOf('src="script.js'), "load English pools before the app");
  assert.match(learningAppHtml, /value="english"/);
});

test("every English topic supplies three complete rounds without repeats across random seeds", () => {
  for (const seed of [1, 42, 0xdeadbeef]) {
    const { context } = createLearningContext();
    useDeterministicRandom(context, seed);
    const curricula = vm.runInContext("englishCurriculum", context);
    for (const [grade, topics] of Object.entries(curricula)) {
      for (const topic of topics) {
        vm.runInContext('localStorage.setItem("lernlabor-question-history-v1", "{}"); LernQuestions.loadHistory();', context);
        const seen = new Set();
        for (let round = 0; round < 3; round++) {
          const questions = context.makeUniqueQuestions(topic, 8);
          assert.equal(questions.length, 8, `${seed}: ${grade}: ${topic.title}`);
          for (const question of questions) {
            const key = context.LernQuestions.identity(question);
            assert.ok(!seen.has(key), `${seed}: ${grade}: repeated ${topic.title}`);
            seen.add(key);
            if (question.options) {
              assert.equal(new Set(question.options).size, question.options.length);
              assert.ok(question.options.includes(question.answer));
            }
          }
          context.rememberQuestions(topic, questions);
        }
        assert.equal(seen.size, 24);
      }
    }
  }
  const { context } = createLearningContext();
  vm.runInContext('Math.random = () => 0;', context);
  const topic = context.LernTopics.get("english", 3, "english:3:colours-numbers");
  assert.equal(context.makeUniqueQuestions(topic, 8).length, 1);
});

test("English selection is limited to supported grades and preserves existing subjects", () => {
  for (const grade of [1, 2, 3.5, 7, "3"]) {
    const { context } = createLearningContext({ "mathekompass-progress": JSON.stringify({ subject: "english", grade }) });
    assert.equal(vm.runInContext("progress.subject", context), "math");
  }
  const { context, elements } = createLearningContext({ "mathekompass-progress": JSON.stringify({ subject: "english", grade: 3 }) });
  assert.equal(elements.get("#welcome-title").textContent, "Englisch, Schritt für Schritt.");
  assert.ok(vm.runInContext("topicGrid.innerHTML", context).includes("Tiere entdecken"));
  elements.get("#grade-select").value = "2";
  elements.get("#grade-select").listeners.get("change")[0]();
  assert.equal(vm.runInContext("progress.subject", context), "math");
  assert.equal(vm.runInContext("progress.grade", context), 2);
  elements.get("#grade-select").value = "6";
  elements.get("#grade-select").listeners.get("change")[0]();
  elements.get("#subject-select").value = "english";
  elements.get("#subject-select").listeners.get("change")[0]();
  assert.equal(vm.runInContext("progress.grade", context), 6);
  vm.runInContext("startTopicAt(0)", context);
  assert.equal(vm.runInContext("activeLesson.questions.length", context), 8);
  assert.match(vm.runInContext("lessonView.innerHTML", context), /ENGLISCH ÜBEN/);
  assert.notEqual(context.LernTopics.list("english", 3)[0].id, context.LernTopics.list("german", 3)[0].id);
});

test("English completions, coins, parent report and question history survive a reload", () => {
  const { context, localStorage } = createLearningContext({ "mathekompass-progress": JSON.stringify({ subject: "english", grade: 5 }) });
  useDeterministicRandom(context, 510);
  vm.runInContext('startTopicAt(0);', context);
  finishCurrentLesson(context);
  assert.equal(localStorage.getItem("gamehub-coin-balance"), "1");
  assert.equal(vm.runInContext("progress.sessions[0].subject", context), "english");
  const restored = createLearningContext({
    "mathekompass-progress": localStorage.getItem("mathekompass-progress"),
    "lernlabor-question-history-v1": localStorage.getItem("lernlabor-question-history-v1")
  }).context;
  assert.equal(vm.runInContext("progress.subject", restored), "english");
  assert.equal(vm.runInContext("progress.grade", restored), 5);
  assert.equal(vm.runInContext('LernQuestions.historyFor("english", 5).length', restored), 8);
  vm.runInContext("renderParentReport()", restored);
  assert.match(vm.runInContext("parentReport.innerHTML", restored), /<td>Englisch<\/td>/);
  assert.match(vm.runInContext("parentReport.innerHTML", restored), /Schule, Alltag und Freizeit/);
});

test("English writing accepts harmless typography without accepting a wrong tense or word", () => {
  const { context } = createLearningContext();
  for (const [expected, answer, correct] of [
    ["I'm ten.", "I’m ten", true],
    ["Yesterday I wrote a story.", " yesterday  I wrote a story ", true],
    ["Yesterday I wrote a story.", "Yesterday I write a story.", false],
    ["My name is Mia.", "My name is Ben.", false],
    ["My favourite colour is green.", "MY FAVOURITE COLOUR IS GREEN!", true]
  ]) {
    context.exampleAnswer = expected;
    vm.runInContext('progress.subject = "english"; progress.grade = 3; prepareQuestion({ text: "Schreibe nach Muster.", answer: exampleAnswer });', context);
    context.checkAnswer(null, answer);
    assert.equal(vm.runInContext("activeLesson.resolved", context), correct, answer);
  }
  vm.runInContext('progress.grade = 6; const learntCard = englishPools[6]["past-writing"].find(card => card.text.endsWith("Verb: learn.")); prepareQuestion(learntCard); checkAnswer(null, "Yesterday I learnt a new word.");', context);
  assert.equal(vm.runInContext("activeLesson.resolved", context), true);
});

test("English listening has a hidden transcript and an accessible fallback without audio APIs", () => {
  const { context, elements } = createLearningContext();
  vm.runInContext('progress.subject = "english"; progress.grade = 3; startTopicAt(englishCurriculum[3].findIndex(topic => topic.mode === "listening")); startPractice();', context);
  const html = vm.runInContext("lessonView.innerHTML", context);
  assert.equal(vm.runInContext("activeLesson.visiblePanel", context), "combined");
  assert.match(html, /data-lesson-panel="prompt"/);
  assert.match(html, /data-lesson-panel="answer"/);
  assert.doesNotMatch(html, /id="lesson-switch"/);
  assert.equal(elements.get(".answer-title").hidden, false);
  assert.match(html, /<section class="lesson-extra" data-lesson-panel="transcript" hidden>/);
  assert.doesNotMatch(html, /data-lesson-panel="transcript"(?! hidden)/);
  assert.match(html, /▶ Hörtext abspielen/);
  assert.match(html, /id="audio-status" role="status"/);
  elements.get("#english-audio-button").listeners.get("click")[0]();
  assert.match(elements.get("#audio-status").textContent, /nicht verfügbar/);
  const report = vm.runInContext("buildErrorReport()", context);
  assert.match(report, /Fach: Englisch/);
  assert.ok(report.includes(vm.runInContext("activeLesson.questions[0].audioText", context)));
  assert.match(report, /Lern-App\/english.js/);
});

test("English model texts do not show a listen-and-repeat button", () => {
  const { context } = createLearningContext();
  vm.runInContext('progress.subject = "english"; progress.grade = 4; startTopicAt(englishCurriculum[4].findIndex(topic => topic.mode === "reading")); startPractice();', context);
  const html = vm.runInContext("lessonView.innerHTML", context);
  assert.equal(vm.runInContext("activeLesson.visiblePanel", context), "combined");
  assert.doesNotMatch(html, /id="lesson-switch"/);
  assert.equal(vm.runInContext('lessonView.querySelector(".answer-title").hidden', context), false);
  assert.doesNotMatch(html, /Anhören und nachsprechen/);
  assert.doesNotMatch(html, /id="english-audio-button"/);
  assert.doesNotMatch(html, /id="audio-status"/);
});

test("English audio uses recordings independently of the browser's installed voice", () => {
  const { context } = createLearningContext();
  const { recordings } = installEnglishAudioHarness(context);
  let systemSpeech = 0;
  context.window.speechSynthesis = { cancel() {}, getVoices() { return [{ lang: "de-DE" }]; }, speak() { systemSpeech++; } };
  context.speakEnglish("Hello!");
  context.speakEnglish("Goodbye!");
  assert.equal(recordings.length, 2);
  assert.equal(recordings[0].paused, true);
  assert.equal(systemSpeech, 0);
  context.renderDashboard();
  assert.equal(recordings[1].paused, true);
  vm.runInContext('progress.subject = "english"; progress.grade = 3; startTopicAt(0); startPractice();', context);
  context.speakEnglish("apple");
  context.startTopicAt(0);
  assert.equal(recordings[2].paused, true);
});

function installEnglishAudioHarness(context) {
  const recordings = [];
  const rewardTimers = [];
  context.setTimeout = callback => { rewardTimers.push(callback); return rewardTimers.length; };
  context.clearTimeout = () => {};
  context.window = {
    innerHeight: 800,
    scrollTo() {},
    setTimeout() { return 1000; },
    clearTimeout() {},
    Audio: class {
      constructor(src) { this.src = src; this.paused = false; recordings.push(this); }
      play() { return { catch: callback => { this.rejectPlay = callback; } }; }
      pause() { this.paused = true; }
    },
    matchMedia() { return { matches: true }; }
  };
  return { recordings, rewardTimers };
}

test("clicking an English answer plays its MP3 and waits for completion before advancing", async () => {
  const { context } = createLearningContext();
  const { recordings, rewardTimers } = installEnglishAudioHarness(context);
  vm.runInContext('progress.subject = "english"; progress.grade = 3; startTopicAt(0); startPractice();', context);
  const question = vm.runInContext("activeLesson.questions[0]", context);
  context.checkAnswer(null, question.answer);
  assert.equal(recordings.length, 1);
  assert.equal(recordings[0].src, vm.runInContext("englishAudioManifest", context)[question.answer]);
  assert.equal(vm.runInContext("activeLesson.position", context), 0);
  assert.equal(vm.runInContext("activeLesson.position", context), 0, "do not cut off the spoken answer");
  await flushAsync();
  recordings[0].onended();
  assert.equal(vm.runInContext("activeLesson.position", context), 1);
  assert.equal(vm.runInContext("englishPlayback", context), null);
});

test("wrong English choices are audible, while German choices and instructions stay silent", () => {
  const { context } = createLearningContext();
  const { recordings } = installEnglishAudioHarness(context);
  vm.runInContext('progress.subject = "english"; progress.grade = 3; startTopicAt(0); startPractice();', context);
  const question = vm.runInContext("activeLesson.questions[0]", context);
  const wrong = question.options.find(option => option !== question.answer);
  context.checkAnswer(null, wrong);
  assert.equal(recordings.length, 1);
  assert.equal(recordings[0].src, vm.runInContext("englishAudioManifest", context)[wrong]);
  assert.equal(vm.runInContext("activeLesson.resolved", context), false);
  assert.equal(vm.runInContext("progress.points", context), 0);
  vm.runInContext('startTopicAt(englishCurriculum[3].findIndex(topic => topic.mode === "mediation")); startPractice();', context);
  context.checkAnswer(null, vm.runInContext("activeLesson.questions[0].answer", context));
  assert.equal(recordings.length, 1, "German answer must not be read aloud");
  context.speakEnglish("Erkläre jemandem auf Deutsch");
  assert.equal(recordings.length, 1, "unmarked instructions must not enter the player");
});

test("listen-only buttons and individual words do not submit answers or award points", () => {
  const { context } = createLearningContext();
  const { recordings } = installEnglishAudioHarness(context);
  vm.runInContext('progress.subject = "english"; progress.grade = 3; startTopicAt(0); startPractice();', context);
  const question = vm.runInContext("activeLesson.questions[0]", context);
  const event = dataset => ({ target: { closest() { return { dataset }; } }, preventDefault() {}, stopPropagation() {} });
  context.handleEnglishSpeechClick(event({ englishChoiceAudio: question.answer }));
  assert.equal(recordings.length, 1);
  assert.equal(vm.runInContext("activeLesson.resolved", context), false);
  assert.equal(vm.runInContext("progress.points", context), 0);
  context.handleEnglishSpeechClick(event({ englishSpeech: "apple" }));
  assert.equal(recordings.length, 2);
  assert.equal(recordings[0].paused, true);
  assert.equal(recordings[1].src, vm.runInContext('englishAudioManifest["apple"]', context));
});

test("mixed-language text marks only English and its rendered controls never nest buttons", () => {
  const { context } = createLearningContext();
  const warm = vm.runInContext('englishPools[3]["clothes-weather"].find(card => card.answer === "warm")', context);
  const segments = context.englishTextSegments(warm.hint, warm.english.hint);
  assert.equal(segments.filter(segment => segment.english).length, 1);
  assert.equal(segments[0].english, false, "the German homograph remains German");
  const passages = context.englishTextSegments("Deutsch: apple – Apfel", ["apple"]);
  assert.equal(passages.filter(segment => segment.english).map(segment => segment.text).join(), "apple");
  vm.runInContext('progress.subject = "english"; progress.grade = 4; startTopicAt(englishCurriculum[4].findIndex(topic => topic.mode === "shopping")); startPractice();', context);
  const html = vm.runInContext("lessonView.innerHTML", context);
  assert.match(html, /data-english-choice-audio=/);
  assert.match(html, /aria-label="Englische Antwort anhören:/);
  let buttonDepth = 0;
  for (const tag of html.match(/<\/?button\b[^>]*>/g)) {
    buttonDepth += tag.startsWith("</") ? -1 : 1;
    assert.ok(buttonDepth >= 0 && buttonDepth <= 1, "no nested or unbalanced buttons");
  }
  assert.equal(buttonDepth, 0);
  assert.doesNotMatch(context.renderEnglishText("Lies diesen Text", []), /data-english-speech/);
  assert.match(context.renderEnglishText("Read this book.", ["Read this book."]), /data-english-speech="book"/);
});

test("audio cancellation ignores stale completion and never advances a lesson after leaving", async () => {
  const { context } = createLearningContext();
  const { recordings, rewardTimers } = installEnglishAudioHarness(context);
  vm.runInContext('progress.subject = "english"; progress.grade = 3; startTopicAt(0); startPractice();', context);
  context.checkAnswer(null, vm.runInContext("activeLesson.questions[0].answer", context));
  const ended = recordings[0].onended;
  context.renderDashboard();
  ended();
  assert.equal(vm.runInContext("activeLesson.position", context), 0);
  assert.equal(vm.runInContext("activeLesson.pendingAdvance", context), null);
  assert.equal(vm.runInContext("lessonView.hidden", context), true);
  await flushAsync();
  assert.equal(vm.runInContext("activeLesson.position", context), 0, "a left lesson never advances");
});

test("a late playback event cannot advance the new lesson after leaving", () => {
  const { context } = createLearningContext();
  const { recordings } = installEnglishAudioHarness(context);
  vm.runInContext('progress.subject = "english"; progress.grade = 3; startTopicAt(0); startPractice();', context);
  context.checkAnswer(null, vm.runInContext("activeLesson.questions[0].answer", context));
  const previousEnded = recordings[0].onended;
  context.renderDashboard();
  context.startTopicAt(0);
  context.startPractice();
  context.checkAnswer(null, vm.runInContext("activeLesson.questions[0].answer", context));
  previousEnded();
  assert.equal(vm.runInContext("activeLesson.position", context), 0);
  recordings[1].onended();
  assert.equal(vm.runInContext("activeLesson.position", context), 1);
});

test("a missing clip never falls back to a German or device-dependent system voice", () => {
  const { context, elements } = createLearningContext();
  const { recordings } = installEnglishAudioHarness(context);
  const spoken = [];
  context.window.speechSynthesis = {
    cancel() {},
    getVoices() { return [{ lang: "de-DE" }, { lang: "en-GB" }]; },
    speak(utterance) { spoken.push(utterance); }
  };
  context.window.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
  context.speakEnglish("apple");
  recordings[0].onerror();
  recordings[0].rejectPlay(new Error("network"));
  assert.equal(spoken.length, 0);
  assert.equal(vm.runInContext("englishPlayback", context), null);
  assert.match(elements.get("#audio-status").textContent, /nicht verfügbar/);
});

test("English scenes appear on each story sentence and option without nesting buttons", () => {
  const { context } = createLearningContext();
  vm.runInContext('progress.subject = "english"; progress.grade = 4; startTopicAt(englishCurriculum[4].findIndex(topic => topic.mode === "reading")); startPractice();', context);
  const question = vm.runInContext("activeLesson.questions[0]", context);
  const story = question.modelText;
  const sentences = context.splitEnglishImageSentences(story);
  const html = context.renderEnglishText(story, [story], true, question);
  assert.equal((html.match(/class="english-sentence-image"/g) || []).length, sentences.length);
  assert.match(vm.runInContext("lessonView.innerHTML", context), /class="task-illustration"/);
  assert.match(vm.runInContext("lessonView.innerHTML", context), /class="english-option-image"/);
  for (const sentence of sentences) assert.ok(html.includes(context.escapeHtml(sentence)), `missing sentence playback: ${sentence}`);
  let depth = 0;
  for (const tag of vm.runInContext("lessonView.innerHTML", context).match(/<\/?button\b[^>]*>/g)) {
    depth += tag.startsWith("</") ? -1 : 1;
    assert.ok(depth >= 0 && depth <= 1);
  }
  assert.equal(depth, 0);
  assert.equal(vm.runInContext("englishAudioVoice.id", context), "bf_emma");
  assert.match(context.englishVoiceLabel(), /Englische Stimme: Emma/);
});

test("reviewed English images distinguish menus, shopping bags, boxes and board games", () => {
  const { context } = createLearningContext();
  const expected = [
    [4, "shopping", 8, "menu"],
    [4, "shopping", 17, "shopping-bag"],
    [6, "comparison", 6, "box"],
    [5, "texts-media", 2, "board-game"]
  ];
  for (const [grade, mode, index, image] of expected) {
    assert.equal(vm.runInContext(`englishPools[${grade}][${JSON.stringify(mode)}][${index}].image.key`, context), image);
  }
  const story = vm.runInContext('englishPools[4].reading[21]', context);
  assert.equal(context.getEnglishSentenceImage("Lucy wants a pet.", story).key, "pets");
});

runTests().catch((error) => { console.error(error); process.exit(1); });

// Gezielte Regressionstests: Münzstand-Migration, Bestzeiten, Tauschaufgaben.

test("an old learner save with boolean attempts and no timing data loads and reports", () => {
  const oldSave = {
    activeId: "learner-old",
    learners: [{
      id: "learner-old",
      name: "Alter Stand",
      stats: {
        "7×8": { correct: 2, total: 3, bestMs: 4000, recent: [true, false, { correct: true, ms: 5000, assisted: false }] },
        "3×4": { correct: 1, total: 1, recent: [true] }
      }
    }]
  };
  const learning = createLearningContext({ "lernlabor-learners-v1": JSON.stringify(oldSave) });
  const profile = vm.runInContext("activeLearner()", learning.context);
  assert.equal(profile.name, "Alter Stand");
  // Boolesche Versuche wurden zu Objekten normalisiert.
  assert.equal(JSON.stringify(profile.stats["7×8"].recent[0]), JSON.stringify({ correct: true, ms: null, assisted: false }));
  assert.equal(typeof profile.stats["3×4"].recent[0], "object");
  // Fehlende Durchschnittsdaten werden aus erhaltenen passenden Versuchen abgeleitet.
  const average = vm.runInContext("LernMultiplication.averageTenths(activeLearner())", learning.context);
  assert.equal(Number.isInteger(average), true, "the running average derives from the retained attempts");
  assert.equal(profile.multiplicationTiming.count >= 1, true, "timing data exists after normalization");
  assert.equal(profile.multiplicationTiming.totalMs > 0, true, "timing totals the retained timed attempts");
  vm.runInContext("renderLearnerDialog()", learning.context);
  const dialogHtml = vm.runInContext("learnerDialogBody.innerHTML", learning.context);
  assert.match(dialogHtml, /Alter Stand/, "the dialog lists the loaded profile");
  assert.match(dialogHtml, /Antwortzeit im Schnitt <strong>\d+,\d s<\/strong> · richtig im ersten Versuch ohne Hilfe/, "the dialog derives the average from the retained attempts");
  assert.match(dialogHtml, /Die letzten Erstversuche zählen/, "the dialog keeps the existing rules");
  vm.runInContext("renderParentReport()", learning.context);
  assert.match(vm.runInContext("parentReport.innerHTML", learning.context), /7 × 8/);
});

test("a newly rendered recent-game link goes through the same start decision", () => {
  const gameHub = createGameHubContext({ "gamehub-plays-left": "1" });
  const recentLink = createElement();
  recentLink.dataset.gameHref = "games/gefangen-unter-wasser/index.html";
  clickGameLink(gameHub, recentLink);
  assert.equal(gameHub.localStorage.getItem("gamehub-plays-left"), "0");
  assert.equal(gameHub.localStorage.getItem("gamehub-lern-app-unlocked"), "false");
  assert.equal(gameHub.window.location.href, "", "the game opens with the last coin");
  assert.equal(JSON.parse(gameHub.localStorage.getItem("gamehub-progress-v1")).totalPlays, 1);
});

test("a click after an interim credit starts the game", () => {
  const gameHub = createGameHubContext({ "gamehub-plays-left": "0" });
  assert.equal(gameHub.gamesGrid.style.pointerEvents, "none", "the hub starts locked at zero coins");
  const recentLink = createElement();
  recentLink.dataset.gameHref = "games/snake/index.html";
  gameHub.localStorage.setItem("gamehub-plays-left", "2");
  dispatchWindowEvent(gameHub, "storage");
  assert.equal(gameHub.gamesGrid.style.pointerEvents, "auto", "the credit lifts the lock without a reload");
  assert.equal(gameHub.platformNotice.classList.contains("hidden-platform"), true);
  clickGameLink(gameHub, recentLink);
  assert.equal(gameHub.localStorage.getItem("gamehub-plays-left"), "1");
  assert.equal(gameHub.window.location.href, "", "no redirect for a credited click");
  assert.equal(JSON.parse(gameHub.localStorage.getItem("gamehub-progress-v1")).totalPlays, 1);
});

test("the advance waits for the audio when the animation finishes first", async () => {
  const learning = createLearningContext();
  const { recordings } = installEnglishAudioHarness(learning.context);
  vm.runInContext('progress.subject = "english"; progress.grade = 3; startTopicAt(0); startPractice();', learning.context);
  learning.context.checkAnswer(null, vm.runInContext("activeLesson.questions[0].answer", learning.context));
  assert.equal(vm.runInContext("activeLesson.position", learning.context), 0, "the animation finished first; the lesson waits for the audio");
  await flushAsync();
  recordings[0].onended();
  assert.equal(vm.runInContext("activeLesson.position", learning.context), 1, "the audio completes the advance");
});

test("coin migration prefers a valid play balance and never resurrects spent coins", () => {
  const onlyBalance = createGameHubContext({ "gamehub-coin-balance": "3", "gamehub-plays-left": "3" });
  assert.equal(onlyBalance.context.LernCoins.readBalance(), 3);
  const onlyPlays = createGameHubContext({ "gamehub-plays-left": "2" });
  assert.equal(onlyPlays.context.LernCoins.readBalance(), 2);
  const contradictory = createGameHubContext({ "gamehub-coin-balance": "3", "gamehub-plays-left": "2" });
  assert.equal(contradictory.context.LernCoins.readBalance(), 2, "plays-left wins because it was decremented by playing");
  const empty = createGameHubContext({});
  assert.equal(empty.context.LernCoins.readBalance(), 0);
  const invalid = createGameHubContext({ "gamehub-coin-balance": "kein Zahlwert", "gamehub-plays-left": "-4" });
  assert.equal(invalid.context.LernCoins.readBalance(), 0);
});

test("spending a coin updates balance and derived legacy keys exactly once", async () => {
  const gameHub = createGameHubContext({
    "gamehub-coin-balance": "3",
    "gamehub-plays-left": "3",
    "gamehub-lern-app-unlocked": "true"
  });
  clickGameLink(gameHub, gameHub.gameCard);
  assert.equal(gameHub.localStorage.getItem("gamehub-coin-balance"), "2");
  assert.equal(gameHub.localStorage.getItem("gamehub-plays-left"), "2");
  const second = createGameHubContext({ "gamehub-coin-balance": "0" });
  assert.equal(second.context.LernCoins.readBalance(), 0);
  assert.equal(second.context.LernCoins.spendCoin().ok, false);
});

test("multiplication facts share keys across swapped operands", () => {
  const { context } = createLearningContext();
  const result = vm.runInContext(`
    const profile = { stats: {} };
    const first = LernMultiplication.recordAttempt(profile, "7×8", { correct: true, assisted: false, ms: 3000 }, 1000);
    const second = LernMultiplication.recordAttempt(profile, "8×7", { correct: true, assisted: false, ms: 2000 }, 2000);
    ({ first: first.best.kind, second: second.best.kind, previousMs: second.best.previousMs, best: profile.stats["7×8"].bestMs });
  `, context);
  assert.equal(result.first, "first");
  assert.equal(result.second, "improved");
  assert.equal(result.previousMs, 3000);
  assert.equal(result.best, 2000);
});

test("revealed solutions before the first attempt create one assisted, unmeasured attempt", () => {
  const learning = createLearningContext();
  startEinmaleinsLesson(learning);
  const { context, clock } = learning;

  clock.now = 2000;
  vm.runInContext('revealMultiplicationSolution(activeLesson.questions[0])', context);
  const factKey = vm.runInContext('activeLesson.questions[0].multiplicationKey', context);
  const stat = vm.runInContext(`learnerData.learners[0].stats[${JSON.stringify(factKey)}]`, context);
  assert.equal(JSON.stringify(stat.recent), JSON.stringify([{ correct: false, ms: null, assisted: true }]));
  assert.equal(stat.bestMs ?? null, null);
  assert.equal(vm.runInContext('learnerData.learners[0].multiplicationTiming?.count ?? 0', context), 0);

  // Das spätere Weitergehen erzeugt keinen zweiten Versuch.
  clock.now = 4000;
  vm.runInContext('checkAnswer(null, String(activeLesson.questions[0].answer)); nextQuestion();', context);
  assert.equal(stat.total, 1);
  assert.equal(stat.recent.length, 1);
});

test("a background tab pauses and resumes the measurement", () => {
  const learning = createLearningContext();
  startEinmaleinsLesson(learning);
  const { context, clock } = learning;

  clock.now = 3000;
  vm.runInContext('document.hidden = true; updateMultiplicationTimer();', context);
  clock.now = 7000;
  vm.runInContext('document.hidden = false; updateMultiplicationTimer();', context);
  clock.now = 8000;
  vm.runInContext('checkAnswer(null, String(activeLesson.questions[0].answer))', context);

  const factKey = vm.runInContext('activeLesson.questions[0].multiplicationKey', context);
  const stat = vm.runInContext(`learnerData.learners[0].stats[${JSON.stringify(factKey)}]`, context);
  assert.equal(JSON.stringify(stat.recent[0]), JSON.stringify({ correct: true, ms: 3000, assisted: false }));
  assert.equal(stat.bestMs, 3000);
  assert.equal(vm.runInContext('learnerData.learners[0].multiplicationTiming.totalMs', context), 3000);
});

test("an open learner dialog pauses and resumes the measurement", () => {
  const learning = createLearningContext();
  startEinmaleinsLesson(learning);
  const { context, clock } = learning;

  clock.now = 2000;
  vm.runInContext('document.querySelector("#learner-dialog").open = true; updateMultiplicationTimer();', context);
  clock.now = 4000;
  vm.runInContext('document.querySelector("#learner-dialog").open = false; updateMultiplicationTimer();', context);
  clock.now = 5000;
  vm.runInContext('checkAnswer(null, String(activeLesson.questions[0].answer))', context);

  const factKey = vm.runInContext('activeLesson.questions[0].multiplicationKey', context);
  const stat = vm.runInContext(`learnerData.learners[0].stats[${JSON.stringify(factKey)}]`, context);
  assert.equal(JSON.stringify(stat.recent[0]), JSON.stringify({ correct: true, ms: 2000, assisted: false }));
  assert.equal(stat.bestMs, 2000);
});

test("equal or slower answers keep the best time and its announcement stable", () => {
  const learning = createLearningContext();
  startEinmaleinsLesson(learning);
  const { context, clock } = learning;
  const readBest = () => context.document.querySelector("#multiplication-best-time").textContent;
  const attempt = () => vm.runInContext(`
    activeLesson.multiplicationTimer = LernMultiplication.createTimer();
    LernMultiplication.syncTimer(activeLesson.multiplicationTimer, true, 0);
    recordMultiplicationAttempt("7×8", true);
  `, context);
  const stat = () => vm.runInContext('learnerData.learners[0].stats["7×8"]', context);

  clock.now = 2000;
  attempt();
  assert.equal(readBest(), "Neue Bestzeit: 2 s");
  assert.equal(stat().bestMs, 2000);
  assert.equal(vm.runInContext('activeLesson.improvedBestTime ?? false', context), false);

  clock.now = 9000;
  attempt();
  assert.equal(readBest(), "Neue Bestzeit: 2 s", "a slower answer keeps the announcement");
  assert.equal(stat().bestMs, 2000);

  clock.now = 2000;
  attempt();
  assert.equal(readBest(), "Neue Bestzeit: 2 s", "an equally fast answer keeps the announcement");
  assert.equal(stat().bestMs, 2000);

  clock.now = 1500;
  attempt();
  assert.equal(readBest(), "Neue Bestzeit: 1,5 s");
  assert.equal(stat().bestMs, 1500);
  assert.equal(vm.runInContext('activeLesson.improvedBestTime', context), true);

  // Ein unterstützter Versuch verändert keine Bestzeit.
  clock.now = 100;
  vm.runInContext(`
    activeLesson.multiplicationTimer = LernMultiplication.createTimer();
    LernMultiplication.markAssisted(activeLesson.multiplicationTimer);
    LernMultiplication.syncTimer(activeLesson.multiplicationTimer, true, 0);
    recordMultiplicationAttempt("7×8", true);
  `, context);
  assert.equal(readBest(), "Neue Bestzeit: 1,5 s");
  assert.equal(stat().bestMs, 1500);
  assert.equal(vm.runInContext('learnerData.learners[0].multiplicationTiming.count', context), 4);
  assert.equal(vm.runInContext('learnerData.learners[0].multiplicationTiming.totalMs', context), 14500);
});

test("profile switches replan unanswered questions from the new profile", () => {
  const learning = createLearningContext();
  startEinmaleinsLesson(learning);
  const { context } = learning;

  vm.runInContext(`
    learnerData.learners.push({ id: "learner-2", name: "Zwei", stats: {} });
    saveActiveProfile("learner-2");
  `, context);
  assert.equal(vm.runInContext('learnerData.activeId', context), "learner-2");
  assert.equal(vm.runInContext('activeLesson.questions.length', context), 16);
  assert.equal(vm.runInContext('activeLesson.firstAttempts[0]', context), null);
  vm.runInContext('checkAnswer(null, String(activeLesson.questions[0].answer))', context);
  const answeredKey = vm.runInContext('activeLesson.questions[0].multiplicationKey', context);
  assert.equal(vm.runInContext(`learnerData.learners[0].stats[${JSON.stringify(answeredKey)}]?.total ?? 0`, context), 0);
  assert.equal(vm.runInContext(`learnerData.learners[1].stats[${JSON.stringify(answeredKey)}].total`, context), 1);
});

test("a pending retry after a wrong first attempt survives a profile switch", async () => {
  const learning = createLearningContext();
  startEinmaleinsLesson(learning);
  const { context } = learning;

  vm.runInContext(`
    learnerData.learners.push({ id: "learner-2", name: "Zwei", stats: {} });
    checkAnswer(null, String(Number(activeLesson.questions[0].answer) + 1));
  `, context);
  const retryKey = vm.runInContext('activeLesson.questions[0].multiplicationKey', context);
  vm.runInContext('saveActiveProfile("learner-2")', context);

  assert.equal(vm.runInContext('activeLesson.questions[0].multiplicationKey', context), retryKey);
  assert.equal(vm.runInContext('activeLesson.firstAttempts[0]', context), false);
  assert.equal(vm.runInContext('activeLesson.questions.length', context), 16);

  // Die Korrektur erzeugt keinen zweiten Erstversuch.
  vm.runInContext('checkAnswer(null, String(activeLesson.questions[0].answer)); nextQuestion();', context);
  assert.equal(vm.runInContext(`learnerData.learners[0].stats[${JSON.stringify(retryKey)}].total`, context), 1);
  assert.equal(vm.runInContext(`learnerData.learners[1].stats[${JSON.stringify(retryKey)}]?.total ?? 0`, context), 0);

  // Die nächste Antwort gehört zum neuen Profil.
  await flushAsync();
  vm.runInContext('checkAnswer(null, String(activeLesson.questions[1].answer))', context);
  const nextKey = vm.runInContext('activeLesson.questions[1].multiplicationKey', context);
  assert.equal(vm.runInContext(`learnerData.learners[1].stats[${JSON.stringify(nextKey)}].total`, context), 1);
});

test("answered questions keep their section across a profile switch", async () => {
  const learning = createLearningContext();
  startEinmaleinsLesson(learning);
  const { context } = learning;

  vm.runInContext(`
    learnerData.learners.push({ id: "learner-2", name: "Zwei", stats: {} });
    checkAnswer(null, String(activeLesson.questions[0].answer));
    nextQuestion();
    saveActiveProfile("learner-2");
  `, context);
  await flushAsync();

  const solvedKey = vm.runInContext('activeLesson.questions[0].multiplicationKey', context);
  assert.equal(vm.runInContext('activeLesson.firstAttempts[0]', context), true);
  assert.equal(vm.runInContext('activeLesson.position', context), 1);
  assert.equal(vm.runInContext('activeLesson.questions.length', context), 16);
  vm.runInContext('checkAnswer(null, String(activeLesson.questions[1].answer))', context);
  const nextKey = vm.runInContext('activeLesson.questions[1].multiplicationKey', context);
  assert.equal(vm.runInContext(`learnerData.learners[0].stats[${JSON.stringify(solvedKey)}].total`, context), 1);
  assert.equal(vm.runInContext(`learnerData.learners[1].stats[${JSON.stringify(nextKey)}].total`, context), 1);
});

test("the warmup rule pulls forward a suitable candidate after two mistakes", () => {
  const { context } = createLearningContext();
  const result = vm.runInContext(`
    const questions = [
      { multiplicationKey: "6×7" },
      { multiplicationKey: "8×9" },
      { multiplicationKey: "4×6" },
      { multiplicationKey: "2×5", multiplicationWarmup: true },
      { multiplicationKey: "9×9" }
    ];
    const firstAttempts = [false, false, null, null, null];
    ({
      suitable: LernMultiplication.pullForwardWarmup(questions, 1, firstAttempts, new Set()),
      seenBefore: LernMultiplication.pullForwardWarmup(questions, 1, firstAttempts, new Set(["2×5"])),
      withoutCandidate: LernMultiplication.pullForwardWarmup(
        [questions[0], questions[1], { multiplicationKey: "7×8" }, questions[4]], 1, firstAttempts, new Set()),
      singleMistake: LernMultiplication.pullForwardWarmup(questions, 0, firstAttempts, new Set())
    })
  `, context);
  assert.equal(result.suitable, 3);
  assert.equal(result.seenBefore, null, "a warmup candidate from the previous round stays in place");
  assert.equal(result.withoutCandidate, null, "a missing candidate keeps the planned order");
  assert.equal(result.singleMistake, null, "one mistake alone pulls nothing forward");
});

test("spending fails and keeps the balance when the authoritative key refuses writes", () => {
  const storage = createSelectiveStorage({
    "gamehub-plays-left": "3",
    "gamehub-coin-balance": "3",
    "gamehub-lern-app-unlocked": "true"
  }, ["gamehub-plays-left"]);
  const context = createCoinsContext(storage);
  const result = vm.runInContext('LernCoins.spendCoin()', context);
  assert.equal(result.ok, false);
  assert.equal(result.balance, null);
  assert.equal(storage.values.get("gamehub-plays-left"), "3");
  assert.equal(storage.values.get("gamehub-coin-balance"), "3");
  assert.equal(vm.runInContext('LernCoins.readBalance()', context), 3);

  const gameHub = createGameHubContext({}, storage);
  let prevented = false;
  clickGameLink(gameHub, gameHub.gameCard, { preventDefault() { prevented = true; } });
  assert.equal(prevented, true);
  const destination = new URL(gameHub.window.location.href, "https://example.test/WissenOhneEnde/index.html");
  assert.equal(destination.href, "https://example.test/WissenOhneEnde/Lern-App/index.html");
  assert.equal(storage.values.get("gamehub-plays-left"), "3", "a failed spend keeps the balance");
  assert.equal(storage.values.get("gamehub-progress-v1") ?? null, null, "a failed spend records no game");
});

test("spending succeeds when only a compatibility key refuses writes", () => {
  const storage = createSelectiveStorage({
    "gamehub-plays-left": "3",
    "gamehub-lern-app-unlocked": "true"
  }, ["gamehub-coin-balance", "gamehub-lern-app-unlocked"]);
  const context = createCoinsContext(storage);
  const result = vm.runInContext('LernCoins.spendCoin()', context);
  assert.equal(result.ok, true);
  assert.equal(result.balance, 2);
  assert.equal(vm.runInContext('LernCoins.readBalance()', context), 2);
  assert.equal(storage.values.get("gamehub-coin-balance") ?? null, null);

  const gameHub = createGameHubContext({}, storage);
  let prevented = false;
  clickGameLink(gameHub, gameHub.gameCard, { preventDefault() { prevented = true; } });
  assert.equal(prevented, false);
  assert.equal(gameHub.window.location.href, "", "a successful spend starts the game");
  assert.equal(storage.values.get("gamehub-plays-left"), "1");
});

test("awarding a coin survives compatibility write failures and fails cleanly when reads fail", () => {
  const storage = createSelectiveStorage({ "gamehub-plays-left": "2" }, ["gamehub-coin-balance"]);
  const context = createCoinsContext(storage);
  const award = vm.runInContext('LernCoins.awardCoin()', context);
  assert.equal(award.ok, true);
  assert.equal(award.balance, 3);
  assert.equal(vm.runInContext('LernCoins.readBalance()', context), 3);

  const denied = createCoinsContext(createSelectiveStorage(
    { "gamehub-plays-left": "2" }, ["gamehub-plays-left"]
  ));
  const failedAward = vm.runInContext('LernCoins.awardCoin()', denied);
  assert.equal(failedAward.ok, false);
  assert.equal(failedAward.balance, null);
  assert.equal(vm.runInContext('LernCoins.readBalance()', denied), 2);

  const unknown = createCoinsContext(createBrokenReadStorage(["gamehub-plays-left"], { "gamehub-coin-balance": "5" }));
  assert.equal(vm.runInContext('LernCoins.readBalance()', unknown), null);
  assert.equal(vm.runInContext('LernCoins.spendCoin()', unknown).ok, false);
  assert.equal(vm.runInContext('LernCoins.awardCoin()', unknown).ok, false);
  assert.equal(vm.runInContext('LernCoins.isUnlocked()', unknown), false);
});

test("invalid stored values fall back to a valid coin balance and zero wins", () => {
  const cases = [
    [{ "gamehub-plays-left": "3abc", "gamehub-coin-balance": "2" }, 2],
    [{ "gamehub-plays-left": "2.5", "gamehub-coin-balance": "3" }, 3],
    [{ "gamehub-plays-left": "-4", "gamehub-coin-balance": "1" }, 1],
    [{ "gamehub-plays-left": "0", "gamehub-coin-balance": "9" }, 0],
    [{ "gamehub-plays-left": "0" }, 0],
    [{ "gamehub-coin-balance": "2" }, 2],
    [{}, 0],
    [{ "gamehub-plays-left": "99999999999999999999", "gamehub-coin-balance": "4" }, 4]
  ];
  for (const [initial, expected] of cases) {
    const context = createCoinsContext(createLocalStorage(initial));
    assert.equal(vm.runInContext('LernCoins.readBalance()', context), expected, JSON.stringify(initial));
  }
});

test("the last coin opens the game and leaves the legacy learning key untouched", () => {
  const legacyLearningProgress = JSON.stringify([{ game: "alt" }]);
  const storage = createSelectiveStorage({
    "gamehub-plays-left": "1",
    "gamehub-coin-balance": "1",
    "gamehub-lern-app-unlocked": "true",
    "gamehub-lern-app-progress": legacyLearningProgress
  });
  const gameHub = createGameHubContext({}, storage);
  clickGameLink(gameHub, gameHub.gameCard, { preventDefault() {} });
  assert.equal(storage.values.get("gamehub-plays-left"), "0");
  assert.equal(storage.values.get("gamehub-lern-app-unlocked"), "false");
  assert.equal(storage.values.get("gamehub-lern-app-progress"), legacyLearningProgress);
  assert.equal(gameHub.window.location.href, "", "the game opens instead of redirecting");
  assert.equal(vm.runInContext("LernCoins.readBalance()", createCoinsContext(storage)), 0);
  const reopened = createGameHubContext({}, storage);
  assert.equal(vm.runInContext("LernCoins.isUnlocked()", reopened.context), false);
  assert.equal(reopened.gamesGrid.style.pointerEvents, "none", "the reopened hub is locked at zero coins");
});

test("a shared storage keeps the coin count stable across both pages", async () => {
  const shared = createLocalStorage({
    "gamehub-coin-balance": "3",
    "gamehub-plays-left": "3",
    "gamehub-lern-app-unlocked": "true"
  });
  const learning = createLearningContext({}, shared);
  const gameHub = createGameHubContext({}, shared);

  clickGameLink(gameHub, gameHub.gameCard, { preventDefault() {} });
  assert.equal(shared.values.get("gamehub-plays-left"), "2");

  // Gewöhnlichen Lernfortschritt speichern und den GameHub neu öffnen.
  vm.runInContext('persistProgress();', learning.context);
  const reopened = createGameHubContext({}, shared);
  assert.equal(vm.runInContext('LernCoins.readBalance()', reopened.context), 2);

  // Eine Einheit abschließen: genau eine Gutschrift, auch bei Wiederholung.
  vm.runInContext(`
    progress.subject = "math"; progress.grade = 3;
    startTopicAt(0); startPractice();
  `, learning.context);
  finishCurrentLesson(learning.context);
  assert.equal(learning.context.document.querySelector("#lesson").innerHTML.includes("+1 Münze für die Spiele!"), true);
  assert.equal(shared.values.get("gamehub-plays-left"), "3");
  assert.equal(shared.values.get("gamehub-coin-balance"), "3");
  vm.runInContext('nextQuestion();', learning.context);
  assert.equal(shared.values.get("gamehub-plays-left"), "3", "a repeated completion awards no second coin");
  assert.equal(vm.runInContext('LernCoins.readBalance()', reopened.context), 3);
});

test("a failed award keeps the lesson summary without the coin reward", () => {
  const storage = createSelectiveStorage({ "gamehub-plays-left": "0", "gamehub-lern-app-unlocked": "false" }, ["gamehub-plays-left"]);
  const learning = createLearningContext({}, storage);
  vm.runInContext(`
    progress.subject = "math"; progress.grade = 3;
    startTopicAt(0); startPractice();
  `, learning.context);
  finishCurrentLesson(learning.context);
  assert.equal(learning.context.document.querySelector("#lesson").innerHTML.includes("+1 Münze für die Spiele!"), false);
  assert.equal(learning.context.document.querySelector("#lesson").innerHTML.includes("completion-plus"), false);
  assert.equal(storage.values.get("gamehub-plays-left"), "0", "a failed award keeps the balance");
});

// Startet eine Einmaleins-Übung mit kontrollierter Zeit: Bei 1.000 ms wird
// die Aufgabe angezeigt und die Messung läuft.
function startEinmaleinsLesson(learning) {
  learning.clock.now = 1000;
  vm.runInContext(
    'progress.subject = "math"; progress.grade = 3; startTopicAt(0); startPractice();',
    learning.context
  );
}

test("a hint pauses the measurement; the assisted answer is measured and changes no metric", () => {
  const learning = createLearningContext();
  startEinmaleinsLesson(learning);
  const { context, clock } = learning;

  // Tipp bei 2.000 ms öffnen, bei 5.000 ms zur Aufgabe zurückkehren.
  clock.now = 2000;
  vm.runInContext('showLessonPanel("hint")', context);
  clock.now = 5000;
  vm.runInContext('showLessonPanel(activeLesson.taskPanel)', context);
  // Bei 6.000 ms richtig antworten: 2.000 ms aktive Zeit.
  clock.now = 6000;
  vm.runInContext('checkAnswer(null, String(activeLesson.questions[0].answer))', context);

  const factKey = vm.runInContext('activeLesson.questions[0].multiplicationKey', context);
  const stat = vm.runInContext(`learnerData.learners[0].stats[${JSON.stringify(factKey)}]`, context);
  assert.equal(JSON.stringify(stat.recent[0]), JSON.stringify({ correct: true, ms: 2000, assisted: true }));
  assert.equal(stat.bestMs ?? null, null);
  assert.equal(vm.runInContext('LernMultiplication.averageTenths(learnerData.learners[0])', context), null);
  const bestTime = context.document.querySelector("#multiplication-best-time");
  assert.ok(!bestTime.textContent.includes("Neue Bestzeit"), "an assisted answer announces no best time");
});

test("the learning app shows an unknown coin balance as unavailable", () => {
  const storage = createBrokenReadStorage(["gamehub-plays-left"], { "gamehub-coin-balance": "5" });
  const learning = createLearningContext({}, storage);
  assert.equal(learning.context.document.querySelector("#coin-count").textContent, "—");
});

test("legacy browser data with old catalog paths survives the folder move", () => {
  const gameHub = createGameHubContext({
    "gamehub-lern-app-unlocked": "true",
    "gamehub-plays-left": "3",
    "gamehub-favorites-v1": JSON.stringify([
      "gefangen_unter_wasser/index.html",
      "snake_game/index.html",
      "merge_garden/index.html"
    ]),
    "gamehub-progress-v1": JSON.stringify({
      totalPlays: 7,
      games: {
        "gefangen_unter_wasser/index.html": { count: 3, lastPlayed: "2026-01-02T03:04:05.000Z" },
        "gefangen-unter-wasser": { count: 5, lastPlayed: "2026-01-01T03:04:05.000Z" },
        "Brick-Bracker/index.html": { count: 2, lastPlayed: "2026-02-01T00:00:00.000Z" }
      },
      recent: [
        "chess/index.html",
        "gefangen_unter_wasser/index.html",
        "gefangen-unter-wasser",
        "unknown/index.html"
      ]
    })
  });
  const progress = vm.runInContext("gameProgress", gameHub.context);

  // Gemischte Alt- und Neuformat-Einträge für dasselbe Spiel werden zusammengeführt:
  // der höhere Zähler und der jüngste Zeitstempel gewinnen.
  assert.equal(progress.totalPlays, 7);
  assert.deepEqual(JSON.parse(JSON.stringify(progress.games)), {
    "gefangen-unter-wasser": { count: 5, lastPlayed: "2026-01-02T03:04:05.000Z" },
    "breakout": { count: 2, lastPlayed: "2026-02-01T00:00:00.000Z" }
  });
  // Verlaufsreihenfolge bleibt erhalten; Unbekanntes fällt weg.
  assert.deepEqual([...progress.recent], ["chess", "gefangen-unter-wasser"]);

  // Favoriten aus alten Pfaden bleiben sichtbar; unbekannte Spiele nicht.
  const favorites = vm.runInContext("favoriteGames", gameHub.context);
  assert.deepEqual([...favorites], ["gefangen-unter-wasser", "snake"]);

  // Favoriten, Gesamtstarts, Zähler pro Spiel und "Zuletzt gespielt" sind sichtbar.
  assert.match(gameHub.recentList.innerHTML, /Gefangen Unter Wasser/);
  assert.match(gameHub.recentList.innerHTML, /Schach/);
  assert.match(gameHub.achievementList.innerHTML, /Erster Start/);
  assert.match(gameHub.achievementList.innerHTML, /7 \/ 10/);
  assert.match(gameHub.gamesGrid.innerHTML, /aria-pressed="true"/);
});

test("launching a game stores normalized ids and a reload keeps the merged data", () => {
  const legacyStorage = {
    "gamehub-lern-app-unlocked": "true",
    "gamehub-plays-left": "3",
    "gamehub-favorites-v1": JSON.stringify(["gefangen_unter_wasser/index.html"]),
    "gamehub-progress-v1": JSON.stringify({
      totalPlays: 7,
      games: {
        "gefangen_unter_wasser/index.html": { count: 3, lastPlayed: "2026-01-02T03:04:05.000Z" },
        "snake_game/index.html": { count: 1, lastPlayed: "2026-01-03T03:04:05.000Z" }
      },
      recent: ["snake_game/index.html", "gefangen_unter_wasser/index.html"]
    })
  };
  const gameHub = createGameHubContext(legacyStorage);
  const link = createElement();
  link.dataset.gameHref = "games/snake/index.html";
  clickGameLink(gameHub, link);
  vm.runInContext("favoriteGames.add('chess'); saveFavorites();", gameHub.context);

  // Reguläres Speichern schreibt das normalisierte Format unter den
  // bestehenden Schlüsseln.
  const savedProgress = JSON.parse(gameHub.localStorage.getItem("gamehub-progress-v1"));
  assert.equal(savedProgress.totalPlays, 8);
  assert.deepEqual(Object.keys(savedProgress.games).sort(), ["gefangen-unter-wasser", "snake"]);
  assert.equal(savedProgress.games["snake"].count, 2);
  assert.deepEqual(savedProgress.recent, ["snake", "gefangen-unter-wasser"]);
  assert.equal(gameHub.localStorage.getItem("gamehub-favorites-v1"),
    JSON.stringify(["gefangen-unter-wasser", "chess"]));

  // Erneutes Laden nach der Speicherung zeigt dieselben Werte.
  const reloaded = createGameHubContext({
    "gamehub-progress-v1": gameHub.localStorage.getItem("gamehub-progress-v1"),
    "gamehub-favorites-v1": gameHub.localStorage.getItem("gamehub-favorites-v1")
  });
  const reloadedProgress = vm.runInContext("gameProgress", reloaded.context);
  assert.equal(reloadedProgress.totalPlays, 8);
  assert.equal(reloadedProgress.games["snake"].count, 2);
  assert.equal(reloadedProgress.games["gefangen-unter-wasser"].count, 3);
  assert.deepEqual([...reloadedProgress.recent], ["snake", "gefangen-unter-wasser"]);
  const reloadedFavorites = vm.runInContext("favoriteGames", reloaded.context);
  assert.deepEqual([...reloadedFavorites], ["gefangen-unter-wasser", "chess"]);
  assert.match(reloaded.recentList.innerHTML, /Snake Game/);
  assert.match(reloaded.recentList.innerHTML, /Gefangen Unter Wasser/);
});
