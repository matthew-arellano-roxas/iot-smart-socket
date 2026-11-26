import { Modal, Pressable, View } from "react-native";
import { Button, Card, Text, TextInput } from "react-native-paper";

type PairDeviceModalProps = {
  visible: boolean;
  code: string;
  onCodeChange: (code: string) => void;
  onClose: () => void;
  onSubmit: () => void;
};

export function PairDeviceModal({
  visible,
  code,
  onCodeChange,
  onClose,
  onSubmit,
}: PairDeviceModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable
        className="flex-1 justify-center bg-black/40 px-6"
        onPress={onClose}
      >
        <Pressable onPress={(event) => event.stopPropagation()}>
          <Card
            mode="contained"
            style={{ backgroundColor: "#ffffff", borderRadius: 22 }}
          >
            <Card.Content style={{ padding: 22 }}>
              <Text
                variant="headlineSmall"
                style={{ color: "#22384a", fontWeight: "700" }}
              >
                Pair a device
              </Text>
              <Text
                variant="bodyMedium"
                style={{ color: "#718398", marginTop: 6, marginBottom: 20 }}
              >
                Request a pairing code from your smart socket, then enter the
                code shown on its display.
              </Text>
              <TextInput
                mode="outlined"
                label="6-character pairing code"
                placeholder="A1B2C3"
                value={code}
                onChangeText={onCodeChange}
                autoCapitalize="characters"
                autoCorrect={false}
                maxLength={6}
                autoFocus
                style={{ marginBottom: 20, backgroundColor: "#ffffff" }}
                contentStyle={{
                  letterSpacing: 6,
                  fontSize: 20,
                  textAlign: "center",
                }}
                accessibilityLabel="Six-character uppercase device pairing code"
              />
              <View className="flex-row justify-end gap-3">
                <Button onPress={onClose} textColor="#5a7594">
                  Cancel
                </Button>
                <Button
                  mode="contained"
                  onPress={onSubmit}
                  buttonColor="#12628b"
                >
                  Pair device
                </Button>
              </View>
            </Card.Content>
          </Card>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
