import { View } from "react-native";
import { Button, Card, Switch, Text } from "react-native-paper";
import type { SocketTelemetry } from "./socketTelemetry";

type SocketCardProps = {
  socket: SocketTelemetry;
  onTogglePower: () => void;
  onConfigure: () => void;
};

export function SocketCard({ socket, onTogglePower, onConfigure }: SocketCardProps) {
  return (
    <Card mode="contained" style={{ backgroundColor: "#ffffff", borderRadius: 18, marginBottom: 16 }}>
      <Card.Content style={{ padding: 16 }}>
        <View className="mb-4 flex-row items-center justify-between">
          <View>
            <Text variant="titleMedium" style={{ color: "#294664", fontWeight: "700" }}>
              {socket.name}
            </Text>
            <Text variant="bodySmall" style={{ color: "#8191a2", marginTop: 3 }}>
              {socket.id}
            </Text>
          </View>
          <View className="flex-row items-center gap-1">
            <Text variant="labelSmall" style={{ color: socket.isOn ? "#31805a" : "#667887", fontWeight: "700" }}>
              {socket.isOn ? "ON" : "OFF"}
            </Text>
            <Switch
              value={socket.isOn}
              onValueChange={onTogglePower}
              color="#12628b"
              accessibilityLabel={`Turn ${socket.name} ${socket.isOn ? "off" : "on"}`}
            />
          </View>
        </View>

        <View className="mb-5 rounded-2xl bg-[#edf5f9] px-4 py-3">
          <Text variant="labelSmall" style={{ color: "#6e879b", letterSpacing: 1 }}>
            CURRENT CONSUMPTION
          </Text>
          <View className="mt-1 flex-row items-baseline gap-2">
            <Text variant="headlineMedium" style={{ color: "#155d80", fontWeight: "700" }}>
              {socket.liveWatts}
            </Text>
            <Text variant="titleSmall" style={{ color: "#6686a7" }}>W</Text>
          </View>
        </View>

        <ConsumptionGraph title="Per second · last 15 seconds" values={socket.perSecondWatts} labels={["-14s", "-10s", "-6s", "-2s", "now"]} />
        <View className="my-4 h-px bg-[#e7edf2]" />
        <ConsumptionGraph title="Per day · last 7 days (kWh)" values={socket.perDayKwh} labels={["M", "T", "W", "T", "F", "S", "S"]} />
        <Button
          mode="outlined"
          onPress={onConfigure}
          textColor="#12628b"
          style={{ borderColor: "#c4dce9", borderRadius: 12, marginTop: 16 }}
          contentStyle={{ minHeight: 40 }}
        >
          Configure occupancy alerts
        </Button>
      </Card.Content>
    </Card>
  );
}

function ConsumptionGraph({ title, values, labels }: { title: string; values: number[]; labels: string[] }) {
  const maxValue = Math.max(...values, 1);
  const isSecondChart = values.length === 15;
  const labelIndexes = isSecondChart ? [0, 3, 7, 11, 14] : values.map((_, index) => index);

  return (
    <View>
      <Text variant="labelMedium" style={{ color: "#526e84", fontWeight: "700" }}>{title}</Text>
      <View className="mt-3 flex-row items-end justify-between" style={{ height: 55 }}>
        {values.map((value, index) => {
          const height = value === 0 ? 3 : Math.max(5, (value / maxValue) * 45);
          return (
            <View key={`${index}-${value}`} className="flex-1 items-center justify-end" style={{ height: "100%" }}>
              <View
                style={{
                  width: isSecondChart ? 6 : 18,
                  height,
                  borderRadius: 5,
                  backgroundColor: index === values.length - 1 ? "#12628b" : "#8cbdd5",
                }}
              />
            </View>
          );
        })}
      </View>
      <View className="mt-1 flex-row justify-between">
        {labelIndexes.map((valueIndex) => (
          <Text key={`${valueIndex}-${labels[valueIndex]}`} variant="labelSmall" style={{ color: "#8191a2", fontSize: 9 }}>
            {labels[valueIndex]}
          </Text>
        ))}
      </View>
      {!isSecondChart && (
        <View className="mt-1 flex-row justify-between">
          {values.map((value, index) => (
            <Text key={`${index}-${value}`} variant="labelSmall" style={{ color: "#9aa8b4", fontSize: 8 }}>
              {value.toFixed(1)}
            </Text>
          ))}
        </View>
      )}
    </View>
  );
}
