import { brand, brandText, brandTint, ink, onBrand } from "@/constants/theme";
import { useEffect, useRef } from "react";
import {
  ActivityIndicator,
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export type Habit = {
  id: string;
  title: string;
  type: "old" | "new";
  done: boolean;
};

type Props = {
  habit: Habit;
  showDivider: boolean;
  locked: boolean;
  busy: boolean;
  anyBusy: boolean;
  onToggle: () => void;
};

export default function HabitRow({
  habit,
  showDivider,
  locked,
  busy,
  anyBusy,
  onToggle,
}: Props) {
  const progress = useRef(new Animated.Value(habit.done ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(progress, {
      toValue: habit.done ? 1 : 0,
      duration: 300,
      useNativeDriver: false, // color interpolation can't use the native driver
    }).start();
  }, [habit.done, progress]);

  const rowBg = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ["#FFFFFF", "#F2F8FF"],
  });
  const titleColor = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [ink, "#8A8B90"],
  });
  const checkBg = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ["#FFFFFF", brand],
  });
  const checkBorder = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ["#C9C9CE", brand],
  });
  const checkScale = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0.4, 1],
  });

  return (
    <Animated.View
      style={[
        styles.habitRow,
        showDivider && styles.rowDivider,
        { backgroundColor: rowBg },
      ]}
    >
      <Animated.View
        style={[
          styles.checkCircle,
          { backgroundColor: checkBg, borderColor: checkBorder },
        ]}
      >
        <Animated.Text
          style={[
            styles.checkMark,
            { opacity: progress, transform: [{ scale: checkScale }] },
          ]}
        >
          ✓
        </Animated.Text>
      </Animated.View>

      <View style={styles.habitDetail}>
        <Animated.Text
          style={[
            styles.habitTitle,
            { color: titleColor },
            habit.done && styles.habitTitleDone,
          ]}
        >
          {habit.title}
        </Animated.Text>
      </View>

      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel={`${habit.done ? "Mark not done" : "Mark done"}: ${habit.title}`}
        disabled={locked || anyBusy}
        onPress={onToggle}
        style={[
          styles.doneButton,
          habit.done && styles.markedButton,
          locked && styles.lockedButton,
        ]}
      >
        {busy ? (
          <ActivityIndicator color={habit.done ? brandText : onBrand} />
        ) : (
          <Text style={[styles.doneText, habit.done && styles.markedText]}>
            {habit.done ? "not done" : "done"}
          </Text>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  habitRow: {
    paddingVertical: 18,
    paddingHorizontal: 20,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  rowDivider: { borderTopWidth: 1, borderTopColor: "#E4E4E6" },
  checkCircle: {
    width: 20,
    height: 20,
    borderRadius: 15,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  checkMark: {
    color: onBrand,
    fontSize: 14,
    fontWeight: "700",
    lineHeight: 18,
  },
  habitDetail: { flex: 1, alignItems: "flex-start" },
  habitTitle: {
    fontFamily: "ClashDisplay",
    fontSize: 16,
    lineHeight: 29,
    color: ink,
  },
  habitTitleDone: { textDecorationLine: "line-through" },
  doneButton: {
    width: 55,
    height: 55,
    borderRadius: 48,
    backgroundColor: brand,
    justifyContent: "center",
    alignItems: "center",
  },
  markedButton: { backgroundColor: brandTint },
  lockedButton: { opacity: 0.65 },
  doneText: { fontFamily: "ClashDisplay", color: onBrand, fontSize: 12 },
  markedText: { color: brandText },
});
