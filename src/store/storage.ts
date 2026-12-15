import AsyncStorage from "@react-native-async-storage/async-storage";
import type { OnboardingData } from "./onboarding";

const DATABASE_KEY = "mirror:local-db:v1";
const LEGACY_ONBOARDING_KEY = "user-onboarding";
const LEGACY_RECORDS_KEY = "habit-daily-records-v1";
const LEGACY_AVATAR_KEY = "profile:avatarUri";

export type HabitType = "old" | "new";
export type StoredHabit = {
  id: string;
  title: string;
  type: HabitType;
  active: boolean;
  created_at: string | null;
  updated_at: string | null;
  active_from: string;
  deleted_on: string | null;
};
export type UserProfile = {
  name: string;
  dailyReminderTime: string;
  avatarUri: string | null;
  updated_at: string | null;
};
export type HabitResult = {
  id: string;
  title: string;
  type: HabitType;
  done: boolean;
};
export type DayRecord = {
  date: string;
  habits: HabitResult[];
  finalized: boolean;
};
export type DailyRecords = Record<string, DayRecord>;
export type LocalDatabase = {
  version: 1;
  profile: UserProfile;
  habits: StoredHabit[];
  records: DailyRecords;
};

export const localDayKey = (date = new Date()) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

const validTime = (value: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const isHabitType = (value: unknown): value is HabitType =>
  value === "old" || value === "new";
const isStringOrNull = (value: unknown): value is string | null =>
  typeof value === "string" || value === null;
const isDayKey = (value: unknown): value is string =>
  typeof value === "string" &&
  /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  localDayKey(new Date(`${value}T12:00:00`)) === value;

function isRecords(value: unknown): value is DailyRecords {
  return (
    isObject(value) &&
    Object.entries(value).every(
      ([date, record]) =>
        isDayKey(date) &&
        isObject(record) &&
        record.date === date &&
        typeof record.finalized === "boolean" &&
        Array.isArray(record.habits) &&
        record.habits.every(
          (habit: unknown) =>
            isObject(habit) &&
            typeof habit.id === "string" &&
            typeof habit.title === "string" &&
            isHabitType(habit.type) &&
            typeof habit.done === "boolean",
        ),
    )
  );
}

function isDatabase(value: unknown): value is LocalDatabase {
  if (!isObject(value) || value.version !== 1 || !isObject(value.profile)) return false;
  const profile = value.profile;
  return (
    typeof profile.name === "string" && profile.name.trim().length > 0 &&
    typeof profile.dailyReminderTime === "string" &&
    validTime(profile.dailyReminderTime) &&
    isStringOrNull(profile.avatarUri) &&
    isStringOrNull(profile.updated_at) &&
    Array.isArray(value.habits) &&
    value.habits.every(
      (habit: unknown) =>
        isObject(habit) &&
        typeof habit.id === "string" &&
        typeof habit.title === "string" &&
        isHabitType(habit.type) &&
        typeof habit.active === "boolean" &&
        isStringOrNull(habit.created_at) &&
        isStringOrNull(habit.updated_at) &&
        isDayKey(habit.active_from) &&
        (habit.deleted_on === null || isDayKey(habit.deleted_on)) &&
        (habit.active ? habit.deleted_on === null : habit.deleted_on !== null),
    ) &&
    isRecords(value.records)
  );
}

function parseJson(text: string, label: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    throw new Error(`Unable to read ${label}. The saved data is invalid.`);
  }
}

function isOnboardingData(value: unknown): value is OnboardingData {
  return (
    isObject(value) &&
    Array.isArray(value.oldHabits) &&
    Array.isArray(value.newHabits) &&
    value.oldHabits.length === 3 &&
    value.newHabits.length === 3 &&
    [...value.oldHabits, ...value.newHabits].every(
      (habit) => typeof habit === "string" && habit.trim().length > 0,
    ) &&
    typeof value.dailyReminderTime === "string" &&
    validTime(value.dailyReminderTime)
  );
}

let writeQueue: Promise<unknown> = Promise.resolve();
function serialized<T>(work: () => Promise<T>): Promise<T> {
  const next = writeQueue.then(work, work);
  writeQueue = next.then(() => undefined, () => undefined);
  return next;
}

async function writeDatabase(database: LocalDatabase): Promise<void> {
  await AsyncStorage.setItem(DATABASE_KEY, JSON.stringify(database));
}

function newHabitId(habits: StoredHabit[]): string {
  const prefix = `habit-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
  let id = prefix;
  let suffix = 0;
  while (habits.some((habit) => habit.id === id)) id = `${prefix}-${++suffix}`;
  return id;
}

async function loadDatabase(): Promise<LocalDatabase | null> {
  const text = await AsyncStorage.getItem(DATABASE_KEY);
  if (text !== null) {
    const database = parseJson(text, "local database");
    if (!isDatabase(database)) throw new Error("The local database has an invalid or unsupported format.");
    return database;
  }

  const legacy = await AsyncStorage.multiGet([
    LEGACY_ONBOARDING_KEY,
    LEGACY_RECORDS_KEY,
    LEGACY_AVATAR_KEY,
  ]);
  const onboardingText = legacy[0][1];
  if (onboardingText === null) {
    if (legacy[1][1] !== null)
      throw new Error("Cannot migrate daily records without onboarding data.");
    return null;
  }
  const onboarding = parseJson(onboardingText, "onboarding data");
  if (!isOnboardingData(onboarding)) throw new Error("The saved onboarding data is invalid.");
  const records = legacy[1][1] === null ? {} : parseJson(legacy[1][1], "daily records");
  if (!isRecords(records)) throw new Error("The saved daily records are invalid.");

  // Legacy habits had no creation date; the first recorded day is the best
  // available lower bound for reconstructing missing historical days.
  const activeFrom = Object.keys(records).filter((date) => date <= localDayKey()).sort()[0] ?? localDayKey();
  const habits: StoredHabit[] = [];
  const legacyIds = new Map<string, string>();
  const addLegacyHabits = (titles: string[], type: HabitType) =>
    titles.forEach((title, index) => {
      const id = newHabitId(habits);
      legacyIds.set(`${type}-${index}`, id);
      habits.push({
        id, title: title.trim(), type, active: true,
        created_at: null, updated_at: null, active_from: activeFrom, deleted_on: null,
      });
    });
  addLegacyHabits(onboarding.oldHabits, "old");
  addLegacyHabits(onboarding.newHabits, "new");
  for (const record of Object.values(records)) {
    record.habits = record.habits.map((habit) => ({
      ...habit,
      id: legacyIds.get(habit.id) ?? habit.id,
    }));
  }
  const database: LocalDatabase = {
    version: 1,
    profile: {
      name: "User#3434",
      dailyReminderTime: onboarding.dailyReminderTime,
      avatarUri: legacy[2][1],
      updated_at: null,
    },
    habits,
    records,
  };
  await writeDatabase(database);
  return database;
}

async function requireDatabase(): Promise<LocalDatabase> {
  const database = await loadDatabase();
  if (!database) throw new Error("Complete onboarding first.");
  return database;
}

export const getLocalDatabase = () => serialized(loadDatabase);

export const saveOnboardingData = (data: OnboardingData) =>
  serialized(async () => {
    if (!isOnboardingData(data))
      throw new Error("Exactly three old habits, three new habits, and a reminder time are required.");
    if (await loadDatabase()) throw new Error("Onboarding has already been completed.");
    const now = new Date().toISOString();
    const today = localDayKey();
    const habits: StoredHabit[] = [];
    const addInitialHabits = (titles: string[], type: HabitType) =>
      titles.forEach((title) => {
        habits.push({
          id: newHabitId(habits), title: title.trim(), type, active: true,
          created_at: now, updated_at: now, active_from: today, deleted_on: null,
        });
      });
    addInitialHabits(data.oldHabits, "old");
    addInitialHabits(data.newHabits, "new");
    const avatarUri = await AsyncStorage.getItem(LEGACY_AVATAR_KEY);
    await writeDatabase({
      version: 1,
      profile: { name: "User#3434", dailyReminderTime: data.dailyReminderTime, avatarUri, updated_at: now },
      habits,
      records: { [today]: createRecord(today, habits) },
    });
  });

function createRecord(date: string, habits: StoredHabit[]): DayRecord {
  return {
    date,
    finalized: false,
    habits: habits
      .filter((habit) => habit.active_from <= date && (!habit.deleted_on || habit.deleted_on > date))
      .map(({ id, title, type }) => ({ id, title, type, done: false })),
  };
}

function prepare(database: LocalDatabase, today: string): void {
  const dates = Object.keys(database.records).filter((key) => key <= today).sort();
  if (dates.length) {
    const date = new Date(`${dates[0]}T12:00:00`);
    while (localDayKey(date) < today) {
      const key = localDayKey(date);
      if (!database.records[key]) database.records[key] = createRecord(key, database.habits);
      database.records[key].finalized = true;
      date.setDate(date.getDate() + 1);
    }
  }
  if (!database.records[today]) database.records[today] = createRecord(today, database.habits);
}

export const getDashboard = () =>
  serialized(async () => {
    const database = await loadDatabase();
    if (!database) return null;
    prepare(database, localDayKey());
    await writeDatabase(database);
    return { profile: database.profile, records: database.records };
  });

export const setHabitDone = (date: string, id: string, done: boolean) =>
  serialized(async () => {
    const database = await requireDatabase();
    const today = localDayKey();
    prepare(database, today);
    const record = database.records[date];
    if (date !== today || !record || record.finalized)
      throw new Error("Past days cannot be edited.");
    const habit = record.habits.find((item) => item.id === id);
    if (!habit || !database.habits.some((item) => item.id === id && item.active))
      throw new Error("Unknown or inactive habit.");
    habit.done = done;
    await writeDatabase(database);
    return database.records;
  });

export const addHabit = (title: string, type: HabitType = "new") =>
  serialized(async () => {
    const trimmed = title.trim();
    if (!trimmed || trimmed.length > 40 || !isHabitType(type)) throw new Error("Enter a valid habit.");
    const database = await requireDatabase();
    if (database.habits.some((habit) => habit.active && habit.title.toLowerCase() === trimmed.toLowerCase()))
      throw new Error("You already have this habit.");
    const today = localDayKey();
    prepare(database, today);
    const now = new Date().toISOString();
    const id = newHabitId(database.habits);
    const habit: StoredHabit = {
      id, title: trimmed, type, active: true, created_at: now, updated_at: now,
      active_from: today, deleted_on: null,
    };
    database.habits.push(habit);
    database.records[habit.active_from].habits.push({ id, title: trimmed, type, done: false });
    await writeDatabase(database);
    return habit;
  });

export const deleteHabit = (id: string) =>
  serialized(async () => {
    const database = await requireDatabase();
    const habit = database.habits.find((item) => item.id === id && item.active);
    if (!habit) throw new Error("Unknown or inactive habit.");
    const todayKey = localDayKey();
    prepare(database, todayKey);
    habit.active = false;
    habit.updated_at = new Date().toISOString();
    habit.deleted_on = todayKey;
    const today = database.records[habit.deleted_on];
    today.habits = today.habits.filter((item) => item.id !== id);
    await writeDatabase(database);
  });

export const updateProfile = (changes: Partial<Pick<UserProfile, "name" | "dailyReminderTime" | "avatarUri">>) =>
  serialized(async () => {
    if (changes.name !== undefined && (!changes.name.trim() || changes.name.trim().length > 40))
      throw new Error("Enter a name between 1 and 40 characters.");
    if (changes.dailyReminderTime !== undefined && !validTime(changes.dailyReminderTime))
      throw new Error("Enter a valid reminder time.");
    const database = await requireDatabase();
    const previous = database.profile;
    database.profile = {
      ...previous,
      ...changes,
      name: changes.name === undefined ? previous.name : changes.name.trim(),
      updated_at: new Date().toISOString(),
    };
    await writeDatabase(database);
    return { profile: database.profile, previous };
  });
