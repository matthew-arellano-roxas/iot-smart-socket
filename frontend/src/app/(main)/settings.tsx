import { useState } from "react";
import { Modal, Pressable, ScrollView, View } from "react-native";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, Card, Switch, Text } from "react-native-paper";

export default function SettingsScreen() {
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [isLogoutVisible, setIsLogoutVisible] = useState(false);

  const confirmLogout = () => {
    setIsLogoutVisible(false);
    router.replace("/login");
  };

  return (
    <SafeAreaView className="flex-1 bg-[#edf3f7]">
      <ScrollView contentContainerStyle={{ paddingHorizontal: 22, paddingTop: 20, paddingBottom: 32 }}>
        <Text variant="labelSmall" style={{ color: "#6686a7", letterSpacing: 2, fontWeight: "700" }}>
          PREFERENCES
        </Text>
        <Text variant="headlineMedium" style={{ color: "#22384a", fontWeight: "700", marginTop: 7 }}>
          Settings
        </Text>
        <Text variant="bodyMedium" style={{ color: "#718398", marginTop: 4, marginBottom: 18 }}>
          Manage alerts and your account.
        </Text>

        <Card mode="contained" style={{ backgroundColor: "#ffffff", borderRadius: 18, marginBottom: 14 }}>
          <Card.Content>
            <Text variant="titleMedium" style={{ color: "#294664", fontWeight: "700", marginBottom: 12 }}>
              Notifications
            </Text>
            <View className="flex-row items-center justify-between">
              <View className="flex-1 pr-3">
                <Text variant="labelLarge" style={{ color: "#526e84", fontWeight: "600" }}>
                  Device alerts
                </Text>
                <Text variant="bodySmall" style={{ color: "#8191a2", marginTop: 3 }}>
                  Receive occupancy and safety notifications.
                </Text>
              </View>
              <Switch
                value={notificationsEnabled}
                onValueChange={setNotificationsEnabled}
                color="#12628b"
                accessibilityLabel="Enable device notifications"
              />
            </View>
          </Card.Content>
        </Card>

        <Card mode="contained" style={{ backgroundColor: "#ffffff", borderRadius: 18, marginBottom: 20 }}>
          <Card.Content>
            <Text variant="titleMedium" style={{ color: "#294664", fontWeight: "700" }}>
              Account
            </Text>
            <Text variant="bodyMedium" style={{ color: "#718398", marginTop: 7 }}>
              Operator account
            </Text>
            <Text variant="bodySmall" style={{ color: "#91a0b1", marginTop: 3 }}>
              Authentication is not connected yet.
            </Text>
          </Card.Content>
        </Card>

        <Button mode="outlined" onPress={() => setIsLogoutVisible(true)} textColor="#12628b" style={{ borderRadius: 12, borderColor: "#c4dce9" }} contentStyle={{ minHeight: 46 }}>
          Log out
        </Button>
      </ScrollView>

      <Modal visible={isLogoutVisible} transparent animationType="fade" onRequestClose={() => setIsLogoutVisible(false)}>
        <Pressable className="flex-1 justify-center bg-black/40 px-6" onPress={() => setIsLogoutVisible(false)}>
          <Pressable onPress={(event) => event.stopPropagation()}>
            <Card mode="contained" style={{ backgroundColor: "#ffffff", borderRadius: 22 }}>
              <Card.Content style={{ padding: 22 }}>
                <Text variant="headlineSmall" style={{ color: "#22384a", fontWeight: "700" }}>
                  Log out?
                </Text>
                <Text variant="bodyMedium" style={{ color: "#718398", marginTop: 7, marginBottom: 20 }}>
                  Return to the sign-in screen on this device.
                </Text>
                <View className="flex-row justify-end gap-3">
                  <Button onPress={() => setIsLogoutVisible(false)} textColor="#5a7594">Cancel</Button>
                  <Button mode="contained" onPress={confirmLogout} buttonColor="#12628b">Log out</Button>
                </View>
              </Card.Content>
            </Card>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}
