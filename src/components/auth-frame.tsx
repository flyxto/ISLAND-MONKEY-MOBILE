import { Image } from 'expo-image';
import { StatusBar } from 'expo-status-bar';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/theme';
import { Txt } from './ui';

export function AuthFrame({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: colors.white }}>
      <StatusBar style="dark" />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 24 }]}
      >
        <Image
          source={require('../../assets/images/logo.png')}
          contentFit="contain"
          accessibilityLabel="Island Monkey"
          style={styles.logo}
        />
        <View style={{ gap: 4 }}>
          <Txt size={26} weight="600" center accessibilityRole="header">
            {title}
          </Txt>
          <Txt color={colors.muted} weight="400" center>
            {subtitle}
          </Txt>
        </View>
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

export const AuthLink = ({ label, onPress }: { label: string; onPress: () => void }) => (
  <Pressable accessibilityRole="button" hitSlop={8} onPress={onPress}>
    <Txt color={colors.accentText} center>
      {label}
    </Txt>
  </Pressable>
);

const styles = StyleSheet.create({
  content: { flexGrow: 1, paddingHorizontal: 24, gap: 18, maxWidth: 480, width: '100%', alignSelf: 'center' },
  logo: { width: 132, height: 100, alignSelf: 'center' },
});
