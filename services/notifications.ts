import * as Notifications from "expo-notifications";
export async function setDailyReminder(
  enabled: boolean,
  hour = 19,
  minute = 0,
) {
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (!enabled) return;
  const permission = await Notifications.requestPermissionsAsync();
  if (!permission.granted) return;
  await Notifications.scheduleNotificationAsync({
    content: {
      title: "🇩🇪 German time",
      body: "Your words are waiting. Every fucking day.",
      sound: true,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
    },
  });
}
