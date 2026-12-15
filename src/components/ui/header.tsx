import React from "react";
import { Text, TextProps } from "./text";
import { TextStyle } from "react-native";
import { useTheme } from "@/hooks/use-theme";

interface HeaderProps extends Omit<TextProps, "children"> {
  children: React.ReactNode;
  size?: "sm" | "md" | "lg";
  align?: "left" | "center" | "right";
}

export const Header: React.FC<HeaderProps> = ({
  style,
  children,
  size = "md",
  align = "left",
  fontWeight = "bold",
  fontFamily = "bricolageGrotesque",
  ...props
}) => {
  const { theme } = useTheme();

  const getHeaderStyles = (): TextStyle => {
    const baseStyles: TextStyle = {
      textAlign: align,
      color: theme.colors.text,
    };

    switch (size) {
      case "lg":
        return { ...baseStyles, fontSize: 32, lineHeight: 40 };
      case "md":
        return { ...baseStyles, fontSize: 28, lineHeight: 36 };
      case "sm":
        return { ...baseStyles, fontSize: 24, lineHeight: 32 };
      default:
        return baseStyles;
    }
  };

  return (
    <Text style={[getHeaderStyles(), style]} fontFamily={fontFamily} fontWeight={fontWeight} {...props}>
      {children}
    </Text>
  );
};
