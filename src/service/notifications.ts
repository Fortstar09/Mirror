import { getLocalDatabase } from "@/store/storage";
import * as Notifications from "expo-notifications";
import { AndroidImportance, IosAuthorizationStatus } from "expo-notifications";
import { Platform } from "react-native";

const CHANNEL_ID = "daily-reminder";
const REMINDER_ID = "mirror-daily-reminder";

export type ReminderStatus =
  | "scheduled"
  | "permission-denied"
  | "channel-disabled"
  | "unsupported";

if (Platform.OS === "android" || Platform.OS === "ios") {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}

function isAllowed(permission: Notifications.NotificationPermissionsStatus) {
  if (Platform.OS === "ios" && permission.ios) {
    return (
      permission.ios.status === IosAuthorizationStatus.AUTHORIZED ||
      permission.ios.status === IosAuthorizationStatus.PROVISIONAL ||
      permission.ios.status === IosAuthorizationStatus.EPHEMERAL
    );
  }
  return permission.granted;
}

let syncQueue: Promise<unknown> = Promise.resolve();

export function syncDailyReminder(requestPermission = false): Promise<ReminderStatus> {
  const next = syncQueue.then(
    () => synchronize(requestPermission),
    () => synchronize(requestPermission),
  );
  syncQueue = next.then(() => undefined, () => undefined);
  return next;
}

async function synchronize(requestPermission: boolean): Promise<ReminderStatus> {
  if (Platform.OS !== "android" && Platform.OS !== "ios") return "unsupported";

  const database = await getLocalDatabase();
  if (!database) throw new Error("Complete onboarding before setting a reminder.");
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(database.profile.dailyReminderTime);
  if (!match) throw new Error("The saved reminder time is invalid.");

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: "Daily reminder",
      importance: AndroidImportance.DEFAULT,
    });
  }

  let permission = await Notifications.getPermissionsAsync();
  if (!isAllowed(permission) && requestPermission && permission.canAskAgain) {
    permission = await Notifications.requestPermissionsAsync();
  }
  if (!isAllowed(permission)) {
    if (requestPermission) {
      await Notifications.cancelScheduledNotificationAsync(REMINDER_ID);
    }
    return "permission-denied";
  }

  await Notifications.scheduleNotificationAsync({
    identifier: REMINDER_ID,
    content: {
      title: "Time to check in",
      body: "Mark today's habits as done.",
      sound: "default",
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: Number(match[1]),
      minute: Number(match[2]),
      channelId: CHANNEL_ID,
    },
  });
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  if (!scheduled.some((notification) => notification.identifier === REMINDER_ID)) {
    throw new Error("The device did not retain the scheduled reminder.");
  }

  if (Platform.OS === "android") {
    const channel = await Notifications.getNotificationChannelAsync(CHANNEL_ID);
    if (channel?.importance === AndroidImportance.NONE) {
      return "channel-disabled";
    }
  }
  return "scheduled";
}
