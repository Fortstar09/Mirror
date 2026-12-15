import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useRouter } from "expo-router";
import { useAtom } from "jotai";
import { onboardingAtom } from "@/store/onboarding";
import { getLocalDatabase, saveOnboardingData } from "@/store/storage";
import OnboardingProgress from "@/components/onboarding/OnboardingProgress";
import OnboardingStepOne from "@/components/onboarding/OnboardingStepOne";
import OnboardingStepTwo from "@/components/onboarding/OnboardingStepTwo";
import OnboardingStepThree from "@/components/onboarding/OnboardingStepThree";
import OnboardingStepFour from "@/components/onboarding/OnboardingStepFour";
import OnboardingReview from "@/components/onboarding/OnboardingReview";
import { brand, brandText } from "@/constants/theme";
import { syncDailyReminder } from "@/service/notifications";

const backgrounds = ["#0074DE", "#FFFFFF", "#A39DFF", "#F29B38", "#F29B38"];
export default function OnboardingScreen() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [onboarding] = useAtom(onboardingAtom);
  const [checking, setChecking] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    let active = true;
    getLocalDatabase()
      .then((data) => {
        if (!active) return;
        if (data) router.replace("/home");
        else setChecking(false);
      })
      .catch((error: unknown) => {
        if (!active) return;
        setLoadError(error instanceof Error ? error.message : "Please try again.");
        setChecking(false);
      });
    return () => {
      active = false;
    };
  }, [router, retry]);
  const previous = () => setStep((value) => Math.max(0, value - 1));
  const next = () => setStep((value) => Math.min(4, value + 1));
  const complete = async () => {
    if (saving) return;
    setSaving(true);
    try {
      await saveOnboardingData(onboarding);
    } catch (error) {
      Alert.alert(
        "Unable to complete onboarding",
        error instanceof Error ? error.message : "Please try again.",
      );
      setSaving(false);
      return;
    }
    try {
      await syncDailyReminder(true);
    } catch (error) {
      Alert.alert(
        "Reminder not scheduled",
        error instanceof Error ? error.message : "Please try again from the home screen.",
      );
    } finally {
      setSaving(false);
      router.replace("/home");
    }
  };
  if (checking)
    return (
      <View style={styles.loading}>
        <ActivityIndicator color={brand} />
      </View>
    );
  if (loadError)
    return (
      <View style={styles.loading}>
        <Text style={styles.error}>Unable to load saved data: {loadError}</Text>
        <TouchableOpacity
          accessibilityRole="button"
          onPress={() => {
            setLoadError(null);
            setChecking(true);
            setRetry((value) => value + 1);
          }}
        >
          <Text style={styles.retry}>Try again</Text>
        </TouchableOpacity>
      </View>
    );
  return (
    <View style={[styles.container, { backgroundColor: backgrounds[step] }]}>
      {step < 4 && <OnboardingProgress currentStep={step} />}
      {step === 0 && <OnboardingStepOne onContinue={next} />}
      {step === 1 && (
        <OnboardingStepTwo onContinue={next} onPrevious={previous} />
      )}
      {step === 2 && (
        <OnboardingStepThree onContinue={next} onPrevious={previous} />
      )}
      {step === 3 && (
        <OnboardingStepFour onContinue={next} onPrevious={previous} />
      )}
      {step === 4 && (
        <OnboardingReview
          data={onboarding}
          onPrevious={previous}
          onComplete={complete}
          saving={saving}
        />
      )}
    </View>
  );
}
const styles = StyleSheet.create({
  container: { flex: 1 },
  loading: { flex: 1, justifyContent: "center" },
  error: { textAlign: "center", marginHorizontal: 24, marginBottom: 16 },
  retry: { textAlign: "center", fontSize: 16, color: brandText },
});
