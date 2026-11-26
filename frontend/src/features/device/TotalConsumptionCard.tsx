import { View } from "react-native";
import { Card, Text } from "react-native-paper";

type TotalConsumptionCardProps = {
  dailyTotals: number[];
};

const dayLabels = ["M", "T", "W", "T", "F", "S", "S"];

export function TotalConsumptionCard({ dailyTotals }: TotalConsumptionCardProps) {
  const totalToday = dailyTotals[dailyTotals.length - 1] ?? 0;
  const maxValue = Math.max(...dailyTotals, 1);

  return (
    <Card mode="contained" style={{ backgroundColor: "#ffffff", borderRadius: 18, marginBottom: 16 }}>
      <Card.Content style={{ padding: 18 }}>
        <View className="flex-row items-start justify-between">
          <View>
            <Text variant="labelSmall" style={{ color: "#6686a7", letterSpacing: 1.1, fontWeight: "700" }}>
              TOTAL CONSUMPTION
            </Text>
            <View className="mt-2 flex-row items-baseline gap-2">
              <Text variant="displaySmall" style={{ color: "#155d80", fontWeight: "700" }}>
                {totalToday.toFixed(1)}
              </Text>
              <Text variant="titleMedium" style={{ color: "#718398" }}>kWh</Text>
            </View>
            <Text variant="bodySmall" style={{ color: "#8191a2", marginTop: 2 }}>
              Latest daily total
            </Text>
          </View>
          <View className="rounded-xl bg-[#e5f0f6] px-3 py-2">
            <Text variant="labelSmall" style={{ color: "#58748b" }}>7 DAYS</Text>
          </View>
        </View>

        <Text variant="labelMedium" style={{ color: "#526e84", fontWeight: "700", marginTop: 20 }}>
          DAILY CONSUMPTION HISTORY
        </Text>
        <View className="mt-3 flex-row items-end justify-between" style={{ height: 100 }}>
          {dailyTotals.map((value, index) => {
            const height = Math.max(8, (value / maxValue) * 74);
            const isLatest = index === dailyTotals.length - 1;

            return (
              <View key={`${dayLabels[index]}-${index}`} className="flex-1 items-center justify-end" style={{ height: "100%" }}>
                <Text variant="labelSmall" style={{ color: "#8191a2", fontSize: 9, marginBottom: 4 }}>
                  {value.toFixed(1)}
                </Text>
                <View style={{ width: 22, height, borderRadius: 7, backgroundColor: isLatest ? "#12628b" : "#9ac6dd" }} />
                <Text variant="labelSmall" style={{ color: isLatest ? "#12628b" : "#8191a2", fontSize: 9, fontWeight: isLatest ? "700" : "400", marginTop: 5 }}>
                  {dayLabels[index]}
                </Text>
              </View>
            );
          })}
        </View>
      </Card.Content>
    </Card>
  );
}
