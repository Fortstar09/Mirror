import React from "react";
import { Text } from "../text";
import { PressableScale } from "pressto";
import { StyleSheet } from "react-native";
import { useTheme } from "@/hooks/use-theme";

interface Props {
  value?: string;
  placeholder?: string;
  onPress: () => void;
}

export const Select = ({ value, placeholder, onPress }: Props) => {
  const { theme } = useTheme();

  return (
    <PressableScale
      onPress={onPress}
      style={[
        styles.container,
        {
          borderColor: theme.colors.inputBorder,
          backgroundColor: theme.colors.inputBackground,
        },
      ]}
    >
      <Text
        style={[
          styles.text,
          {
            fontFamily: "ClashDisplay",
            color: value ? theme.colors.text : theme.colors.textMuted,
          },
        ]}
      >
        {value || placeholder}
      </Text>
    </PressableScale>
  );
};

const styles = StyleSheet.create({
  container: {
    height: 50,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 16,
    justifyContent: "center",
  },

  text: {
    fontSize: 15,
  },
});
