import { StyleSheet, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  withTiming,
} from "react-native-reanimated";
const activeStepColors = ["#FFFFFF", "#010101", "#010101", "#010101"];
const normalStepColors = [
  "rgba(255,255,255,0.4)",
  "#01010152",
  "#01010152",
  "#01010152",
];
export default function OnboardingProgress({
  currentStep,
}: {
  currentStep: number;
}) {
  return (
    <View style={styles.top}>
      <View style={styles.dots}>
        {[0, 1, 2, 3].map((index) => (
          <Dot
            key={index}
            active={index === currentStep}
            activeColor={activeStepColors[currentStep] ?? "#010101"}
            normalColor={normalStepColors[currentStep] ?? "#01010152"}
          />
        ))}
      </View>
    </View>
  );
}
function Dot({
  active,
  activeColor,
  normalColor,
}: {
  active: boolean;
  activeColor: string;
  normalColor: string;
}) {
  const animatedStyle = useAnimatedStyle(
    () => ({
      width: withTiming(active ? 25 : 7, { duration: 300 }),
      backgroundColor: withTiming(active ? activeColor : normalColor, {
        duration: 300,
      }),
    }),
    [active, activeColor, normalColor],
  );
  return <Animated.View style={[styles.dot, animatedStyle]} />;
}
const styles = StyleSheet.create({
  top: {
    paddingHorizontal: 30,
    paddingTop: 65,
    flexDirection: "row",
    justifyContent: "flex-end",
  },
  dots: { flexDirection: "row", alignItems: "center", gap: 7 },
  dot: { height: 7, borderRadius: 10 },
});
