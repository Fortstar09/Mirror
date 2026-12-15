import React, { Fragment } from "react";
import { useTheme } from "@/hooks/use-theme";
import { View, ViewStyle, StatusBar } from "react-native";

interface BackgroundProps {
  style?: ViewStyle;
  children?: React.ReactNode;
  statusBarStyle?: "auto" | "light" | "dark";
}

export const Background: React.FC<BackgroundProps> = ({
  style,
  children,
  statusBarStyle = "auto",
}) => {
  const { theme } = useTheme();
  const backgroundColor = theme.colors.background;

  const getStatusBarStyle = () => {
    if (statusBarStyle !== "auto") return statusBarStyle;
    return theme.colors.text === "#ffffff" ? "light" : "dark";
  };

  return (
    <Fragment>
      <StatusBar
        barStyle={`${getStatusBarStyle()}-content`}
        // backgroundColor={backgroundColor}
      />
      <View style={[{ flex: 1, backgroundColor }, style]}>{children}</View>
    </Fragment>
  );
};
