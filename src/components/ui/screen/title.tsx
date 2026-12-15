import { StyleSheet } from "react-native";
import { Text, TextProps } from "../text";
import { useTheme } from "@/hooks/use-theme";

export const HeaderTitle = ({ style, fontWeight = "bold", fontFamily = "bricolageGrotesque", ...props }: TextProps) => {
  const { theme } = useTheme();

  return (
    <Text
      fontWeight={fontWeight}
      fontFamily={fontFamily}
      style={[styles.title, { color: theme.colors.text }, style]}
      {...props}
    />
  );
};

const styles = StyleSheet.create({
  title: { fontSize: 24 },
});
