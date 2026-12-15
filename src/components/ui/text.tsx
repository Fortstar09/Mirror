import React from "react";
import {
  Text as RNText,
  TextProps as RNTextProps,
  TextStyle,
} from "react-native";

export interface TextProps extends RNTextProps {
  fontFamily?: string;
  fontWeight?: TextStyle["fontWeight"];
  children: React.ReactNode;
}

export const Text: React.FC<TextProps> = ({
  style,
  children,
  fontFamily = "ClashDisplay",
  fontWeight = "400",
  ...props
}) => {
  const fontStyle: TextStyle = {
    fontFamily,
    fontWeight,
  };

  return (
    <RNText style={[fontStyle, style]} {...props}>
      {children}
    </RNText>
  );
};
