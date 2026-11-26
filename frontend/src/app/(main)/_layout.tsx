import { View } from "react-native";
import { Tabs } from "expo-router";
import { Text } from "react-native-paper";

export default function MainTabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: "#ffffff" },
        headerTintColor: "#22384a",
        headerShadowVisible: false,
        headerTitleAlign: "center",
        headerTitle: () => (
          <Text variant="titleSmall" style={{ color: "#294664", fontWeight: "800", letterSpacing: 0.5 }}>
            Smart Grid Socket
          </Text>
        ),
        headerLeft: () => <HeaderLogo />,
        headerLeftContainerStyle: { paddingLeft: 14 },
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

function HeaderLogo() {
  return (
    <View style={{ width: 32, height: 32, alignItems: "center", justifyContent: "center", borderRadius: 10, backgroundColor: "#12628b" }}>
      <Text style={{ color: "#ffffff", fontSize: 10, fontWeight: "800", letterSpacing: 0.5 }}>SG</Text>
    </View>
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
