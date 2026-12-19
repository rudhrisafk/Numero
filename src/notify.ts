import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import type { TimeEvent } from './engine/predict';

const BASE = 7000;

/** Schedules one reminder at 9:00 local time on the day before each upcoming change. Android app only. */
export async function enableReminders(events: TimeEvent[], now: Date): Promise<string> {
  if (!Capacitor.isNativePlatform()) return 'Reminders work in the Android app. They cannot be set from a browser.';
  const perm = await LocalNotifications.requestPermissions();
  if (perm.display !== 'granted') return 'Notification permission was not given. Allow notifications for this app in Android settings.';
  await disableReminders();
  const list = events.filter((e) => e.at.getTime() - now.getTime() > 36 * 3600000).slice(0, 40);
  const notifications = list.map((e, i) => {
    const at = new Date(e.at.getTime() - 86400000); at.setHours(9, 0, 0, 0);
    return { id: BASE + i, title: `Tomorrow: ${e.title}`, body: e.text.slice(0, 160), schedule: { at, allowWhileIdle: false } };
  }).filter((n) => n.schedule.at.getTime() > now.getTime());
  if (!notifications.length) return 'No upcoming changes in the next 3 years to remind you about.';
  await LocalNotifications.schedule({ notifications });
  return `${notifications.length} reminders set, each at 9:00 AM the day before the change.`;
}

export async function disableReminders(): Promise<string> {
  if (!Capacitor.isNativePlatform()) return '';
  const pending = await LocalNotifications.getPending();
  const mine = pending.notifications.filter((n) => n.id >= BASE && n.id < BASE + 1000);
  if (mine.length) await LocalNotifications.cancel({ notifications: mine.map((n) => ({ id: n.id })) });
  return 'Reminders turned off.';
}
