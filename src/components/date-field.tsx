import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { CalendarDays } from 'lucide-react-native';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { formatDay, fromDateString, toDateString } from '@/lib/format';
import { colors, radius } from '@/theme';
import { Txt } from './ui';

interface Props {
  label: string;
  /** YYYY-MM-DD, or empty. */
  value: string;
  onChange: (value: string) => void;
  min?: string;
  max?: string;
  /** Date the picker opens on when nothing is chosen. */
  openAt?: string;
}

/** Opens the platform's own date picker. */
export function DateField({ label, value, onChange, min, max, openAt }: Props) {
  const [open, setOpen] = useState(false);
  const shared = {
    value: value || openAt ? fromDateString(value || openAt!) : new Date(),
    mode: 'date' as const,
    minimumDate: min ? fromDateString(min) : undefined,
    maximumDate: max ? fromDateString(max) : undefined,
  };

  const press = () => {
    if (Platform.OS !== 'android') return setOpen((o) => !o);
    DateTimePickerAndroid.open({ ...shared, onValueChange: (_event, date) => onChange(toDateString(date)) });
  };

  return (
    <View style={{ gap: 6 }}>
      <Txt size={13} color={colors.body}>
        {label}
      </Txt>
      <Pressable accessibilityRole="button" accessibilityLabel={`${label}. ${value ? formatDay(value) : 'Not set'}`} onPress={press} style={styles.field}>
        <Txt size={15} color={value ? colors.ink : '#64748B'}>
          {value ? formatDay(value) : 'Choose a date'}
        </Txt>
        <CalendarDays size={18} color={colors.muted} />
      </Pressable>
      {open ? (
        <DateTimePicker {...shared} display="inline" accentColor={colors.accent} onValueChange={(_event, date) => onChange(toDateString(date))} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    minHeight: 48,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.field,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
