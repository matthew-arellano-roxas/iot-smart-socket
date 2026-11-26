import { Pressable, View } from "react-native";
import { router, Tabs, useSegments } from "expo-router";
import { Text } from "react-native-paper";

export default function MainTabsLayout() {
  const segments: readonly string[] = useSegments();
  const isSocketDetailView = segments.includes("sockets");

  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: "#ffffff" },
        headerTintColor: "#22384a",
        headerShadowVisible: false,
        headerTitleAlign: "left",
        headerTitle: isSocketDetailView ? "Sockets" : undefined,
        headerLeft: isSocketDetailView
          ? () => <HeaderBackButton onPress={() => router.back()} />
          : undefined,
        headerLeftContainerStyle: { paddingLeft: 8 },
        tabBarActiveTintColor: "#12628b",
        tabBarInactiveTintColor: "#8191a2",
        tabBarLabelStyle: { fontSize: 11, fontWeight: "600" },
        tabBarStyle: {
          backgroundColor: "#ffffff",
          borderTopColor: "#dce7ee",
          borderTopWidth: 1,
          height: 72,
          paddingTop: 7,
          paddingBottom: 8,
        },
      }}
    >
      <Tabs.Screen
        name="dashboard"
        options={{
          title: "Dashboard",
          tabBarLabel: "Home",
          tabBarIcon: ({ focused }) => <TabIcon kind="home" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="devices"
        options={{
          title: "Devices",
          tabBarLabel: "Devices",
          tabBarIcon: ({ focused }) => <TabIcon kind="devices" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="notifications"
        options={{
          title: "Notifications",
          tabBarLabel: "Notifications",
          tabBarIcon: ({ focused }) => <TabIcon kind="alerts" focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: "Settings",
          tabBarLabel: "Settings",
          tabBarIcon: ({ focused }) => <TabIcon kind="settings" focused={focused} />,
        }}
      />
    </Tabs>
  );
}

function HeaderBackButton({ onPress }: { onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Go back"
      onPress={onPress}
      hitSlop={10}
      style={{ width: 40, height: 40, alignItems: "center", justifyContent: "center" }}
    >
      <View style={{ width: 20, height: 20, justifyContent: "center" }}>
        <View style={{ position: "absolute", left: 1, width: 16, height: 2, borderRadius: 1, backgroundColor: "#12628b" }} />
        <View style={{ position: "absolute", left: 1, top: 4, width: 9, height: 2, borderRadius: 1, backgroundColor: "#12628b", transform: [{ rotate: "-45deg" }] }} />
        <View style={{ position: "absolute", left: 1, bottom: 4, width: 9, height: 2, borderRadius: 1, backgroundColor: "#12628b", transform: [{ rotate: "45deg" }] }} />
      </View>
    </Pressable>
  );
}

function TabIcon({ kind, focused }: { kind: "home" | "devices" | "alerts" | "settings"; focused: boolean }) {
  const color = focused ? "#12628b" : "#8191a2";

  return (
    <View style={{ width: 30, height: 26, alignItems: "center", justifyContent: "center", borderRadius: 9, backgroundColor: focused ? "#e6f2f8" : "transparent" }}>
      {kind === "home" && (
        <>
          <View style={{ position: "absolute", top: 5, width: 10, height: 10, borderTopWidth: 2, borderLeftWidth: 2, borderColor: color, transform: [{ rotate: "45deg" }] }} />
          <View style={{ position: "absolute", bottom: 4, width: 13, height: 9, borderWidth: 2, borderTopWidth: 0, borderColor: color, borderBottomLeftRadius: 2, borderBottomRightRadius: 2 }} />
        </>
      )}
      {kind === "devices" && (
        <View style={{ width: 17, height: 16, borderWidth: 2, borderColor: color, borderRadius: 3, flexDirection: "row", alignItems: "center", justifyContent: "space-evenly" }}>
          <View style={{ width: 3, height: 7, borderRadius: 2, backgroundColor: color }} />
          <View style={{ width: 3, height: 7, borderRadius: 2, backgroundColor: color }} />
          <View style={{ width: 3, height: 7, borderRadius: 2, backgroundColor: color }} />
        </View>
      )}
      {kind === "alerts" && (
        <View style={{ width: 17, height: 17, borderWidth: 2, borderColor: color, borderRadius: 9, alignItems: "center", justifyContent: "center" }}>
          <Text style={{ color, fontSize: 11, lineHeight: 13, fontWeight: "800" }}>!</Text>
        </View>
      )}
      {kind === "settings" && (
        <View style={{ width: 18, gap: 4 }}>
          {[0, 1, 2].map((line) => (
            <View key={line} style={{ height: 2, backgroundColor: color, borderRadius: 1 }} />
          ))}
          <View style={{ position: "absolute", left: 4, top: 1, width: 4, height: 4, borderRadius: 2, backgroundColor: color }} />
          <View style={{ position: "absolute", left: 10, top: 7, width: 4, height: 4, borderRadius: 2, backgroundColor: color }} />
          <View style={{ position: "absolute", left: 5, top: 13, width: 4, height: 4, borderRadius: 2, backgroundColor: color }} />
        </View>
      )}
    </View>
  );
}
