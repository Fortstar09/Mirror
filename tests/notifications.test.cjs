const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");
const ts = require("typescript");

const source = fs.readFileSync(path.join(__dirname, "../src/service/notifications.ts"), "utf8");
const code = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
}).outputText;

function setup(os = "android") {
  const calls = [];
  const scheduled = new Map([["unrelated", { identifier: "unrelated" }]]);
  let time = "08:30";
  let permission = { granted: false, canAskAgain: true };
  let requestedPermission = { granted: true, canAskAgain: true };
  let importance = 5;
  let retain = true;
  const notifications = {
    AndroidImportance: { DEFAULT: 5, NONE: 2 },
    IosAuthorizationStatus: { AUTHORIZED: 2, PROVISIONAL: 3, EPHEMERAL: 4 },
    SchedulableTriggerInputTypes: { DAILY: "daily" },
    setNotificationHandler(handler) { calls.push("handler"); notifications.handler = handler; },
    async setNotificationChannelAsync() { calls.push("channel"); },
    async getPermissionsAsync() { calls.push("getPermission"); return permission; },
    async requestPermissionsAsync() { calls.push("requestPermission"); return requestedPermission; },
    async getNotificationChannelAsync() { calls.push("getChannel"); return { importance }; },
    async scheduleNotificationAsync(request) {
      calls.push("schedule");
      if (retain) scheduled.set(request.identifier, request);
      return request.identifier;
    },
    async getAllScheduledNotificationsAsync() { return [...scheduled.values()]; },
    async cancelScheduledNotificationAsync(id) { calls.push(`cancel:${id}`); scheduled.delete(id); },
  };
  const exports = {};
  vm.runInNewContext(code, {
    exports,
    require(name) {
      if (name === "expo-notifications") return notifications;
      if (name === "react-native") return { Platform: { OS: os } };
      if (name === "@/store/storage") {
        return { getLocalDatabase: async () => ({ profile: { dailyReminderTime: time } }) };
      }
      throw new Error(`Unexpected import: ${name}`);
    },
  });
  return {
    service: exports,
    calls,
    scheduled,
    notifications,
    setTime(value) { time = value; },
    setPermission(value) { permission = value; },
    setRequestedPermission(value) { requestedPermission = value; },
    setImportance(value) { importance = value; },
    setRetain(value) { retain = value; },
  };
}

test("creates the Android channel before permission and replaces only the daily reminder", async () => {
  const state = setup();
  assert.equal(await state.service.syncDailyReminder(true), "scheduled");
  assert(state.calls.indexOf("channel") < state.calls.indexOf("requestPermission"));
  const first = state.scheduled.get("mirror-daily-reminder");
  assert.equal(first.trigger.type, "daily");
  assert.equal(first.trigger.hour, 8);
  assert.equal(first.trigger.minute, 30);
  assert.equal(first.trigger.channelId, "daily-reminder");
  assert.equal((await state.notifications.handler.handleNotification()).shouldPlaySound, true);

  state.setTime("21:45");
  state.setPermission({ granted: true, canAskAgain: true });
  assert.equal(await state.service.syncDailyReminder(), "scheduled");
  assert.equal(state.scheduled.get("mirror-daily-reminder").trigger.hour, 21);
  assert.equal(state.scheduled.get("mirror-daily-reminder").trigger.minute, 45);
  assert.equal(state.scheduled.size, 2);
  assert(state.scheduled.has("unrelated"));
});

test("handles denied permission without cancelling other notifications", async () => {
  const state = setup();
  state.scheduled.set("mirror-daily-reminder", { identifier: "mirror-daily-reminder" });
  state.setRequestedPermission({ granted: false, canAskAgain: false });
  assert.equal(await state.service.syncDailyReminder(true), "permission-denied");
  assert.equal(state.scheduled.has("mirror-daily-reminder"), false);
  assert.equal(state.scheduled.has("unrelated"), true);
});

test("does not prompt or remove an existing reminder during passive reconciliation", async () => {
  const state = setup();
  state.scheduled.set("mirror-daily-reminder", { identifier: "mirror-daily-reminder" });
  assert.equal(await state.service.syncDailyReminder(), "permission-denied");
  assert(!state.calls.includes("requestPermission"));
  assert(state.scheduled.has("mirror-daily-reminder"));
});

test("accepts provisional iOS authorization and reports disabled Android channels", async () => {
  const ios = setup("ios");
  ios.setPermission({ granted: false, canAskAgain: false, ios: { status: 3 } });
  assert.equal(await ios.service.syncDailyReminder(), "scheduled");
  assert(!ios.calls.includes("channel"));

  const android = setup();
  android.setPermission({ granted: true, canAskAgain: true });
  android.setImportance(2);
  assert.equal(await android.service.syncDailyReminder(), "channel-disabled");
  assert(android.scheduled.has("mirror-daily-reminder"));
});

test("reports unsupported platforms and scheduling failures", async () => {
  const web = setup("web");
  assert.equal(await web.service.syncDailyReminder(true), "unsupported");
  assert.equal(web.calls.length, 0);

  const android = setup();
  android.setPermission({ granted: true, canAskAgain: true });
  android.setRetain(false);
  await assert.rejects(android.service.syncDailyReminder(), /did not retain/);
  android.setTime("25:00");
  await assert.rejects(android.service.syncDailyReminder(), /invalid/);
  android.setTime("10:15");
  android.notifications.scheduleNotificationAsync = async () => { throw new Error("Scheduling failed"); };
  await assert.rejects(android.service.syncDailyReminder(), /Scheduling failed/);
});

test("serializes concurrent requests and reads the latest saved time", async () => {
  const state = setup();
  state.setPermission({ granted: true, canAskAgain: true });
  let release;
  const wait = new Promise((resolve) => { release = resolve; });
  const getPermission = state.notifications.getPermissionsAsync;
  let first = true;
  state.notifications.getPermissionsAsync = async () => {
    if (first) {
      first = false;
      await wait;
    }
    return getPermission();
  };
  const initial = state.service.syncDailyReminder();
  await new Promise((resolve) => setImmediate(resolve));
  state.setTime("18:20");
  const next = state.service.syncDailyReminder();
  release();
  await Promise.all([initial, next]);
  assert.equal(state.scheduled.get("mirror-daily-reminder").trigger.hour, 18);
  assert.equal(state.scheduled.get("mirror-daily-reminder").trigger.minute, 20);
});
