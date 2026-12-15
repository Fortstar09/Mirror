import React from "react";
import { ScrollView } from "react-native";
import { Text } from "@/components/ui/text";
import { useTheme } from "@/hooks/use-theme";
import { Column } from "@/components/ui/column";
import { Background } from "@/components/ui/background";
import { BackArrow } from "@/components/ui/screen/back";
import { HeaderTitle } from "@/components/ui/screen/title";
import { ScreenHeader } from "@/components/ui/screen/header";
import { SafeAreaView } from "@/components/ui/safe-area-view";

export const SupportScreen = () => {
  const { theme } = useTheme();

  return (
    <Background>
      <SafeAreaView>
        <ScrollView showsVerticalScrollIndicator={false}>
          <Column gap={12}>
            <ScreenHeader>
              <BackArrow />
            </ScreenHeader>

            <Column gap={32}>
              <Column>
                <HeaderTitle>Contact Us</HeaderTitle>
              </Column>

              <Text fontFamily="bricolageGrotesque" style={{ color: theme.colors.text }}>
                Reach out to use here.
              </Text>
            </Column>
          </Column>
        </ScrollView>
      </SafeAreaView>
    </Background>
  );
};
