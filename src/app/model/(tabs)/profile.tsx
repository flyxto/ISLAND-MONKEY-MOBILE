import { router } from 'expo-router';
import { Pencil } from 'lucide-react-native';
import { ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AccountCard, SignOutRow } from '@/components/account';
import { ModelHeader } from '@/components/model';
import { NotificationsRow } from '@/components/notifications';
import { Frame, Row, TAB_SPACE } from '@/components/shell';
import { Badge, Button, Card, DetailRow, Loading, LoadError, Txt } from '@/components/ui';
import { api, errorMessage } from '@/lib/api';
import { formatDay, fullName } from '@/lib/format';
import { refresh, useModel } from '@/lib/queries';
import { colors, radius } from '@/theme';

export default function ModelProfileScreen() {
  const model = useModel();
  const insets = useSafeAreaInsets();
  const me = model.data;

  const about: [string, string | null | undefined][] = me
    ? [
        ['Phone', me.user.phone],
        ['WhatsApp', me.whatsapp],
        ['Instagram', me.instagram],
        ['Location', me.location],
        ['Date of birth', me.dateOfBirth && formatDay(me.dateOfBirth)],
        ['Gender', me.gender],
        ['Origin', me.origin],
        ['Experience', me.experience],
      ]
    : [];
  const sizes: [string, string | null][] = me
    ? [
        ['Height', me.height],
        ['Weight', me.weight],
        ['Bust or chest', me.bust],
        ['Waist', me.waist],
        ['Hips', me.hips],
        ['Shoe size', me.shoeSize],
        ['Dress size', me.dressSize],
        ['Hair color', me.hairColor],
        ['Eye color', me.eyeColor],
        ['Complexion', me.skinComplexion],
      ]
    : [];
  const rows = (list: [string, string | null | undefined][]) =>
    list.flatMap(([label, value]) => (value ? [<DetailRow key={label} label={label} value={value} />] : []));
  const sizeRows = rows(sizes);

  return (
    <Frame>
      <ModelHeader />
      <ScrollView
        style={{ marginTop: 12, marginHorizontal: 4, backgroundColor: colors.panel, borderTopLeftRadius: radius.panel, borderTopRightRadius: radius.panel }}
        contentContainerStyle={{ padding: 14, gap: 12, paddingBottom: insets.bottom + TAB_SPACE }}
      >
        {me ? (
          <>
            <AccountCard
              name={fullName(me.user)}
              email={me.user.email}
              detail={me.handle}
              photo={me.avatarUrl}
              ownerId={me.id}
              category="models"
              onPhoto={async (avatarUrl) => {
                await api.updateModel({ avatarUrl });
                await refresh('model');
              }}
            />
            <Button kind="glass" icon={Pencil} label="Edit profile" onPress={() => router.push('/model/edit-profile')} />
            <Card>
              <Txt size={15}>About</Txt>
              {me.bio ? (
                <Txt weight="400" color={colors.body}>
                  {me.bio}
                </Txt>
              ) : null}
              {rows(about)}
              {me.modelingType.length > 0 ? (
                <Row style={{ flexWrap: 'wrap', gap: 6 }}>
                  {me.modelingType.map((t) => (
                    <Badge key={t} label={t} />
                  ))}
                </Row>
              ) : null}
            </Card>
            <Card>
              <Txt size={15}>Comp card</Txt>
              {sizeRows.length > 0 ? (
                sizeRows
              ) : (
                <Txt size={13} weight="400" color={colors.muted}>
                  Add your measurements so the studio can match you to shoots.
                </Txt>
              )}
            </Card>
          </>
        ) : model.error ? (
          <LoadError message={errorMessage(model.error)} onRetry={() => void model.refetch()} />
        ) : (
          <Loading />
        )}
        <Card style={{ padding: 6, gap: 0 }}>
          <NotificationsRow />
          <SignOutRow />
        </Card>
      </ScrollView>
    </Frame>
  );
}
