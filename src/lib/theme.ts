import { brand } from "@/constants/theme";

export interface Theme {
  colors: {
    text: string;
    white: string;
    black: string;
    error: string;
    surface: string;
    success: string;
    warning: string;
    primary: string;
    textMuted: string;
    background: string;
    textSubtle: string;
    inputBorder: string;
    inputBackground: string;
  };
}

export const lightTheme: Theme = {
  colors: {
    text: "#1a1a1a",
    white: "#ffffff",
    black: "#000000",
    error: "#ef4444",
    surface: "#f8fafc",
    success: "#10b981",
    warning: "#f59e0b",
    primary: brand,
    textMuted: "#888888",
    textSubtle: "#666666",
    background: "#ffffff",
    inputBorder: "#f8f8f8",
    inputBackground: "#fcfcfc",
  },
};

export const darkTheme: Theme = {
  colors: {
    text: "#ffffff",
    white: "#ffffff",
    black: "#000000",
    error: "#f87171",
    surface: "#1a1a1a",
    success: "#34d399",
    warning: "#fbbf24",
    primary: brand,
    textMuted: "#999999",
    background: "#000000",
    textSubtle: "#cccccc",
    inputBorder: "#1a1a1a",
    inputBackground: "#0f0f0f",
  },
};

