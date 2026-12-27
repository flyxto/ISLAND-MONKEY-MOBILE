import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { KeyboardAvoidingView, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AccountCard, SignOutRow } from '@/components/account';
import { PartnerHeader } from '@/components/partner';
import { Frame, TAB_SPACE } from '@/components/shell';
import { Button, Card, Field, Loading, LoadError, Notice, Txt } from '@/components/ui';
import { api, errorMessage } from '@/lib/api';
import { haptics } from '@/lib/haptics';
import { refresh, usePartner } from '@/lib/queries';
import type { Partner } from '@/lib/types';
import { colors, radius } from '@/theme';

export default function PartnerProfile() {
  const partner = usePartner();
  const insets = useSafeAreaInsets();
  return (
    <Frame>
      <PartnerHeader />
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          style={{ marginTop: 12, marginHorizontal: 4, backgroundColor: colors.panel, borderTopLeftRadius: radius.panel, borderTopRightRadius: radius.panel }}
          contentContainerStyle={{ padding: 14, gap: 12, paddingBottom: insets.bottom + TAB_SPACE }}
        >
          {partner.data ? (
            <Details key={partner.data.id} partner={partner.data} />
          ) : partner.error ? (
            <LoadError message={errorMessage(partner.error)} onRetry={() => void partner.refetch()} />
          ) : (
            <Loading />
          )}
          <Card style={{ padding: 6 }}>
            <SignOutRow />
          </Card>
        </ScrollView>
      </KeyboardAvoidingView>
    </Frame>
  );
}

function Details({ partner }: { partner: Partner }) {
  const [storeName, setStoreName] = useState(partner.storeName);
  const [phone, setPhone] = useState(partner.phone ?? '');
  const changed = storeName.trim() !== partner.storeName || phone.trim() !== (partner.phone ?? '');
  const save = useMutation({
    mutationFn: () => api.updatePartner({ storeName: storeName.trim(), phone: phone.trim() }),
    onSuccess: () => {
      haptics.success();
      return refresh('partner');
    },
    onError: haptics.error,
  });
  return (
    <View style={{ gap: 12 }}>
      <AccountCard
        name={partner.storeName}
        email={partner.email}
        photo={partner.avatarUrl}
        ownerId={partner.id}
        category="partners"
        onPhoto={async (avatarUrl) => {
          await api.updatePartner({ avatarUrl });
          await refresh('partner');
        }}
      />
      <Card style={{ gap: 16 }}>
        <Txt size={15}>Store details</Txt>
        <Field label="Store name" value={storeName} onChangeText={setStoreName} />
        <Field label="Phone number" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
        {save.error ? <Notice>{errorMessage(save.error)}</Notice> : null}
        <Button label="Save changes" disabled={!changed || !storeName.trim()} busy={save.isPending} onPress={() => save.mutate()} />
      </Card>
    </View>
  );
}
