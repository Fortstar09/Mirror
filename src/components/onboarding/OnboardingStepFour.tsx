import { pad } from "@/components/profile/timeUtils";
import { brand, onBrand } from "@/constants/theme";
import {
  ITEM_HEIGHT,
  TimeWheel,
  WHEEL_HEIGHT,
} from "@/components/profile/TimeWheel";
import { onboardingAtom } from "@/store/onboarding";
import { useAtom } from "jotai";
import { useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

type Props = { onContinue: () => void; onPrevious: () => void };

// 12 first, like an alarm clock: 12, 1, 2 ... 11
const HOURS = Array.from({ length: 12 }, (_, i) => String(i === 0 ? 12 : i));
const MINUTES = Array.from({ length: 60 }, (_, i) => pad(i));
const PERIODS = ["AM", "PM"];

export default function OnboardingStepFour({ onContinue, onPrevious }: Props) {
  const [onboarding, setOnboarding] = useAtom(onboardingAtom);

  const stored = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(
    onboarding.dailyReminderTime,
  );
  const storedHour24 = stored ? Number(stored[1]) : 9;

  // Wheel positions: hour index 0-11 (0 = "12"), minute 0-59, period 0 = AM / 1 = PM
  const [hourIndex, setHourIndex] = useState(storedHour24 % 12);
  const [minute, setMinute] = useState(stored ? Number(stored[2]) : 0);
  const [periodIndex, setPeriodIndex] = useState(storedHour24 >= 12 ? 1 : 0);

  const next = () => {
    const hour24 = hourIndex + (periodIndex === 1 ? 12 : 0);
    setOnboarding({
      ...onboarding,
      dailyReminderTime: `${pad(hour24)}:${pad(minute)}`,
    });
    onContinue();
  };

  return (
    <View style={styles.screen}>
      <View style={styles.content}>
        <Text style={styles.heading}>Choose your reminder time.</Text>
        <Text style={styles.description}>
          We'll nudge you once a day to check in.
        </Text>

        <View style={styles.picker}>
          {/* Highlight band behind the selected row */}
          <View pointerEvents="none" style={styles.band} />
          <TimeWheel
            labels={HOURS}
            initialIndex={hourIndex}
            onChange={setHourIndex}
            loop
            width={80}
          />
          <View style={styles.colonWrap}>
            <Text style={styles.colon}>:</Text>
          </View>
          <TimeWheel
            labels={MINUTES}
            initialIndex={minute}
            onChange={setMinute}
            loop
            width={80}
          />
          <TimeWheel
            labels={PERIODS}
            initialIndex={periodIndex}
            onChange={setPeriodIndex}
            width={80}
          />
        </View>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity onPress={onPrevious} style={styles.previous}>
          <Text style={styles.previousText}>Previous</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={next} style={styles.next}>
          <Text style={styles.nextText}>Next</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: 30, paddingBottom: 35 },
  content: { flex: 1, justifyContent: "center" },
  heading: {
    fontFamily: "ClashDisplay",
    fontWeight: "600",
    fontSize: 38,
    lineHeight: 45,
    color: "#010101",
  },
  description: {
    fontFamily: "ClashDisplay",
    fontSize: 17,
    lineHeight: 25,
    color: "#382514",
    marginTop: 12,
  },
  picker: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "flex-start",
    height: WHEEL_HEIGHT,
    marginTop: 32,
    borderRadius: 35,
    overflow: "hidden",
    backgroundColor: "rgba(255,255,255,0.22)",
  },
  band: {
    position: "absolute",
    top: ITEM_HEIGHT * 2,
    left: 10,
    right: 10,
    height: ITEM_HEIGHT,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.42)",
  },
  colonWrap: {
    height: WHEEL_HEIGHT,
    width: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  colon: {
    fontFamily: "ClashDisplay",
    fontSize: 32,
    color: "#010101",
    paddingBottom: 4,
  },
  actions: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  previous: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    backgroundColor: "#FFFFFF",
    borderRadius: 40,
  },
  previousText: { fontFamily: "ClashDisplay", fontSize: 16, color: "#010101" },
  next: {
    paddingVertical: 12,
    paddingHorizontal: 28,
    backgroundColor: brand,
    borderWidth: 1,
    borderColor: onBrand,
    borderRadius: 40,
  },
  nextText: { fontFamily: "ClashDisplay", fontSize: 16, color: onBrand },
});
