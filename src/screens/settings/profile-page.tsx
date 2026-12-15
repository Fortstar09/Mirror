import { z } from "zod";
import React from "react";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { SheetManager } from "react-native-actions-sheet";
import { ScrollView, ActivityIndicator, Alert, StyleSheet, View } from "react-native";
import { useForm, Controller, type UseFormReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useSignOut } from "@/api/auth";
import {
  useGetProfileDetails,
  useUpdateParentProfile,
  useUpdateSchoolProfile,
  type ProfileDetails,
} from "@/api/profile";
import { useGetSchoolTypes } from "@/api/school";
import { showToast } from "@/store/toast";
import { Row } from "@/components/ui/row";
import { Text } from "@/components/ui/text";
import { Avatar } from "@/components/ui/avatar";
import { Column } from "@/components/ui/column";
import { Label } from "@/components/ui/input/label";
import { Select } from "@/components/ui/input/select";
import { Button } from "@/components/ui/button/button";
import { Input } from "@/components/ui/input/text-input";
import { useTheme } from "@/hooks/use-theme";
import { Background } from "@/components/ui/background";
import { BackArrow } from "@/components/ui/screen/back";
import { ButtonText } from "@/components/ui/button/text";
import { FormMessage } from "@/components/ui/form/message";
import { HeaderTitle } from "@/components/ui/screen/title";
import { BottomAction } from "@/components/ui/bottom-action";
import { ScreenHeader } from "@/components/ui/screen/header";
import { SafeAreaView } from "@/components/ui/safe-area-view";
import { HeaderSubtitle } from "@/components/ui/screen/subtitle";

const INCOME_FREQUENCIES = [
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
  { value: "bi-weekly", label: "Bi-weekly" },
  { value: "monthly", label: "Monthly" },
];

const INCOME_RANGES = [
  { value: "below-50k", label: "Below N50,000" },
  { value: "50k-100k", label: "N50,000 - N100,000" },
  { value: "100k-200k", label: "N100,000 - N200,000" },
  { value: "200k-500k", label: "N200,000 - N500,000" },
  { value: "above-500k", label: "Above N500,000" },
];

const phoneSchema = z.string().min(1, "Phone number is required").regex(/^[+]?[0-9 ]+$/, "Enter a valid phone number");

const parentProfileSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  phone: phoneSchema,
  address: z.string().min(1, "Residential address is required"),
  incomeFrequency: z.string().min(1, "Income frequency is required"),
  incomeRange: z.string().min(1, "Income range is required"),
});

const schoolProfileSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  phone: phoneSchema,
  schoolName: z.string().min(1, "School name is required"),
  schoolType: z.string().min(1, "School type is required"),
  schoolEmail: z.string().min(1, "School email is required").email("Enter a valid email"),
  schoolAddress: z.string().min(1, "School address is required"),
});

type ParentProfileForm = z.infer<typeof parentProfileSchema>;
type SchoolProfileForm = z.infer<typeof schoolProfileSchema>;

const getLabelForValue = (options: { value: string; label: string }[], value?: string) =>
  options.find((o) => o.value === value)?.label ?? "";

const getFullName = (details?: ProfileDetails | null) =>
  [details?.profile.first_name, details?.profile.last_name].filter(Boolean).join(" ") || "Your account";

const getProfileCompletion = (details?: ProfileDetails | null) => {
  if (!details?.profile.role) return 25;

  if (details.profile.role === "parent") {
    const fields = [
      details.profile.first_name,
      details.profile.last_name,
      details.profile.phone,
      details.profile.address,
      details.profile.income_frequency,
      details.profile.income_range,
    ];
    return Math.round((fields.filter(Boolean).length / fields.length) * 100);
  }

  const fields = [
    details.profile.first_name,
    details.profile.last_name,
    details.profile.phone,
    details.school?.name,
    details.school?.type,
    details.school?.email,
    details.school?.address,
  ];
  return Math.round((fields.filter(Boolean).length / fields.length) * 100);
};

const ParentProfileFields = ({
  form,
  isSaving,
  onIncomeFrequencyPress,
  onIncomeRangePress,
}: {
  isSaving: boolean;
  form: UseFormReturn<ParentProfileForm>;
  onIncomeRangePress: () => void;
  onIncomeFrequencyPress: () => void;
}) => {
  const incomeFrequency = form.watch("incomeFrequency");
  const incomeRange = form.watch("incomeRange");

  return (
    <Column gap={20}>
      <Row gap={12}>
        <Column flex={1}>
          <Label>First Name</Label>
          <Controller
            control={form.control}
            name="firstName"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input editable={!isSaving} value={value} onBlur={onBlur} onChangeText={onChange} placeholder="First name" />
            )}
          />
          {form.formState.errors.firstName ? <FormMessage>{form.formState.errors.firstName.message}</FormMessage> : null}
        </Column>
        <Column flex={1}>
          <Label>Last Name</Label>
          <Controller
            control={form.control}
            name="lastName"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input editable={!isSaving} value={value} onBlur={onBlur} onChangeText={onChange} placeholder="Last name" />
            )}
          />
          {form.formState.errors.lastName ? <FormMessage>{form.formState.errors.lastName.message}</FormMessage> : null}
        </Column>
      </Row>

      <Column>
        <Label>Phone Number</Label>
        <Controller
          control={form.control}
          name="phone"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input editable={!isSaving} value={value} onBlur={onBlur} keyboardType="phone-pad" onChangeText={onChange} placeholder="Enter phone number" />
          )}
        />
        {form.formState.errors.phone ? <FormMessage>{form.formState.errors.phone.message}</FormMessage> : null}
      </Column>

      <Column>
        <Label>Residential Address</Label>
        <Controller
          control={form.control}
          name="address"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input editable={!isSaving} value={value} onBlur={onBlur} onChangeText={onChange} placeholder="Enter address" />
          )}
        />
        {form.formState.errors.address ? <FormMessage>{form.formState.errors.address.message}</FormMessage> : null}
      </Column>

      <Column>
        <Label>Income Frequency</Label>
        <Controller
          control={form.control}
          name="incomeFrequency"
          render={() => (
            <Select value={getLabelForValue(INCOME_FREQUENCIES, incomeFrequency)} placeholder="Select income frequency" onPress={onIncomeFrequencyPress} />
          )}
        />
        {form.formState.errors.incomeFrequency ? <FormMessage>{form.formState.errors.incomeFrequency.message}</FormMessage> : null}
      </Column>

      <Column>
        <Label>Average Income Range</Label>
        <Controller
          control={form.control}
          name="incomeRange"
          render={() => (
            <Select value={getLabelForValue(INCOME_RANGES, incomeRange)} placeholder="Select income range" onPress={onIncomeRangePress} />
          )}
        />
        {form.formState.errors.incomeRange ? <FormMessage>{form.formState.errors.incomeRange.message}</FormMessage> : null}
      </Column>
    </Column>
  );
};

const SchoolProfileFields = ({
  form,
  isSaving,
  schoolTypeLabel,
  onSchoolTypePress,
}: {
  isSaving: boolean;
  schoolTypeLabel: string;
  form: UseFormReturn<SchoolProfileForm>;
  onSchoolTypePress: () => void;
}) => {
  return (
    <Column gap={20}>
      <Row gap={12}>
        <Column flex={1}>
          <Label>Contact First Name</Label>
          <Controller
            control={form.control}
            name="firstName"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input editable={!isSaving} value={value} onBlur={onBlur} onChangeText={onChange} placeholder="First name" />
            )}
          />
          {form.formState.errors.firstName ? <FormMessage>{form.formState.errors.firstName.message}</FormMessage> : null}
        </Column>
        <Column flex={1}>
          <Label>Contact Last Name</Label>
          <Controller
            control={form.control}
            name="lastName"
            render={({ field: { onChange, onBlur, value } }) => (
              <Input editable={!isSaving} value={value} onBlur={onBlur} onChangeText={onChange} placeholder="Last name" />
            )}
          />
          {form.formState.errors.lastName ? <FormMessage>{form.formState.errors.lastName.message}</FormMessage> : null}
        </Column>
      </Row>

      <Column>
        <Label>Contact Phone Number</Label>
        <Controller
          control={form.control}
          name="phone"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input editable={!isSaving} value={value} onBlur={onBlur} keyboardType="phone-pad" onChangeText={onChange} placeholder="Enter phone number" />
          )}
        />
        {form.formState.errors.phone ? <FormMessage>{form.formState.errors.phone.message}</FormMessage> : null}
      </Column>

      <Column>
        <Label>School Name</Label>
        <Controller
          control={form.control}
          name="schoolName"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input editable={!isSaving} value={value} onBlur={onBlur} onChangeText={onChange} placeholder="School name" />
          )}
        />
        {form.formState.errors.schoolName ? <FormMessage>{form.formState.errors.schoolName.message}</FormMessage> : null}
      </Column>

      <Column>
        <Label>School Type</Label>
        <Controller
          control={form.control}
          name="schoolType"
          render={() => <Select value={schoolTypeLabel} placeholder="Select school type" onPress={onSchoolTypePress} />}
        />
        {form.formState.errors.schoolType ? <FormMessage>{form.formState.errors.schoolType.message}</FormMessage> : null}
      </Column>

      <Column>
        <Label>School Email</Label>
        <Controller
          control={form.control}
          name="schoolEmail"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input editable={!isSaving} value={value} onBlur={onBlur} keyboardType="email-address" autoCapitalize="none" onChangeText={onChange} placeholder="school@example.com" />
          )}
        />
        {form.formState.errors.schoolEmail ? <FormMessage>{form.formState.errors.schoolEmail.message}</FormMessage> : null}
      </Column>

      <Column>
        <Label>School Address</Label>
        <Controller
          control={form.control}
          name="schoolAddress"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input editable={!isSaving} value={value} onBlur={onBlur} onChangeText={onChange} placeholder="Enter address" />
          )}
        />
        {form.formState.errors.schoolAddress ? <FormMessage>{form.formState.errors.schoolAddress.message}</FormMessage> : null}
      </Column>
    </Column>
  );
};

export const SettingsProfileScreen = () => {
  const { theme } = useTheme();
  const { data: details, isLoading } = useGetProfileDetails();
  const { data: schoolTypes } = useGetSchoolTypes();
  const updateParentProfile = useUpdateParentProfile();
  const updateSchoolProfile = useUpdateSchoolProfile();
  const signOut = useSignOut();

  const parentForm = useForm<ParentProfileForm>({
    resolver: zodResolver(parentProfileSchema),
    mode: "onChange",
    defaultValues: { firstName: "", lastName: "", phone: "", address: "", incomeFrequency: "", incomeRange: "" },
  });

  const schoolForm = useForm<SchoolProfileForm>({
    resolver: zodResolver(schoolProfileSchema),
    mode: "onChange",
    defaultValues: { firstName: "", lastName: "", phone: "", schoolName: "", schoolType: "", schoolEmail: "", schoolAddress: "" },
  });

  React.useEffect(() => {
    if (!details) return;

    if (details.profile.role === "parent") {
      parentForm.reset({
        firstName: details.profile.first_name ?? "",
        lastName: details.profile.last_name ?? "",
        phone: details.profile.phone ?? "",
        address: details.profile.address ?? "",
        incomeFrequency: details.profile.income_frequency ?? "",
        incomeRange: details.profile.income_range ?? "",
      });
    }

    if (details.profile.role === "school") {
      schoolForm.reset({
        firstName: details.profile.first_name ?? "",
        lastName: details.profile.last_name ?? "",
        phone: details.school?.phone ?? details.profile.phone ?? "",
        schoolName: details.school?.name ?? "",
        schoolType: details.school?.type ?? "",
        schoolEmail: details.school?.email ?? "",
        schoolAddress: details.school?.address ?? "",
      });
    }
  }, [details, parentForm, schoolForm]);

  const handleIncomeFrequencyPress = () =>
    SheetManager.show("options", {
      payload: {
        title: "Income Frequency",
        value: parentForm.getValues("incomeFrequency"),
        options: INCOME_FREQUENCIES,
        cb: (value: string) => parentForm.setValue("incomeFrequency", value, { shouldValidate: true }),
      },
    });

  const handleIncomeRangePress = () =>
    SheetManager.show("options", {
      payload: {
        title: "Average Income Range",
        value: parentForm.getValues("incomeRange"),
        options: INCOME_RANGES,
        cb: (value: string) => parentForm.setValue("incomeRange", value, { shouldValidate: true }),
      },
    });

  const handleSchoolTypePress = () =>
    SheetManager.show("school-type", {
      payload: {
        value: schoolForm.getValues("schoolType"),
        cb: (value: string) => schoolForm.setValue("schoolType", value, { shouldValidate: true }),
      },
    });

  const role = details?.profile.role;
  const profileCompletion = getProfileCompletion(details);
  const schoolTypeLabel = getLabelForValue(schoolTypes ?? [], schoolForm.watch("schoolType"));
  const isSaving = updateParentProfile.isPending || updateSchoolProfile.isPending || signOut.isPending;

  const handleParentSubmit = parentForm.handleSubmit((values) =>
    updateParentProfile.mutate(values, {
      onSuccess: () => showToast("Profile updated", "success"),
    }),
  );

  const handleSchoolSubmit = schoolForm.handleSubmit((values) =>
    updateSchoolProfile.mutate(values, {
      onSuccess: () => showToast("Profile updated", "success"),
    }),
  );

  return (
    <Background>
      <SafeAreaView edges={["top", "bottom"]}>
        <Column flex={1} gap={12}>
          <ScreenHeader>
            <BackArrow />
          </ScreenHeader>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
            <Column gap={28}>
              <Column gap={6}>
                <HeaderTitle>Profile</HeaderTitle>
                <HeaderSubtitle>Update the details tied to your Openbook account.</HeaderSubtitle>
              </Column>

              {/* Avatar + completion */}
              <Row gap={16} alignItems="center" style={[styles.avatarRow, { borderColor: theme.colors.inputBorder }]}>
                <Avatar size={52} label={getFullName(details)} />
                <Column flex={1} gap={8}>
                  <Text fontWeight="semibold" fontFamily="bricolageGrotesque" style={{ fontSize: 16, color: theme.colors.text }}>
                    {getFullName(details)}
                  </Text>
                  <Row gap={8} alignItems="center">
                    <View style={[styles.progressTrack, { flex: 1, backgroundColor: theme.colors.inputBorder }]}>
                      <View style={[styles.progressFill, { width: `${profileCompletion}%`, backgroundColor: theme.colors.text }]} />
                    </View>
                    <Text fontWeight="semibold" fontFamily="bricolageGrotesque" style={{ fontSize: 12, color: theme.colors.textMuted }}>
                      {profileCompletion}%
                    </Text>
                  </Row>
                </Column>
              </Row>

              {/* Form */}
              {isLoading && !details ? (
                <Column alignItems="center" justifyContent="center" style={styles.loadingState}>
                  <ActivityIndicator size="small" color={theme.colors.text} />
                </Column>
              ) : null}

              {!isLoading && role === "parent" ? (
                <ParentProfileFields
                  form={parentForm}
                  isSaving={isSaving}
                  onIncomeRangePress={handleIncomeRangePress}
                  onIncomeFrequencyPress={handleIncomeFrequencyPress}
                />
              ) : null}

              {!isLoading && role === "school" ? (
                <SchoolProfileFields
                  form={schoolForm}
                  isSaving={isSaving}
                  schoolTypeLabel={schoolTypeLabel}
                  onSchoolTypePress={handleSchoolTypePress}
                />
              ) : null}
            </Column>
          </ScrollView>

          {role === "parent" ? (
            <BottomAction>
              <Button onPress={handleParentSubmit} disabled={!parentForm.formState.isValid || isSaving}>
                <ButtonText>{isSaving ? "Saving..." : "Save changes"}</ButtonText>
              </Button>
            </BottomAction>
          ) : null}

          {role === "school" ? (
            <BottomAction>
              <Button onPress={handleSchoolSubmit} disabled={!schoolForm.formState.isValid || isSaving}>
                <ButtonText>{isSaving ? "Saving..." : "Save changes"}</ButtonText>
              </Button>
            </BottomAction>
          ) : null}
        </Column>
      </SafeAreaView>
    </Background>
  );
};

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 24,
  },

  avatarRow: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 16,
  },

  progressTrack: {
    height: 6,
    borderRadius: 999,
    overflow: "hidden",
  },

  progressFill: {
    height: "100%",
    borderRadius: 999,
  },

  loadingState: {
    minHeight: 160,
  },
});
