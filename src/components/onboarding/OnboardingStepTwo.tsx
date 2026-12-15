import { brand, onBrand } from "@/constants/theme";
import { useEffect, useRef, useState } from "react";
import {
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { onboardingAtom } from "@/store/onboarding";
import { useAtom } from "jotai";

import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";

type Props = {
  onContinue: (habits: string[]) => void;
  onPrevious: () => void;
};

export default function OnboardingStepTwo({ onContinue, onPrevious }: Props) {
  const [onboarding, setOnboarding] = useAtom(onboardingAtom);
  const [visibleInputs, setVisibleInputs] = useState(1);

  const habits = onboarding.oldHabits;

  type TextInputRef = React.ElementRef<typeof TextInput>;

  const inputRefs = useRef<(TextInputRef | null)[]>([]);

  const headingOpacity = useSharedValue(0);
  const headingTranslateY = useSharedValue(30);
  const buttonScale = useSharedValue(1);

  useEffect(() => {
    headingOpacity.value = withTiming(1, { duration: 800 });
    headingTranslateY.value = withSpring(0);
  }, []);

  const headingStyle = useAnimatedStyle(() => ({
    opacity: headingOpacity.value,
    transform: [{ translateY: headingTranslateY.value }],
  }));

  const buttonStyle = useAnimatedStyle(() => ({
    transform: [{ scale: buttonScale.value }],
  }));

  const handleHabitChange = (value: string, index: number) => {
    setOnboarding((prev) => ({
      ...prev,
      oldHabits: prev.oldHabits.map((habit, i) =>
        i === index ? value : habit,
      ),
    }));
  };

  const handleSubmitHabit = (index: number) => {
    if (!habits[index]?.trim()) return;

    if (index < 2) {
      setVisibleInputs(index + 2);

      requestAnimationFrame(() => {
        inputRefs.current[index + 1]?.focus();
      });
    }
  };

  const isComplete = habits.every((habit) => habit.trim().length > 0);

  const handleContinue = () => {
    if (isComplete) {
      onContinue(habits.map((habit) => habit.trim()));
    }
  };

  return (
    <View style={styles.screenContainer}>
      {/* Background image */}
      <Image
        source={require("../../../assets/avatar/step2.jpg")}
        resizeMode="cover"
        style={styles.backgroundImage}
      />

      {/* Main content */}
      <View style={styles.content}>
        <Animated.View style={headingStyle}>
          <Text style={styles.heading}>Enter 3 already consistent habits</Text>
        </Animated.View>

        {/* Progressive habit inputs */}
        <View style={styles.habitsContainer}>
          {habits.slice(0, visibleInputs).map((habit, index) => (
            <TextInput
              key={index}
              ref={(ref) => {
                inputRefs.current[index] = ref;
              }}
              value={habit}
              onChangeText={(value) => handleHabitChange(value, index)}
              placeholder={`Habit ${index + 1}`}
              placeholderTextColor="rgba(1,1,1,0.4)"
              style={styles.habitInput}
              cursorColor="#010101"
              selectionColor="#010101"
              returnKeyType={index === 2 ? "done" : "next"}
              onSubmitEditing={() => handleSubmitHabit(index)}
              blurOnSubmit={false}
            />
          ))}
        </View>
      </View>

      {/* Bottom buttons */}
      <View style={styles.bottomContainer}>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={onPrevious}
          style={styles.previousButton}
        >
          <Text style={styles.previousText}>Previous</Text>
        </TouchableOpacity>

        <Animated.View style={buttonStyle}>
          <TouchableOpacity
            activeOpacity={0.8}
            disabled={!isComplete}
            style={[
              styles.continueButton,
              !isComplete && styles.disabledButton,
            ]}
            onPress={handleContinue}
          >
            <Text style={styles.continueText}>Continue</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screenContainer: {
    flex: 1,
    paddingHorizontal: 30,
    paddingBottom: 35,
  },

  backgroundImage: {
    ...StyleSheet.absoluteFill,
    width: undefined,
    height: undefined,
  },

  content: {
    flex: 1,
    paddingTop: 50,
  },

  heading: {
    color: "#010101",
    fontSize: 32,
    fontFamily: "ClashDisplay",
    fontWeight: "600",
    letterSpacing: 2,
  },

  habitsContainer: {
    marginTop: 40,
    gap: 24,
  },

  habitInput: {
    fontFamily: "ClashDisplay",
    fontSize: 22,
    color: "#010101",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(1,1,1,0.3)",
  },

  bottomContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  previousButton: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    backgroundColor: "#FFFFFF",
    borderRadius: 40,
  },

  previousText: {
    color: "#010101",
    fontSize: 16,
    fontWeight: "500",
    fontFamily: "ClashDisplay",
  },

  continueButton: {
    backgroundColor: brand,
    borderWidth: 1,
    borderColor: onBrand,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
  },

  disabledButton: {
    opacity: 0.4,
  },

  continueText: {
    color: onBrand,
    fontSize: 16,
    fontWeight: "500",
    fontFamily: "ClashDisplay",
  },
});
