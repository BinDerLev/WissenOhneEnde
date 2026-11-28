// Gemeinsames Münzmodul für Lern-App und GameHub. Maßgebliche Quelle für den
// Stand ist gamehub-plays-left; gamehub-coin-balance liefert nur den
// Ausgangsstand für die Migration, wenn der maßgebliche Schlüssel fehlt oder
// einen ungültigen Wert enthält. Abgeleitete alte Schlüssel bleiben bestmöglich
// konsistent, ohne eine bereits gespeicherte Buchung zurücknehmen zu können.
(function (global) {
  "use strict";

  const BALANCE_KEY = "gamehub-coin-balance";
  const PLAYS_LEFT_KEY = "gamehub-plays-left";
  const UNLOCKED_KEY = "gamehub-lern-app-unlocked";

  function storage() {
    return globalThis.localStorage;
  }

  // Nur vollständige, nichtnegative sichere Ganzzahlen zählen. Ein
  // gespeichertes 0 ist gültig; "3abc", "2.5" und negative Zahlen nicht.
  function parseBalance(raw) {
    if (typeof raw !== "string" || !/^\d+$/.test(raw)) return null;
    const value = Number(raw);
    return Number.isSafeInteger(value) ? value : null;
  }

  // Liefert den Stand oder null, wenn er unbekannt ist: Nach einem
  // Lesezugriffsfehler auf dem maßgeblichen Schlüssel darf kein
  // möglicherweise veralteter Ersatzwert gelesen werden.
  function readBalance() {
    let rawPlaysLeft;
    try {
      rawPlaysLeft = storage().getItem(PLAYS_LEFT_KEY);
    } catch (error) {
      return null;
    }
    const playsLeft = parseBalance(rawPlaysLeft);
    if (playsLeft !== null) return playsLeft;
    let rawBalance;
    try {
      rawBalance = storage().getItem(BALANCE_KEY);
    } catch (error) {
      return null;
    }
    const balance = parseBalance(rawBalance);
    return balance !== null ? balance : 0;
  }

  // Schreibt zuerst den maßgeblichen Stand. Schlägt das fehl, bricht die
  // Buchung vor weiteren Schreibzugriffen ab. Danach bleiben die
  // abgeleiteten Kompatibilitätsschlüssel bestmöglich aktuell; ihr Fehler
  // lässt die bereits gespeicherte Buchung bestehen.
  function writeBalance(balance) {
    if (!Number.isSafeInteger(balance) || balance < 0) {
      return { ok: false, failedKeys: [PLAYS_LEFT_KEY], balance: null };
    }
    try {
      storage().setItem(PLAYS_LEFT_KEY, String(balance));
    } catch (error) {
      return { ok: false, failedKeys: [PLAYS_LEFT_KEY], balance };
    }
    const failedKeys = [];
    [[BALANCE_KEY, String(balance)], [UNLOCKED_KEY, String(balance > 0)]].forEach(([key, value]) => {
      try {
        storage().setItem(key, value);
      } catch (error) {
        failedKeys.push(key);
      }
    });
    return { ok: true, failedKeys, balance };
  }

  // Vergibt genau eine Münze für einen abgeschlossenen Lernabschnitt.
  function awardCoin() {
    const current = readBalance();
    if (current === null) return { ok: false, balance: null, reason: "unknown" };
    const result = writeBalance(current + 1);
    return { ok: result.ok, balance: result.ok ? current + 1 : null };
  }

  // Zieht genau eine Münze für einen Spielstart ab. Der Stand wird beim
  // Klick erneut berechnet, weil er sich seit dem Rendern geändert haben kann.
  function spendCoin() {
    const current = readBalance();
    if (current === null) return { ok: false, balance: null, reason: "unknown" };
    if (current <= 0) return { ok: false, balance: current, reason: "empty" };
    const result = writeBalance(current - 1);
    return { ok: result.ok, balance: result.ok ? current - 1 : null };
  }

  // Entscheidung zur Freischaltung stets aus demselben Stand wie die Anzeige.
  function isUnlocked() {
    const balance = readBalance();
    return balance !== null && balance > 0;
  }

  // Sperrt die Plattenschaft über den abgeleiteten Kompatibilitätsschlüssel,
  // ohne den maßgeblichen Stand zu ändern; sein Fehler bleibt folgenlos.
  function lockPlatform() {
    try {
      storage().setItem(UNLOCKED_KEY, "false");
    } catch (error) {}
  }

  global.LernCoins = { readBalance, writeBalance, awardCoin, spendCoin, isUnlocked, lockPlatform };
})(globalThis);
