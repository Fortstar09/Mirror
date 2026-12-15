import { atom } from "jotai";

export type OnboardingData = {
  oldHabits: string[];
  newHabits: string[];
  dailyReminderTime: string;
};

const initialOnboardingData: OnboardingData = {
  oldHabits: ["", "", ""],
  newHabits: ["", "", ""],
  dailyReminderTime: "",
};

export const onboardingAtom = atom<OnboardingData>(initialOnboardingData);
