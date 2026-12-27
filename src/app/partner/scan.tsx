import { CameraView, useCameraPermissions } from 'expo-camera';
import { router, useFocusEffect, useIsFocused } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Flashlight, FlashlightOff, ScanLine } from 'lucide-react-native';
import { useCallback, useRef, useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DetailScreen, goBack, TitleBar } from '@/components/shell';
import { Empty, IconButton, Loading, Txt } from '@/components/ui';
import { haptics } from '@/lib/haptics';
import { colors } from '@/theme';

const PASS_PREFIX = 'ISLANDMONKEY-CUST-';

export default function Scan() {
  const insets = useSafeAreaInsets();
  const focused = useIsFocused();
  const [permission, ask] = useCameraPermissions();
  const [torch, setTorch] = useState(false);
  const [wrongCode, setWrongCode] = useState(false);
  // A ref, because the camera reports the same code many times a second.
  const handled = useRef(false);
  const lastWrong = useRef('');

  useFocusEffect(
    useCallback(() => {
      handled.current = false;
      lastWrong.current = '';
      setWrongCode(false);
      return () => setTorch(false);
    }, []),
  );

  const onScan = ({ data }: { data: string }) => {
    if (handled.current) return;
    if (!data.startsWith(PASS_PREFIX)) {
      if (lastWrong.current !== data) haptics.error();
      lastWrong.current = data;
      setWrongCode(true);
      return;
    }
    handled.current = true;
    haptics.success();
    router.push({ pathname: '/partner/redeem', params: { qr: data } });
  };

  if (!permission?.granted) {
    return (
      <DetailScreen title="Scan member pass" onBack={goBack('/partner')}>
        {!permission ? (
          <Loading />
        ) : (
          <Empty
            icon={ScanLine}
            title="Camera access is needed"
            detail="Island Monkey uses the camera only to read member passes."
            action={
              permission.canAskAgain
                ? { label: 'Allow camera', onPress: () => void ask() }
                : { label: 'Open settings', onPress: () => void Linking.openSettings() }
            }
          />
        )}
      </DetailScreen>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      <StatusBar style="light" />
      {focused ? (
        <CameraView
          style={StyleSheet.absoluteFill}
          facing="back"
          enableTorch={torch}
          barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
          onBarcodeScanned={onScan}
        />
      ) : null}
      <TitleBar
        title="Scan member pass"
        top={insets.top}
        onBack={goBack('/partner')}
        right={<IconButton icon={torch ? FlashlightOff : Flashlight} label={torch ? 'Turn light off' : 'Turn light on'} tone="dark" onPress={() => setTorch((t) => !t)} />}
      />
      <View pointerEvents="none" style={styles.middle}>
        <View style={[styles.frame, wrongCode && { borderColor: colors.rose }]} />
        <View style={styles.hint}>
          <Txt color={colors.white} center accessibilityLiveRegion="polite">
            {wrongCode ? "That isn't an Island Monkey member pass." : "Point the camera at the customer's member pass."}
          </Txt>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  middle: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 24, padding: 24, paddingBottom: 100 },
  frame: { width: 250, height: 250, borderRadius: 32, borderWidth: 4, borderColor: colors.accent },
  hint: { backgroundColor: 'rgba(0,0,0,0.65)', paddingHorizontal: 18, paddingVertical: 10, borderRadius: 20 },
});
