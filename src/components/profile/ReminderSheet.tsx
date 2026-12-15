import { brand, brandText, ink, onBrand } from "@/constants/theme";
import { useState } from "react";
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { formatTime, pad, timeUntil, type TimeParts } from "./timeUtils";
import { ITEM_HEIGHT, TimeWheel, WHEEL_HEIGHT } from "./TimeWheel";

const HOURS_12 = Array.from({ length: 12 }, (_, i) =>
  String(i === 0 ? 12 : i),
);
const HOURS_24 = Array.from({ length: 24 }, (_, i) => pad(i));
const MINUTES = Array.from({ length: 60 }, (_, i) => pad(i));
const MERIDIEM = ["AM", "PM"];

type Props = {
  visible: boolean;
  value: TimeParts;
  onClose: () => void;
  onSave: (time: TimeParts) => void;
};

export default function ReminderSheet({
  visible,
  value,
  onClose,
  onSave,
}: Props) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      {/* Body mounts fresh each time the sheet opens, so the wheels start at the saved time */}
      <Body value={value} onClose={onClose} onSave={onSave} />
    </Modal>
  );
}

function Body({
  value,
  onClose,
  onSave,
}: Omit<Props, "visible">) {
  const [time, setTime] = useState<TimeParts>(value);
  const [is24, setIs24] = useState(false);

  const hourIndex = is24 ? time.hour : time.hour % 12;

  const onHour = (idx: number) =>
    setTime((t) => ({
      ...t,
      hour: is24 ? idx : idx + (t.hour >= 12 ? 12 : 0),
    }));
  const onMinute = (idx: number) => setTime((t) => ({ ...t, minute: idx }));
  const onMeridiem = (idx: number) =>
    setTime((t) => ({ ...t, hour: (t.hour % 12) + (idx === 1 ? 12 : 0) }));

  return (
    <Pressable style={styles.overlay} onPress={onClose}>
      <Pressable style={styles.sheet} onPress={() => {}}>
        <View style={styles.handle} />

        <Text style={styles.label}>Daily reminder</Text>
        <Text style={styles.preview}>{formatTime(time, is24)}</Text>
        <Text style={styles.until}>Reminds you {timeUntil(time)}</Text>

        <View style={styles.segment}>
          {[false, true].map((mode) => (
            <TouchableOpacity
              key={mode ? "24" : "12"}
              accessibilityRole="button"
              onPress={() => setIs24(mode)}
              style={[styles.segmentItem, is24 === mode && styles.segmentOn]}
            >
              <Text
                style={[
                  styles.segmentText,
                  is24 === mode && styles.segmentTextOn,
                ]}
              >
                {mode ? "24-hour" : "12-hour"}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.picker}>
          {/* Highlight band behind the selected row */}
          <View pointerEvents="none" style={styles.band} />

          <TimeWheel
            key={is24 ? "h24" : "h12"}
            labels={is24 ? HOURS_24 : HOURS_12}
            initialIndex={hourIndex}
            onChange={onHour}
            loop
          />
          <View style={styles.colonWrap}>
            <Text style={styles.colon}>:</Text>
          </View>
          <TimeWheel
            labels={MINUTES}
            initialIndex={time.minute}
            onChange={onMinute}
            loop
          />
          {!is24 && (
            <TimeWheel
              labels={MERIDIEM}
              initialIndex={time.hour >= 12 ? 1 : 0}
              onChange={onMeridiem}
            />
          )}
        </View>

        <View style={styles.actions}>
          <TouchableOpacity
            accessibilityRole="button"
            onPress={onClose}
            style={[styles.action, styles.cancel]}
          >
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity
            accessibilityRole="button"
            onPress={() => {
              onSave(time);
              onClose();
            }}
            style={[styles.action, styles.save]}
          >
            <Text style={styles.saveText}>Save</Text>
          </TouchableOpacity>
        </View>
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(41, 43, 46, 0.55)",
  },
  sheet: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 34,
  },
  handle: {
    alignSelf: "center",
    width: 42,
    height: 5,
    borderRadius: 3,
    backgroundColor: "#E1E1E4",
    marginBottom: 18,
  },
  label: { fontFamily: "ClashDisplay", fontSize: 15, color: "#9B9BA1" },
  preview: {
    fontFamily: "ClashDisplay",
    fontSize: 48,
    lineHeight: 58,
    color: ink,
    marginTop: 4,
    letterSpacing: -1,
  },
  until: {
    fontFamily: "ClashDisplay",
    fontSize: 14,
    color: brandText,
    marginBottom: 16,
  },
  segment: {
    flexDirection: "row",
    alignSelf: "flex-start",
    backgroundColor: "#F1F1F3",
    borderRadius: 16,
    padding: 4,
    marginBottom: 12,
  },
  segmentItem: { paddingVertical: 8, paddingHorizontal: 16, borderRadius: 12 },
  segmentOn: { backgroundColor: brand },
  segmentText: { fontFamily: "ClashDisplay", fontSize: 14, color: "#72747A" },
  segmentTextOn: { color: onBrand },
  picker: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "flex-start",
    height: WHEEL_HEIGHT,
    marginBottom: 18,
  },
  band: {
    position: "absolute",
    top: ITEM_HEIGHT * 2,
    left: 0,
    right: 0,
    height: ITEM_HEIGHT,
    borderRadius: 18,
    backgroundColor: "#F1F1F3",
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
    color: ink,
    paddingBottom: 4,
  },
  actions: { flexDirection: "row", gap: 12 },
  action: {
    flex: 1,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  cancel: { backgroundColor: "#F1F1F3" },
  cancelText: { fontFamily: "ClashDisplay", fontSize: 16, color: ink },
  save: { backgroundColor: brand },
  saveText: { fontFamily: "ClashDisplay", fontSize: 16, color: onBrand },
});
