import { brand } from "@/constants/theme";
import { useEffect } from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";

import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";

type Props = {
  onContinue: () => void;
};

export default function OnboardingStepOne({ onContinue }: Props) {
  const headingOpacity = useSharedValue(0);
  const headingTranslateY = useSharedValue(30);

  const subtitleOpacity = useSharedValue(0);
  const subtitleTranslateY = useSharedValue(20);

  const imageScale = useSharedValue(0.5);
  const buttonScale = useSharedValue(1);

  useEffect(() => {
    headingOpacity.value = withTiming(1, { duration: 800 });
    headingTranslateY.value = withSpring(0);

    imageScale.value = withSpring(1, {
      damping: 12,
      stiffness: 100,
    });

    subtitleOpacity.value = withTiming(1, {
      duration: 800,
      easing: Easing.out(Easing.ease),
    });

    subtitleTranslateY.value = withTiming(0, {
      duration: 800,
      easing: Easing.out(Easing.ease),
    });
  }, []);

  const headingStyle = useAnimatedStyle(() => ({
    opacity: headingOpacity.value,
    transform: [{ translateY: headingTranslateY.value }],
  }));

  const subtitleStyle = useAnimatedStyle(() => ({
    opacity: subtitleOpacity.value,
    transform: [{ translateY: subtitleTranslateY.value }],
  }));

  const imageStyle = useAnimatedStyle(() => ({
    transform: [{ scale: imageScale.value }],
  }));

  const buttonStyle = useAnimatedStyle(() => ({
    transform: [{ scale: buttonScale.value }],
  }));

  return (
    <View style={styles.screenContainer}>
      <View style={styles.content}>
        <Animated.View style={headingStyle}>
          <Text style={styles.text}>Track</Text>

          <View style={styles.middleRow}>
            <Animated.View style={[styles.imageContainerRound, imageStyle]}>
              <Image
                source={require("../../../assets/avatar/habit.jpg")}
                resizeMode="cover"
                style={styles.avatar}
              />

              <Image
                source={require("../../../assets/avatar/brain.jpg")}
                resizeMode="cover"
                style={styles.avatar}
              />
            </Animated.View>

            <Text style={styles.text}>your</Text>
          </View>

          <Text style={styles.text}>habits</Text>
        </Animated.View>

        <Animated.Text style={[styles.subtitle, subtitleStyle]}>
          Pay attention to your daily routines, so you can improve them over
          time.
        </Animated.Text>
      </View>

      <View style={styles.bottomContainer}>
        <Animated.View style={buttonStyle}>
          <TouchableOpacity
            activeOpacity={0.8}
            style={styles.continueButton}
            onPress={onContinue}
            onPressIn={() => {
              buttonScale.value = withSpring(0.95);
            }}
            onPressOut={() => {
              buttonScale.value = withSpring(1);
            }}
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

  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "flex-start",
  },

  text: {
    color: "#FEFFF8",
    fontSize: 62,
    fontFamily: "ClashDisplay",
    fontWeight: "600",
    letterSpacing: 2,
    marginBottom: 3,
  },

  middleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 20,
  },

  imageContainerRound: {
    padding: 5,
    borderRadius: 25,
    backgroundColor: brand,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
    gap: 10,
  },

  avatar: {
    width: 38,
    height: 38,
    borderRadius: 25,
  },

  subtitle: {
    color: "#FFFFFF",
    fontSize: 16,
    fontFamily: "ClashDisplay",
    fontWeight: "400",
    letterSpacing: 1,
    lineHeight: 24,
    marginTop: 20,
    maxWidth: 300,
  },

  bottomContainer: {
    alignItems: "flex-end",
  },

  continueButton: {
    backgroundColor: "#FFFFFF",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
  },

  continueText: {
    color: "#12314F",
    fontSize: 16,
    fontWeight: "500",
    fontFamily: "ClashDisplay",
  },
});
