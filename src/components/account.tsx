import { useMutation } from '@tanstack/react-query';
import { router } from 'expo-router';
import { Camera, LogOut, Trash2 } from 'lucide-react-native';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import { api, errorMessage } from '@/lib/api';
import { canUpload, pickPhotos, uploadPhoto } from '@/lib/media';
import { colors } from '@/theme';
import { MenuRow } from './rows';
import { Avatar, Card, Txt } from './ui';

const signOut = () =>
  Alert.alert('Sign out?', 'You will need your email and password to sign back in.', [
    { text: 'Stay signed in', style: 'cancel' },
    { text: 'Sign out', style: 'destructive', onPress: () => void api.logout() },
  ]);

export const SignOutRow = () => <MenuRow danger icon={LogOut} title="Sign out" onPress={signOut} />;

export const DeleteAccountRow = ({ role }: { role: 'customer' | 'model' }) => (
  <MenuRow danger icon={Trash2} title="Delete account" onPress={() => router.push(`/${role}/delete-account`)} />
);

interface Props {
  name: string;
  email: string;
  detail?: string;
  photo?: string | null;
  onPhoto: (key: string) => Promise<unknown>;
}

/** Photo, name and email at the top of each profile screen. */
export function AccountCard({ name, email, detail, photo, onPhoto }: Props) {
  const upload = useMutation({
    mutationFn: async () => {
      const [picked] = await pickPhotos({ square: true });
      if (picked) await onPhoto(await uploadPhoto(picked, 'profile'));
    },
    onError: (error) => Alert.alert("Photo wasn't changed", errorMessage(error)),
  });

  return (
    <Card style={styles.card}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Change profile photo"
        disabled={!canUpload || upload.isPending}
        onPress={() => upload.mutate()}
        style={upload.isPending && { opacity: 0.5 }}
      >
        <View style={styles.ring}>
          <Avatar name={name} photo={photo} size={84} />
        </View>
        {canUpload ? (
          <View style={styles.camera}>
            <Camera size={15} color={colors.white} />
          </View>
        ) : null}
      </Pressable>
      <Txt size={20} center>
        {name}
      </Txt>
      <Txt size={13} color={colors.muted} center>
        {email}
      </Txt>
      {detail ? (
        <Txt size={13} color={colors.accentText} center>
          {detail}
        </Txt>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { alignItems: 'center', gap: 4, paddingVertical: 22 },
  ring: { borderRadius: 42, backgroundColor: colors.accent, marginBottom: 8 },
  camera: {
    position: 'absolute',
    right: -2,
    bottom: 6,
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 2,
    borderColor: colors.white,
    backgroundColor: colors.accentDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
