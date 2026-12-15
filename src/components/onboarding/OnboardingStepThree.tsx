import { brand, onBrand } from "@/constants/theme";
import { useEffect, useRef } from "react";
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

export default function OnboardingStepThree({ onContinue, onPrevious }: Props) {
  const [onboarding, setOnboarding] = useAtom(onboardingAtom);

  const habits = onboarding.newHabits;

  type TextInputRef = React.ElementRef<typeof TextInput>;
  const inputRefs = useRef<(TextInputRef | null)[]>([]);

  const headingOpacity = useSharedValue(0);
  const headingTranslateY = useSharedValue(20);

  useEffect(() => {
    headingOpacity.value = withTiming(1, { duration: 700 });
    headingTranslateY.value = withSpring(0);
  }, []);

  const headingStyle = useAnimatedStyle(() => ({
    opacity: headingOpacity.value,
    transform: [{ translateY: headingTranslateY.value }],
  }));

  const handleHabitChange = (value: string, index: number) => {
    setOnboarding((prev) => ({
      ...prev,
      newHabits: prev.newHabits.map((habit, i) =>
        i === index ? value : habit,
      ),
    }));
  };

  const handleSubmitHabit = (index: number) => {
    if (index < 2) {
      inputRefs.current[index + 1]?.focus();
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
      <View style={styles.content}>
        {/* Decorative image */}
        <View style={styles.imageContainer}>
          <Image
            source={require("../../../assets/avatar/step3.jpg")}
            resizeMode="cover"
            style={styles.image}
          />
        </View>

        {/* All three habit inputs */}
        <View style={styles.habitsContainer}>
          {habits.map((habit, index) => (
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
              blurOnSubmit={index === 2}
            />
          ))}
        </View>

        {/* Heading positioned at the bottom */}
        <Animated.View style={[styles.headingContainer, headingStyle]}>
          <Text style={styles.heading}>
            Enter 3 habits you&apso;d like to be consistent with.
          </Text>
        </Animated.View>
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

        <TouchableOpacity
          activeOpacity={0.8}
          disabled={!isComplete}
          style={[styles.continueButton, !isComplete && styles.disabledButton]}
          onPress={handleContinue}
        >
          <Text style={styles.continueText}>Continue</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screenContainer: {
    flex: 1,
    paddingHorizontal: 30,
    paddingBottom: 35,
    // backgroundColor: "#FFFFFF",
  },

  content: {
    flex: 1,
    paddingTop: 25,
  },

  imageContainer: {
    height: 155,
    alignItems: "flex-end",
    justifyContent: "center",
    paddingRight: 15,
  },

  image: {
    width: 135,
    height: 135,
    borderRadius: 22,
    transform: [{ rotate: "-9deg" }],
  },

  habitsContainer: {
    marginTop: 20,
    gap: 22,
  },

  habitInput: {
    fontFamily: "ClashDisplay",
    fontSize: 21,
    color: "#010101",
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(1,1,1,0.2)",
  },

  headingContainer: {
    marginTop: "auto",
    marginBottom: 30,
  },

  heading: {
    color: "#010101",
    fontSize: 30,
    fontFamily: "ClashDisplay",
    fontWeight: "600",
    letterSpacing: -0.8,
    lineHeight: 39,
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
    borderWidth: 1,
    borderColor: "rgba(1,1,1,0.15)",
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
