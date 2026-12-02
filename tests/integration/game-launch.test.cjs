const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const root = path.resolve(__dirname, "../..");
const balanceKey = "gamehub-plays-left";
const progressKey = "gamehub-progress-v1";
const sources = ["shared/coins.js", "gamehub/game-launch.js"].map(file => ({
    filename: file,
    code: fs.readFileSync(path.join(root, file), "utf8")
}));

function setup({ initial = {}, blockedKey } = {}) {
    const values = new Map(Object.entries(initial));
    const reads = [];
    const writes = [];
    const context = vm.createContext({
        console: { warn() {} },
        localStorage: {
            getItem(key) {
                reads.push(key);
                return values.get(key) ?? null;
            },
            setItem(key, value) {
                writes.push(key);
                if (key === blockedKey) throw new Error("Storage write denied");
                values.set(key, value);
            }
        }
    });
    for (const { filename, code } of sources) vm.runInContext(code, context, { filename });

    const ids = new Set(["snake", "memory"]);
    const launch = context.GameLaunch.create({
        coins: context.LernCoins,
        gameCount: ids.size,
        normalizeGameKey(key) {
            return ids.has(key) ? key : null;
        }
    });
    return { launch, values, reads, writes };
}

test("the last coin admits the launch and updates history using a single balance read", () => {
    const { launch, values, reads, writes } = setup({
        initial: {
            [balanceKey]: "1",
            [progressKey]: JSON.stringify({
                totalPlays: 3,
                games: {
                    snake: { count: 2, lastPlayed: "2026-01-02T00:00:00.000Z" },
                    memory: { count: 1, lastPlayed: "2026-01-03T00:00:00.000Z" }
                },
                recent: ["memory", "snake"]
            })
        }
    });

    const result = launch.start("snake");
    assert.equal(result.ok, true);
    assert.equal(result.balance, 0);
    assert.equal(values.get(balanceKey), "0");
    assert.equal(reads.filter(key => key === balanceKey).length, 1);
    assert.equal(writes[0], balanceKey);
    const history = JSON.parse(values.get(progressKey));
    assert.equal(history.totalPlays, 4);
    assert.equal(history.games.snake.count, 3);
    assert.deepEqual(history.recent, ["snake", "memory"]);
});

test("a refused coin write denies the launch and preserves history", () => {
    const savedHistory = JSON.stringify({ totalPlays: 1, games: {}, recent: ["memory"] });
    const { launch, values, writes } = setup({
        initial: { [balanceKey]: "1", [progressKey]: savedHistory },
        blockedKey: balanceKey
    });

    const result = launch.start("snake");
    assert.equal(result.ok, false);
    assert.equal(values.get(balanceKey), "1");
    assert.equal(values.get(progressKey), savedHistory);
    assert.equal(launch.progress.totalPlays, 1);
    assert.equal(writes.includes(progressKey), false);
});

test("an unavailable history store still admits a successfully paid launch", () => {
    const { launch, values } = setup({
        initial: { [balanceKey]: "1" },
        blockedKey: progressKey
    });

    const result = launch.start("snake");
    assert.equal(result.ok, true);
    assert.equal(result.balance, 0);
    assert.equal(values.get(balanceKey), "0");
    assert.equal(launch.progress.totalPlays, 1);
});

test("an unknown game leaves the coin and history untouched", () => {
    const { launch, values, writes } = setup({ initial: { [balanceKey]: "1" } });

    const result = launch.start("missing");
    assert.equal(result.ok, false);
    assert.equal(result.reason, "unknown-game");
    assert.equal(values.get(balanceKey), "1");
    assert.deepEqual(writes, []);
});
