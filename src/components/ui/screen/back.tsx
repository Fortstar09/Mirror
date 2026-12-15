import { useRouter } from "expo-router";
import { PressableScale } from "pressto";
import { useTheme } from "@/hooks/use-theme";
// import { Ionicons } from "@expo/vector-icons";
// import Icon from "react-native-vector-icons/FontAwesome";

export const BackArrow = () => {
  const router = useRouter();
  const { theme } = useTheme();

  return (
    <PressableScale
      hitSlop={20}
      onPress={() => router.back()}
      style={{ marginLeft: -2.5 }}
    >
      {/* <Ionicons name="arrow-back" size={24} color={theme.colors.text} /> */}
    </PressableScale>
  );
};
