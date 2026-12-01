import { Tabs } from "expo-router";
import { SymbolView, type SymbolViewProps } from "expo-symbols";
import type { ColorValue } from "react-native";

import { colors } from "@/shared/ui/theme";

type IconName = SymbolViewProps["name"];

function tabIcon(name: IconName) {
  return function TabIcon({ color }: { color: ColorValue }) {
    return <SymbolView name={name} size={22} tintColor={color} />;
  };
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.ink,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.line,
          borderTopWidth: 1,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: "700" },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{ title: "Home", tabBarIcon: tabIcon({ ios: "house", android: "home", web: "home" }) }}
      />
      <Tabs.Screen
        name="spots"
        options={{ title: "Spots", tabBarIcon: tabIcon({ ios: "map", android: "map", web: "map" }) }}
      />
      <Tabs.Screen
        name="check-in"
        options={{
          title: "Check In",
          tabBarIcon: tabIcon({ ios: "mappin.and.ellipse", android: "location_on", web: "location_on" }),
        }}
      />
      <Tabs.Screen
        name="feed"
        options={{ title: "Feed", tabBarIcon: tabIcon({ ios: "person.2", android: "group", web: "group" }) }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: tabIcon({ ios: "person.crop.circle", android: "account_circle", web: "account_circle" }),
        }}
      />
    </Tabs>
  );
}
