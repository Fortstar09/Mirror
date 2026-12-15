import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import type { OnboardingData } from "@/store/onboarding";
import { brand, onBrand } from "@/constants/theme";

type Props = {
  data: OnboardingData;
  onPrevious: () => void;
  onComplete: () => void;
  saving: boolean;
};
export function formatReminder(value: string) {
  const [hours, minutes] = value.split(":").map(Number);
  return `${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${hours >= 12 ? "PM" : "AM"}`;
}
export default function OnboardingReview({
  data,
  onPrevious,
  onComplete,
  saving,
}: Props) {
  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.heading}>Your habits, all set.</Text>
        <Text style={styles.subtitle}>
          Take a look at your daily routine before you begin.
        </Text>
        <View style={styles.card}>
          <Text style={styles.category}>YOUR 3 OLD HABITS</Text>
          {data.oldHabits.map((habit, i) => (
            <Text key={i} style={styles.habit}>
              {i + 1}. {habit}
            </Text>
          ))}
        </View>
        <View style={styles.card}>
          <Text style={styles.category}>YOUR 3 NEW HABITS</Text>
          {data.newHabits.map((habit, i) => (
            <Text key={i} style={styles.habit}>
              {i + 1}. {habit}
            </Text>
          ))}
        </View>
        <View style={styles.card}>
          <Text style={styles.category}>DAILY REMINDER</Text>
          <Text style={styles.time}>
            {formatReminder(data.dailyReminderTime)}
          </Text>
          <Text style={styles.note}>
            On your phone, you can allow notifications to receive a daily
            reminder at this time.
          </Text>
        </View>
        <Text style={styles.note}>
          You can manage your habits in your profile. Each day&apos;s results
          become read-only after that day ends.
        </Text>
      </ScrollView>
      <View style={styles.actions}>
        <TouchableOpacity
          onPress={onPrevious}
          style={styles.previous}
          disabled={saving}
        >
          <Text style={styles.previousText}>Previous</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={onComplete}
          style={styles.next}
          disabled={saving}
        >
          <Text style={styles.nextText}>
            {saving ? "Saving…" : "Complete onboarding"}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
const styles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: 30, paddingBottom: 35 },
  content: { paddingTop: 38, paddingBottom: 25 },
  heading: {
    fontFamily: "ClashDisplay",
    fontSize: 34,
    fontWeight: "600",
    color: "#010101",
  },
  subtitle: {
    fontFamily: "ClashDisplay",
    fontSize: 17,
    lineHeight: 24,
    marginTop: 10,
    marginBottom: 25,
    color: "#292929",
  },
  card: {
    backgroundColor: "rgba(255,255,255,0.85)",
    padding: 20,
    borderRadius: 25,
    marginBottom: 14,
  },
  category: {
    fontFamily: "ClashDisplay",
    fontSize: 13,
    letterSpacing: 1,
    marginBottom: 12,
    color: "#575757",
  },
  habit: {
    fontFamily: "ClashDisplay",
    fontSize: 20,
    paddingVertical: 6,
    color: "#010101",
  },
  time: {
    fontFamily: "ClashDisplay",
    fontWeight: "600",
    fontSize: 36,
    color: "#010101",
  },
  note: {
    fontFamily: "ClashDisplay",
    fontSize: 13,
    lineHeight: 20,
    color: "#4E4E4E",
    marginTop: 10,
  },
  actions: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  previous: {
    paddingVertical: 12,
    paddingHorizontal: 18,
    backgroundColor: "#FFFFFF",
    borderRadius: 40,
  },
  previousText: { fontFamily: "ClashDisplay", fontSize: 16, color: "#010101" },
  next: {
    paddingVertical: 12,
    paddingHorizontal: 18,
    backgroundColor: brand,
    borderWidth: 1,
    borderColor: onBrand,
    borderRadius: 40,
    flexShrink: 1,
  },
  nextText: { fontFamily: "ClashDisplay", fontSize: 15, color: onBrand },
});
