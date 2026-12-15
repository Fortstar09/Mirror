const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");
const ts = require("typescript");

const source = fs.readFileSync(path.join(__dirname, "../src/store/storage.ts"), "utf8");
const code = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
}).outputText;

const onboarding = {
  oldHabits: ["Read", "Walk", "Sleep"],
  newHabits: ["Run", "Write", "Stretch"],
  dailyReminderTime: "08:30",
};

function setup(initial = {}) {
  const saved = new Map(Object.entries(initial));
  let time = new Date(2026, 0, 10, 12).getTime();
  let failWrite = false;
  class Clock extends Date {
    constructor(...args) {
      super(...(args.length ? args : [time]));
    }
    static now() {
      return time;
    }
  }
  const storage = {
    async getItem(key) { return saved.get(key) ?? null; },
    async multiGet(keys) { return keys.map((key) => [key, saved.get(key) ?? null]); },
    async setItem(key, value) {
      if (failWrite) throw new Error("storage unavailable");
      saved.set(key, value);
    },
  };
  const exports = {};
  vm.runInNewContext(code, {
    exports,
    require(name) {
      assert.equal(name, "@react-native-async-storage/async-storage");
      return { __esModule: true, default: storage };
    },
    Date: Clock,
    Math,
  });
  return {
    db: exports,
    saved,
    advance(days) { time += days * 24 * 60 * 60 * 1000; },
    setWriteFailure(value) { failWrite = value; },
  };
}

test("migrates legacy habits, profile and completed history without losing IDs", async () => {
  const records = {
    "2026-01-09": {
      date: "2026-01-09",
      finalized: false,
      habits: [{ id: "old-0", title: "Read", type: "old", done: true }],
    },
  };
  const { db, saved } = setup({
    "user-onboarding": JSON.stringify(onboarding),
    "habit-daily-records-v1": JSON.stringify(records),
    "profile:avatarUri": "blob:4",
  });
  const dashboard = await db.getDashboard();
  const migrated = await db.getLocalDatabase();
  assert.equal(migrated.profile.avatarUri, "blob:4");
  assert.equal(migrated.profile.dailyReminderTime, "08:30");
  assert.equal(migrated.habits.length, 6);
  assert.equal(migrated.habits[0].created_at, null);
  assert.equal(dashboard.records["2026-01-09"].habits[0].id, migrated.habits[0].id);
  assert.equal(dashboard.records["2026-01-09"].habits[0].done, true);
  assert.equal(dashboard.records["2026-01-09"].finalized, true);
  assert.equal(dashboard.records["2026-01-10"].habits.length, 6);
  assert.equal(saved.get("user-onboarding"), JSON.stringify(onboarding));
});

test("soft deletion and addition update today while preserving past snapshots", async () => {
  const { db, advance } = setup();
  await db.saveOnboardingData(onboarding);
  let dashboard = await db.getDashboard();
  const first = dashboard.records["2026-01-10"].habits[0];
  await db.setHabitDone("2026-01-10", first.id, true);
  advance(2);
  await db.deleteHabit(first.id);
  const added = await db.addHabit("Meditate");
  dashboard = await db.getDashboard();
  const stored = await db.getLocalDatabase();
  assert.equal(stored.habits.find((habit) => habit.id === first.id).active, false);
  assert.equal(stored.habits.find((habit) => habit.id === first.id).deleted_on, "2026-01-12");
  assert.equal(dashboard.records["2026-01-10"].habits.find((habit) => habit.id === first.id).done, true);
  assert.equal(dashboard.records["2026-01-11"].habits.some((habit) => habit.id === first.id), true);
  assert.equal(dashboard.records["2026-01-11"].habits.some((habit) => habit.id === added.id), false);
  assert.equal(dashboard.records["2026-01-12"].habits.some((habit) => habit.id === first.id), false);
  assert.equal(dashboard.records["2026-01-12"].habits.some((habit) => habit.id === added.id), true);
  await assert.rejects(db.setHabitDone("2026-01-10", first.id, false), /Past days/);
  await assert.rejects(db.setHabitDone("2026-01-12", first.id, false), /inactive habit/);
});

test("serializes concurrent profile and habit writes and rejects duplicates", async () => {
  const { db } = setup();
  await db.saveOnboardingData(onboarding);
  const [first, second] = await Promise.all([
    db.addHabit("Swim"),
    db.addHabit("Cycle"),
    db.updateProfile({ name: "  Alex  " }),
    db.updateProfile({ dailyReminderTime: "21:45" }),
    db.updateProfile({ avatarUri: "blob:3" }),
  ]);
  assert.notEqual(first.id, second.id);
  await assert.rejects(db.addHabit(" swim "), /already have/);
  const saved = await db.getLocalDatabase();
  assert.equal(saved.profile.name, "Alex");
  assert.equal(saved.profile.dailyReminderTime, "21:45");
  assert.equal(saved.profile.avatarUri, "blob:3");
  assert.equal(saved.habits.filter((habit) => habit.active).length, 8);
  const dashboard = await db.getDashboard();
  assert.equal(dashboard.records["2026-01-10"].habits.length, 8);
});

test("records missed days even if the app closes immediately after onboarding", async () => {
  const { db, advance } = setup();
  await db.saveOnboardingData(onboarding);
  advance(2);
  const added = await db.addHabit("Swim");
  const { records } = await db.getDashboard();
  assert.equal(records["2026-01-10"].finalized, true);
  assert.equal(records["2026-01-11"].habits.length, 6);
  assert.equal(records["2026-01-11"].habits.some((habit) => habit.id === added.id), false);
  assert.equal(records["2026-01-12"].habits.length, 7);
});

test("failed writes preserve the committed database and allow retry", async () => {
  const state = setup();
  await state.db.saveOnboardingData(onboarding);
  const before = state.saved.get("mirror:local-db:v1");
  state.setWriteFailure(true);
  await assert.rejects(state.db.addHabit("Swim"), /storage unavailable/);
  assert.equal(state.saved.get("mirror:local-db:v1"), before);
  state.setWriteFailure(false);
  await state.db.addHabit("Swim");
  assert.equal((await state.db.getLocalDatabase()).habits.length, 7);
});

test("migration failure and corrupt data never overwrite legacy data", async () => {
  const legacy = JSON.stringify(onboarding);
  const state = setup({ "user-onboarding": legacy });
  state.setWriteFailure(true);
  await assert.rejects(state.db.getLocalDatabase(), /storage unavailable/);
  assert.equal(state.saved.get("user-onboarding"), legacy);
  assert.equal(state.saved.has("mirror:local-db:v1"), false);
  state.setWriteFailure(false);
  assert.equal((await state.db.getLocalDatabase()).habits.length, 6);
  state.saved.set("mirror:local-db:v1", "{invalid");
  await assert.rejects(state.db.getLocalDatabase(), /invalid/);
  assert.equal(state.saved.get("mirror:local-db:v1"), "{invalid");
});
