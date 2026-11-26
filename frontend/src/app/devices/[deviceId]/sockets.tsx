import { useEffect, useState } from "react";
import { ScrollView, View } from "react-native";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, Text } from "react-native-paper";
import { SocketCard } from "../../../features/socket/SocketCard";
import { SocketSettingsModal } from "../../../features/socket/SocketSettingsModal";
import { initialDevices } from "../../../features/devices/deviceTypes";
import { createDemoSocketTelemetry } from "../../../features/socket/socketTelemetry";
import type {
  SocketSettings,
  SocketTelemetry,
} from "../../../features/socket/socketTelemetry";

export default function DeviceSocketsScreen() {
  const { deviceId } = useLocalSearchParams<{ deviceId: string }>();
  const [sockets, setSockets] = useState<SocketTelemetry[]>(() =>
    createDemoSocketTelemetry(deviceId),
  );
  const [editingSocketId, setEditingSocketId] = useState<string | null>(null);
  const device = initialDevices.find((item) => item.id === deviceId);
  const deviceName = device?.name ?? `Device ${deviceId}`;
  const editingSocket = sockets.find((socket) => socket.id === editingSocketId);

  useEffect(() => {
    setSockets(createDemoSocketTelemetry(deviceId));
  }, [deviceId]);

  useEffect(() => {
    const timer = setInterval(() => {
      setSockets((currentSockets) =>
        currentSockets.map((socket) => {
          const nextWatts = socket.isOn
            ? Math.max(
                0,
                socket.nominalWatts + Math.round(Math.random() * 20 - 10),
              )
            : 0;

          return {
            ...socket,
            liveWatts: nextWatts,
            perSecondWatts: [...socket.perSecondWatts.slice(1), nextWatts],
          };
        }),
      );
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const toggleSocketPower = (socketId: string) => {
    setSockets((currentSockets) =>
      currentSockets.map((socket) => {
        if (socket.id !== socketId) return socket;
        const isOn = !socket.isOn;
        const liveWatts = isOn ? socket.nominalWatts : 0;

        return {
          ...socket,
          isOn,
          liveWatts,
          perSecondWatts: [...socket.perSecondWatts.slice(1), liveWatts],
        };
      }),
    );
  };

  const saveSocketSettings = (settings: SocketSettings) => {
    if (!editingSocketId) return;
    setSockets((currentSockets) =>
      currentSockets.map((socket) =>
        socket.id === editingSocketId ? { ...socket, settings } : socket,
      ),
    );
    setEditingSocketId(null);
  };

  return (
    <SafeAreaView className="flex-1 bg-[#edf3f7]">
      <Stack.Screen options={{ headerShown: false }} />
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 22,
          paddingTop: 14,
          paddingBottom: 32,
        }}
      >
        <Button
          mode="text"
          onPress={() => router.back()}
          textColor="#12628b"
          contentStyle={{ justifyContent: "flex-start" }}
        >
          Back to devices
        </Button>
        <Text
          variant="labelSmall"
          style={{
            color: "#6686a7",
            letterSpacing: 2,
            fontWeight: "700",
            marginTop: 12,
          }}
        >
          {deviceId}
        </Text>
        <Text
          variant="headlineMedium"
          style={{ color: "#22384a", fontWeight: "700", marginTop: 5 }}
        >
          {deviceName} sockets
        </Text>
        <Text
          variant="bodyMedium"
          style={{ color: "#718398", marginTop: 5, marginBottom: 15 }}
        >
          Live consumption and recent energy history for all three sockets.
        </Text>

        <View className="mb-5 rounded-xl border border-[#d5e5ef] bg-[#e5f0f6] px-3 py-2">
          <Text variant="labelSmall" style={{ color: "#58748b" }}>
            DEMO STREAM · Values update each second; connect device telemetry
            for real readings.
          </Text>
        </View>

        {sockets.map((socket) => (
          <SocketCard
            key={socket.id}
            socket={socket}
            onTogglePower={() => toggleSocketPower(socket.id)}
            onConfigure={() => setEditingSocketId(socket.id)}
          />
        ))}
      </ScrollView>
      <SocketSettingsModal
        socket={editingSocket}
        onClose={() => setEditingSocketId(null)}
        onSave={saveSocketSettings}
      />
    </SafeAreaView>
  );
}
