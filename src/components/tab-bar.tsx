import { Tabs, type BottomTabBarProps } from 'expo-router/js-tabs';
import type { LucideIcon } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Keyboard, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { haptics } from '@/lib/haptics';
import { colors, radius } from '@/theme';
import { Txt } from './ui';

export interface TabItem {
  name: string;
  label: string;
  icon: LucideIcon;
}

function FloatingTabBar({ state, emitter, navigateToTab, items }: BottomTabBarProps & { items: TabItem[] }) {
  const insets = useSafeAreaInsets();
  const [typing, setTyping] = useState(false);

  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', () => setTyping(true));
    const hide = Keyboard.addListener('keyboardDidHide', () => setTyping(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  if (typing) return null;
  return (
    <View pointerEvents="box-none" style={[styles.wrap, { bottom: insets.bottom + 14 }]}>
      <View accessibilityRole="tablist" style={styles.bar}>
        {items.map((item) => {
          const index = state.routes.findIndex((route) => route.name === item.name);
          const route = state.routes[index];
          if (!route) return null;
          const on = state.index === index;
          return (
            <Pressable
              key={item.name}
              accessibilityRole="tab"
              accessibilityLabel={item.label}
              accessibilityState={{ selected: on }}
              onPress={() => {
                const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
                if (on || event.defaultPrevented) return;
                haptics.tap();
                navigateToTab(route.key);
              }}
              style={[styles.tab, on && styles.tabOn]}
            >
              <item.icon size={23} color={on ? colors.ink : colors.muted} strokeWidth={on ? 2.2 : 1.8} />
              {on ? <Txt size={14}>{item.label}</Txt> : null}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export function PortalTabs({ items }: { items: TabItem[] }) {
  return (
    <Tabs
      backBehavior="initialRoute"
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.frame } }}
      tabBar={(props) => <FloatingTabBar {...props} items={items} />}
    >
      {items.map((item) => (
        <Tabs.Screen key={item.name} name={item.name} options={{ title: item.label }} />
      ))}
    </Tabs>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  bar: {
    flexDirection: 'row',
    gap: 4,
    padding: 7,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(241,244,246,0.97)',
    borderWidth: 1,
    borderColor: colors.white,
    boxShadow: '0px 12px 32px rgba(0,0,0,0.2)',
  },
  tab: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 48, paddingHorizontal: 17, borderRadius: radius.pill },
  tabOn: { backgroundColor: colors.white, boxShadow: '0px 3px 10px rgba(0,0,0,0.1)' },
});
