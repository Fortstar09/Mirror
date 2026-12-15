import { Text } from "../text";
import { ReactNode } from "react";
import { StyleSheet } from "react-native";

type FormMessageProps = {
  children?: ReactNode;
};

export const FormMessage = ({ children }: FormMessageProps) => {
  return (
    <Text fontWeight="medium" fontFamily="manrope" style={styles.message}>
      {children}
    </Text>
  );
};

const styles = StyleSheet.create({
  message: {
    fontSize: 14,
    marginTop: 8,
    color: "#FF3B30",
  },
});
