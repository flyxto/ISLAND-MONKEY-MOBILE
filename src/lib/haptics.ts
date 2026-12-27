import * as Haptics from 'expo-haptics';

const quiet = (run: Promise<void>) => void run.catch(() => undefined);

export const haptics = {
  tap: () => quiet(Haptics.selectionAsync()),
  success: () => quiet(Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)),
  error: () => quiet(Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error)),
};
