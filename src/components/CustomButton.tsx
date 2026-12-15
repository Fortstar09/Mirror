import React from "react";
import { brand, onBrand } from "@/constants/theme";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

interface CustomButtonProps {
  title: string;
  handlePress: () => void;
  containerStyles?: object;
  icon?: React.ReactNode;
  textStyles?: object;
  isLoading?: boolean;
}

const CustomButton = ({
  title,
  handlePress,
  containerStyles,
  textStyles,
  icon,
  isLoading = false,
}: CustomButtonProps) => {
  return (
    <TouchableOpacity
      onPress={handlePress}
      activeOpacity={0.7}
      style={[
        styles.container,
        isLoading ? styles.loadingContainer : styles.activeContainer,
        containerStyles,
      ]}
      disabled={isLoading}
    >
      {isLoading && (
        <ActivityIndicator
          animating={isLoading}
          color="#98A0AD"
          size={24}
          style={styles.loader}
        />
      )}

      <Text
        style={[
          styles.text,
          isLoading ? styles.loadingText : styles.activeText,
          textStyles,
        ]}
      >
        {title}
      </Text>

      {icon && !isLoading && <View style={styles.iconContainer}>{icon}</View>}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 40,
    minHeight: 30,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  activeContainer: {
    backgroundColor: brand,
  },
  loadingContainer: {
    backgroundColor: "#9CA3AF",
  },
  loader: {
    marginRight: 8,
  },
  text: {
    fontSize: 18,
    fontWeight: "500",
    fontFamily: "jakarta-medium",
  },
  activeText: {
    color: onBrand,
  },
  loadingText: {
    color: "#E5E7EB",
  },
  iconContainer: {
    marginLeft: 8,
  },
});

export default CustomButton;
