import React from "react";
import { ButtonVariant } from "./button";
import { TextStyle } from "react-native";
import { Text, TextProps } from "../text";
import { useButtonContext } from "./context";
import { useTheme } from "@/hooks/use-theme";

interface ButtonTextProps extends Omit<TextProps, "children"> {
  children: React.ReactNode;
}

const getButtonTextStyles = (variant: ButtonVariant, colors: any) => {
  const baseText: TextStyle = {
    fontSize: 14,
  };

  switch (variant) {
    case "solid":
      return {
        ...baseText,
        color: colors.black,
      };
    case "ghost":
      return {
        ...baseText,
        color: colors.text,
      };
    default:
      return baseText;
  }
};

export const ButtonText: React.FC<ButtonTextProps> = ({
  style,
  children,
  fontWeight = "bold",
  fontFamily = "manrope",
  ...props
}) => {
  const { theme } = useTheme();
  const { variant } = useButtonContext();
  const textStyles = getButtonTextStyles(variant, theme.colors);

  return (
    <Text style={[textStyles, style]} fontFamily={fontFamily} fontWeight={fontWeight} {...props}>
      {children}
    </Text>
  );
};
