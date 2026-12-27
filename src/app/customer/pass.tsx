import * as Brightness from 'expo-brightness';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { X } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { goBack, Row } from '@/components/shell';
import { Avatar, IconButton, Loading, LoadError, Txt } from '@/components/ui';
import { errorMessage } from '@/lib/api';
import { lkr } from '@/lib/format';
import { loadPass, toPass, type MemberPass } from '@/lib/pass';
import { useCustomer } from '@/lib/queries';
import { colors, gradients, radius } from '@/theme';

/** Turns the screen up so scanners can read the code, then puts it back. */
function useBrightScreen() {
  useEffect(() => {
    let previous: number | null = null;
    let closed = false;
    void (async () => {
      try {
        const level = await Brightness.getBrightnessAsync();
        if (closed) return;
        previous = level;
        await Brightness.setBrightnessAsync(1);
        if (closed) await Brightness.setBrightnessAsync(level);
      } catch {
        // The pass still works at normal brightness.
      }
    })();
    return () => {
      closed = true;
      if (previous !== null) void Brightness.setBrightnessAsync(previous).catch(() => undefined);
    };
  }, []);
}

export default function Pass() {
  useBrightScreen();
  const customer = useCustomer();
  const [saved, setSaved] = useState<MemberPass | null>(null);
  const { width, height } = useWindowDimensions();
  const close = goBack('/customer');

  // The balance moves when a store redeems points, so refetch on open.
  const { refetch } = customer;
  useEffect(() => {
    void loadPass().then(setSaved);
    void refetch();
  }, [refetch]);

  const pass = customer.data ? toPass(customer.data) : saved;
  const offline = !!customer.error;
  const size = Math.min(width - 130, height * 0.36, 260);

  return (
    <View style={styles.backdrop}>
      <StatusBar style="light" />
      <Pressable accessibilityLabel="Close pass" style={StyleSheet.absoluteFill} onPress={close} />
      <LinearGradient colors={gradients.header} style={styles.pass}>
        <Row style={{ justifyContent: 'space-between' }}>
          <Row style={{ flexShrink: 1 }}>
            <Avatar name={pass?.name ?? ''} photo={customer.data?.avatarUrl} />
            <View style={{ flexShrink: 1 }}>
              <Txt size={16} color={colors.white} numberOfLines={1}>
                {pass?.name ?? 'Member pass'}
              </Txt>
              <Txt size={12} color="rgba(255,255,255,0.9)">
                Island Monkey member
              </Txt>
            </View>
          </Row>
          <IconButton icon={X} label="Close pass" tone="header" onPress={close} />
        </Row>

        <View style={styles.paper}>
          {pass ? (
            <>
              <View accessible accessibilityRole="image" accessibilityLabel={`Member code for ${pass.name}`} style={styles.code}>
                <QRCode value={pass.qrCodeValue} size={size} ecl="M" color="#09090B" backgroundColor={colors.white} />
              </View>
              <Txt size={15} style={{ letterSpacing: 1 }}>
                {pass.memberId}
              </Txt>
              <View style={styles.tear}>
                <View style={[styles.notch, { left: -28 }]} />
                <View style={styles.dashes} />
                <View style={[styles.notch, { right: -28 }]} />
              </View>
              <Row style={{ justifyContent: 'space-between', alignSelf: 'stretch' }}>
                <View>
                  <Txt size={12} color={colors.muted}>
                    {offline ? 'Last known balance' : 'Balance'}
                  </Txt>
                  <Txt size={17}>{pass.points} points</Txt>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Txt size={12} color={colors.muted}>
                    1 point
                  </Txt>
                  <Txt size={15} color={colors.accentText}>
                    {lkr(pass.rate)}
                  </Txt>
                </View>
              </Row>
              <Txt size={12} weight="400" color={colors.muted} center>
                {offline ? "You're offline. The code still works at the counter." : 'Show this at the studio or a partner store.'}
              </Txt>
            </>
          ) : customer.error ? (
            <LoadError message={errorMessage(customer.error)} onRetry={() => void refetch()} />
          ) : (
            <Loading />
          )}
        </View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'center', padding: 18, backgroundColor: 'rgba(0,0,0,0.82)' },
  pass: { borderRadius: radius.panel, padding: 14, gap: 14, maxWidth: 420, width: '100%', alignSelf: 'center' },
  paper: { backgroundColor: colors.white, borderRadius: 26, padding: 18, gap: 12, alignItems: 'center', overflow: 'hidden' },
  code: { padding: 8, backgroundColor: colors.white },
  tear: { alignSelf: 'stretch', justifyContent: 'center', height: 20 },
  dashes: { borderTopWidth: 1.5, borderStyle: 'dashed', borderColor: '#CBD5E1' },
  notch: { position: 'absolute', width: 20, height: 20, borderRadius: 10, backgroundColor: '#FF7657' },
});
