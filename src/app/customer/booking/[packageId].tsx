import { useMutation } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { Check } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Calendar } from '@/components/calendar';
import { DetailScreen, goBack, Row } from '@/components/shell';
import { Button, Card, Chip, DetailRow, Divider, Empty, Field, Loading, LoadError, Notice, Stepper, Txt } from '@/components/ui';
import { api, errorMessage, isConnectionError } from '@/lib/api';
import { lkr, slotHasPassed, todayInColombo } from '@/lib/format';
import { haptics } from '@/lib/haptics';
import { refresh, useAddons, usePackages, useSlots } from '@/lib/queries';
import type { Addon, StudioPackage } from '@/lib/types';
import { colors, radius } from '@/theme';

export default function BookingScreen() {
  const { packageId } = useLocalSearchParams<{ packageId: string }>();
  const packages = usePackages();
  const item = packages.data?.find((p) => p.id === packageId);
  if (item) return <BookingForm item={item} />;
  return (
    <DetailScreen title="Book a session" onBack={goBack('/customer')}>
      {packages.isPending ? (
        <Loading />
      ) : packages.error ? (
        <LoadError message={errorMessage(packages.error)} onRetry={() => void packages.refetch()} />
      ) : (
        <Empty title="This package is no longer available" />
      )}
    </DetailScreen>
  );
}

function BookingForm({ item }: { item: StudioPackage }) {
  const today = todayInColombo();
  const [date, setDate] = useState(today);
  const [time, setTime] = useState<string | null>(null);
  const [extraHours, setExtraHours] = useState(0);
  const [picked, setPicked] = useState<string[]>([]);
  const [notes, setNotes] = useState('');
  const addons = useAddons();
  const slots = useSlots(date, item.studioName);

  const hourly = Number(item.additionalHourPriceLkr ?? 0);
  const chosen = (addons.data ?? []).filter((a) => picked.includes(a.id));
  const addonsTotal = chosen.reduce((sum, a) => sum + Number(a.priceLkr), 0);
  const total = Number(item.priceLkr) + extraHours * hourly + addonsTotal;

  const open = (slots.data ?? []).map((s) => ({ time: s.time, free: s.available && !slotHasPassed(date, s.time) }));
  const selected = open.some((s) => s.free && s.time === time) ? time : null;

  const book = useMutation({
    mutationFn: (slot: string) =>
      api.createBooking({
        packageId: item.id,
        date,
        time: slot,
        studioRoom: item.studioName,
        extraHours,
        addons: picked.map((addonId) => ({ addonId, quantity: 1 })),
        notes: notes.trim() || undefined,
      }),
    onSuccess: (booking) => {
      haptics.success();
      void refresh('bookings', 'slots');
      router.dismissTo('/customer');
      router.push({
        pathname: '/customer/booked',
        params: { name: item.name, code: booking.bookingCode, at: booking.dateTime, total: String(booking.amountLkr), status: booking.status },
      });
    },
    onError: () => {
      haptics.error();
      void refresh('bookings', 'slots');
    },
  });

  const toggle = (id: string) => {
    haptics.tap();
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  };

  return (
    <DetailScreen
      title={item.name}
      onBack={goBack('/customer')}
      footer={
        <View style={{ gap: 10 }}>
          {book.error ? (
            <Notice>
              {isConnectionError(book.error)
                ? "We couldn't tell whether your request went through. Check Sessions before sending it again."
                : errorMessage(book.error)}
            </Notice>
          ) : null}
          <Row style={{ gap: 16 }}>
            <View>
              <Txt size={12} color={colors.muted}>
                Total
              </Txt>
              <Txt size={18}>{lkr(total)}</Txt>
            </View>
            <Button
              label={selected ? 'Send booking request' : 'Choose a time'}
              busy={book.isPending}
              disabled={!selected}
              onPress={() => selected && book.mutate(selected)}
              style={{ flex: 1 }}
            />
          </Row>
        </View>
      }
    >
      <Card>
        <Txt size={15}>Date</Txt>
        <Calendar value={date} min={today} onChange={setDate} />
      </Card>

      <Card>
        <Txt size={15}>Start time</Txt>
        {slots.isPending ? (
          <Loading />
        ) : slots.error ? (
          <LoadError message={errorMessage(slots.error)} onRetry={() => void slots.refetch()} />
        ) : (
          <Row style={{ flexWrap: 'wrap', gap: 8 }}>
            {open.map((s) => (
              <Chip key={s.time} label={s.time} selected={selected === s.time} disabled={!s.free} onPress={() => setTime(s.time)} />
            ))}
          </Row>
        )}
        {!slots.isPending && !slots.error && !open.some((s) => s.free) ? (
          <Txt size={13} color={colors.muted}>
            No times left on this day. Try another date.
          </Txt>
        ) : null}
      </Card>

      {hourly > 0 ? (
        <Card style={styles.hours}>
          <View style={{ flex: 1 }}>
            <Txt size={15}>Extra hours</Txt>
            <Txt size={13} color={colors.muted}>
              {lkr(hourly)} per hour
            </Txt>
          </View>
          <Stepper label="extra hours" value={extraHours} onChange={setExtraHours} max={8} suffix="h" />
        </Card>
      ) : null}

      <AddonGroup title="Extra equipment" items={(addons.data ?? []).filter((a) => a.type === 'EQUIPMENT')} picked={picked} onToggle={toggle} />
      <AddonGroup title="Editing" items={(addons.data ?? []).filter((a) => a.type === 'EDITING')} picked={picked} onToggle={toggle} />

      <Card>
        <Field label="Notes for the studio (optional)" value={notes} onChangeText={setNotes} multiline maxLength={500} placeholder="What are you shooting?" />
      </Card>

      <Card style={{ gap: 8 }}>
        <DetailRow label={`Package (${item.durationHours})`} value={lkr(item.priceLkr)} />
        {extraHours > 0 ? <DetailRow label={`Extra hours × ${extraHours}`} value={lkr(extraHours * hourly)} /> : null}
        {chosen.map((a) => (
          <DetailRow key={a.id} label={a.name} value={lkr(a.priceLkr)} />
        ))}
        <Divider />
        <DetailRow strong label="Total" value={lkr(total)} />
        <Txt size={12} weight="400" color={colors.muted}>
          You don&apos;t pay in the app. The studio holds your time and confirms once payment is arranged.
        </Txt>
      </Card>
    </DetailScreen>
  );
}

function AddonGroup({ title, items, picked, onToggle }: { title: string; items: Addon[]; picked: string[]; onToggle: (id: string) => void }) {
  if (items.length === 0) return null;
  return (
    <Card style={{ gap: 8 }}>
      <Txt size={15}>{title}</Txt>
      {items.map((a) => {
        const on = picked.includes(a.id);
        return (
          <Pressable
            key={a.id}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: on }}
            onPress={() => onToggle(a.id)}
            style={[styles.addon, on && styles.addonOn]}
          >
            <View style={{ flex: 1 }}>
              <Txt size={13}>{a.name}</Txt>
              {a.description ? (
                <Txt size={12} weight="400" color={colors.muted}>
                  {a.description}
                </Txt>
              ) : null}
            </View>
            <Txt size={13} color={colors.accentText}>
              +{lkr(a.priceLkr)}
            </Txt>
            <View style={[styles.box, on && styles.boxOn]}>{on ? <Check size={13} color={colors.white} strokeWidth={3} /> : null}</View>
          </Pressable>
        );
      })}
    </Card>
  );
}

const styles = StyleSheet.create({
  hours: { flexDirection: 'row', alignItems: 'center' },
  addon: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    minHeight: 54,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.field,
  },
  addonOn: { backgroundColor: colors.accentTint, borderColor: 'rgba(255,100,51,0.5)' },
  box: { width: 22, height: 22, borderRadius: 11, borderWidth: 1, borderColor: '#CBD5E1', alignItems: 'center', justifyContent: 'center' },
  boxOn: { backgroundColor: colors.accent, borderColor: colors.accent },
});
