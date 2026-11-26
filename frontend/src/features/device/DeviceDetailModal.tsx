import { Modal, ScrollView, View } from "react-native";
import { Button, Card, Text } from "react-native-paper";
import { EnergyChart } from "./DeviceCard";
import type { SmartDevice } from "./deviceTypes";

type DeviceDetailModalProps = {
  device: SmartDevice | undefined;
  onClose: () => void;
  onViewSockets: () => void;
  onTogglePower: () => void;
};

export function DeviceDetailModal({
  device,
  onClose,
  onViewSockets,
  onTogglePower,
}: DeviceDetailModalProps) {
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
                    <Text
                      variant="headlineSmall"
                      style={{
                        color: "#22384a",
                        fontWeight: "700",
                        marginTop: 5,
                      }}
                    >
                      {device.name}
                    </Text>
                    <Text
                      variant="bodySmall"
                      style={{ color: "#718398", marginTop: 3 }}
                    >
                      {device.id}
                    </Text>
                  </View>
                  <Button compact onPress={onClose}>
                    Close
                  </Button>
                </View>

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
              </>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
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
