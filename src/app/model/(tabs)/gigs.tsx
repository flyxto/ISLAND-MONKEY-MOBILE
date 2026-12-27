import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Camera, Plus } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { GIG_STATUS, ModelHeader } from '@/components/model';
import { Frame, PanelList } from '@/components/shell';
import { Badge, Button, Empty, Photo, Txt } from '@/components/ui';
import { lkr } from '@/lib/format';
import { useGigs } from '@/lib/queries';
import { colors, gradients, radius } from '@/theme';

export default function Gigs() {
  const gigs = useGigs();
  const create = () => router.push('/model/gig/new');
  return (
    <Frame>
      <ModelHeader />
      <View style={{ height: 12 }} />
      <PanelList
        title="My gigs"
        right={<Button small icon={Plus} label="New gig" onPress={create} />}
        data={gigs.data ?? []}
        state={gigs}
        keyOf={(g) => g.id}
        renderItem={(g) => (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${g.title}, ${GIG_STATUS[g.status].label}`}
            onPress={() => router.push(`/model/gig/${g.id}`)}
            style={({ pressed }) => pressed && { transform: [{ scale: 0.98 }] }}
          >
            <Photo source={g.coverImageUrl} style={styles.photo}>
              <LinearGradient colors={gradients.photo} style={StyleSheet.absoluteFill} />
              <View style={{ alignItems: 'flex-end' }}>
                <Badge {...GIG_STATUS[g.status]} />
              </View>
              <View>
                <Txt size={20} color={colors.white}>
                  {g.title}
                </Txt>
                <Txt size={13} color={colors.white}>
                  {lkr(g.hourlyRateLkr)} per hour • {g.durationHours}
                </Txt>
              </View>
            </Photo>
          </Pressable>
        )}
        empty={
          <Empty icon={Camera} title="No gigs yet" detail="Publish a gig so clients can see your work and rate." action={{ label: 'Create a gig', onPress: create }} />
        }
      />
    </Frame>
  );
}

const styles = StyleSheet.create({
  photo: { height: 190, borderRadius: radius.lg, padding: 16, justifyContent: 'space-between' },
});
