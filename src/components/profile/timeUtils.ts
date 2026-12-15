import type { OnboardingData } from "@/store/onboarding";

/** hour is 0-23 */
export type TimeParts = { hour: number; minute: number };

export const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Turns whatever `dailyReminderTime` holds into { hour, minute }.
 * Handles "08:30", "8:30 PM", ISO strings, Date objects and { hour, minute }.
 * If your format is something else, adjust this function.
 */
export function parseReminder(value: unknown): TimeParts | null {
  if (value == null || value === "") return null;

  if (value instanceof Date && !isNaN(value.getTime())) {
    return { hour: value.getHours(), minute: value.getMinutes() };
  }

  if (typeof value === "string") {
    if (value.includes("T")) {
      const d = new Date(value);
      if (!isNaN(d.getTime())) {
        return { hour: d.getHours(), minute: d.getMinutes() };
      }
    }
    const m = value.match(/(\d{1,2}):(\d{2})\s*(am|pm)?/i);
    if (m) {
      let hour = Number(m[1]);
      const minute = Number(m[2]);
      const meridiem = m[3]?.toLowerCase();
      if (meridiem === "pm" && hour < 12) hour += 12;
      if (meridiem === "am" && hour === 12) hour = 0;
      if (hour < 24 && minute < 60) return { hour, minute };
    }
    return null;
  }

  if (typeof value === "object") {
    const v = value as { hour?: unknown; minute?: unknown };
    if (typeof v.hour === "number" && typeof v.minute === "number") {
      return { hour: v.hour, minute: v.minute };
    }
  }
  return null;
}

/**
 * Turns { hour, minute } back into the shape stored in `dailyReminderTime`.
 * Currently writes "HH:mm". Change this if your onboarding stores something else.
 */
export function toReminderValue(
  t: TimeParts,
): OnboardingData["dailyReminderTime"] {
  return `${pad(t.hour)}:${pad(t.minute)}` as unknown as OnboardingData["dailyReminderTime"];
}

export function formatTime(t: TimeParts, is24: boolean): string {
  if (is24) return `${pad(t.hour)}:${pad(t.minute)}`;
  const h12 = t.hour % 12 === 0 ? 12 : t.hour % 12;
  return `${h12}:${pad(t.minute)} ${t.hour >= 12 ? "PM" : "AM"}`;
}

/** "in 8 hr 15 min", like the Android alarm picker's hint. */
export function timeUntil(t: TimeParts): string {
  const now = new Date();
  let diff = t.hour * 60 + t.minute - (now.getHours() * 60 + now.getMinutes());
  if (diff <= 0) diff += 24 * 60;
  const h = Math.floor(diff / 60);
  const m = diff % 60;
  if (h === 0) return `in ${m} min`;
  if (m === 0) return `in ${h} hr`;
  return `in ${h} hr ${m} min`;
}
