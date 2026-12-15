import React from "react";
import { useTheme } from "@/hooks/use-theme";
import { Ternary } from "@/components/ternary";
import { View, ViewStyle, Text, TextStyle, Image, StyleSheet, ImageSourcePropType } from "react-native";

const AVATAR_COLORS = [
  "#FF6B6B",
  "#4ECDC4",
  "#45B7D1",
  "#96CEB4",
  "#FFEAA7",
  "#DDA0DD",
  "#98D8C8",
  "#F7DC6F",
  "#BB8FCE",
  "#85C1E9",
  "#F8C471",
  "#82E0AA",
  "#F1948A",
  "#85C1E9",
  "#D7BDE2",
];

const getInitials = (fullName: string): string => {
  return fullName
    .split(" ")
    .map((word) => word.charAt(0))
    .join("")
    .toUpperCase()
    .slice(0, 2);
};

const generateColorFromLabel = (text: string): string => {
  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    hash = text.charCodeAt(i) + ((hash << 5) - hash);
  }

  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
};

interface AvatarProps {
  size?: number;
  label?: string;
  style?: ViewStyle;
  textColor?: string;
  backgroundColor?: string;
  image?: ImageSourcePropType;
}

export const Avatar: React.FC<AvatarProps> = ({ size = 40, label = "", image, backgroundColor, textColor, style }) => {
  const { theme } = useTheme();

  const dynamicContainerStyle: ViewStyle = {
    width: size,
    height: size,
    borderRadius: size / 2,
    backgroundColor: backgroundColor || generateColorFromLabel(label),
  };

  const dynamicTextStyle: TextStyle = {
    fontSize: size * 0.4,
    color: textColor || theme.colors.white,
  };

  const dynamicImageStyle = {
    width: size,
    height: size,
    borderRadius: size / 2,
  };

  return (
    <View style={[styles.container, dynamicContainerStyle, style]}>
      <Ternary condition={!!image}>
        <Image source={image!} style={dynamicImageStyle} />
        <Text style={[styles.text, dynamicTextStyle]}>{getInitials(label)}</Text>
      </Ternary>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
  },

  text: {
    fontWeight: "600",
  },
});
