import { ButtonVariant } from "./button";
import React, { createContext, useContext } from "react";

interface ButtonContextValue {
  disabled: boolean;
  variant: ButtonVariant;
}

const ButtonContext = createContext<ButtonContextValue | undefined>(undefined);

interface ButtonProviderProps {
  disabled: boolean;
  variant: ButtonVariant;
  children: React.ReactNode;
}

export const ButtonProvider: React.FC<ButtonProviderProps> = ({ variant, disabled, children }) => {
  return <ButtonContext.Provider value={{ variant, disabled }}>{children}</ButtonContext.Provider>;
};

export const useButtonContext = () => {
  const context = useContext(ButtonContext);
  if (context === undefined) throw new Error("useButtonContext must be used within a ButtonProvider");
  return context;
};
