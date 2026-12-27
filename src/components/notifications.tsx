import { Bell } from 'lucide-react-native';
import { Linking } from 'react-native';
import { canPush, dismissNotificationsCard, turnOnNotifications, useNotificationPermission } from '@/lib/notifications';
import { colors } from '@/theme';
import { MenuRow } from './rows';
import { Row } from './shell';
import { Button, Card, Txt } from './ui';

/** Explains why before the system prompt appears. Hidden once answered. */
export function NotificationsCard({ detail }: { detail: string }) {
  const permission = useNotificationPermission();
  if (!permission || permission.granted || !permission.canAskAgain || permission.dismissed) return null;
  return (
    <Card>
      <Row>
        <Bell size={18} color={colors.accent} />
        <Txt size={15}>Turn on notifications</Txt>
      </Row>
      <Txt size={13} weight="400" color={colors.muted}>
        {detail}
      </Txt>
      <Row>
        <Button small kind="quiet" label="Not now" onPress={() => void dismissNotificationsCard()} style={{ flex: 1 }} />
        <Button small label="Turn on" onPress={() => void turnOnNotifications()} style={{ flex: 1 }} />
      </Row>
    </Card>
  );
}

/** The on/off line on the profile screens. Android's own settings turn notifications off. */
export function NotificationsRow() {
  const permission = useNotificationPermission();
  if (!canPush || !permission) return null;
  return (
    <MenuRow
      icon={Bell}
      title="Notifications"
      subtitle={permission.granted ? 'On. Tap to choose what you get' : 'Off. Tap to turn on'}
      onPress={() => void (permission.granted ? Linking.openSettings() : turnOnNotifications())}
    />
  );
}
