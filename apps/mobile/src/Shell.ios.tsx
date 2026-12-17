import { useState } from "react";
import { Tabs } from "react-native-screens";
import { BRAND, TABS, type TabKey } from "./config";
import type { ShellProps } from "./Shell";

// iOS: 시스템 탭 바를 그대로 쓴다. iOS 26 부터는 리퀴드 글라스로 보이고, 내용이 유리 뒤로 지나간다.
export function Shell({ tab, barHidden, onSelect, render }: ShellProps) {
  // 탭 바가 마지막으로 알려 준 상태 번호. 코드로 탭을 바꿀 때(알림을 눌렀을 때) 함께 보내야 한다.
  const [base, setBase] = useState(0);
  return (
    <Tabs.Host
      navStateRequest={{ selectedScreenKey: tab, baseProvenance: base }}
      tabBarHidden={barHidden}
      colorScheme="light"
      ios={{ tabBarTintColor: BRAND, tabBarMinimizeBehavior: "never" }}
      onTabSelected={({ nativeEvent: e }) => {
        setBase(e.provenance);
        if (e.actionOrigin === "user") onSelect(e.selectedScreenKey as TabKey, e.isRepeated);
      }}
    >
      {TABS.map((t) => (
        <Tabs.Screen
          key={t.key}
          screenKey={t.key}
          title={t.label}
          specialEffects={{ repeatedTabSelection: { popToRoot: false, scrollToTop: false } }}
          ios={{ icon: { type: "sfSymbol", name: t.icon.ios } }}
        >
          {render(t.key)}
        </Tabs.Screen>
      ))}
    </Tabs.Host>
  );
}
