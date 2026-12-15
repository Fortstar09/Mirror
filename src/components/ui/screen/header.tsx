import { Row } from "../row";
import React, { type ComponentProps } from "react";
import { type StyleProp, type ViewStyle } from "react-native";

const HEADER_HEIGHT = 56;

type ScreenHeaderProps = ComponentProps<typeof Row> & {
  height?: number;
  style?: StyleProp<ViewStyle>;
};

export const ScreenHeader = ({
  style,
  alignItems = "center",
  height = HEADER_HEIGHT,
  justifyContent = "space-between",
  ...props
}: ScreenHeaderProps) => {
  return <Row alignItems={alignItems} justifyContent={justifyContent} style={[{ height }, style]} {...props} />;
};
