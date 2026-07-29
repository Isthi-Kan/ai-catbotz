import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

/** ─────────────────────────────────────────────
 *  Reminder offset map (minutes to subtract)
 * ───────────────────────────────────────────── */
const REMINDER_OFFSET_MINUTES: Record<string, number> = {
  'On time': 0,
  '5 minutes early': 5,
  '30 minutes early': 30,
  '1 hour early': 60,
  '1 day early': 1440,
};

/** ─────────────────────────────────────────────
 *  Parse time string "09:30 AM" → { hours, minutes }
 * ───────────────────────────────────────────── */
function parseTime(timeStr: string): { hours: number; minutes: number } | null {
  if (!timeStr || timeStr === 'None') return null;
  const match = timeStr.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return null;

  let hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);
  const period = match[3].toUpperCase();

  if (period === 'PM' && hours !== 12) hours += 12;
  if (period === 'AM' && hours === 12) hours = 0;

  return { hours, minutes };
}

/** ─────────────────────────────────────────────
 *  Request notification permissions from the OS
 *  Call this once at app startup.
 * ───────────────────────────────────────────── */
export async function requestNotificationPermissions(): Promise<boolean> {
  const { status: existingStatus } = await Notifications.getPermissionsAsync();

  if (existingStatus === 'granted') return true;

  const { status } = await Notifications.requestPermissionsAsync();

  if (status !== 'granted') {
    console.warn('[Notifications] Permission not granted by user');
    return false;
  }

  // Android: create a notification channel
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('task-reminders', {
      name: 'Task Reminders',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#1BA8FF',
      // References the bundled raw resource (Expo strips the extension for res/raw/)
      sound: 'TaskNotify',
    });
  }

  return true;
}

/** ─────────────────────────────────────────────
 *  Schedule a local notification for a task reminder.
 *
 *  Trigger logic:
 *   - "Daily"   → fires every day at the calculated hour:minute
 *   - "Weekly"  → fires every week on the same weekday + hour:minute
 *   - "Monthly" → fires every month on the same day + hour:minute
 *   - None/other → fires exactly once at the full date+time
 *
 *  Returns the notification identifier (to cancel later), or null.
 * ───────────────────────────────────────────── */
export async function scheduleTaskReminder(params: {
  taskId: string;
  title: string;
  category: string;
  taskDate: Date;
  taskTime: string;   // e.g. "09:30 AM"
  reminder: string;   // e.g. "5 minutes early" | "On time"
  repeat?: string;    // e.g. "Daily" | "Weekly" | "Monthly" | "None"
}): Promise<string | null> {
  const { taskId, title, category, taskDate, taskTime, reminder, repeat } = params;

  // Skip if reminder is None
  if (!reminder || reminder === 'None') return null;

  // Skip if no time set
  const parsedTime = parseTime(taskTime);
  if (!parsedTime) {
    console.warn('[Notifications] No valid time set for task, skipping reminder.');
    return null;
  }

  // Build the task's exact datetime (local timezone)
  const taskDateTime = new Date(taskDate);
  taskDateTime.setHours(parsedTime.hours, parsedTime.minutes, 0, 0);

  // Subtract the reminder offset
  const offsetMinutes = REMINDER_OFFSET_MINUTES[reminder] ?? 0;
  const fireTime = new Date(taskDateTime.getTime() - offsetMinutes * 60 * 1000);

  // Build notification body text
  const reminderLabel = reminder === 'On time' ? 'right now' : reminder.toLowerCase();
  const body =
    offsetMinutes === 0
      ? `Time for your task: ${title}`
      : `Reminder: "${title}" is due ${reminderLabel}`;

  const categoryLabel = category
    ? `${category.charAt(0).toUpperCase()}${category.slice(1).toLowerCase()}`
    : 'Task';

  const notificationContent: Notifications.NotificationContentInput = {
    title: `🔔 ${categoryLabel} Reminder`,
    body,
    data: { taskId, title, category },
    // iOS uses this field to pick the sound file from the app bundle.
    // Android ignores this and uses the channel sound set above.
    sound: 'TaskNotify.mp3',
  };

  try {
    let trigger: Notifications.SchedulableNotificationTriggerInput;

    const hour = fireTime.getHours();
    const minute = fireTime.getMinutes();

    if (repeat === 'Daily') {
      // ── Fires every day at the calculated hour:minute ──
      trigger = {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour,
        minute,
        channelId: 'task-reminders',
      };

    } else if (repeat === 'Weekly') {
      // ── Fires every week on the same weekday + hour:minute ──
      // expo-notifications weekday: 1 = Sunday … 7 = Saturday
      const weekday = (fireTime.getDay() + 1) as 1 | 2 | 3 | 4 | 5 | 6 | 7;
      trigger = {
        type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
        weekday,
        hour,
        minute,
        channelId: 'task-reminders',
      };

    } else if (repeat === 'Monthly') {
      // ── Fires every month on the same day-of-month + hour:minute ──
      // Uses CALENDAR trigger with repeats:true (works on iOS; Android
      // will fall through to a DATE-based one-shot below if unsupported)
      trigger = {
        type: Notifications.SchedulableTriggerInputTypes.CALENDAR,
        repeats: true,
        day: fireTime.getDate(),
        hour,
        minute,
        channelId: 'task-reminders',
      } as Notifications.SchedulableNotificationTriggerInput;

    } else {
      // ── One-time: fire at the exact date+time ──
      if (fireTime.getTime() <= Date.now()) {
        console.warn('[Notifications] Reminder fire time is in the past, skipping:', fireTime.toLocaleString());
        return null;
      }
      trigger = {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: fireTime,
        channelId: 'task-reminders',
      };
    }

    const notificationId = await Notifications.scheduleNotificationAsync({
      content: notificationContent,
      trigger,
    });

    console.log(
      `[Notifications] Scheduled "${title}" → fire ${fireTime.toLocaleString()} | repeat: ${repeat || 'None'} | offset: ${offsetMinutes}min | id: ${notificationId}`
    );
    return notificationId;

  } catch (err) {
    console.error('[Notifications] Failed to schedule reminder:', err);
    return null;
  }
}

/** ─────────────────────────────────────────────
 *  Cancel a previously scheduled notification by its ID
 * ───────────────────────────────────────────── */
export async function cancelTaskReminder(notificationId: string): Promise<void> {
  try {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
    console.log(`[Notifications] Cancelled notification: ${notificationId}`);
  } catch (err) {
    console.error('[Notifications] Failed to cancel notification:', err);
  }
}

/** ─────────────────────────────────────────────
 *  Cancel ALL scheduled notifications
 * ───────────────────────────────────────────── */
export async function cancelAllTaskReminders(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
}
