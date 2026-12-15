import React from "react";
import { useTheme } from "@/hooks/use-theme";
import {
  StyleSheet,
  TextInput,
  View,
  type TextInputProps,
  type StyleProp,
  type ViewStyle,
} from "react-native";

interface InputProps extends Omit<TextInputProps, "style"> {
  style?: StyleProp<ViewStyle>;
}

export const Input = ({ style, ...props }: InputProps) => {
  const { theme } = useTheme();

  return (
    <View
      style={[
        styles.root,
        {
          borderColor: theme.colors.inputBorder,
          backgroundColor: theme.colors.inputBackground,
        },
        style,
      ]}
    >
      <TextInput
        placeholderTextColor={theme.colors.textMuted}
        style={[
          styles.input,
          { color: theme.colors.text, fontFamily: "ClashDisplay" },
        ]}
        {...props}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    height: 50,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 16,
    justifyContent: "center",
  },

  input: {
    fontSize: 15,
  },
});
