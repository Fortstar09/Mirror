import AddHabitSheet from "@/components/profile/AddHabitSheet";
import AvatarSheet from "@/components/profile/AvatarSheet";
import ReminderSheet from "@/components/profile/ReminderSheet";
import {
  formatTime,
  parseReminder,
  toReminderValue,
  type TimeParts,
} from "@/components/profile/timeUtils";
import { brand, brandText, brandTint, ink, onBrand } from "@/constants/theme";
import { blobAvatars } from "@/constants/avatars";
import { syncDailyReminder } from "@/service/notifications";
import {
  saveGalleryAvatar,
  setAvatarUri,
} from "@/store/profile";
import {
  addHabit as storeAddHabit,
  deleteHabit as storeDeleteHabit,
  getLocalDatabase,
  updateProfile,
  type StoredHabit,
  type UserProfile,
} from "@/store/storage";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  Alert,
  Image,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const DEFAULT_TIME: TimeParts = { hour: 8, minute: 0 };

export default function Profile() {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [habits, setHabits] = useState<StoredHabit[]>([]);
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState("");
  const [nameBusy, setNameBusy] = useState(false);
  const [avatarOpen, setAvatarOpen] = useState(false);
  const [avatarBusy, setAvatarBusy] = useState(true);
  const [reminderOpen, setReminderOpen] = useState(false);
  const [reminderBusy, setReminderBusy] = useState(false);
  const [reminderMessage, setReminderMessage] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);

  useEffect(() => {
    void getLocalDatabase()
      .then((database) => {
        if (!database) throw new Error("Complete onboarding first.");
        setProfile(database.profile);
        setHabits(database.habits.filter((habit) => habit.active));
      })
      .catch((error: unknown) =>
        Alert.alert(
          "Unable to load profile",
          error instanceof Error ? error.message : "Please try again.",
        ),
      )
      .finally(() => setAvatarBusy(false));
  }, []);

  const avatar = profile?.avatarUri ?? null;
  const reminder = parseReminder(profile?.dailyReminderTime);

  const fail = (title: string, error: unknown) =>
    Alert.alert(
      title,
      error instanceof Error ? error.message : "Please try again.",
    );

  /* ---------- profile photo ---------- */
  const pickPhoto = async () => {
    setAvatarBusy(true);
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
        base64: Platform.OS === "web",
      });
      if (result.canceled) return;
      const photo = result.assets[0];
      if (Platform.OS === "web" && (!photo.base64 || !photo.mimeType)) {
        throw new Error("Unable to read the selected photo.");
      }
      const uri =
        Platform.OS === "web"
          ? `data:${photo.mimeType};base64,${photo.base64}`
          : photo.uri;
      const saved = await saveGalleryAvatar(uri);
      setProfile((current) => current && { ...current, avatarUri: saved });
      setAvatarOpen(false);
    } catch (error) {
      fail("Unable to change photo", error);
    } finally {
      setAvatarBusy(false);
    }
  };

  const chooseAvatar = async (value: string | null) => {
    setAvatarBusy(true);
    try {
      await setAvatarUri(value);
      setProfile((current) => current && { ...current, avatarUri: value });
      setAvatarOpen(false);
    } catch (error) {
      fail(value ? "Unable to change photo" : "Unable to remove photo", error);
    } finally {
      setAvatarBusy(false);
    }
  };
  const blobAvatar = blobAvatars.find((item) => item.id === avatar);

  /* ---------- reminder + habits ---------- */
  const saveName = async () => {
    setNameBusy(true);
    try {
      const { profile: saved } = await updateProfile({ name: nameDraft });
      setProfile((current) => current && { ...current, name: saved.name });
      setEditingName(false);
    } catch (error) {
      fail("Unable to save name", error);
    } finally {
      setNameBusy(false);
    }
  };

  const saveReminder = async (time: TimeParts) => {
    if (reminderBusy) return;
    setReminderBusy(true);
    try {
      const { profile: saved } = await updateProfile({ dailyReminderTime: toReminderValue(time) });
      setProfile((current) => current && { ...current, dailyReminderTime: saved.dailyReminderTime });
      try {
        const status = await syncDailyReminder(true);
        setReminderMessage(
          status === "permission-denied"
            ? "Notifications are off. Enable them from the home screen or device settings."
            : status === "channel-disabled"
              ? "The daily reminder channel is off in device settings."
              : status === "unsupported"
                ? "Reminders are available on iOS and Android, not web."
                : null,
        );
      } catch (error) {
        setReminderMessage("The time was saved, but the reminder could not be scheduled. Try again.");
        fail("Reminder not scheduled", error);
      }
    } catch (error) {
      fail("Unable to save reminder", error);
    } finally {
      setReminderBusy(false);
    }
  };

  const addHabit = async (title: string) => {
    try {
      const habit = await storeAddHabit(title);
      setHabits((current) => [...current, habit]);
    } catch (error) {
      fail("Unable to add habit", error);
    }
  };

  const deleteHabit = async (id: string) => {
    try {
      await storeDeleteHabit(id);
      setHabits((current) => current.filter((habit) => habit.id !== id));
    } catch (error) {
      fail("Unable to delete habit", error);
    }
  };

  const confirmDelete = (habit: StoredHabit) =>
    Alert.alert(
      "Delete habit?",
      `"${habit.title}" will be removed from your daily habits.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => void deleteHabit(habit.id),
        },
      ],
    );

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Go back"
            onPress={() => router.back()}
            style={styles.iconButton}
          >
            <Ionicons name="chevron-back" size={22} color={ink} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Profile</Text>
          <View style={styles.iconButtonSpacer} />
        </View>

        <View style={styles.hero}>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Change profile photo"
            disabled={avatarBusy || !profile}
            activeOpacity={0.85}
            onPress={() => setAvatarOpen(true)}
          >
            <View style={styles.avatar}>
              {avatar ? (
                <Image
                  source={blobAvatar ? blobAvatar.image : { uri: avatar }}
                  style={styles.avatarImage}
                />
              ) : (
                <Text style={styles.avatarLetter}>{profile?.name.charAt(0).toUpperCase() ?? "U"}</Text>
              )}
            </View>
            <View style={styles.cameraBadge}>
              <Ionicons name="camera" size={16} color={onBrand} />
            </View>
          </TouchableOpacity>
          {editingName ? (
            <View style={styles.nameEditor}>
              <TextInput
                accessibilityLabel="Profile name"
                value={nameDraft}
                onChangeText={setNameDraft}
                maxLength={40}
                autoFocus
                editable={!nameBusy}
                onSubmitEditing={() => void saveName()}
                style={styles.nameInput}
              />
              <TouchableOpacity accessibilityRole="button" accessibilityLabel="Save name" disabled={nameBusy} onPress={() => void saveName()}>
                <Ionicons name="checkmark" size={24} color={brand} />
              </TouchableOpacity>
              <TouchableOpacity accessibilityRole="button" accessibilityLabel="Cancel editing name" disabled={nameBusy} onPress={() => setEditingName(false)}>
                <Ionicons name="close" size={24} color={ink} />
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Edit profile name"
              disabled={!profile}
              onPress={() => {
                setNameDraft(profile?.name ?? "");
                setEditingName(true);
              }}
              style={styles.nameEditor}
            >
              <Text style={styles.name}>{profile?.name ?? "User"}</Text>
              <Ionicons name="pencil-outline" size={17} color="#72747A" />
            </TouchableOpacity>
          )}
          <Text style={styles.tagline}>Small steps, every day.</Text>
        </View>

        {/* Habits */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.cardTitleRow}>
              <Text style={styles.cardTitle}>Daily habits</Text>
              <View style={styles.countPill}>
                <Text style={styles.countPillText}>{habits.length}</Text>
              </View>
            </View>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Add a new habit"
              disabled={!profile}
              onPress={() => setAddOpen(true)}
              style={styles.addButton}
            >
              <Ionicons name="add" size={18} color={onBrand} />
              <Text style={styles.addButtonText}>Add</Text>
            </TouchableOpacity>
          </View>

          {habits.length === 0 ? (
            <Text style={styles.empty}>No habits yet. Add your first one.</Text>
          ) : (
            habits.map((habit, index) => (
              <View
                key={habit.id}
                style={[styles.habitRow, index > 0 && styles.rowDivider]}
              >
                <Text style={styles.habitTitle} numberOfLines={2}>
                  {habit.title}
                </Text>
                <View
                  style={[
                    styles.tag,
                    habit.type === "old" ? styles.oldTag : styles.newTag,
                  ]}
                >
                  <Text style={styles.tagText}>{habit.type}</Text>
                </View>
                <TouchableOpacity
                  accessibilityRole="button"
                  accessibilityLabel={`Delete habit: ${habit.title}`}
                  hitSlop={8}
                  onPress={() => confirmDelete(habit)}
                  style={styles.deleteButton}
                >
                  <Ionicons name="trash-outline" size={18} color="#C0392B" />
                </TouchableOpacity>
              </View>
            ))
          )}
        </View>

        {/* Reminder */}
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Change reminder time"
          disabled={!profile || reminderBusy}
          activeOpacity={0.85}
          onPress={() => setReminderOpen(true)}
          style={[styles.card, styles.reminderCard]}
        >
          <View style={styles.reminderIcon}>
            <Ionicons name="alarm-outline" size={24} color={ink} />
          </View>
          <View style={styles.reminderText}>
            <Text style={styles.cardLabel}>Daily reminder</Text>
            <Text style={styles.reminderTime}>
              {reminder ? formatTime(reminder, false) : "Not set"}
            </Text>
          </View>
          <View style={styles.changePill}>
            <Text style={styles.changePillText}>
              {reminder ? "Change" : "Set time"}
            </Text>
          </View>
        </TouchableOpacity>
        {(reminderMessage || Platform.OS === "web") && (
          <Text style={styles.reminderStatus}>
            {reminderMessage ?? "Reminders are available on iOS and Android, not web."}
          </Text>
        )}
      </ScrollView>

      <AvatarSheet
        visible={avatarOpen}
        avatar={avatar}
        busy={avatarBusy}
        onClose={() => setAvatarOpen(false)}
        onSelect={(id) => void chooseAvatar(id)}
        onGallery={() => void pickPhoto()}
        onRemove={() => void chooseAvatar(null)}
      />
      <ReminderSheet
        visible={reminderOpen}
        value={reminder ?? DEFAULT_TIME}
        onClose={() => setReminderOpen(false)}
        onSave={(time) => void saveReminder(time)}
      />
      <AddHabitSheet
        visible={addOpen}
        existing={habits.map((h) => h.title)}
        onClose={() => setAddOpen(false)}
        onAdd={(title) => void addHabit(title)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#E9E9EB" },
  content: { paddingHorizontal: 18, paddingTop: 58, paddingBottom: 50 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 24,
  },
  iconButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  iconButtonSpacer: { width: 42, height: 42 },
  headerTitle: {
    fontFamily: "ClashDisplay",
    fontSize: 20,
    fontWeight: "600",
    color: ink,
  },
  hero: { alignItems: "center", marginBottom: 26 },
  avatar: {
    width: 112,
    height: 112,
    borderRadius: 56,
    backgroundColor: ink,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  avatarImage: { width: "100%", height: "100%" },
  avatarLetter: {
    fontFamily: "ClashDisplay",
    fontSize: 46,
    color: "#FFFFFF",
    fontWeight: "600",
  },
  cameraBadge: {
    position: "absolute",
    right: 0,
    bottom: 2,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: brand,
    borderWidth: 3,
    borderColor: "#E9E9EB",
    alignItems: "center",
    justifyContent: "center",
  },
  name: {
    fontFamily: "ClashDisplay",
    fontSize: 26,
    fontWeight: "600",
    color: ink,
  },
  nameEditor: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 14 },
  nameInput: {
    fontFamily: "ClashDisplay",
    fontSize: 22,
    color: ink,
    borderBottomWidth: 1,
    borderBottomColor: "#9B9BA1",
    minWidth: 120,
    maxWidth: 220,
    paddingVertical: 2,
  },
  tagline: {
    fontFamily: "ClashDisplay",
    fontSize: 14,
    color: "#8A8B90",
    marginTop: 3,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 28,
    paddingHorizontal: 22,
    paddingVertical: 20,
    marginBottom: 12,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  cardTitleRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  cardTitle: {
    fontFamily: "ClashDisplay",
    fontSize: 20,
    fontWeight: "600",
    color: ink,
  },
  countPill: {
    minWidth: 26,
    height: 26,
    borderRadius: 13,
    paddingHorizontal: 8,
    backgroundColor: "#F1F1F3",
    alignItems: "center",
    justifyContent: "center",
  },
  countPillText: { fontFamily: "ClashDisplay", fontSize: 13, color: ink },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    height: 38,
    paddingLeft: 10,
    paddingRight: 16,
    borderRadius: 19,
    backgroundColor: brand,
  },
  addButtonText: { fontFamily: "ClashDisplay", fontSize: 14, color: onBrand },
  empty: {
    fontFamily: "ClashDisplay",
    fontSize: 15,
    color: "#9B9BA1",
    paddingVertical: 18,
  },
  habitRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    paddingVertical: 16,
  },
  rowDivider: { borderTopWidth: 1, borderTopColor: "#E4E4E6" },
  habitTitle: {
    flex: 1,
    fontFamily: "ClashDisplay",
    fontSize: 19,
    lineHeight: 24,
    color: ink,
  },
  tag: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 12 },
  oldTag: { backgroundColor: "#FFE2C2" },
  newTag: { backgroundColor: brandTint },
  tagText: { fontFamily: "ClashDisplay", fontSize: 12, color: ink },
  deleteButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#FDECEA",
    alignItems: "center",
    justifyContent: "center",
  },
  reminderCard: { flexDirection: "row", alignItems: "center", gap: 14 },
  reminderStatus: {
    fontFamily: "ClashDisplay",
    color: "#72747A",
    fontSize: 13,
    marginHorizontal: 8,
    marginBottom: 12,
  },
  reminderIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "#F1F1F3",
    alignItems: "center",
    justifyContent: "center",
  },
  reminderText: { flex: 1 },
  cardLabel: { fontFamily: "ClashDisplay", fontSize: 13, color: "#9B9BA1" },
  reminderTime: {
    fontFamily: "ClashDisplay",
    fontSize: 28,
    lineHeight: 34,
    color: ink,
    letterSpacing: -0.5,
  },
  changePill: {
    paddingVertical: 9,
    paddingHorizontal: 16,
    borderRadius: 18,
    backgroundColor: brandTint,
  },
  changePillText: {
    fontFamily: "ClashDisplay",
    fontSize: 14,
    color: brandText,
  },
});
