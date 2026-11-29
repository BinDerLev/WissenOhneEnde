(function (global) {
    'use strict';

    const progressStorageKey = 'gamehub-progress-v1';

    function latestTimestamp(first, second) {
        if (!first) return second;
        if (!second) return first;
        return Date.parse(second) > Date.parse(first) ? second : first;
    }

    function readProgress(normalizeGameKey, gameCount) {
        const emptyProgress = { totalPlays: 0, games: {}, recent: [] };
        let raw;
        try {
            raw = global.localStorage.getItem(progressStorageKey);
        } catch (error) {
            return emptyProgress;
        }
        if (!raw) return emptyProgress;

        try {
            const parsed = JSON.parse(raw);
            if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
                throw new Error('Ungültiges Fortschrittsformat');
            }
            const games = {};
            Object.entries(parsed.games && typeof parsed.games === 'object' ? parsed.games : {}).forEach(([key, value]) => {
                const id = normalizeGameKey(key);
                if (!id || !value || typeof value !== 'object') return;
                const count = Number(value.count);
                if (!Number.isFinite(count) || count < 0) return;
                const lastPlayed = typeof value.lastPlayed === 'string' && Number.isFinite(Date.parse(value.lastPlayed))
                    ? value.lastPlayed
                    : '';
                // Alte Pfade und neue IDs können dasselbe Spiel beschreiben.
                const existing = games[id];
                games[id] = {
                    count: Math.max(existing ? existing.count : 0, Math.floor(count)),
                    lastPlayed: latestTimestamp(existing ? existing.lastPlayed : '', lastPlayed)
                };
            });
            const recent = Array.isArray(parsed.recent)
                ? [...new Set(parsed.recent.map(normalizeGameKey).filter(Boolean))].slice(0, gameCount)
                : [];
            const totalPlays = Number(parsed.totalPlays);
            return {
                totalPlays: Number.isFinite(totalPlays) && totalPlays >= 0 ? Math.floor(totalPlays) : 0,
                games,
                recent
            };
        } catch (error) {
            console.warn('GameHub-Fortschritt konnte nicht gelesen werden; Standardwerte werden verwendet.', error);
            return emptyProgress;
        }
    }

    function create({ coins, normalizeGameKey, gameCount }) {
        const progress = readProgress(normalizeGameKey, gameCount);

        function start(gameKey) {
            const id = normalizeGameKey(gameKey);
            if (!id) return { ok: false, balance: null, reason: 'unknown-game' };

            const result = coins.spendCoin();
            if (!result.ok) {
                coins.lockPlatform();
                return result;
            }

            const current = progress.games[id];
            progress.games[id] = { count: (current?.count || 0) + 1, lastPlayed: new Date().toISOString() };
            progress.totalPlays += 1;
            progress.recent = [id, ...progress.recent.filter(item => item !== id)].slice(0, gameCount);
            try {
                global.localStorage.setItem(progressStorageKey, JSON.stringify(progress));
            } catch (error) {
                console.warn('GameHub-Fortschritt konnte nicht gespeichert werden.', error);
            }
            return result;
        }

        return { start, progress };
    }

    global.GameLaunch = { create };
})(globalThis);
