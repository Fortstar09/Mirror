import React from "react";
import { ViewStyle } from "react-native";
import { SafeAreaView as RNSafeAreaView, SafeAreaViewProps } from "react-native-safe-area-context";

interface CustomSafeAreaViewProps extends Omit<SafeAreaViewProps, "style"> {
  style?: ViewStyle;
  children: React.ReactNode;
  edges?: ("top" | "right" | "bottom" | "left")[];
}

export const SafeAreaView: React.FC<CustomSafeAreaViewProps> = ({ style, children, edges = ["top"], ...props }) => {
  const defaultStyle: ViewStyle = {
    flex: 1,
    paddingHorizontal: 16,
  };

  const combinedStyle = [defaultStyle, style];

  return (
    <RNSafeAreaView style={combinedStyle} edges={edges} {...props}>
      {children}
    </RNSafeAreaView>
  );
};
