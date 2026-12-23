import webPush from 'web-push';
import { env } from '../config/env';
import { User } from '../models/User';

if (env.VAPID_PUBLIC_KEY && env.VAPID_PRIVATE_KEY) {
  webPush.setVapidDetails(env.VAPID_SUBJECT, env.VAPID_PUBLIC_KEY, env.VAPID_PRIVATE_KEY);
}

export const notificationService = {
  async sendGoalPush(payload: {
    matchId: string;
    homeTeamId: string;
    awayTeamId: string;
    title: string;
    body: string;
  }) {
    if (!env.VAPID_PUBLIC_KEY || !env.VAPID_PRIVATE_KEY) return;
    try {
      const subscribers = await User.find({
        pushSubscriptions: { $exists: true, $ne: [] },
        $or: [
          { 'preferences.favoriteTeams': payload.homeTeamId },
          { 'preferences.favoriteTeams': payload.awayTeamId },
        ],
      })
        .select('pushSubscriptions preferences.notifications')
        .lean();

      for (const user of subscribers) {
        if (user.preferences?.notifications?.goals === false) continue;
        for (const sub of user.pushSubscriptions || []) {
          webPush
            .sendNotification(
              sub as any,
              JSON.stringify({
                title: payload.title,
                body: payload.body,
                url: `/matches/${payload.matchId}`,
              })
            )
            .catch(() => {
              // ignore expired push subscription
            });
        }
      }
    } catch (err) {
      console.warn('[WebPush] Notification dispatch warning:', err);
    }
  },
};
