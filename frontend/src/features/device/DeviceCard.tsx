import { Pressable, View } from "react-native";
import { Button, Card, Divider, Switch, Text } from "react-native-paper";
import type { SmartDevice } from "./deviceTypes";

type DeviceCardProps = {
  device: SmartDevice;
  onSelect: () => void;
  onViewSockets: () => void;
  onTogglePower: () => void;
};

export function DeviceCard({
  device,
  onSelect,
  onViewSockets,
  onTogglePower,
}: DeviceCardProps) {
  return (
    <Card
      mode="contained"
      style={{
        backgroundColor: "#ffffff",
        borderRadius: 18,
        marginBottom: 16,
        overflow: "hidden",
      }}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`View details for ${device.name}`}
        onPress={onSelect}
      >
        <Card.Content style={{ paddingTop: 17, paddingBottom: 15 }}>
          <View className="mb-3 flex-row items-start justify-between">
            <View className="flex-1 pr-2">
              <Text
                variant="titleMedium"
                style={{ color: "#294664", fontWeight: "700" }}
              >
                {device.name}
              </Text>
              <Text
                variant="bodySmall"
                style={{ color: "#8191a2", marginTop: 3 }}
              >
                {device.id}
              </Text>
            </View>
            <StatusPill
              label={device.isOnline ? "Online" : "Offline"}
              tone={device.isOnline ? "blue" : "gray"}
            />
          </View>

          {device.safetyAlert && (
            <View className="mb-4 flex-row items-center gap-2 rounded-xl bg-[#fff1e9] px-3 py-2.5">
              <Text variant="titleMedium" style={{ color: "#c5542f" }}>
                ⚠
              </Text>
              <Text
                variant="labelMedium"
                style={{ color: "#9d4329", fontWeight: "700", flex: 1 }}
              >
                {device.safetyAlert} — check this area
              </Text>
            </View>
          )}

          <View className="mb-4 flex-row">
            <Metric label="OCCUPANCY" value={device.occupancy} />
            <Metric
              label="ACTIVE SOCKETS"
              value={
                device.isPoweredOn ? `${device.activeSockets} / 3` : "0 / 3"
              }
            />
            <Metric label="LIVE POWER" value={`${device.powerWatts} W`} />
          </View>

          <View className="mb-4 flex-row items-center justify-between rounded-xl bg-[#f2f6f9] px-3 py-2.5">
            <Text variant="labelMedium" style={{ color: "#687f93" }}>
              Device status
            </Text>
            <StatusPill
              label={device.status}
              tone={device.status === "Normal" ? "green" : "orange"}
            />
          </View>

          <Text
            variant="labelMedium"
            style={{ color: "#526e84", fontWeight: "700" }}
          >
            ENERGY HISTORY · kWh
          </Text>
          <EnergyChart values={device.energyHistory} />
          <View className="mt-1 flex-row items-center justify-between">
            <Text variant="bodySmall" style={{ color: "#8191a2" }}>
              Last alert
            </Text>
            <Text
              variant="bodySmall"
              style={{
                color: device.safetyAlert ? "#a8492e" : "#8191a2",
                flexShrink: 1,
                textAlign: "right",
              }}
            >
              {device.lastAlert}
            </Text>
          </View>
          <Text
            variant="labelSmall"
            style={{ color: "#4d87a7", textAlign: "right", marginTop: 11 }}
          >
            Tap for device details
          </Text>
        </Card.Content>
      </Pressable>

      <Divider />
      <Button
        mode="outlined"
        onPress={onViewSockets}
        textColor="#12628b"
        style={{ borderColor: "#c4dce9", borderRadius: 12, marginHorizontal: 14, marginTop: 12 }}
        contentStyle={{ minHeight: 42 }}
      >
        View all 3 sockets
      </Button>
      <View className="flex-row items-center justify-between px-4 py-2">
        <Text variant="labelLarge" style={{ color: "#526e84" }}>
          Whole device power
        </Text>
        <View className="flex-row items-center gap-2">
          <Text
            variant="labelSmall"
            style={{ color: device.isPoweredOn ? "#12628b" : "#8191a2" }}
          >
            {device.isPoweredOn ? "ON" : "OFF"}
          </Text>
          <Switch
            value={device.isPoweredOn}
            onValueChange={onTogglePower}
            disabled={!device.isOnline}
            color="#12628b"
            accessibilityLabel={`Turn ${device.name} ${device.isPoweredOn ? "off" : "on"}`}
          />
        </View>
      </View>
    </Card>
  );
}

export function StatusPill({
  label,
  tone,
}: {
  label: string;
  tone: "blue" | "gray" | "green" | "orange";
}) {
  const colorByTone = {
    blue: { background: "#e5f0f6", text: "#12628b" },
    gray: { background: "#edf0f2", text: "#667887" },
    green: { background: "#e6f4ed", text: "#31805a" },
    orange: { background: "#fff0e6", text: "#a84b2f" },
  };
  const colors = colorByTone[tone];

  return (
    <View
      style={{
        backgroundColor: colors.background,
        borderRadius: 99,
        paddingHorizontal: 10,
        paddingVertical: 4,
      }}
    >
      <Text
        variant="labelSmall"
        style={{ color: colors.text, fontWeight: "700" }}
      >
        {label}
      </Text>
    </View>
  );
}

export function EnergyChart({
  values,
  large = false,
}: {
  values: number[];
  large?: boolean;
}) {
  const chartHeight = large ? 104 : 70;
  const maxValue = Math.max(...values);

  return (
    <View
      className="mt-3 flex-row items-end justify-between"
      style={{ height: chartHeight }}
    >
      {values.map((value, index) => {
        const barHeight = Math.max(9, (value / maxValue) * (chartHeight - 24));
        return (
          <View
            key={`${index}-${value}`}
            className="items-center justify-end"
            style={{ flex: 1, height: "100%" }}
          >
            {large && (
              <Text
                variant="labelSmall"
                style={{ color: "#8191a2", fontSize: 9, marginBottom: 4 }}
              >
                {value.toFixed(1)}
              </Text>
            )}
            <View
              style={{
                width: 15,
                height: barHeight,
                borderRadius: 7,
                backgroundColor:
                  index === values.length - 1 ? "#12628b" : "#9ac6dd",
              }}
            />
            <Text
              variant="labelSmall"
              style={{ color: "#8191a2", fontSize: 8, marginTop: 4 }}
            >
              {["M", "T", "W", "T", "F", "S", "S"][index]}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-1 pr-1">
      <Text variant="labelSmall" style={{ color: "#8191a2", fontSize: 8 }}>
        {label}
      </Text>
      <Text
        variant="labelLarge"
        style={{ color: "#294664", fontWeight: "700", marginTop: 4 }}
      >
        {value}
      </Text>
    </View>
  );
}
