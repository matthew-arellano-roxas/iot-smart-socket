import { useEffect, useState } from "react";
import { Modal, Pressable, ScrollView, View } from "react-native";
import { Button, Card, Text, TextInput } from "react-native-paper";
import { EnergyChart } from "./DeviceCard";
import type { SmartDevice } from "./deviceTypes";

type DeviceDetailModalProps = {
  device: SmartDevice | undefined;
  onClose: () => void;
  onViewSockets: () => void;
  onTogglePower: () => void;
  onRename: (name: string) => void;
  onRemove: () => void;
};

export function DeviceDetailModal({
  device,
  onClose,
  onViewSockets,
  onTogglePower,
  onRename,
  onRemove,
}: DeviceDetailModalProps) {
  const [isEditingName, setIsEditingName] = useState(false);
  const [draftName, setDraftName] = useState("");
  const [isConfirmationVisible, setIsConfirmationVisible] = useState(false);
  const [isRemoveConfirmationVisible, setIsRemoveConfirmationVisible] = useState(false);

  useEffect(() => {
    if (!device) {
      setIsEditingName(false);
      setIsConfirmationVisible(false);
      setIsRemoveConfirmationVisible(false);
      return;
    }
    setDraftName(device.name);
    setIsEditingName(false);
    setIsConfirmationVisible(false);
    setIsRemoveConfirmationVisible(false);
  }, [device?.id]);

  const requestRenameConfirmation = () => {
    const newName = draftName.trim();
    if (!device || !newName || newName === device.name) return;
    setDraftName(newName);
    setIsConfirmationVisible(true);
  };

  const confirmRename = () => {
    if (!device) return;
    onRename(draftName.trim());
    setIsConfirmationVisible(false);
    setIsEditingName(false);
  };

  return (
    <Modal
      visible={device !== undefined}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View className="flex-1 justify-end bg-black/40">
        <View className="max-h-[88%] rounded-t-[28px] bg-[#edf3f7] px-5 pb-8 pt-5">
          <ScrollView>
            {device && (
              <>
                <View className="mb-4 flex-row items-start justify-between">
                  <View className="flex-1 pr-3">
                    <Text
                      variant="labelSmall"
                      style={{
                        color: "#6686a7",
                        letterSpacing: 1.5,
                        fontWeight: "700",
                      }}
                    >
                      DEVICE DETAILS
                    </Text>
                    <View className="mt-1 flex-row items-center">
                      {isEditingName ? (
                        <TextInput
                          mode="outlined"
                          label="Device name"
                          value={draftName}
                          onChangeText={setDraftName}
                          maxLength={40}
                          autoFocus
                          style={{ flex: 1, backgroundColor: "#ffffff" }}
                        />
                      ) : (
                        <Text
                          variant="headlineSmall"
                          numberOfLines={1}
                          style={{ color: "#22384a", fontWeight: "700", flexShrink: 1 }}
                        >
                          {device.name}
                        </Text>
                      )}
                      {!isEditingName && (
                        <Pressable
                          className="ml-1 flex-row items-center"
                          onPress={() => setIsEditingName(true)}
                          accessibilityLabel={`Edit name for ${device.name}`}
                          hitSlop={6}
                        >
                          <PencilIcon size={14} color="#12628b" />
                          <Text variant="labelMedium" style={{ color: "#12628b", fontWeight: "700", marginLeft: 3 }}>
                            Edit
                          </Text>
                        </Pressable>
                      )}
                    </View>
                    <Text
                      variant="bodySmall"
                      style={{ color: "#718398", marginTop: 3 }}
                    >
                      {device.id}
                    </Text>
                  </View>
                  <View className="items-end">
                    <Button compact onPress={onClose}>Close</Button>
                  </View>
                </View>

                {isEditingName && (
                  <View className="mb-4 flex-row justify-end gap-2">
                    <Button onPress={() => { setDraftName(device.name); setIsEditingName(false); }} textColor="#5a7594">
                      Cancel
                    </Button>
                    <Button
                      mode="contained"
                      onPress={requestRenameConfirmation}
                      disabled={!draftName.trim() || draftName.trim() === device.name}
                      buttonColor="#12628b"
                    >
                      Review change
                    </Button>
                  </View>
                )}

                {device.safetyAlert && (
                  <View className="mb-4 flex-row items-center gap-2 rounded-xl bg-[#fff1e9] px-3 py-3">
                    <Text variant="titleMedium" style={{ color: "#c5542f" }}>
                      ⚠
                    </Text>
                    <Text
                      variant="labelMedium"
                      style={{ color: "#9d4329", fontWeight: "700", flex: 1 }}
                    >
                      {device.safetyAlert}
                    </Text>
                  </View>
                )}

                <View className="mb-3 flex-row gap-3">
                  <DetailTile
                    label="CONNECTION"
                    value={device.isOnline ? "Online" : "Offline"}
                  />
                  <DetailTile label="STATUS" value={device.status} />
                </View>
                <View className="mb-3 flex-row gap-3">
                  <DetailTile label="UPTIME" value={device.uptime} />
                  <DetailTile label="DOWNTIME" value={device.downtime} />
                </View>
                <View className="mb-4 flex-row gap-3">
                  <DetailTile
                    label="TEMPERATURE"
                    value={`${device.temperatureC} °C`}
                  />
                  <DetailTile label="OCCUPANCY" value={device.occupancy} />
                </View>

                <Card
                  mode="contained"
                  style={{
                    backgroundColor: "#ffffff",
                    borderRadius: 18,
                    marginBottom: 14,
                  }}
                >
                  <Card.Content>
                    <Text
                      variant="titleSmall"
                      style={{ color: "#294664", fontWeight: "700" }}
                    >
                      Consumption history
                    </Text>
                    <Text
                      variant="bodySmall"
                      style={{ color: "#718398", marginTop: 3 }}
                    >
                      Daily energy use · kWh
                    </Text>
                    <EnergyChart values={device.energyHistory} large />
                  </Card.Content>
                </Card>

                <Card
                  mode="contained"
                  style={{
                    backgroundColor: "#ffffff",
                    borderRadius: 18,
                    marginBottom: 14,
                  }}
                >
                  <Card.Content>
                    <Text variant="labelSmall" style={{ color: "#8191a2" }}>
                      LAST ALERT
                    </Text>
                    <Text
                      variant="bodyLarge"
                      style={{
                        color: device.safetyAlert ? "#a8492e" : "#294664",
                        marginTop: 5,
                      }}
                    >
                      {device.lastAlert}
                    </Text>
                  </Card.Content>
                </Card>

                <Button
                  mode="outlined"
                  onPress={onViewSockets}
                  textColor="#12628b"
                  style={{
                    borderColor: "#c4dce9",
                    borderRadius: 13,
                    marginBottom: 12,
                  }}
                  contentStyle={{ minHeight: 44 }}
                >
                  View all 3 sockets
                </Button>

                <Button
                  mode="contained"
                  icon={({ size, color }) => (
                    <Text style={{ color, fontSize: size, lineHeight: size }}>
                      ⏻
                    </Text>
                  )}
                  buttonColor={device.isPoweredOn ? "#b34f39" : "#12628b"}
                  disabled={!device.isOnline}
                  onPress={onTogglePower}
                  style={{ borderRadius: 13 }}
                  contentStyle={{ minHeight: 48 }}
                >
                  Turn whole device {device.isPoweredOn ? "off" : "on"}
                </Button>

                <Button
                  mode="outlined"
                  onPress={() => setIsRemoveConfirmationVisible(true)}
                  textColor="#b34f39"
                  style={{ borderColor: "#e7b8ad", borderRadius: 13, marginTop: 12 }}
                  contentStyle={{ minHeight: 44 }}
                >
                  Unpair device
                </Button>
              </>
            )}
          </ScrollView>
        </View>
      </View>

      <Modal
        visible={isConfirmationVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsConfirmationVisible(false)}
      >
        <Pressable
          className="flex-1 justify-center bg-black/40 px-6"
          onPress={() => setIsConfirmationVisible(false)}
        >
          <Pressable onPress={(event) => event.stopPropagation()}>
            <Card mode="contained" style={{ backgroundColor: "#ffffff", borderRadius: 22 }}>
              <Card.Content style={{ padding: 22 }}>
                <Text variant="headlineSmall" style={{ color: "#22384a", fontWeight: "700" }}>
                  Confirm name change
                </Text>
                <Text variant="bodyMedium" style={{ color: "#718398", marginTop: 8 }}>
                  Rename {device?.name} to:
                </Text>
                <Text variant="titleMedium" style={{ color: "#12628b", fontWeight: "700", marginTop: 4 }}>
                  {draftName.trim()}
                </Text>
                <View className="mt-5 flex-row justify-end gap-3">
                  <Button onPress={() => setIsConfirmationVisible(false)} textColor="#5a7594">
                    Cancel
                  </Button>
                  <Button mode="contained" onPress={confirmRename} buttonColor="#12628b">
                    Confirm
                  </Button>
                </View>
              </Card.Content>
            </Card>
          </Pressable>
        </Pressable>
      </Modal>

      <Modal
        visible={isRemoveConfirmationVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsRemoveConfirmationVisible(false)}
      >
        <Pressable
          className="flex-1 justify-center bg-black/40 px-6"
          onPress={() => setIsRemoveConfirmationVisible(false)}
        >
          <Pressable onPress={(event) => event.stopPropagation()}>
            <Card mode="contained" style={{ backgroundColor: "#ffffff", borderRadius: 22 }}>
              <Card.Content style={{ padding: 22 }}>
                <Text variant="headlineSmall" style={{ color: "#22384a", fontWeight: "700" }}>
                  Unpair this device?
                </Text>
                <Text variant="bodyMedium" style={{ color: "#718398", marginTop: 8 }}>
                  {device?.name} will be removed from your device list. You can pair it again later.
                </Text>
                <View className="mt-5 flex-row justify-end gap-3">
                  <Button onPress={() => setIsRemoveConfirmationVisible(false)} textColor="#5a7594">
                    Keep device
                  </Button>
                  <Button mode="contained" onPress={onRemove} buttonColor="#b34f39">
                    Unpair
                  </Button>
                </View>
              </Card.Content>
            </Card>
          </Pressable>
        </Pressable>
      </Modal>
    </Modal>
  );
}

function PencilIcon({ size, color }: { size: number; color: string }) {
  return (
    <View style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
      <View
        style={{
          width: size * 0.62,
          height: Math.max(2, size * 0.16),
          borderRadius: 2,
          backgroundColor: color,
          transform: [{ rotate: "-45deg" }],
        }}
      />
    </View>
  );
}

function DetailTile({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-1 rounded-2xl border border-[#dce7ee] bg-white px-3 py-3">
      <Text variant="labelSmall" style={{ color: "#8191a2", fontSize: 9 }}>
        {label}
      </Text>
      <Text
        variant="titleSmall"
        style={{ color: "#294664", fontWeight: "700", marginTop: 5 }}
      >
        {value}
      </Text>
    </View>
  );
}
