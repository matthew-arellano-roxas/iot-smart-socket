import { useEffect, useState } from "react";
import { Alert, Modal, Pressable, View } from "react-native";
import { Button, Card, Switch, Text, TextInput } from "react-native-paper";
import type { SocketSettings, SocketTelemetry } from "./socketTelemetry";

type SocketSettingsModalProps = {
  socket: SocketTelemetry | undefined;
  onClose: () => void;
  onSave: (settings: SocketSettings) => void;
};

export function SocketSettingsModal({ socket, onClose, onSave }: SocketSettingsModalProps) {
  const [notifyAfterMinutes, setNotifyAfterMinutes] = useState("5");
  const [reminderRetries, setReminderRetries] = useState("3");
  const [autoTurnOff, setAutoTurnOff] = useState(true);

  useEffect(() => {
    if (!socket) return;
    setNotifyAfterMinutes(String(socket.settings.notifyAfterMinutes));
    setReminderRetries(String(socket.settings.reminderRetries));
    setAutoTurnOff(socket.settings.autoTurnOff);
  }, [socket?.id, socket?.settings]);

  const saveSettings = () => {
    const alertMinutes = Number(notifyAfterMinutes);
    const retries = Number(reminderRetries);

    if (!Number.isInteger(alertMinutes) || alertMinutes < 1 || alertMinutes > 1440) {
      Alert.alert("Invalid notification interval", "Choose a value from 1 to 1440 minutes.");
      return;
    }
    if (!Number.isInteger(retries) || retries < 0 || retries > 10) {
      Alert.alert("Invalid reminder count", "Choose between 0 and 10 retries.");
      return;
    }

    onSave({
      notifyAfterMinutes: alertMinutes,
      reminderRetries: retries,
      autoTurnOff,
    });
  };

  return (
    <Modal visible={socket !== undefined} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable className="flex-1 justify-center bg-black/40 px-6" onPress={onClose}>
        <Pressable onPress={(event) => event.stopPropagation()}>
          <Card mode="contained" style={{ backgroundColor: "#ffffff", borderRadius: 22 }}>
            <Card.Content style={{ padding: 22 }}>
              <Text variant="headlineSmall" style={{ color: "#22384a", fontWeight: "700" }}>
                Occupancy alerts
              </Text>
              <Text variant="bodyMedium" style={{ color: "#718398", marginTop: 5, marginBottom: 18 }}>
                {socket?.name}: notify me when the area is empty while this socket is on.
              </Text>

              <TextInput
                mode="outlined"
                label="Notify after (minutes)"
                value={notifyAfterMinutes}
                onChangeText={(value) => setNotifyAfterMinutes(value.replace(/\D/g, "").slice(0, 4))}
                keyboardType="number-pad"
                maxLength={4}
                style={{ marginBottom: 14, backgroundColor: "#ffffff" }}
              />
              <TextInput
                mode="outlined"
                label="Reminder retries (0–10)"
                value={reminderRetries}
                onChangeText={(value) => setReminderRetries(value.replace(/\D/g, "").slice(0, 2))}
                keyboardType="number-pad"
                maxLength={2}
                style={{ marginBottom: 14, backgroundColor: "#ffffff" }}
              />

              <View className="mb-4 flex-row items-center justify-between rounded-xl bg-[#f2f6f9] px-3 py-2">
                <View className="flex-1 pr-3">
                  <Text variant="labelLarge" style={{ color: "#294664", fontWeight: "600" }}>
                    Turn off after final reminder
                  </Text>
                  <Text variant="bodySmall" style={{ color: "#718398", marginTop: 3 }}>
                    Automatically switch off this socket if the area stays empty.
                  </Text>
                </View>
                <Switch
                  value={autoTurnOff}
                  onValueChange={setAutoTurnOff}
                  color="#12628b"
                  accessibilityLabel="Automatically turn off this socket after all reminders"
                />
              </View>

              <View className="flex-row justify-end gap-3">
                <Button onPress={onClose} textColor="#5a7594">Cancel</Button>
                <Button mode="contained" onPress={saveSettings} buttonColor="#12628b">
                  Save settings
                </Button>
              </View>
            </Card.Content>
          </Card>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
