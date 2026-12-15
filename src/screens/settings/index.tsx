import React from "react";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { PressableScale } from "pressto";
import { Alert, ScrollView, StyleSheet, View } from "react-native";
import { Text } from "@/components/ui/text";
import { Row } from "@/components/ui/row";
import { Column } from "@/components/ui/column";
import { Avatar } from "@/components/ui/avatar";
import { useTheme } from "@/hooks/use-theme";
import { useGetProfile } from "@/api/profile";
import { useSignOut, useGetSession } from "@/api/auth";
import { showToast } from "@/store/toast";
import { Background } from "@/components/ui/background";
import { BackArrow } from "@/components/ui/screen/back";
import { ScreenHeader } from "@/components/ui/screen/header";
import { SafeAreaView } from "@/components/ui/safe-area-view";

type RowItem = {
  icon: React.ComponentProps<typeof Ionicons>["name"];
  label: string;
  tone?: "default" | "danger";
  onPress: () => void;
};

const SettingsRow = ({ icon, label, tone = "default", onPress }: RowItem) => {
  const { theme } = useTheme();
  const isDanger = tone === "danger";
  const color = isDanger ? theme.colors.error : theme.colors.text;

  return (
    <PressableScale onPress={onPress} style={styles.row}>
      <Row gap={14} alignItems="center">
        <View style={[styles.rowIcon, isDanger ? { backgroundColor: `${theme.colors.error}12` } : undefined]}>
          <Ionicons name={icon} size={18} color={color} />
        </View>
        <Text
          fontWeight="medium"
          fontFamily="bricolageGrotesque"
          style={{ flex: 1, fontSize: 15, color }}
        >
          {label}
        </Text>
        <Ionicons name="chevron-forward" size={16} color={isDanger ? theme.colors.error : theme.colors.textMuted} />
      </Row>
    </PressableScale>
  );
};

const SectionLabel = ({ label }: { label: string }) => {
  const { theme } = useTheme();
  return (
    <Text
      fontWeight="medium"
      fontFamily="bricolageGrotesque"
      style={{ fontSize: 12, color: theme.colors.textMuted, textTransform: "uppercase", letterSpacing: 0.6, paddingHorizontal: 4 }}
    >
      {label}
    </Text>
  );
};

export const SettingsScreen = () => {
  const router = useRouter();
  const { theme } = useTheme();
  const { data: profile } = useGetProfile();
  const { data: session } = useGetSession();
  const signOut = useSignOut();

  const fullName = [profile?.first_name, profile?.last_name].filter(Boolean).join(" ");

  const handleLogout = () => {
    Alert.alert("Log out", "You'll need to verify your email again to sign back in.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Log out",
        style: "destructive",
        onPress: () => {
          router.replace("/");
          signOut.mutate(undefined, {
            onSuccess: () => showToast("You have been logged out", "success"),
          });
        },
      },
    ]);
  };

  return (
    <Background>
      <SafeAreaView>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
          <Column gap={28}>
            <ScreenHeader>
              <BackArrow />
            </ScreenHeader>

            <Text fontWeight="bold" fontFamily="bricolageGrotesque" style={{ fontSize: 24, color: theme.colors.text }}>
              Settings
            </Text>

            {/* Profile display */}
            <Row gap={14} alignItems="center">
              <Avatar size={52} label={fullName || "Profile"} />
              <Column gap={2}>
                <Text fontWeight="semibold" fontFamily="bricolageGrotesque" style={{ fontSize: 17, color: theme.colors.text }}>
                  {fullName || "Complete your profile"}
                </Text>
                <Text fontFamily="bricolageGrotesque" style={{ fontSize: 14, color: theme.colors.textMuted }}>
                  {session?.user?.email ?? ""}
                </Text>
              </Column>
            </Row>

            {/* General section */}
            <Column gap={8}>
              <SectionLabel label="General" />
              <View style={[styles.group, { borderColor: theme.colors.inputBorder }]}>
                <SettingsRow icon="person-outline" label="Edit Profile" onPress={() => router.push("/settings/profile")} />
                <View style={[styles.separator, { backgroundColor: theme.colors.inputBorder }]} />
                <SettingsRow icon="help-circle-outline" label="Help & Support" onPress={() => router.push("/support")} />
              </View>
            </Column>

            {/* Account section */}
            <Column gap={8}>
              <SectionLabel label="Account" />
              <View style={[styles.group, { borderColor: theme.colors.inputBorder }]}>
                <SettingsRow icon="log-out-outline" label="Log out" tone="danger" onPress={handleLogout} />
              </View>
            </Column>

            {/* Footer */}
            <Column alignItems="center" gap={4} style={styles.footer}>
              <Text fontFamily="bricolageGrotesque" style={{ fontSize: 12, color: theme.colors.textMuted }}>
                Openbook
              </Text>
            </Column>
          </Column>
        </ScrollView>
      </SafeAreaView>
    </Background>
  );
};

const styles = StyleSheet.create({
  scroll: {
    flexGrow: 1,
    paddingBottom: 48,
  },

  group: {
    borderWidth: 1,
    borderRadius: 16,
    overflow: "hidden",
  },

  row: {
    paddingHorizontal: 16,
    paddingVertical: 14,
  },

  rowIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },

  separator: {
    height: 1,
    marginLeft: 66,
  },

  footer: {
    paddingTop: 8,
  },
});
