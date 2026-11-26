import { useState } from "react";
import { router } from "expo-router";
import { Alert, ScrollView, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, Snackbar, Text } from "react-native-paper";
import { DeviceCard } from "../../../features/device/DeviceCard";
import { DeviceDetailModal } from "../../../features/device/DeviceDetailModal";
import { DeviceSummaryTile } from "../../../features/device/DeviceSummaryTile";
import { PairDeviceModal } from "../../../features/device/PairDeviceModal";
import { initialDevices } from "../../../features/device/deviceTypes";
import type { SmartDevice } from "../../../features/device/deviceTypes";

export default function DevicesScreen() {
  const [devices, setDevices] = useState<SmartDevice[]>(initialDevices);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string | null>(null);
  const [isAddDialogVisible, setIsAddDialogVisible] = useState(false);
  const [pairingCode, setPairingCode] = useState("");
  const [isRenameSnackbarVisible, setIsRenameSnackbarVisible] = useState(false);
  const [renameToUndo, setRenameToUndo] = useState<{
    deviceId: string;
    previousName: string;
  } | null>(null);
  const selectedDevice = devices.find(
    (device) => device.id === selectedDeviceId,
  );
  const onlineDeviceCount = devices.filter((device) => device.isOnline).length;
  const activeSocketCount = devices.reduce(
    (total, device) => total + (device.isPoweredOn ? device.activeSockets : 0),
    0,
  );

  const closePairingModal = () => {
    setIsAddDialogVisible(false);
    setPairingCode("");
  };

  const submitPairingCode = () => {
    if (!/^[A-Z0-9]{6}$/.test(pairingCode)) {
      Alert.alert(
        "Invalid pairing code",
        "Enter the 6-character code shown by your device.",
      );
      return;
    }

    Alert.alert(
      "Pairing service unavailable",
      "The server pairing endpoint is not connected yet, so this code cannot be verified.",
    );
  };

  const toggleDevicePower = (deviceId: string) => {
    setDevices((currentDevices) =>
      currentDevices.map((device) =>
        device.id === deviceId
          ? { ...device, isPoweredOn: !device.isPoweredOn }
          : device,
      ),
    );
  };

  const renameDevice = (newName: string) => {
    if (!selectedDevice) return;
    setRenameToUndo({
      deviceId: selectedDevice.id,
      previousName: selectedDevice.name,
    });
    setDevices((currentDevices) =>
      currentDevices.map((device) =>
        device.id === selectedDevice.id ? { ...device, name: newName } : device,
      ),
    );
    setSelectedDeviceId(null);
    setIsRenameSnackbarVisible(true);
  };

  const unpairSelectedDevice = () => {
    if (!selectedDevice) return;
    setDevices((currentDevices) =>
      currentDevices.filter((device) => device.id !== selectedDevice.id),
    );
    setSelectedDeviceId(null);
  };

  const undoRename = () => {
    if (renameToUndo) {
      setDevices((currentDevices) =>
        currentDevices.map((device) =>
          device.id === renameToUndo.deviceId
            ? { ...device, name: renameToUndo.previousName }
            : device,
        ),
      );
    }
    setIsRenameSnackbarVisible(false);
    setRenameToUndo(null);
  };

  const dismissRenameSnackbar = () => {
    setIsRenameSnackbarVisible(false);
    setRenameToUndo(null);
  };

  const openDeviceSockets = (deviceId: string) => {
    setSelectedDeviceId(null);
    router.push({
      pathname: "/devices/[deviceId]/sockets",
      params: { deviceId },
    });
  };

  return (
    <SafeAreaView className="flex-1 bg-[#edf3f7]">
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 22,
          paddingTop: 20,
          paddingBottom: 32,
        }}
      >
        <View className="mb-5 flex-row items-start justify-between">
          <View className="flex-1 pr-3">
            <Text
              variant="labelSmall"
              style={{ color: "#6686a7", letterSpacing: 2, fontWeight: "700" }}
            >
              SMART GRID SOCKET
            </Text>
            <Text
              variant="headlineMedium"
              style={{ color: "#22384a", fontWeight: "700", marginTop: 7 }}
            >
              Devices
            </Text>
            <Text
              variant="bodyMedium"
              style={{ color: "#718398", marginTop: 4 }}
            >
              Live status and safety for your socket units.
            </Text>
          </View>
          <Button
            mode="contained"
            compact
            icon={({ size, color }) => (
              <Text style={{ color, fontSize: size, lineHeight: size }}>+</Text>
            )}
            onPress={() => setIsAddDialogVisible(true)}
            buttonColor="#12628b"
            style={{ borderRadius: 12, marginTop: 18 }}
            labelStyle={{ fontWeight: "600" }}
          >
            Add
          </Button>
        </View>

        <View className="mb-5 rounded-xl border border-[#d5e5ef] bg-[#e5f0f6] px-3 py-2">
          <Text variant="labelSmall" style={{ color: "#58748b" }}>
            DEMO DATA · Sample readings only; live device data is not connected.
          </Text>
        </View>

        <View className="mb-4 flex-row gap-3">
          <DeviceSummaryTile
            label="DEVICES ONLINE"
            value={`${onlineDeviceCount}/${devices.length}`}
          />
          <DeviceSummaryTile
            label="ACTIVE SOCKETS"
            value={`${activeSocketCount}`}
          />
        </View>

        {devices.length === 0 ? (
          <View className="items-center rounded-2xl border border-[#d5e5ef] bg-white px-5 py-8">
            <Text variant="titleMedium" style={{ color: "#294664", fontWeight: "700" }}>
              No paired devices
            </Text>
            <Text variant="bodyMedium" style={{ color: "#718398", marginTop: 5, textAlign: "center" }}>
              Add a device to see its status and sockets here.
            </Text>
          </View>
        ) : (
          devices.map((device) => (
            <DeviceCard
              key={device.id}
              device={device}
              onSelect={() => setSelectedDeviceId(device.id)}
              onViewSockets={() => openDeviceSockets(device.id)}
              onTogglePower={() => toggleDevicePower(device.id)}
            />
          ))
        )}
      </ScrollView>

      <PairDeviceModal
        visible={isAddDialogVisible}
        code={pairingCode}
        onCodeChange={(value) =>
          setPairingCode(
            value
              .toUpperCase()
              .replace(/[^A-Z0-9]/g, "")
              .slice(0, 6),
          )
        }
        onClose={closePairingModal}
        onSubmit={submitPairingCode}
      />
      <DeviceDetailModal
        device={selectedDevice}
        onClose={() => setSelectedDeviceId(null)}
        onViewSockets={() =>
          selectedDevice && openDeviceSockets(selectedDevice.id)
        }
        onTogglePower={() =>
          selectedDevice && toggleDevicePower(selectedDevice.id)
        }
        onRename={renameDevice}
        onRemove={unpairSelectedDevice}
      />
      <Snackbar
        visible={isRenameSnackbarVisible}
        onDismiss={dismissRenameSnackbar}
        duration={6000}
        action={{ label: "Undo", onPress: undoRename }}
      >
        Device name updated
      </Snackbar>
    </SafeAreaView>
  );
}
