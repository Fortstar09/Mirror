import { StyleSheet } from "react-native";
import { Text, TextProps } from "../text";
import { useTheme } from "@/hooks/use-theme";

export const HeaderSubtitle = ({
  style,
  fontWeight = "regular",
  fontFamily = "bricolageGrotesque",
  ...props
}: TextProps) => {
  const { theme } = useTheme();

  return (
    <Text
      fontFamily={fontFamily}
      fontWeight={fontWeight}
      style={[styles.subtitle, { color: theme.colors.textMuted }, style]}
      {...props}
    />
  );
};

const styles = StyleSheet.create({
  subtitle: {
    fontSize: 14,
  },
});
