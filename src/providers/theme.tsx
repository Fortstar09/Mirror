import { useColorScheme } from "react-native";
import React, { createContext, useState } from "react";
import { lightTheme, darkTheme, Theme } from "@/lib/theme";

type ColorMode = "light" | "dark" | "system";

interface ThemeContextType {
  theme: Theme;
  colorMode: ColorMode;
  toggleColorMode: () => void;
  setColorMode: (mode: ColorMode) => void;
}

export const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemColorScheme = useColorScheme();
  const [colorMode, setColorMode] = useState<ColorMode>("system");

  const getActiveTheme = (): Theme => {
    if (colorMode === "system") return systemColorScheme === "dark" ? darkTheme : lightTheme;
    return colorMode === "dark" ? darkTheme : lightTheme;
  };

  const toggleColorMode = () => {
    setColorMode((prev) => {
      if (prev === "light") return "dark";
      if (prev === "dark") return "system";
      return "light";
    });
  };

  const value: ThemeContextType = {
    colorMode,
    setColorMode,
    toggleColorMode,
    theme: getActiveTheme(),
  };

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
