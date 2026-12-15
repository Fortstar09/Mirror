import React from "react";
import { Text, TextProps } from "./text";
import { TextStyle } from "react-native";
import { useTheme } from "@/hooks/use-theme";

interface SubtitleProps extends Omit<TextProps, "children"> {
  children: React.ReactNode;
  size?: "sm" | "md" | "lg";
  align?: "left" | "center" | "right";
}

export const Subtitle: React.FC<SubtitleProps> = ({
  style,
  children,
  size = "md",
  align = "left",
  fontFamily = "manrope",
  fontWeight = "regular",
  ...props
}) => {
  const { theme } = useTheme();

  const getSubtitleStyles = (): TextStyle => {
    const baseStyles: TextStyle = {
      textAlign: align,
      color: theme.colors.textMuted,
    };

    switch (size) {
      case "lg":
        return { ...baseStyles, fontSize: 18, lineHeight: 28 };
      case "md":
        return { ...baseStyles, fontSize: 16, lineHeight: 24 };
      case "sm":
        return { ...baseStyles, fontSize: 14, lineHeight: 20 };
      default:
        return baseStyles;
    }
  };

  return (
    <Text style={[getSubtitleStyles(), style]} fontFamily={fontFamily} fontWeight={fontWeight} {...props}>
      {children}
    </Text>
  );
};
