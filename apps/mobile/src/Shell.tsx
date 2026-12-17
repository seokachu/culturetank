import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SymbolView } from "expo-symbols";
import { SafeAreaView } from "react-native-safe-area-context";
import { BRAND, TABS, colors, type TabKey } from "./config";

export type ShellProps = {
  tab: TabKey;
  /** 탭을 눌렀을 때. 이미 열려 있는 탭이면 repeated 가 true */
  onSelect: (key: TabKey, repeated: boolean) => void;
  barHidden: boolean;
  render: (key: TabKey) => ReactNode;
};

// 안드로이드: 굵은 선을 얹은 팝 테마 탭 바. iOS 는 Shell.ios.tsx
export function Shell({ tab, barHidden, onSelect, render }: ShellProps) {
  return (
    <View style={styles.fill}>
      <View style={styles.fill}>
        {TABS.map((t) => (
          <View key={t.key} style={[StyleSheet.absoluteFill, { display: t.key === tab ? "flex" : "none" }]}>
            {render(t.key)}
          </View>
        ))}
      </View>
      <SafeAreaView edges={["bottom"]} style={[styles.bar, barHidden && { display: "none" }]}>
        {TABS.map((t) => {
          const active = t.key === tab;
          const color = active ? BRAND : colors.muted;
          return (
            <Pressable key={t.key} style={styles.tab} onPress={() => onSelect(t.key, active)} accessibilityRole="tab" accessibilityState={{ selected: active }} accessibilityLabel={t.label}>
              <SymbolView name={t.icon} size={24} tintColor={color} />
              <Text style={[styles.label, { color }]}>{t.label}</Text>
            </Pressable>
          );
        })}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: colors.bg },
  bar: { flexDirection: "row", borderTopWidth: 3, borderTopColor: colors.border, backgroundColor: colors.bg },
  tab: { flex: 1, alignItems: "center", paddingVertical: 8, gap: 2 },
  label: { fontSize: 11, fontWeight: "600" },
});
