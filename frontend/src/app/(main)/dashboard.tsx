import { router } from "expo-router";
import type { Href } from "expo-router";
import { Pressable, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, Card, Text } from "react-native-paper";
import { DeviceSummaryTile } from "../../features/device/DeviceSummaryTile";
import { TotalConsumptionCard } from "../../features/device/TotalConsumptionCard";
import { initialDevices } from "../../features/device/deviceTypes";

export default function DashboardScreen() {
  const onlineCount = initialDevices.filter((device) => device.isOnline).length;
  const activeSocketCount = initialDevices.reduce(
    (count, device) => count + (device.isPoweredOn ? device.activeSockets : 0),
    0,
  );
  const totalDailyEnergy = initialDevices.reduce<number[]>(
    (dailyTotals, device) =>
      dailyTotals.map((total, index) => total + (device.energyHistory[index] ?? 0)),
    Array.from({ length: 7 }, () => 0),
  );
  const recentAlerts = initialDevices.filter((device) => device.safetyAlert);

  return (
    <SafeAreaView className="flex-1 bg-[#edf3f7]">
      <ScrollView contentContainerStyle={{ paddingHorizontal: 22, paddingTop: 20, paddingBottom: 32 }}>
        <Text variant="labelSmall" style={{ color: "#6686a7", letterSpacing: 2, fontWeight: "700" }}>
          SMART GRID SOCKET
        </Text>
        <Text variant="headlineMedium" style={{ color: "#22384a", fontWeight: "700", marginTop: 7 }}>
          System overview
        </Text>
        <Text variant="bodyMedium" style={{ color: "#718398", marginTop: 4, marginBottom: 18 }}>
          A quick look at your connected socket units.
        </Text>

        <View className="mb-5 rounded-xl border border-[#d5e5ef] bg-[#e5f0f6] px-3 py-2">
          <Text variant="labelSmall" style={{ color: "#58748b" }}>
            DEMO DATA · Sample readings only; live device data is not connected.
          </Text>
        </View>

        <TotalConsumptionCard dailyTotals={totalDailyEnergy} />

        <View className="mb-5 flex-row gap-3">
          <DeviceSummaryTile label="ACTIVE SOCKETS" value={`${activeSocketCount}`} />
          <DeviceSummaryTile label="DEVICES ONLINE" value={`${onlineCount}/${initialDevices.length}`} />
        </View>

        <Card mode="contained" style={{ backgroundColor: "#ffffff", borderRadius: 18, marginBottom: 15 }}>
          <Card.Content>
            <View className="mb-3 flex-row items-center justify-between">
              <Text variant="titleMedium" style={{ color: "#294664", fontWeight: "700" }}>
                Safety alerts
              </Text>
              <Text variant="labelMedium" style={{ color: recentAlerts.length ? "#a84b2f" : "#31805a" }}>
                {recentAlerts.length ? `${recentAlerts.length} active` : "All clear"}
              </Text>
            </View>
            {recentAlerts.length ? recentAlerts.map((device) => (
              <Pressable
                key={device.id}
                accessibilityRole="button"
                accessibilityLabel={`Open alert: ${device.safetyAlert} for ${device.name}`}
                onPress={() => router.push("/notifications")}
                className="mb-2 flex-row items-center gap-3 rounded-xl bg-[#fff1e9] px-3 py-3"
              >
                <Text variant="titleMedium" style={{ color: "#c5542f" }}>!</Text>
                <View className="flex-1">
                  <Text variant="labelLarge" style={{ color: "#9d4329", fontWeight: "700" }}>
                    {device.safetyAlert}
                  </Text>
                  <Text variant="bodySmall" style={{ color: "#9d6e5e", marginTop: 2 }}>
                    {device.name} · {device.lastAlert}
                  </Text>
                </View>
              </Pressable>
            )) : (
              <Text variant="bodyMedium" style={{ color: "#718398" }}>
                No active alerts for your devices.
              </Text>
            )}
            <Button mode="text" onPress={() => router.push("/notifications")} textColor="#12628b" contentStyle={{ justifyContent: "flex-start" }}>
              View notifications
            </Button>
          </Card.Content>
        </Card>

        <Button mode="contained" onPress={() => router.push("/devices" as Href)} buttonColor="#12628b" contentStyle={{ minHeight: 48 }}>
          Manage devices
        </Button>
      </ScrollView>
    </SafeAreaView>
  );
}
