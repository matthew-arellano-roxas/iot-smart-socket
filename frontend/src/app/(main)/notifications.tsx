import { router } from "expo-router";
import { ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, Card, Text } from "react-native-paper";
import { initialDevices } from "../../features/device/deviceTypes";

export default function NotificationsScreen() {
  const alerts = initialDevices.filter((device) => device.safetyAlert);

  return (
    <SafeAreaView className="flex-1 bg-[#edf3f7]">
      <ScrollView contentContainerStyle={{ paddingHorizontal: 22, paddingTop: 20, paddingBottom: 32 }}>
        <Text variant="labelSmall" style={{ color: "#6686a7", letterSpacing: 2, fontWeight: "700" }}>
          ALERT CENTER
        </Text>
        <Text variant="headlineMedium" style={{ color: "#22384a", fontWeight: "700", marginTop: 7 }}>
          Notifications
        </Text>
        <Text variant="bodyMedium" style={{ color: "#718398", marginTop: 4, marginBottom: 18 }}>
          Safety and system messages from your socket units.
        </Text>

        <View className="mb-5 rounded-xl border border-[#d5e5ef] bg-[#e5f0f6] px-3 py-2">
          <Text variant="labelSmall" style={{ color: "#58748b" }}>
            DEMO DATA · Notifications are sample readings only.
          </Text>
        </View>

        {alerts.length ? alerts.map((device) => (
          <Card key={device.id} mode="contained" style={{ backgroundColor: "#ffffff", borderRadius: 18, marginBottom: 14 }}>
            <Card.Content>
              <View className="flex-row items-start gap-3">
                <View className="h-10 w-10 items-center justify-center rounded-xl bg-[#fff1e9]">
                  <Text variant="titleMedium" style={{ color: "#c5542f", fontWeight: "700" }}>!</Text>
                </View>
                <View className="flex-1">
                  <Text variant="titleSmall" style={{ color: "#9d4329", fontWeight: "700" }}>
                    {device.safetyAlert}
                  </Text>
                  <Text variant="bodyMedium" style={{ color: "#526e84", marginTop: 4 }}>
                    {device.name}
                  </Text>
                  <Text variant="bodySmall" style={{ color: "#8191a2", marginTop: 4 }}>
                    {device.lastAlert}
                  </Text>
                </View>
              </View>
              <Button
                mode="text"
                onPress={() => router.push({ pathname: "/devices/[deviceId]/sockets", params: { deviceId: device.id } })}
                textColor="#12628b"
                contentStyle={{ justifyContent: "flex-start" }}
                style={{ marginTop: 8 }}
              >
                View device sockets
              </Button>
            </Card.Content>
          </Card>
        )) : (
          <Card mode="contained" style={{ backgroundColor: "#ffffff", borderRadius: 18 }}>
            <Card.Content>
              <Text variant="titleMedium" style={{ color: "#294664", fontWeight: "700" }}>
                No notifications
              </Text>
              <Text variant="bodyMedium" style={{ color: "#718398", marginTop: 5 }}>
                New device alerts will appear here.
              </Text>
            </Card.Content>
          </Card>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
