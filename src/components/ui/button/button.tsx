import React from "react";
import { PressableScale } from "pressto";
import { ButtonProvider } from "./context";
import { useTheme } from "@/hooks/use-theme";
import { View, ViewStyle } from "react-native";

export type ButtonVariant = "solid" | "ghost";

interface ButtonProps {
  style?: ViewStyle;
  disabled?: boolean;
  onPress?: () => void;
  variant?: ButtonVariant;
  children?: React.ReactNode;
}

const getButtonStyles = (variant: ButtonVariant, disabled: boolean, colors: any) => {
  const baseButton: ViewStyle = {
    gap: 8,
    height: 50,
    elevation: 0,
    shadowRadius: 0,
    borderRadius: 10,
    shadowOpacity: 0,
    alignItems: "center",
    flexDirection: "row",
    paddingHorizontal: 16,
    justifyContent: "center",
    ...(disabled && { opacity: 0.5 }),
    shadowOffset: { width: 0, height: 0 },
  };

  switch (variant) {
    case "solid":
      return {
        button: {
          ...baseButton,
          backgroundColor: colors.primary,
        },
      };
    case "ghost":
      return {
        button: {
          ...baseButton,
          backgroundColor: "transparent",
        },
      };
    default:
      return {
        button: baseButton,
      };
  }
};

export const Button: React.FC<ButtonProps> = ({ onPress, disabled = false, variant = "solid", style, children }) => {
  const { theme } = useTheme();
  const buttonStyles = getButtonStyles(variant, disabled, theme.colors);

  return (
    <ButtonProvider variant={variant} disabled={disabled}>
      <PressableScale enabled={!disabled} onPress={!disabled ? onPress : undefined}>
        <View style={[buttonStyles.button, style]}>{children}</View>
      </PressableScale>
    </ButtonProvider>
  );
};
