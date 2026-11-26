import { View } from "react-native";
import { Text } from "react-native-paper";

type DeviceSummaryTileProps = {
  label: string;
  value: string;
};

export function DeviceSummaryTile({ label, value }: DeviceSummaryTileProps) {
  return (
    <View className="flex-1 rounded-2xl border border-[#dce7ee] bg-white px-3 py-3">
      <Text variant="labelSmall" style={{ color: "#8191a2", fontSize: 9 }}>{label}</Text>
      <Text variant="titleLarge" style={{ color: "#294664", fontWeight: "700", marginTop: 3 }}>{value}</Text>
    </View>
  );
}
