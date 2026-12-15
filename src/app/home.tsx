import HabitRow, { type Habit } from "@/components/home/HabitRow";
import QuoteModal from "@/components/home/QuoteModal";
import { blobAvatars } from "@/constants/avatars";
import { brand, brandText, ink } from "@/constants/theme";
import { syncDailyReminder, type ReminderStatus } from "@/service/notifications";
import {
  getDashboard,
  localDayKey,
  setHabitDone,
  type DailyRecords,
  type DayRecord,
  type UserProfile,
} from "@/store/storage";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  AppState,
  Image,
  LayoutAnimation,
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  UIManager,
  View,
} from "react-native";

// Needed for LayoutAnimation on the old Android architecture
if (
  Platform.OS === "android" &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const shortDays = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
const sameDay = (first: Date, second: Date) =>
  localDayKey(first) === localDayKey(second);
const formatMonth = (date: Date) =>
  date.toLocaleDateString("en-US", { month: "long", year: "numeric" });

export default function HomeScreen() {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [records, setRecords] = useState<DailyRecords>({});
  const [selected, setSelected] = useState(new Date());
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reminderStatus, setReminderStatus] = useState<ReminderStatus | null>(null);
  const [reminderError, setReminderError] = useState<string | null>(null);
  const [reminderBusy, setReminderBusy] = useState(false);
  const [updating, setUpdating] = useState<string | null>(null);
  const [quoteOpen, setQuoteOpen] = useState(false);
  const todayKey = localDayKey();
  const selectedKey = localDayKey(selected);
  const isToday = selectedKey === todayKey;
  const record: DayRecord | undefined = records[selectedKey];

  const refreshReminder = useCallback(async () => {
    try {
      setReminderStatus(await syncDailyReminder());
      setReminderError(null);
    } catch (error) {
      setReminderError(error instanceof Error ? error.message : "Please try again.");
    }
  }, []);

  const enableReminder = async () => {
    if (reminderBusy) return;
    setReminderBusy(true);
    try {
      const status = await syncDailyReminder(true);
      setReminderStatus(status);
      setReminderError(null);
      if (status === "permission-denied" || status === "channel-disabled") {
        Alert.alert(
          "Notifications are off",
          "Enable Mirror notifications and the daily reminder channel in device settings.",
          [
            { text: "Not now", style: "cancel" },
            {
              text: "Open settings",
              onPress: () => {
                void Linking.openSettings().catch((error: unknown) =>
                  Alert.alert(
                    "Unable to open settings",
                    error instanceof Error ? error.message : "Please open device settings manually.",
                  ),
                );
              },
            },
          ],
        );
      }
    } catch (error) {
      setReminderError(error instanceof Error ? error.message : "Please try again.");
    } finally {
      setReminderBusy(false);
    }
  };

  const refresh = useCallback(async () => {
    try {
      const saved = await getDashboard();
      if (!saved) {
        router.replace("/");
        return;
      }
      setProfile(saved.profile);
      setRecords(saved.records);
      setLoadError(null);
      void refreshReminder();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Please try again.";
      setLoadError(message);
      Alert.alert("Unable to load habits", message);
    } finally {
      setLoading(false);
    }
  }, [refreshReminder, router]);

  useFocusEffect(
    useCallback(() => {
      void refresh();
      // Refresh on focus and as the local date rolls over while the app is open.
      const ticker = setInterval(() => {
        if (localDayKey() !== todayKey) {
          void refresh();
        }
      }, 60_000);
      const subscription = AppState.addEventListener("change", (state) => {
        if (state === "active") void refreshReminder();
      });
      return () => {
        clearInterval(ticker);
        subscription.remove();
      };
    }, [refresh, refreshReminder, todayKey]),
  );

  const week = useMemo(() => {
    const start = new Date(
      selected.getFullYear(),
      selected.getMonth(),
      selected.getDate(),
    );
    start.setDate(start.getDate() - 3);
    return Array.from({ length: 7 }, (_, i) => {
      const date = new Date(start);
      date.setDate(start.getDate() + i);
      return date;
    });
  }, [selected]);

  const habits = useMemo<Habit[]>(() => record?.habits ?? [], [record]);

  // Not-done first, done last. Sort is stable, so original order is kept within each group.
  const sortedHabits = useMemo(
    () => [...habits].sort((a, b) => Number(a.done) - Number(b.done)),
    [habits],
  );

  const done = habits.filter((habit) => habit.done).length;
  const percent = habits.length ? Math.round((done / habits.length) * 100) : 0;
  const locked = !isToday || !!record?.finalized;

  const toggle = async (id: string, current: boolean) => {
    if (!profile || locked || updating) return;
    setUpdating(id);
    try {
      const next = await setHabitDone(selectedKey, id, !current);
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      setRecords(next);
    } catch (error) {
      Alert.alert(
        "Unable to update habit",
        error instanceof Error ? error.message : "Please try again.",
      );
    } finally {
      setUpdating(null);
    }
  };

  if (loading || (!profile && !loadError))
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={ink} />
      </View>
    );
  if (!profile)
    return (
      <View style={styles.loading}>
        <Text style={styles.loadError}>{loadError}</Text>
        <TouchableOpacity
          accessibilityRole="button"
          onPress={() => void refresh()}
        >
          <Text style={styles.retry}>Try again</Text>
        </TouchableOpacity>
      </View>
    );

  const blobAvatar = blobAvatars.find((item) => item.id === profile.avatarUri);

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.topBar}>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Profile"
            onPress={() => router.push("/profile")}
            style={styles.avatar}
          >
            {profile.avatarUri ? (
              <Image
                source={
                  blobAvatar ? blobAvatar.image : { uri: profile.avatarUri }
                }
                style={styles.avatarImage}
              />
            ) : (
              <Text style={styles.avatarLetter}>
                {profile.name.charAt(0).toUpperCase()}
              </Text>
            )}
          </TouchableOpacity>
          <View style={styles.topLabel}>
            <Text style={styles.welcome}>{profile.name}</Text>
            <Text style={styles.topSub}>Small steps, every day.</Text>
          </View>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Show today's quote"
            onPress={() => setQuoteOpen(true)}
            style={styles.countChip}
          >
            <Image
              source={require("@/assets/icons/comma.png")}
              style={styles.countChipIcon}
            />
          </TouchableOpacity>
        </View>

        {(reminderError ||
          reminderStatus === "permission-denied" ||
          reminderStatus === "channel-disabled") && (
          <View style={styles.reminderNotice}>
            <Text style={styles.reminderNoticeText}>
              {reminderError
                ? `Reminder not scheduled: ${reminderError}`
                : "Notifications are off. Enable them to receive your daily reminder."}
            </Text>
            <TouchableOpacity
              accessibilityRole="button"
              disabled={reminderBusy}
              onPress={() => void enableReminder()}
            >
              <Text style={styles.reminderNoticeAction}>
                {reminderBusy ? "Checking..." : reminderError ? "Retry" : "Enable"}
              </Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.monthHeader}>
          <Text style={styles.month}>{formatMonth(selected)}</Text>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.week}
          contentContainerStyle={styles.weekContent}
          nestedScrollEnabled
          directionalLockEnabled
        >
          {week.map((date) => {
            const active = sameDay(date, selected);
            const future = localDayKey(date) > todayKey;

            return (
              <TouchableOpacity
                key={localDayKey(date)}
                disabled={future}
                onPress={() => setSelected(date)}
                style={[
                  styles.day,
                  active && styles.activeDay,
                  future && styles.futureDay,
                ]}
              >
                <Text style={[styles.dayName, active && styles.activeDayText]}>
                  {shortDays[date.getDay()]}
                </Text>

                <Text
                  style={[styles.dayNumber, active && styles.activeDayText]}
                >
                  {date.getDate()}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <View style={styles.goalCard}>
          <View style={styles.goalTop}>
            <Text style={styles.goalMuted}>
              {isToday ? "Today's daily habits" : "Past day's daily habits"}
              {"\n"}
            </Text>
            <Text style={styles.goalCount}>
              {done}/{habits.length} completed
            </Text>
          </View>
          <View style={styles.goalBottom}>
            <Text style={styles.percentage}>{percent}%</Text>
            <View style={styles.dots}>
              {habits.map((habit) => (
                <View
                  key={habit.id}
                  style={[styles.dot, habit.done && styles.dotDone]}
                />
              ))}
            </View>
          </View>
        </View>

        <ScrollView style={styles.weekScroll}>
          <View style={styles.taskCard}>
            {sortedHabits.length === 0 && (
              <Text style={styles.emptyHabits}>No habits for this day.</Text>
            )}
            {sortedHabits.map((habit, index) => (
              <HabitRow
                key={habit.id}
                habit={habit}
                showDivider={index > 0}
                locked={locked}
                busy={updating === habit.id}
                anyBusy={!!updating}
                onToggle={() => toggle(habit.id, habit.done)}
              />
            ))}
          </View>
        </ScrollView>
        <Text style={styles.footer}>
          {locked
            ? "This day is saved and can no longer be edited."
            : "Your progress is saved on this device. At the end of the day, today's status is locked."}
        </Text>
      </ScrollView>

      <QuoteModal visible={quoteOpen} onClose={() => setQuoteOpen(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#E9E9EB" },
  loading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#E9E9EB",
  },
  loadError: {
    color: ink,
    textAlign: "center",
    marginHorizontal: 24,
    marginBottom: 16,
  },
  retry: { color: brandText, fontSize: 16 },
  content: { paddingHorizontal: 18, paddingTop: 58, paddingBottom: 40 },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 28,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: ink,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  avatarImage: { width: "100%", height: "100%" },
  avatarLetter: {
    fontFamily: "ClashDisplay",
    fontSize: 22,
    color: "#FFFFFF",
    fontWeight: "600",
  },
  topLabel: { flex: 1 },
  welcome: {
    fontFamily: "ClashDisplay",
    fontSize: 19,
    fontWeight: "600",
    color: ink,
  },
  topSub: {
    fontFamily: "ClashDisplay",
    fontSize: 13,
    color: "#8A8B90",
    marginTop: 2,
  },
  reminderNotice: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#E5F2FE",
    borderRadius: 18,
    padding: 14,
    marginBottom: 16,
  },
  reminderNoticeText: {
    flex: 1,
    fontFamily: "ClashDisplay",
    fontSize: 14,
    color: ink,
  },
  reminderNoticeAction: {
    fontFamily: "ClashDisplay",
    fontWeight: "600",
    fontSize: 14,
    color: brandText,
  },
  countChip: {
    borderRadius: 36,
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E5E7",
  },
  countChipIcon: { width: 16, height: 16 },
  monthHeader: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 14,
  },
  month: {
    fontFamily: "ClashDisplay",
    fontSize: 20,
    fontWeight: "600",
    color: ink,
    textTransform: "capitalize",
  },
  week: { marginBottom: 13, flexGrow: 0 },
  weekContent: { flexDirection: "row", gap: 8 },
  day: {
    width: 55,
    alignItems: "center",
    paddingVertical: 15,
    borderRadius: 18,
    backgroundColor: "#F3F3F5",
  },
  activeDay: { backgroundColor: "#FFFFFF" },
  futureDay: { opacity: 0.42 },
  dayName: {
    fontFamily: "ClashDisplay",
    color: "#9B9BA1",
    fontSize: 12,
    marginBottom: 12,
  },
  dayNumber: { fontFamily: "ClashDisplay", color: "#929398", fontSize: 25 },
  activeDayText: { color: brand, fontWeight: "600" },
  goalCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 28,
    padding: 22,
    marginBottom: 9,
  },
  goalTop: { flexDirection: "row", justifyContent: "space-between" },
  goalMuted: {
    fontFamily: "ClashDisplay",
    fontSize: 15,
    color: "#9B9BA1",
    lineHeight: 18,
  },
  goalCount: { fontFamily: "ClashDisplay", color: ink, fontSize: 14 },
  goalBottom: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    marginTop: 14,
  },
  percentage: {
    fontFamily: "ClashDisplay",
    color: ink,
    fontSize: 73,
    lineHeight: 90,
    letterSpacing: -3,
  },
  dots: {
    width: 102,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 5,
    paddingBottom: 10,
    justifyContent: "flex-end",
  },
  dot: { width: 29, height: 29, borderRadius: 15, backgroundColor: "#E5E5E7" },
  dotDone: { backgroundColor: brand },
  weekScroll: { marginBottom: 13 },
  taskCard: {
    overflow: "hidden",
    backgroundColor: "#FFFFFF",
    borderRadius: 28,
  },
  emptyHabits: {
    fontFamily: "ClashDisplay",
    fontSize: 15,
    color: "#72747A",
    padding: 22,
  },
  footer: {
    fontFamily: "ClashDisplay",
    color: "#72747A",
    fontSize: 13,
    lineHeight: 20,
    marginTop: 18,
    textAlign: "center",
  },
});
