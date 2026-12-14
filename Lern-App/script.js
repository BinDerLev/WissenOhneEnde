const exercisesPerLesson = 8;
const subjectNames = { math: "Mathe", german: "Deutsch", english: "Englisch" };

function currentTopics() {
  return LernTopics.list(progress.subject, progress.grade);
}

function normalizeEnglishAnswer(value) {
  return LernLessonSession.normalizeEnglishAnswer(value);
}

const icons = {
  add: ["＋", "−"], compare: ["?", "→"], shapes: ["△", "□"],
  multiply: ["×", "÷"], money: ["€", "¢"], fractions: ["½", "¼"],
  decimal: [",", "·"], geometry: ["□", "↔"], units: ["m", "cm"],
  percent: ["%", "¼"], negative: ["−", "+"], equation: ["x", "="],
  ratio: ["↗", "×"], powers: ["²", "√"], pythagoras: ["△", "²"],
  quadratic: ["x²", "√"], linear: ["y", "x"], probability: ["%", "⅟"],
  trig: ["sin", "cos"], "de-spelling": ["Ä", "ß"], "de-wordclass": ["W", "A"],
  "de-wordorder": ["S", "→"], "de-vocabulary": ["↔", "W"],
  "de-grammar": ["G", "V"], "de-punctuation": [".", ","]
};

const dashboard = document.querySelector("#dashboard");
const lessonView = document.querySelector("#lesson");
const parentReport = document.querySelector("#parent-report");
const gradeSelect = document.querySelector("#grade-select");
const subjectSelect = document.querySelector("#subject-select");
const topicGrid = document.querySelector("#topic-grid");
const topicsTitle = document.querySelector("#topics-title");
const topicCount = document.querySelector("#topic-count");
const completedCount = document.querySelector("#completed-count");
const pointsCount = document.querySelector("#points-count");
const pointsLabel = document.querySelector("#points-label");
const coinCount = document.querySelector("#coin-count");
const homeLink = document.querySelector("#home-link");
const parentButton = document.querySelector("#parent-button");
const welcomeEyebrow = document.querySelector("#welcome-eyebrow");
const welcomeTitle = document.querySelector("#welcome-title");
const learnerButton = document.querySelector("#learner-button");
const learnerName = document.querySelector("#learner-name");
const learnerDialog = document.querySelector("#learner-dialog");
const learnerDialogBody = document.querySelector("#learner-dialog-body");
const learnerStorageKey = "lernlabor-learners-v1";
const learnerDialogTitle = document.querySelector("#learner-dialog-title");
const multiplicationRatings = {
  difficult: { label: "Braucht Übung" },
  slow: { label: "Richtig, braucht Zeit" },
  practicing: { label: "Noch im Aufbau" },
  secure: { label: "Sicher und zügig" },
  new: { label: "Noch nicht geübt" }
};
const multiplicationBestTimeFormat = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 2 });
const multiplicationAverageTimeFormat = new Intl.NumberFormat("de-DE", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const learnerData = loadLearners();

function normalizeProfileProgress(saved) {
  const source = saved && typeof saved === "object" ? saved : {};
  const sessions = Array.isArray(source.sessions) ? source.sessions : [];
  return {
    grade: Number.isInteger(source.grade) && source.grade >= 1 && source.grade <= 6 ? source.grade : 1,
    subject: source.subject === "english" ? "english" : source.subject === "german" ? "german" : "math",
    completed: Number.isInteger(source.completed) && source.completed >= 0 ? source.completed : 0,
    points: Number.isSafeInteger(source.points) && source.points >= 0 ? source.points : 0,
    topics: LernTopics.migrateProgress(source.topics && typeof source.topics === "object" ? source.topics : {}),
    sessions: sessions.filter((session) =>
      session && ["math", "german", "english"].includes(session.subject) &&
      Number.isInteger(session.grade) && session.grade >= 1 && session.grade <= 10 &&
      typeof session.topicTitle === "string" &&
      Number.isInteger(session.correct) && session.correct >= 0 &&
      Number.isInteger(session.total) && session.total > 0 && session.correct <= session.total &&
      typeof session.completedAt === "string" && Number.isFinite(Date.parse(session.completedAt))
    )
  };
}

function loadLearners() {
  try {
    const data = JSON.parse(localStorage.getItem(learnerStorageKey) || "null");
    if (data && Array.isArray(data.learners) && data.learners.length) {
      data.learners = data.learners.filter(item => item && typeof item.id === "string" && typeof item.name === "string" && item.stats && typeof item.stats === "object");
      for (const profile of data.learners) {
        if (profile.id === "learner-default" && profile.name === "Lerner 1") profile.name = "Mein Profil";
        LernMultiplication.normalizeProfile(profile);
        profile.progress = normalizeProfileProgress(profile.progress);
        profile.coinsEarned = Number.isSafeInteger(profile.coinsEarned) && profile.coinsEarned >= 0 ? profile.coinsEarned : 0;
        profile.coins = Number.isSafeInteger(profile.coins) && profile.coins >= 0 ? profile.coins : 0;
      }
      if (data.learners.length) return data;
    }
  } catch (error) { console.warn("Die Lernprofile konnten nicht geladen werden.", error); }
  const profile = { id: "learner-default", name: "Mein Profil", stats: {}, progress: normalizeProfileProgress(), coinsEarned: 0, coins: 0, progressMigratedV1: true, coinsMigratedV1: true };
  return { activeId: profile.id, learners: [profile] };
}

function activeLearner() { return learnerData.learners.find(item => item.id === learnerData.activeId) || learnerData.learners[0]; }
function updateProfileButton() {
  if (learnerName) learnerName.textContent = activeLearner().name;
  learnerButton?.setAttribute("aria-label", `Lernprofil öffnen. Aktiv: ${activeLearner().name}`);
}

function saveLearners() {
  try { localStorage.setItem(learnerStorageKey, JSON.stringify(learnerData)); }
  catch (error) { reportStorageFailure("Die Lernprofile konnten nicht gespeichert werden."); }
  updateProfileButton();
  if (!parentReport.hidden) {
    const report = parentReport.querySelector("#multiplication-report");
    if (report) report.innerHTML = renderMultiplicationReport();
  }
}
function formatMultiplicationBestTime(ms) {
  return Number.isFinite(ms) ? `${multiplicationBestTimeFormat.format(ms / 1000)} s` : "–";
}
function formatMultiplicationAverage(tenths) {
  return `${multiplicationAverageTimeFormat.format(tenths / 10)} s`;
}
function isEinmaleins(topic) {
  return LernTopics.isEinmaleins(topic);
}

function exercisesForTopic(topic) {
  return isEinmaleins(topic) ? exercisesPerLesson * 2 : exercisesPerLesson;
}

function selectMultiplicationQuestions(count, previousRound = new Set(), prefix = []) {
  return LernMultiplication.selectQuestions(activeLearner(), count, { previousRound, prefix, now: Date.now(), random: Math.random });
}

function saveActiveProfile(id) {
  learnerData.activeId = id;
  progress = activeLearner().progress;
  LernCoins.writeBalance(activeLearner().coins || 0);
  saveLearners();
  persistProgress();
  if (activeLesson && isEinmaleins(activeLesson.topic) &&
      LernLessonSession.switchProfile(activeLesson, selectMultiplicationQuestions)) {
    renderLesson();
  } else if (!activeLesson) {
    renderDashboard();
  }
}
function renderLearnerDialog(view = "list") {
  learnerDialog.scrollTop = 0;
  const profile = activeLearner();
  const averageTime = LernMultiplication.averageTenths(profile);
  learnerDialogTitle.textContent = {
    list: "Wer lernt gerade?",
    add: "Lernprofil hinzufügen",
    rename: "Lernprofil umbenennen",
    delete: "Lernprofil löschen?"
  }[view];

  if (view === "add" || view === "rename") {
    const renaming = view === "rename";
    learnerDialogBody.innerHTML = `
      <form id="learner-name-form" class="learner-add-form" data-mode="${view}">
        <label for="learner-new-name">Name</label>
        <input id="learner-new-name" name="name" maxlength="32" required
          value="${renaming ? escapeHtml(profile.name) : ""}" placeholder="Zum Beispiel: Mia"
          aria-describedby="learner-name-error">
        <p class="learner-dialog-error" id="learner-name-error" role="alert"></p>
        <div class="learner-dialog-actions">
          <button class="parent-button" type="button" data-learner-action="list">Abbrechen</button>
          <button class="primary-button" type="submit">${renaming ? "Speichern" : "Hinzufügen"}</button>
        </div>
      </form>`;
    learnerDialogBody.querySelector("input").focus();
    return;
  }

  if (view === "delete") {
    learnerDialogBody.innerHTML = `
      <div class="learner-delete-confirm">
        <p>Das Profil <strong>${escapeHtml(profile.name)}</strong> sowie sein Fortschritt und seine Einmaleins-Statistik werden unwiderruflich gelöscht.</p>
        <label for="learner-delete-name">Tippe zur Bestätigung den Namen ein:</label>
        <input id="learner-delete-name" class="learner-delete-name" autocomplete="off"
          placeholder="${escapeHtml(profile.name)}" aria-describedby="learner-delete-error">
        <p class="learner-dialog-error" id="learner-delete-error" role="alert"></p>
        <div class="learner-dialog-actions">
          <button class="parent-button" type="button" data-learner-action="list">Abbrechen</button>
          <button class="learner-delete-button" type="button" data-learner-action="confirm-delete" disabled>Profil löschen</button>
        </div>
      </div>`;
    const deleteInput = learnerDialogBody.querySelector("#learner-delete-name");
    const deleteButton = learnerDialogBody.querySelector('[data-learner-action="confirm-delete"]');
    deleteInput.addEventListener("input", () => {
      deleteButton.disabled = deleteInput.value.trim() !== profile.name;
    });
    deleteInput.focus();
    return;
  }

  const stats = Object.entries(profile.stats);
  const practiced = stats.reduce((sum, [, stat]) => sum + stat.total, 0);
  const renderStats = (levels, empty) => {
    const matches = stats.map(([key, stat]) => [key, LernMultiplication.assess(key, stat)])
      .filter(([, { level }]) => levels.includes(level));
    matches.sort(([first], [second]) => first.localeCompare(second, "de", { numeric: true }));
    return matches.length ? `<ul>${matches.map(([key, { correct, attempts: total }]) => {
      return `<li><strong>${escapeHtml(key.replace("×", " × "))}</strong><span>${correct} von ${total} richtig</span></li>`;
    }).join("")}</ul>` : `<p class="learner-empty-stat">${empty}</p>`;
  };
  const switchingDuringPractice = LernLessonSession.isOpen(activeLesson) && isEinmaleins(activeLesson.topic);
  learnerDialogBody.innerHTML = `
    <p class="learner-dialog-intro">Wähle ein Profil, damit Fortschritt und Übungsstand richtig gespeichert werden.</p>
    <ul class="learner-list">${learnerData.learners.map(item => {
      const active = item.id === profile.id;
      const name = escapeHtml(item.name);
      const initial = escapeHtml(Array.from(item.name.trim())[0]?.toLocaleUpperCase("de-DE") || "?");
      const profileProgress = normalizeProfileProgress(item.progress);
      const profileSummary = `${profileProgress.completed} ${profileProgress.completed === 1 ? "Einheit" : "Einheiten"} · ${profileProgress.points} ${profileProgress.points === 1 ? "Punkt" : "Punkte"} · ${item.coins || 0} Münzen`;
      return `<li class="learner-list-item${active ? " is-active" : ""}">
        ${active ? `<span class="learner-avatar" aria-hidden="true">${initial}</span>
        <span class="learner-list-name">${name}<small>Lernt gerade</small><em>${profileSummary}</em></span>
        <span class="learner-current-check" aria-hidden="true">✓</span>
          <button class="learner-edit-button" type="button" data-learner-action="rename" aria-label="Profil ${name} umbenennen" title="Profil umbenennen">
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <path d="m4 20 1.2-4.6L17.5 3.1a2 2 0 0 1 2.8 2.8L8 18.8 4 20Z" />
              <path d="m5.2 15.4 3.4 3.4M16.1 4.5l3.4 3.4M4 20l4-.8" />
            </svg>
          </button>
          <button class="learner-remove-button" type="button" data-learner-action="delete" aria-label="Profil ${name} löschen" title="Profil löschen">
            <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 7h16m-10 4v6m4-6v6M5 7l1 14h12l1-14M9 7V4h6v3" /></svg>
          </button>` :
          `<button class="learner-profile-select" type="button" data-learner-action="switch"
            data-learner-id="${escapeHtml(item.id)}" aria-label="Zu Profil ${name} wechseln">
            <span class="learner-avatar" aria-hidden="true">${initial}</span>
            <span class="learner-list-name">${name}<em>${profileSummary}</em></span>
            <span class="learner-switch-label" aria-hidden="true">Wechseln</span>
          </button>`}
      </li>`;
    }).join("")}</ul>
    ${switchingDuringPractice ? '<p class="learner-dialog-note">Beim Wechsel passen sich die noch unbeantworteten Aufgaben an das gewählte Profil an.</p>' : ""}
    <button class="learner-add-button" type="button" data-learner-action="add"><span aria-hidden="true">＋</span> Lernprofil hinzufügen</button>
    <section class="learner-stats" aria-labelledby="learner-stats-title">
      <div class="learner-stats-title-row">
        <h3 id="learner-stats-title">Einmaleins-Statistik</h3>
        <span>${practiced} ${practiced === 1 ? "Aufgabe" : "Aufgaben"} beantwortet</span>
      </div>
      ${averageTime === null ? "" : `<p>Antwortzeit im Schnitt <strong>${formatMultiplicationAverage(averageTime)}</strong> · richtig im ersten Versuch ohne Hilfe</p>`}
      ${practiced ? `<p class="learner-dialog-note">Die letzten Erstversuche zählen. Richtige Antworten gehen auch mit ihrer Lösungszeit ein. Tauschaufgaben zählen zusammen.</p>
        <div class="learner-stat-columns">
          <div><h4>Hier hilft mehr Übung</h4>${renderStats(["difficult", "slow"], "Keine offenen Stolperstellen.")}</div>
          <div><h4>Sitzt schon sicher</h4>${renderStats(["secure"], "Hier stehen Aufgaben, die du selbstständig richtig und zügig löst.")}</div>
        </div>` : '<p class="learner-empty-stat">Sobald du Einmaleins-Aufgaben beantwortest, siehst du hier deinen Übungsstand.</p>'}
    </section>
    `;
  if (learnerDialog.open) learnerDialogTitle.focus({ preventScroll: true });
}

function showLearnerPanel() {
  renderLearnerDialog();
  learnerDialog.showModal();
  updateMultiplicationTimer();
  learnerDialogTitle.focus();
}

const storageStatus = document.querySelector("#storage-status") ||
  (typeof document.createElement === "function" ? document.createElement("div") : null);
let storageFailureMessages = [];
if (storageStatus) {
  storageStatus.id = "storage-status";
  storageStatus.setAttribute?.("role", "alert");
  storageStatus.setAttribute?.("aria-live", "assertive");
  storageStatus.setAttribute?.("aria-atomic", "true");
  storageStatus.hidden = true;
  Object.assign(storageStatus.style, {
    marginBottom: "1rem",
    padding: "0.75rem 1rem",
    border: "1px solid #b42318",
    borderRadius: "0.5rem",
    backgroundColor: "#fef3f2",
    color: "#7a271a"
  });
  if (dashboard.parentElement) {
    dashboard.parentElement.insertBefore(storageStatus, dashboard);
  }
}

function reportStorageFailure(message) {
  if (!storageStatus) return;
  if (!storageFailureMessages.includes(message)) {
    storageFailureMessages.push(message);
  }
  storageStatus.textContent = storageFailureMessages.join(" ");
  storageStatus.hidden = false;
}

function clearStorageFailure() {
  if (!storageStatus) return;
  storageFailureMessages = [];
  storageStatus.textContent = "";
  storageStatus.hidden = true;
}

let saved = {};
let savedRaw = null;
try {
  savedRaw = localStorage.getItem("mathekompass-progress");
} catch (error) {
  reportStorageFailure("Dein gespeicherter Lernfortschritt konnte nicht geladen werden. Änderungen lassen sich möglicherweise nicht dauerhaft speichern.");
}
if (savedRaw) {
  try {
    saved = JSON.parse(savedRaw);
  } catch (error) {
    console.warn("Ungültige Lern-App-Daten in localStorage – Standardwerte werden geladen.", error);
    saved = {};
  }
}

if (!saved || typeof saved !== "object") {
  saved = {};
}

const legacyProgress = normalizeProfileProgress(saved);
if (legacyProgress.subject === "english" && !(Number.isInteger(saved.grade) && saved.grade >= 3 && saved.grade <= 6)) {
  legacyProgress.subject = "math";
}
const migrationProfile = learnerData.learners.find(item => item.id === "learner-default") || learnerData.learners[0];
let migrationChanged = false;
if (migrationProfile && !migrationProfile.progressMigratedV1) {
  migrationProfile.progress = legacyProgress;
  migrationProfile.progressMigratedV1 = true;
  migrationChanged = true;
}
if (migrationProfile && !migrationProfile.coinsMigratedV1) {
  const legacyCoins = LernCoins.readBalance();
  if (legacyCoins !== null) {
    migrationProfile.coins = legacyCoins;
    migrationProfile.coinsEarned = legacyCoins;
  }
  migrationProfile.coinsMigratedV1 = true;
  migrationChanged = true;
}
if (migrationChanged) saveLearners();
let progress = activeLearner().progress;

let activeLesson = null;

// Die Aufgabenhistorie liegt im Auswahlmodul; die Ansicht merkt sich nur
// gezeigte Runden und meldet Speicherfehler.
function rememberQuestions(topic, questions) {
  if (!LernQuestions.remember(topic.subject, topic.grade, questions)) {
    reportStorageFailure("Die Aufgabenhistorie konnte nicht gespeichert werden. Nach einem Neuladen können sich Aufgaben früher wiederholen.");
  }
}

// Gewöhnliche Lernpunkte und Einstellungen werden unabhängig von
// Münzbuchungen gespeichert. Münzen bucht nur das gemeinsame Münzmodul.
function persistProgress() {
  const profile = activeLearner();
  profile.progress = progress;
  profile.progressMigratedV1 = true;
  let progressSaved = true;
  try {
    localStorage.setItem("mathekompass-progress", JSON.stringify(progress));
  } catch (error) {
    progressSaved = false;
  }
  saveLearners();
  if (!progressSaved) {
    reportStorageFailure("Dein Lernfortschritt konnte nicht gespeichert werden. Deine Änderungen sind möglicherweise nur vorübergehend.");
  }
  return progressSaved;
}

function renderDashboard() {
  LernLessonSession.leave(activeLesson);
  stopEnglishAudio();
  dashboard.hidden = false;
  document.querySelector("#learner-home")?.append(learnerButton);
  lessonView.hidden = true;
  updateMultiplicationTimer();
  lessonView.className = "lesson-view";
  parentReport.hidden = true;
  gradeSelect.value = String(progress.grade);
  subjectSelect.value = progress.subject;
  const englishOption = subjectSelect.querySelector('option[value="english"]');
  if (englishOption) englishOption.disabled = progress.grade < 3;
  completedCount.textContent = String(progress.completed);
  if (pointsCount) pointsCount.textContent = String(progress.points);
  if (pointsLabel) pointsLabel.textContent = progress.points === 1 ? "Punkt" : "Punkte";
  if (coinCount) {
    const balance = getCoinBalance();
    if (balance !== null) {
      coinCount.textContent = String(balance);
    }
  }
  const subjectName = subjectNames[progress.subject];
  welcomeEyebrow.textContent = `DEIN ${subjectName.toLocaleUpperCase("de-DE")}-LERNPLATZ`;
  welcomeTitle.textContent = `${subjectName}, Schritt für Schritt.`;
  topicsTitle.textContent = `Themen für Klasse ${progress.grade}`;

  const topics = currentTopics();
  topicCount.textContent = `${topics.length} Themen`;
  topicGrid.innerHTML = topics.map((topic) => {
    const done = progress.topics[topic.id] || 0;
    const icon = icons[topic.skill]?.[0] || topic.icon;
    const taskCount = exercisesForTopic(topic);
    return `
      <button class="topic-card" type="button" data-topic="${topic.id}" aria-label="${topic.title}, ${taskCount} Aufgaben">
        <span class="topic-topline">
          <span class="topic-icon" aria-hidden="true">${icon}</span>
          <span class="topic-time">${taskCount} Aufgaben${done ? ` · ${done}× geübt` : ""}</span>
        </span>
        <strong>${topic.title}</strong>
        <span class="topic-description">${topic.description}</span>
        <span class="topic-start"><span>Einheit starten</span><span aria-hidden="true">→</span></span>
      </button>
    `;
  }).join("");

  topicGrid.querySelectorAll("[data-topic]").forEach((button) => {
    button.addEventListener("click", () => startLesson(button.dataset.topic));
  });
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#39;"
  })[character]);
}

function renderMultiplicationReport() {
  const profile = activeLearner();
  const seconds = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 });
  const tasks = [];
  for (let a = 1; a <= 10; a += 1) {
    for (let b = a; b <= 10; b += 1) {
      const key = LernMultiplication.key(a, b);
      const stat = profile.stats[key];
      tasks.push({ a, b, bestMs: stat?.bestMs, ...LernMultiplication.assess(key, stat) });
    }
  }
  const rank = Object.keys(multiplicationRatings);
  tasks.sort((a, b) => rank.indexOf(a.level) - rank.indexOf(b.level));
  const rows = tasks.map(({ a, b, level, correct, attempts, medianMs, timedCount, bestMs }) => `
    <tr>
      <td>${a} × ${b}</td>
      <td><span class="multiplication-rating" data-rating="${level}">${multiplicationRatings[level].label}</span></td>
      <td>${attempts ? `${correct} von ${attempts}` : "–"}</td>
      <td>${medianMs === null ? "–" : `${seconds.format(medianMs / 1000)} s (${timedCount} gemessen)`}</td>
      <td>${formatMultiplicationBestTime(bestMs)}</td>
    </tr>`).join("");
  return `
    <p class="learner-dialog-note">Lernprofil <strong>${escapeHtml(profile.name)}</strong></p>
    <p class="learner-dialog-note">Die App betrachtet bis zu sechs der jüngsten Erstversuche pro Malaufgabe. Für „Sicher und zügig“ müssen mindestens 85 % selbstständig richtig sein. Bei Aufgaben mit 1, 5 oder 10 reicht eine richtige Antwort mit gemessener Zeit. Bei den übrigen Aufgaben sind es mindestens drei. Der Median dieser Zeiten darf höchstens ${LernMultiplication.FLUENCY_MS / 1000} Sekunden betragen. Tauschaufgaben zählen zusammen. Pro Runde kommt höchstens eine Aufgabe mit 1 oder 10 vor.</p>
    <div class="report-table-wrap" tabindex="0" role="region" aria-label="Bewertungen der Einmaleins-Aufgaben">
      <table class="report-table">
        <thead><tr><th scope="col">Aufgabe</th><th scope="col">Bewertung</th><th scope="col">Erstversuche richtig</th><th scope="col">Lösungszeit bei richtigen Antworten</th><th scope="col">Bestzeit</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>`;
}

function renderParentReport() {
  document.querySelector("#learner-home")?.append(learnerButton);
  LernLessonSession.leave(activeLesson);
  stopEnglishAudio();
  dashboard.hidden = true;
  lessonView.hidden = true;
  updateMultiplicationTimer();
  parentReport.hidden = false;

  const sessions = [...progress.sessions].reverse();
  const totalCorrect = sessions.reduce((sum, session) => sum + session.correct, 0);
  const totalAnswered = sessions.reduce((sum, session) => sum + session.total, 0);
  const accuracy = totalAnswered ? Math.round(totalCorrect / totalAnswered * 100) : null;
  const topicStats = new Map();

  sessions.forEach((session) => {
    const topics = LernTopics.list(session.subject, session.grade);
    const topic = session.topicId
      ? LernTopics.get(session.subject, session.grade, session.topicId)
      : topics.find(item => item.title === session.topicTitle);
    const key = session.topicId || topic?.id || `${session.subject}-${session.grade}-${session.topicTitle}`;
    const stat = topicStats.get(key) || {
      subject: session.subject,
      grade: session.grade,
      title: topic?.title || session.topicTitle,
      sessions: 0,
      correct: 0,
      total: 0
    };
    stat.sessions += 1;
    stat.correct += session.correct;
    stat.total += session.total;
    topicStats.set(key, stat);
  });

  const topicRows = [...topicStats.values()]
    .sort((left, right) => left.grade - right.grade || left.title.localeCompare(right.title, "de"))
    .map((stat) => `
      <tr>
        <td>${subjectNames[stat.subject]}</td>
        <td>Klasse ${stat.grade}</td>
        <td>${escapeHtml(stat.title)}</td>
        <td>${stat.sessions}</td>
        <td>${Math.round(stat.correct / stat.total * 100)} %</td>
      </tr>
    `).join("");

  const historyRows = sessions.slice(0, 20).map((session) => {
    const date = new Intl.DateTimeFormat("de-DE", {
      dateStyle: "medium",
      timeStyle: "short"
    }).format(new Date(session.completedAt));
    return `
      <tr>
        <td>${date}</td>
        <td>${subjectNames[session.subject]}</td>
        <td>Klasse ${session.grade}</td>
        <td>${escapeHtml(session.topicTitle)}</td>
        <td>${session.correct} von ${session.total}</td>
      </tr>
    `;
  }).join("");

  parentReport.innerHTML = `
    <button class="back-button" id="parent-back-button" type="button"><span aria-hidden="true">←</span> Zur Lernübersicht</button>
    <header class="parent-heading">
      <p class="eyebrow">SCHREIBGESCHÜTZTER ÜBERBLICK</p>
      <h1 id="parent-report-title">Lernstand für die Eltern</h1>
      <p class="intro">Hier sehen Sie abgeschlossene Übungseinheiten und die dabei erzielten Ergebnisse.</p>
    </header>
    <div class="report-stats">
      <article class="report-stat"><span>Einheiten insgesamt</span><strong>${progress.completed}</strong></article>
      <article class="report-stat"><span>Dokumentierte Einheiten</span><strong>${sessions.length}</strong></article>
      <article class="report-stat"><span>Trefferquote bei Erstversuchen</span><strong>${accuracy === null ? "–" : `${accuracy} %`}</strong></article>
    </div>
    <p class="report-note">Die Trefferquote zeigt Übungsergebnisse und ist kein vollständiger oder sicherer Nachweis des Wissensstands. Ergebnisse früher abgeschlossener Einheiten bleiben erhalten; ob Antworten beim ersten Versuch richtig waren, lässt sich für diese Einheiten nicht nachträglich feststellen. Ältere Einheiten ohne gespeicherte Einzelergebnisse erscheinen weiterhin nur in der Gesamtzahl.</p>
    <details class="report-section multiplication-report">
      <summary>Einmaleins pro Aufgabe</summary>
      <div id="multiplication-report">${renderMultiplicationReport()}</div>
    </details>
    <section class="report-section" aria-labelledby="topic-progress-title">
      <h2 id="topic-progress-title">Ergebnisse je Thema</h2>
      ${topicRows
        ? `<div class="report-table-wrap"><table class="report-table"><thead><tr><th>Fach</th><th>Klasse</th><th>Thema</th><th>Einheiten</th><th>Beim ersten Versuch richtig</th></tr></thead><tbody>${topicRows}</tbody></table></div>`
        : '<p class="report-empty">Nach der nächsten abgeschlossenen Einheit erscheinen hier die Ergebnisse je Thema.</p>'}
    </section>
    <section class="report-section" aria-labelledby="session-history-title">
      <h2 id="session-history-title">Letzte Übungsergebnisse</h2>
      ${historyRows
        ? `<div class="report-table-wrap"><table class="report-table"><thead><tr><th>Datum</th><th>Fach</th><th>Klasse</th><th>Thema</th><th>Beim ersten Versuch richtig</th></tr></thead><tbody>${historyRows}</tbody></table></div>`
        : '<p class="report-empty">Noch keine Ergebnisse dokumentiert. Sie werden nach jeder abgeschlossenen Übung hier angezeigt.</p>'}
    </section>
    <p class="report-privacy">Die Daten werden nur in diesem Browser auf diesem Gerät gespeichert. Sie sind nicht durch ein Elternkonto oder Passwort geschützt; wer Zugriff auf diesen Browser hat, kann die Elternansicht öffnen. Löschen der Browserdaten kann den Lernverlauf entfernen.</p>
  `;

  document.querySelector("#parent-back-button").addEventListener("click", renderDashboard);
}

function makeUniqueQuestions(topic, count, previousRound = new Set()) {
  if (isEinmaleins(topic)) return selectMultiplicationQuestions(count, previousRound);
  return LernQuestions.select({
    count,
    previousRound,
    history: LernQuestions.historyFor(topic.subject, topic.grade),
    random: Math.random,
    generate: () => LernTopics.generate(topic)
  });
}

function buildErrorReport() {
  const { topic, questions, position, firstAttempts, submissions } = activeLesson;
  const question = questions[position];
  const subject = subjectNames[topic.subject];
  const firstAttempt = firstAttempts[position] === null
    ? "noch nicht beantwortet"
    : firstAttempts[position] ? "richtig" : "falsch";
  const submitted = submissions[position] === null || submissions[position] === undefined
    ? "(keine Antwort eingegeben)"
    : `"${submissions[position]}"`;
  const expected = Array.isArray(question.answer) ? question.answer.join("  |  ") : String(question.answer);
  const options = question.options ? `\nAntwortoptionen: ${question.options.join("  |  ")}\n` : "";
  return [
    "Fehlermeldung aus der Lern-App (WissenOhneEnde)",
    "",
    `Zeitpunkt: ${new Intl.DateTimeFormat("de-DE", { dateStyle: "medium", timeStyle: "short" }).format(new Date())}`,
    `Fach: ${subject}, Klasse ${topic.grade}`,
    `Thema: "${topic.title}" (skill: ${topic.skill})`,
    `Aufgabe ${position + 1} von ${questions.length} · Erstversuch: ${firstAttempt}`,
    options,
    "Frage:",
    question.text,
    question.audioText ? `Hörtext: ${question.audioText}` : "",
    question.note ? `Hinweis: ${question.note}` : "",
    "",
    `Zuletzt eingegebene Antwort: ${submitted}`,
    `Als Lösung hinterlegt: ${expected}`,
    `Tipp: ${question.hint}`,
    "",
    "Kontext für die Bearbeitung:",
    `Die Aufgabe wurde von ${topic.subject === "english" ? "makeEnglishQuestion() in Lern-App/english.js" : "makeQuestion()/makeGermanQuestion() in Lern-App/topics.js"} erzeugt (skill "${topic.skill}").`,
    "Bitte prüfe, ob die hinterlegte Lösung stimmt bzw. ob eine gültige Eingabe fälschlich abgelehnt wurde."
  ].join("\n");
}

function copyToClipboard(text) {
  return new Promise((resolve) => {
    const fallbackCopy = () => {
      try {
        const textarea = document.createElement("textarea");
        textarea.value = text;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        const copied = document.execCommand("copy");
        document.body.removeChild(textarea);
        resolve(copied);
      } catch (error) {
        resolve(false);
      }
    };
    if (typeof navigator !== "undefined" && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => resolve(true), fallbackCopy);
    } else {
      fallbackCopy();
    }
  });
}

function reportExerciseError(button) {
  copyToClipboard(buildErrorReport()).then((copied) => {
    if (button) {
      button.disabled = true;
      button.textContent = copied ? "Bericht kopiert" : "Kopieren nicht möglich";
      setTimeout(() => {
        button.textContent = "Fehler melden";
        button.disabled = false;
      }, 2500);
    }
    if (!copied) {
      if (!button.isConnected) return;
      document.querySelector("#exercise-report-text").value = buildErrorReport();
      showLessonPanel("report");
    }
  });
}

function startLesson(topicId, previousQuestions = []) {
  const topic = LernTopics.get(progress.subject, progress.grade, topicId);
  if (!topic) return;
  LernLessonSession.leave(activeLesson);
  const previousRound = new Set(previousQuestions.map(question => question.multiplicationKey || LernQuestions.identity(question)));
  const questions = makeUniqueQuestions(topic, exercisesForTopic(topic), previousRound);
  if (!isEinmaleins(topic)) rememberQuestions(topic, questions);
  activeLesson = LernLessonSession.create({
    topic,
    questions,
    previousRound,
    started: previousQuestions.length > 0 || !topic.explanation?.trim()
  });
  renderLesson();
}

function renderLesson() {
  stopEnglishAudio();
  englishLastAudio = null;
  dashboard.hidden = true;
  lessonView.hidden = false;
  const { topic, questions, position } = activeLesson;
  const question = questions[position];
  const answered = position + (activeLesson.resolved ? 1 : 0);
  const subjectName = subjectNames[topic.subject];
  const isEnglish = topic.subject === "english";

  if (!activeLesson.started) {
    const explanation = isEnglish
      ? renderEnglishText(topic.explanation, topic.english?.explanation)
      : escapeHtml(topic.explanation);
    lessonView.className = "lesson-view is-intro";
    lessonView.innerHTML = `
      <div class="lesson-profile-row" data-lesson-profile>
        <button class="back-button" type="button" id="back-button"><span aria-hidden="true">←</span> Alle Themen</button>
      </div>
      <section class="lesson-intro-card" aria-labelledby="lesson-intro-title">
        <p class="eyebrow">KLASSE ${topic.grade} · ${subjectName.toLocaleUpperCase("de-DE")} ÜBEN</p>
        <h1 id="lesson-intro-title" tabindex="-1">${isEnglish ? renderEnglishText(topic.title, topic.english?.title) : escapeHtml(topic.title)}</h1>
        <div class="lesson-intro-explanation">
          <p class="card-kicker">Kurz erklärt</p>
          <p>${explanation}</p>
        </div>
        <p class="lesson-intro-meta">${questions.length} Aufgaben · Beim ersten Versuch richtig: +2 Punkte, später richtig: +1 Punkt.</p>
        <button class="primary-button lesson-start-button" id="start-exercises-button" type="button">Zu den Übungen <span aria-hidden="true">→</span></button>
      </section>
    `;
    lessonView.querySelector("[data-lesson-profile]")?.append(learnerButton);
    document.querySelector("#back-button").addEventListener("click", renderDashboard);
    const lesson = activeLesson;
    document.querySelector("#start-exercises-button").addEventListener("click", () => {
      if (LernLessonSession.begin(lesson)) renderLesson();
    });
    document.querySelector("#lesson-intro-title").focus({ preventScroll: true });
    window.scrollTo(0, 0);
    return;
  }
  lessonView.className = "lesson-view is-practice";
  const taskImage = isEnglish && typeof getEnglishTaskImage === "function" ? getEnglishTaskImage(topic, question) : null;

  lessonView.innerHTML = `
    <div class="lesson-toolbar">
      <button class="back-button" type="button" id="back-button" aria-label="Zur Themenübersicht"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M21 12H4m0 0 7-7m-7 7 7 7" /></svg></button>
      <div class="lesson-progress">
        <p class="lesson-step">Aufgabe ${position + 1} von ${questions.length}</p>
        <div class="progress-track" id="progress-track" role="progressbar" aria-label="Gelöste Aufgaben" aria-valuemin="0" aria-valuemax="${questions.length}" aria-valuenow="${answered}">
          ${activeLesson.firstAttempts.map((result, index) => {
            const solved = index < answered;
            const status = result === false ? " is-trying" : solved ? " is-correct" : "";
            return `<span class="progress-segment${status}" data-question="${index}" aria-hidden="true"></span>`;
          }).join("")}
        </div>
      </div>
      <div class="lesson-toolbar-actions" data-lesson-profile>
        <div class="lesson-score" id="lesson-score" role="status" aria-atomic="true">
          <span aria-hidden="true">★</span> <span id="lesson-score-value">${progress.points}</span><span class="sr-only"> Punkte insgesamt</span>
        </div>
      </div>
    </div>
    <article class="exercise-card">
      <div class="exercise-prompt" data-lesson-panel="prompt">
        ${taskImage ? `<img class="task-illustration" src="${escapeHtml(taskImage.src)}?v=20261118-bagfix1" width="112" height="112" alt="${escapeHtml(taskImage.alt)}">` : ""}
        <h2 id="exercise-question" tabindex="-1" class="question${question.note ? " question-with-note" : ""}"${question.note ? ' aria-describedby="question-note"' : ""}>${isEnglish ? renderEnglishText(question.text, question.english?.text, true, question) : escapeHtml(question.text)}${question.note ? '<sup class="question-note-marker" aria-hidden="true">*</sup>' : ""}</h2>
        ${question.note ? `<p class="question-note" id="question-note">* ${escapeHtml(question.note)}</p>` : ""}
        ${question.multiplicationKey ? `<p class="section-copy" id="multiplication-best-time" role="status">Bestzeit: ${formatMultiplicationBestTime(activeLearner().stats[question.multiplicationKey]?.bestMs)}</p>` : ""}
        ${question.audioText ? `
          <div class="english-audio">
            <button class="secondary-button" type="button" id="english-audio-button">▶ Hörtext abspielen</button>
            <p class="section-copy" id="audio-status" role="status"></p>
            <button class="hint-button" data-lesson-open="transcript" type="button">Hörtext mitlesen</button>
          </div>
        ` : ""}
      </div>
      <div class="exercise-answer" data-lesson-panel="answer">
        <h2 class="answer-title" tabindex="-1" hidden>${question.options ? "Wähle deine Antwort" : "Gib deine Antwort ein"}</h2>
        ${question.writtenCalculation ? renderWrittenCalculation(question.writtenCalculation) : question.options ? `
          <div class="options-list" id="options-list" role="group" aria-label="Wähle deine Antwort">
             ${question.options.map((o, i) => {
               const choice = String(o);
               const passages = isEnglish ? question.english?.choices[choice] || [] : [];
               const button = `<button class="option-button${passages.length ? " has-audio" : ""}" type="button" data-choice="${escapeHtml(choice)}"><span class="option-letter" aria-hidden="true">${String.fromCharCode(65+i)}</span><span class="option-text">${passages.length ? renderEnglishText(choice, passages, false, question) : escapeHtml(choice)}</span><span class="option-status" aria-hidden="true">→</span></button>`;
               return passages.length ? `<div class="option-row">${button}${renderEnglishChoiceAudio(choice, passages)}</div>` : button;
             }).join('')}
          </div>
        ` : `
          <form class="answer-form" id="answer-form">
             <label class="sr-only" for="answer-input">Deine Antwort</label>
             <input class="answer-input" id="answer-input" name="answer" type="text" inputmode="${topic.subject === "math" && !question.allowFraction ? "decimal" : "text"}" autocomplete="off" placeholder="Deine Antwort" required>
             <button class="primary-button" type="submit">Prüfen</button>
          </form>
        `}
        <p class="feedback incorrect" id="retry-feedback" role="status"></p>
      </div>
      ${question.hint ? `<section class="lesson-extra" data-lesson-panel="hint" hidden>
        <h2 tabindex="-1">Tipp</h2>
        <p>${isEnglish ? renderEnglishText(question.hint, question.english?.hint) : escapeHtml(question.hint)}</p>
      </section>` : ""}
      ${question.multiplicationKey ? `<section class="lesson-extra" data-lesson-panel="solution" hidden>
        <h2 tabindex="-1">${escapeHtml(question.solution)}</h2>
        <p>${escapeHtml(question.hint)}</p>
        <button class="primary-button" id="multiplication-next" type="button">Weiter →</button>
      </section>` : ""}
      ${question.audioText ? `<section class="lesson-extra" data-lesson-panel="transcript" hidden>
        <h2 tabindex="-1">Hörtext</h2>
        <p lang="en">${renderEnglishText(question.audioText, [question.audioText], true)}</p>
      </section>` : ""}
      ${isEnglish ? `<section class="lesson-extra" data-lesson-panel="audio-report" hidden>
        <h2 tabindex="-1">Audio melden</h2>
        ${renderEnglishAudioReport()}
      </section>` : ""}
      <section class="lesson-extra" data-lesson-panel="report" hidden>
        <h2 tabindex="-1">Fehlerbericht</h2>
        <label for="exercise-report-text">Bericht zum Kopieren</label>
        <textarea id="exercise-report-text" readonly rows="4"></textarea>
      </section>
    </article>
    <div class="exercise-actions">
      <div class="exercise-actions-left" id="exercise-tools">
        ${question.hint ? '<button class="hint-button" data-lesson-open="hint" type="button">Tipp</button>' : ""}
        ${question.multiplicationKey ? '<button class="hint-button" id="multiplication-reveal" type="button">Lösung anzeigen</button>' : ""}
        <button class="hint-button" id="report-button" type="button">Fehler melden</button>
        ${isEnglish ? '<button class="hint-button" data-lesson-open="audio-report" type="button">Audio melden</button>' : ""}
      </div>
      <button class="secondary-button" id="lesson-return" type="button" hidden>← Zur Aufgabe</button>
      ${isEnglish ? "" : '<button class="primary-button" id="lesson-switch" type="button" hidden>Zur Antwort →</button>'}
    </div>
  `;

  lessonView.querySelector("[data-lesson-profile]")?.append(learnerButton);
  // Show each illustration only once within the prompt.
  const shownImages = new Set();
  lessonView.querySelectorAll(".exercise-prompt .english-sentence-image").forEach(image => {
    const asset = image.getAttribute("src").split("?")[0];
    if (shownImages.has(asset)) image.remove();
    else shownImages.add(asset);
  });
  document.querySelector("#back-button").addEventListener("click", renderDashboard);
  if (isEnglish) {
    document.querySelector('#audio-report-button').addEventListener('click', reportEnglishAudio);
    document.querySelector("#audio-report-panel").hidden = false;
  }
  if (question.audioText) {
    document.querySelector("#english-audio-button").addEventListener("click", () => speakEnglish(question.audioText));
  }
  const answerForm = document.querySelector("#answer-form");
  if (answerForm) answerForm.addEventListener("submit", checkAnswer);
  if (question.writtenCalculation) bindWrittenCalculation();
  const optionsList = document.getElementById('options-list');
  if (optionsList) {
    optionsList.querySelectorAll('.option-button').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const choice = e.currentTarget.getAttribute('data-choice');
        checkAnswer(null, choice, e.currentTarget);
      });
    });
  }
  lessonView.querySelectorAll("[data-lesson-open]").forEach(button => {
    button.addEventListener("click", () => showLessonPanel(button.dataset.lessonOpen));
  });
  lessonView.querySelector("#multiplication-reveal")?.addEventListener("click", () => revealMultiplicationSolution(question));
  lessonView.querySelector("#multiplication-next")?.addEventListener("click", nextQuestion);
  document.querySelector("#lesson-return").addEventListener("click", () => showLessonPanel(activeLesson.taskPanel));
  lessonView.querySelector("#lesson-switch")?.addEventListener("click", () => {
    showLessonPanel(activeLesson.taskPanel === "answer" ? "prompt" : "answer");
  });
  document.querySelector("#report-button").addEventListener("click", event => reportExerciseError(event.currentTarget));
  activeLesson.multiplicationTimer = question.multiplicationKey && activeLesson.firstAttempts[position] === null
    ? LernMultiplication.createTimer()
    : null;
  activeLesson.taskPanel = isEnglish ? "combined" : question.audioText || question.modelText ? "prompt" : "combined";
  showLessonPanel(activeLesson.taskPanel);
  fitLessonTask();
  window.scrollTo(0, 0);
}

function showLessonPanel(panel) {
  const isTask = ["combined", "prompt", "answer"].includes(panel);
  if (isTask) activeLesson.taskPanel = panel;
  if (panel === "hint") LernMultiplication.markAssisted(activeLesson.multiplicationTimer);
  activeLesson.visiblePanel = panel;
  updateMultiplicationTimer();

  lessonView.querySelectorAll("[data-lesson-panel]").forEach(element => {
    const name = element.dataset.lessonPanel;
    element.hidden = name !== panel && !(panel === "combined" && ["prompt", "answer"].includes(name));
  });
  lessonView.querySelector(".answer-title").hidden = panel !== "answer" && panel !== "combined";
  lessonView.querySelector("#exercise-tools").hidden = !isTask;
  lessonView.querySelector("#lesson-return").hidden = isTask || panel === "solution";
  const switchButton = lessonView.querySelector("#lesson-switch");
  if (switchButton) {
    switchButton.hidden = !isTask || panel === "combined";
    switchButton.textContent = panel === "answer" ? "← Aufgabe ansehen" : "Zur Antwort →";
  }
  lessonView.querySelector("[data-lesson-panel]:not([hidden]) h2")?.focus({ preventScroll: true });
  if ((panel === "answer" || panel === "combined") && activeLesson.topic.subject !== "english") {
    (lessonView.querySelector('.written-result[data-place="0"]') || lessonView.querySelector("#answer-input"))?.focus({ preventScroll: true });
  }
}

function updateMultiplicationTimer() {
  const timer = activeLesson?.multiplicationTimer;
  if (!timer) return;

  const measured = !document.hidden && !lessonView.hidden && !learnerDialog?.open &&
    ["combined", "prompt", "answer"].includes(activeLesson.visiblePanel);
  LernMultiplication.syncTimer(timer, measured, performance.now());
}

document.addEventListener("visibilitychange", updateMultiplicationTimer);

function fitLessonTask(preferredPanel = "prompt") {
  if (lessonView.hidden || activeLesson?.visiblePanel !== "combined") return;
  if (activeLesson.topic.subject === "english") return;
  // Leave the current input visible when a mobile keyboard resizes the viewport.
  if (document.activeElement?.id === "answer-input" || document.activeElement?.classList.contains("written-result")) return;
  if (lessonView.getBoundingClientRect().height > window.innerHeight + 1) {
    showLessonPanel(preferredPanel);
  }
}

window.addEventListener("resize", () => fitLessonTask());

// Fixed columns keep operands, working notes and result digits aligned.
function renderWrittenCalculation(calculation) {
  const { left, right, operator } = calculation;
  const columns = Math.max(String(left).length, String(right).length) + (operator === "+" ? 1 : 0);
  const places = Array.from({ length: columns }, (_, index) => columns - index - 1);
  const names = ["Einer", "Zehner", "Hunderter", "Tausender", "Zehntausender", "Hunderttausender", "Millionen"];
  const placeName = place => names[place] || `Stelle ${place + 1}`;
  const row = (number, withCarries = false) => String(number).padStart(columns, " ").split("").map((digit, index) => {
    const place = places[index];
    const carry = withCarries && place > 0 ? `<button class="written-carry" type="button" aria-pressed="false" aria-label="Eins im Sinn: ${placeName(place)}" title="Eins im Sinn: ${placeName(place)}">1</button>` : "";
    return `<span class="written-digit${withCarries ? " written-operand-cell" : ""}">${digit === " " ? "&nbsp;" : digit}${carry}</span>`;
  }).join("");
  return `<form class="written-form" id="answer-form">
    <div class="written-scroll">
      <div class="written-calculation" style="--written-columns:${columns}" role="group" aria-label="${left} ${operator === "+" ? "plus" : "minus"} ${right}">
        <span></span>${row(left)}
        <span class="written-digit">${operator}</span>${row(right, true)}
        <span class="written-rule" aria-hidden="true"></span>
        <span></span>${places.map(place => `<input class="written-result" type="text" inputmode="numeric" maxlength="1" autocomplete="off" data-place="${place}" aria-label="Ergebnis: ${placeName(place)}">`).join("")}
      </div>
    </div>
    <p class="written-help">Beginne rechts bei den Einern. Tippe auf eine kleine 1, um sie ein- oder auszuschalten. Die Einsen sind deine Rechenhilfe.</p>
    ${operator === "−" ? '<p class="written-help">Beim Ergänzen: Passt die untere Ziffer nicht in die obere, ergänze bis zur oberen Ziffer plus zehn und merke eine 1 in der nächsten Spalte.</p>' : ''}
    <button class="primary-button" type="submit">Prüfen</button>
  </form>`;
}

function bindWrittenCalculation() {
  const fields = [...lessonView.querySelectorAll(".written-result")];
  lessonView.querySelectorAll(".written-carry").forEach(button => {
    // Pointer activation must keep the current digit field and mobile keyboard active.
    button.addEventListener("pointerdown", event => {
      if (document.activeElement?.classList.contains("written-result")) event.preventDefault();
    });
    button.addEventListener("click", () => button.setAttribute("aria-pressed", String(button.getAttribute("aria-pressed") !== "true")));
  });
  fields.forEach((field, index) => {
    field.addEventListener("input", () => {
      field.value = field.value.replace(/[^0-9]/g, "").slice(-1);
      if (field.value && index > 0) fields[index - 1].focus();
    });
    field.addEventListener("keydown", event => {
      const next = event.key === "ArrowLeft" ? index - 1 : event.key === "ArrowRight" ? index + 1 : event.key === "Backspace" && !field.value ? index + 1 : -1;
      if (fields[next]) { event.preventDefault(); fields[next].focus(); }
    });
  });
}

function readWrittenAnswer(fields) {
  // Empty leading cells are allowed, gaps within the result are not.
  const result = fields.map(field => field.value || " ").join("").trimStart();
  return /^\d+$/.test(result) ? result : "";
}

function recordMultiplicationAttempt(key, correct, revealed = false) {
  const timer = activeLesson.multiplicationTimer;
  const ms = !revealed && timer
    ? LernMultiplication.measureTimer(timer, performance.now())
    : null;
  const assisted = revealed || timer?.assisted === true;
  const profile = activeLearner();
  const startingAverages = activeLesson.multiplicationStartingAverages ||= new Map();
  if (!startingAverages.has(profile.id)) startingAverages.set(profile.id, LernMultiplication.averageTenths(profile));
  const outcome = LernMultiplication.recordAttempt(profile, key, { correct, assisted, ms }, Date.now());
  // Nur eine erste oder verbesserte Bestzeit ergibt die Meldung; eine gleich
  // schnelle oder langsamere Antwort lässt die Anzeige stabil.
  if (outcome.best) {
    if (outcome.best.kind === "improved") activeLesson.improvedBestTime = true;
    const bestTime = lessonView.querySelector("#multiplication-best-time");
    if (bestTime) bestTime.textContent = `Neue Bestzeit: ${formatMultiplicationBestTime(outcome.best.ms)}`;
  }
  saveLearners();
}

function revealMultiplicationSolution(question) {
  const attempt = LernLessonSession.reveal(activeLesson, question);
  if (!attempt) return;
  if (attempt.firstAttempt) recordMultiplicationAttempt(question.multiplicationKey, false, true);
  updateLessonProgress();
  showLessonPanel("solution");
}

function checkAnswer(event, submittedAnswer, choiceButton) {
  if (event && event.preventDefault) event.preventDefault();
  const lesson = activeLesson;
  const question = LernLessonSession.questionForAttempt(lesson);
  if (!question) return;

  const input = document.querySelector("#answer-input");
  const retryFeedback = document.querySelector("#retry-feedback");

  // determine submitted value
  let rawSubmitted;
  if (submittedAnswer !== undefined) {
    rawSubmitted = String(submittedAnswer);
  } else if (question.writtenCalculation) {
    rawSubmitted = readWrittenAnswer([...lessonView.querySelectorAll(".written-result")]);
  } else if (input) {
    rawSubmitted = input.value;
  } else {
    rawSubmitted = "";
  }
  const isEnglish = (lesson.topic?.subject ?? progress.subject) === "english";
  const normalizeText = isEnglish ? normalizeEnglishAnswer : value => value.toLocaleLowerCase("de-DE");
  const outcome = LernLessonSession.submit(lesson, rawSubmitted, normalizeText);
  if (!outcome.valid) {
    retryFeedback.textContent = question.writtenCalculation ? "Trage die Ergebnisziffern ohne Lücken ein." : typeof question.answer === "number"
      ? "Gib bitte eine Zahl oder einen Bruch ein, zum Beispiel 3/4."
      : "Gib bitte zuerst deine Antwort ein.";
    if (input) input.focus();
    return;
  }
  const { correct: isCorrect, firstAttempt, points: earnedPoints, advance } = outcome;

  if (isEnglish) {
    const spoken = question.options ? question.english?.choices[rawSubmitted] || [] : isCorrect ? question.english?.answer || [] : [];
    if (spoken.length) speakEnglish(spoken);
  }

  if (firstAttempt && question.multiplicationKey) recordMultiplicationAttempt(question.multiplicationKey, isCorrect);

  if (earnedPoints) {
    progress.points += earnedPoints;
    if (pointsCount) pointsCount.textContent = String(progress.points);
    if (pointsLabel) pointsLabel.textContent = progress.points === 1 ? "Punkt" : "Punkte";
    persistProgress();
  }

  const optionsList = document.getElementById("options-list");
  if (optionsList) {
    optionsList.querySelectorAll(".option-button").forEach((button) => {
      const selected = button.getAttribute("data-choice") === rawSubmitted;
      button.classList.toggle("is-correct", selected && isCorrect);
      button.classList.toggle("is-mistake", selected && !isCorrect);
      button.classList.toggle("is-muted", !selected && isCorrect);
      button.disabled = isCorrect;
      const status = button.querySelector(".option-status");
      if (status) status.textContent = selected ? (isCorrect ? "✓" : "↻") : "→";
    });
  }

  if (isCorrect) {
    retryFeedback.textContent = "";
    const origin = choiceButton || event?.submitter || input;
    lessonView.querySelector(".exercise-card").inert = true;
    lessonView.querySelector(".exercise-actions").inert = true;
    updateLessonProgress();
    const finished = effect => {
      const transition = LernLessonSession.effectFinished(lesson, advance, effect, LernMultiplication.pullForwardWarmup);
      renderLessonTransition(lesson, transition);
    };
    whenEnglishAudioFinishes(() => finished("audio"));
    animateLessonPoints(earnedPoints, origin, () => finished("animation"));
  } else {
    retryFeedback.textContent = question.multiplicationKey
      ? `Noch nicht ganz. ${question.hint}`
      : "Noch nicht ganz. Versuch es noch einmal.";
    if (input) input.select();
    fitLessonTask("answer");
    updateLessonProgress();
  }
}

function updateLessonProgress() {
  const { firstAttempts, position } = activeLesson;
  const answered = position + (activeLesson.resolved ? 1 : 0);
  const segment = document.querySelector(`.progress-segment[data-question="${position}"]`);
  const hadMistake = firstAttempts[position] === false;
  segment.classList.toggle("is-correct", activeLesson.resolved && !hadMistake);
  segment.classList.toggle("is-trying", hadMistake);

  const progressTrack = document.querySelector("#progress-track");
  progressTrack.setAttribute("aria-valuenow", String(answered));
}

async function animateLessonPoints(points, origin, onFinished) {
  const lesson = activeLesson;
  const target = document.querySelector("#lesson-score");
  const score = document.querySelector("#lesson-score-value");

  if (!origin || typeof target?.animate !== "function" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    if (score) score.textContent = String(progress.points);
    onFinished?.();
    return;
  }

  const from = origin.getBoundingClientRect();
  const to = target.getBoundingClientRect();
  const x = from.left + from.width / 2;
  const y = from.top + from.height / 2;
  const dx = to.left + to.width / 2 - x;
  const dy = to.top + to.height / 2 - y;
  const layer = document.createElement("div");
  layer.className = "lesson-reward";
  layer.setAttribute("aria-hidden", "true");

  const badge = document.createElement("span");
  badge.className = "lesson-point-flight";
  badge.textContent = `★ +${points}`;
  badge.style.left = `${x}px`;
  badge.style.top = `${y}px`;
  layer.append(badge);
  lessonView.append(layer);

  for (let index = 0; index < 12; index++) {
    const angle = index / 12 * Math.PI * 2;
    const distance = 42 + (index % 3) * 16;
    const sparkle = document.createElement("span");
    sparkle.className = "lesson-reward-spark";
    sparkle.textContent = index % 2 ? "✦" : "★";
    sparkle.style.left = `${x}px`;
    sparkle.style.top = `${y}px`;
    layer.append(sparkle);
    sparkle.animate([
      { transform: "translate(-50%, -50%) scale(.2)", opacity: 0 },
      { opacity: 1, offset: 0.25 },
      { transform: `translate(calc(-50% + ${Math.cos(angle) * distance}px), calc(-50% + ${Math.sin(angle) * distance}px)) scale(.35)`, opacity: 0 }
    ], { duration: 530, delay: index % 3 * 35, easing: "ease-out", fill: "both" });
  }

  const flight = badge.animate([
    { transform: "translate(-50%, -50%) scale(.6)", opacity: 0 },
    { transform: "translate(-50%, calc(-50% - 24px)) scale(1.25)", opacity: 1, offset: 0.3 },
    { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(.35)`, opacity: 0.85 }
  ], { duration: 820, easing: "ease-in-out" });

  await flight.finished.catch(() => {});
  layer.remove();
  if (activeLesson !== lesson || lessonView.hidden || !target.isConnected) {
    onFinished();
    return;
  }

  score.textContent = String(progress.points);
  const impact = target.animate([
    { transform: "scale(1)", boxShadow: "0 0 0 0 #e9b54f88" },
    { transform: "scale(1.18)", boxShadow: "0 0 0 7px #e9b54f55", offset: 0.35 },
    { transform: "scale(1)", boxShadow: "0 0 0 13px #e9b54f00" }
  ], { duration: 280, easing: "ease-out" });
  await impact.finished.catch(() => {});
  onFinished();
}

function nextQuestion() {
  renderLessonTransition(activeLesson, LernLessonSession.next(activeLesson, LernMultiplication.pullForwardWarmup));
}

function renderLessonTransition(lesson, transition) {
  if (activeLesson !== lesson) return;
  if (transition === "question") renderLesson();
  if (transition === "finished") completeLesson(lesson);
}

function completeLesson(lesson) {
  stopEnglishAudio();
  lessonView.className = "lesson-view is-summary";
  const { topic, questions, correct, points } = lesson;
  const profile = activeLearner();
  const averageTime = isEinmaleins(topic) ? LernMultiplication.averageTenths(profile) : null;
  const startingAverage = lesson.multiplicationStartingAverages?.get(profile.id);
  const improvement = startingAverage == null || averageTime === null ? 0 : startingAverage - averageTime;
  const month = new Date().getMonth();
  const season = month < 2 || month === 11 ? "winter" : month < 5 ? "spring" : month < 8 ? "summer" : "autumn";
  const seasonalSymbols = { winter: ["❄", "✦", "★"], spring: ["✿", "❀", "✦"], summer: ["☀", "✦", "✿"], autumn: ["🍂", "✦", "🍁"] };
  progress.completed += 1;
  progress.topics[topic.id] = (progress.topics[topic.id] || 0) + 1;
  progress.sessions.push({
    subject: topic.subject,
    grade: topic.grade,
    topicId: topic.id,
    topicTitle: topic.title,
    correct,
    points,
    total: questions.length,
    completedAt: new Date().toISOString()
  });
  persistProgress();
  // Eine fertiggestellte Lerneinheit vergibt genau eine Münze; erneutes
  // Anzeigen oder Abspielen des Abschlusses bucht nicht erneut. Die
  // Gutschrift erscheint nur bei erfolgreicher Buchung.
  const award = LernCoins.awardCoin();
  if (award.ok) {
    profile.coinsEarned = (profile.coinsEarned || 0) + 1;
    profile.coins = (profile.coins || 0) + 1;
    saveLearners();
    if (coinCount) coinCount.textContent = String(award.balance);
  } else {
    reportStorageFailure("Die Münze für diese Einheit konnte nicht gespeichert werden. Sie ist möglicherweise nicht verfügbar.");
  }
  const coinReward = award.ok ? '<span class="completion-plus" aria-hidden="true">+1</span>' : "";

  dashboard.hidden = true;
  lessonView.hidden = false;
  const message = correct === questions.length
    ? "Fantastisch – du hast jede Aufgabe richtig gelöst!"
    : correct >= Math.ceil(questions.length * 0.7)
      ? "Richtig gut! Du bist auf einem guten Weg."
      : "Gut geübt! Mit jeder Runde wird es leichter.";
  lessonView.innerHTML = `
    <div class="lesson-profile-row" data-lesson-profile></div>
    <div class="summary-card" data-season="${season}" tabindex="-1">
      <div class="summary-celebration">
      <div class="completion-stage" data-grade="${topic.grade}">
        <span class="completion-ring" aria-hidden="true"></span><span class="completion-ring completion-ring-outer" aria-hidden="true"></span>
        ${Array.from({ length: 28 }, (_, index) => {
          const angle = index / 28 * Math.PI * 2;
          const radius = 76 + index % 3 * 22;
          return `<span class="completion-spark" aria-hidden="true" style="--spark-x:${Math.cos(angle) * radius}px;--spark-y:${Math.sin(angle) * radius}px;--spark-delay:${index % 5 * 120}ms;--spark-color:${["#e9b550", "#80b9a3", "#91adca", "#d99b9e"][index % 4]}">${seasonalSymbols[season][index % 3]}</span>`;
        }).join("")}
        <button class="completion-coin" type="button" aria-label="Animation erneut abspielen">★</button>
        ${coinReward}
      </div>
      <p class="eyebrow">EINHEIT ABGESCHLOSSEN</p>
      <h2>Das hast du gut gemacht!</h2>
      <p>${message}</p>
      ${award.ok ? '<div class="summary-coin-reward">+1 Münze für die Spiele!</div>' : ""}
      ${lesson.improvedBestTime ? '<div class="summary-record">✦ Neue Bestzeit! ✦</div>' : ""}
      </div>
      <div class="summary-details">
      <div class="summary-score"><strong>+${points} ${points === 1 ? "Punkt" : "Punkte"} gesammelt!</strong><span>${progress.points} ${progress.points === 1 ? "Punkt" : "Punkte"} insgesamt</span></div>
      <p>Alle ${questions.length} Aufgaben bei „${topic.title}“ geschafft.</p>
      ${averageTime === null ? "" : `<div class="summary-score">
        <strong>Antwortzeit im Schnitt ${formatMultiplicationAverage(averageTime)}</strong>
        ${improvement > 0 ? `<span>${formatMultiplicationAverage(improvement)} schneller als vor der Runde!</span>` : ""}
        <span>Einmaleins · richtig im ersten Versuch ohne Hilfe</span>
      </div>`}
      <div class="summary-actions">
        <button class="primary-button" id="repeat-lesson-button" type="button">Nochmal üben</button>
        <button class="secondary-button" id="finish-button" type="button">Zur Themenübersicht</button>
        <a class="secondary-button summary-games-link" href="../index.html">Zu den Spielen →</a>
      </div>
      </div>
    </div>
  `;
  lessonView.querySelector("[data-lesson-profile]")?.append(learnerButton);
  lessonView.querySelector(".completion-coin").addEventListener("click", () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    lessonView.querySelectorAll(".completion-stage, .completion-stage *").forEach(element => {
      element.getAnimations().forEach(animation => {
        animation.cancel();
        animation.play();
      });
    });
  });
  document.querySelector("#repeat-lesson-button").addEventListener("click", () => startLesson(topic.id, questions));
  document.querySelector("#finish-button").addEventListener("click", renderDashboard);
  completedCount.textContent = String(progress.completed);
  document.querySelector(".summary-card")?.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

gradeSelect.addEventListener("change", () => {
  progress.grade = Number(gradeSelect.value);
  if (progress.subject === "english" && progress.grade < 3) progress.subject = "math";
  persistProgress();
  renderDashboard();
});

subjectSelect.addEventListener("change", () => {
  progress.subject = subjectSelect.value;
  if (progress.subject === "english" && progress.grade < 3) progress.grade = 3;
  persistProgress();
  renderDashboard();
});

parentButton.addEventListener("click", renderParentReport);

homeLink.addEventListener("click", (event) => {
  event.preventDefault();
  renderDashboard();
});

lessonView.addEventListener("click", handleEnglishSpeechClick);

learnerButton?.addEventListener("click", showLearnerPanel);
learnerDialog?.addEventListener("close", () => {
  updateMultiplicationTimer();
  learnerButton.focus({ preventScroll: true });
});
learnerDialog?.addEventListener("click", event => {
  const button = event.target.closest("[data-learner-action], [data-learner-close]");
  if (button?.hasAttribute("data-learner-close")) {
    learnerDialog.close();
    return;
  }
  if (!button) return;

  const action = button.dataset.learnerAction;
  if (action === "switch") {
    saveActiveProfile(button.dataset.learnerId);
    renderLearnerDialog();
  } else if (action === "confirm-delete") {
    const deleteInput = learnerDialogBody.querySelector("#learner-delete-name");
    if (!deleteInput || deleteInput.value.trim() !== activeLearner().name) {
      const error = learnerDialogBody.querySelector("#learner-delete-error");
      if (error) error.textContent = "Der Name stimmt nicht mit dem Profil überein.";
      return;
    }
    learnerData.learners = learnerData.learners.filter(item => item.id !== activeLearner().id);
    if (!learnerData.learners.length) {
      learnerData.learners.push({ id: "learner-default", name: "Mein Profil", stats: {}, progress: normalizeProfileProgress(), coinsEarned: 0, coins: 0, progressMigratedV1: true, coinsMigratedV1: true });
    }
    saveActiveProfile(learnerData.learners[0].id);
    renderLearnerDialog();
  } else {
    renderLearnerDialog(action);
  }
});
learnerDialog?.addEventListener("submit", event => {
  const form = event.target;
  if (form.id !== "learner-name-form") return;
  event.preventDefault();

  const input = form.elements.name;
  const name = input.value.trim();
  const renaming = form.dataset.mode === "rename";
  const profile = activeLearner();
  const duplicate = learnerData.learners.some(item =>
    (!renaming || item.id !== profile.id) && item.name.toLocaleLowerCase("de-DE") === name.toLocaleLowerCase("de-DE")
  );

  if (!name || duplicate) {
    form.querySelector(".learner-dialog-error").textContent = name ? "Für diesen Namen gibt es schon ein Profil." : "Gib einen Namen ein.";
    input.setAttribute("aria-invalid", "true");
    input.focus();
    return;
  }

  if (renaming) {
    profile.name = name;
    saveLearners();
  } else {
    const id = `learner-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    learnerData.learners.push({ id, name, stats: {}, progress: normalizeProfileProgress(), coinsEarned: 0, coins: 0, progressMigratedV1: true, coinsMigratedV1: true });
    saveActiveProfile(id);
  }
  renderLearnerDialog();
});
updateProfileButton();
renderDashboard();

function getCoinBalance() {
  // Der Stand ist unbekannt, wenn der maßgebliche Schlüssel nicht lesbar ist;
  // dann zeigt die Ansicht keinen Ersatzwert an.
  const balance = LernCoins.readBalance();
  if (balance !== null) {
    if (activeLearner().coins !== balance) {
      activeLearner().coins = balance;
      saveLearners();
    }
    return balance;
  }
  if (coinCount) {
    coinCount.textContent = "—";
  }
  reportStorageFailure("Dein Münzestand konnte nicht aus dem Browserspeicher geladen werden. Die Münzen und Freischaltungen sind möglicherweise nicht verfügbar.");
  return null;
}
