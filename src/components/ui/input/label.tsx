import React from "react";
import { Text } from "../text";
import { useTheme } from "@/hooks/use-theme";
import { StyleSheet, type StyleProp, type TextStyle } from "react-native";

interface LabelProps {
  children: React.ReactNode;
  style?: StyleProp<TextStyle>;
}

export const Label = ({ children, style }: LabelProps) => {
  const { theme } = useTheme();

  return (
    <Text
      fontWeight="medium"
      fontFamily="bricolageGrotesque"
      style={[styles.label, { color: theme.colors.textSubtle }, style]}
    >
      {children}
    </Text>
  );
};

const styles = StyleSheet.create({
  label: {
    fontSize: 14,
    marginBottom: 8,
  },
});
