import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { colors, radius } from '@/theme';
import { Txt } from './ui';

export const CODE_LENGTH = 6;

interface Props {
  value: string;
  onChange: (code: string) => void;
  onSubmit: () => void;
  invalid?: boolean;
}

/** One box per digit. A single see-through input lies over them, so pasting and autofill work. */
export function CodeInput({ value, onChange, onSubmit, invalid }: Props) {
  const [focused, setFocused] = useState(false);
  const active = Math.min(value.length, CODE_LENGTH - 1);
  return (
    <View>
      <View style={styles.row} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        {Array.from({ length: CODE_LENGTH }, (_, i) => (
          <View key={i} style={[styles.box, focused && i === active && styles.boxActive, invalid && styles.boxInvalid]}>
            <Txt size={24} weight="600" maxFontSizeMultiplier={1.2}>
              {value[i] ?? ''}
            </Txt>
          </View>
        ))}
      </View>
      <TextInput
        accessibilityLabel="6-digit code"
        value={value}
        onChangeText={(text) => onChange(text.replace(/\D/g, '').slice(0, CODE_LENGTH))}
        onSubmitEditing={onSubmit}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        autoFocus
        caretHidden
        keyboardType="number-pad"
        autoComplete="one-time-code"
        returnKeyType="done"
        style={styles.input}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8 },
  box: {
    flex: 1,
    height: 58,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.field,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxActive: { borderColor: colors.accent, backgroundColor: colors.white },
  boxInvalid: { borderColor: colors.rose },
  input: { ...StyleSheet.absoluteFill, color: 'transparent', opacity: 0.02 },
});
