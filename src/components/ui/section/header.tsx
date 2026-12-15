import React from "react";
import { useTheme } from "@/hooks/use-theme";
import { Text, TextProps } from "@/components/ui/text";

export const SectionHeader = ({ style, children, ...props }: TextProps) => {
  const { theme } = useTheme();

  return (
    <Text
      fontWeight="medium"
      fontFamily="bricolageGrotesque"
      style={[style, { color: theme.colors.textSubtle, fontSize: 12 }]}
    >
      {children}
    </Text>
  );
};
